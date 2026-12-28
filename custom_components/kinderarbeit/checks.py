"""Lets scripts decide on what children hand in."""

from datetime import datetime
import logging
from typing import Any

from homeassistant.core import Context, HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.start import async_at_started
from homeassistant.helpers.template import render_complex
from homeassistant.util import dt as dt_util
from homeassistant.util.hass_dict import HassKey

from .activity import progress
from .const import DOMAIN
from .engine import EngineEvent
from .manager import KinderarbeitConfigEntry, Manager
from .model import Approval, Submission, SubmissionStatus, Task
from .shop import SCRIPT, async_script_action

_LOGGER = logging.getLogger(__name__)

# The submissions a script is looking at right now, also during a reload.
RUNNING: HassKey[set[str]] = HassKey(f"{DOMAIN}_checks")

APPROVED = "approved"
REJECTED = "rejected"

_STATES = ("done", "open", "missed")


def _time(value: datetime | None) -> str | None:
    return dt_util.as_local(value).isoformat() if value else None


@callback
def _describe(
    hass: HomeAssistant, manager: Manager, submission: Submission, task: Task
) -> dict[str, Any]:
    """Return everything there is to know for a decision.

    Only plain values, so a script can hand it on with ``{{ submission }}``.
    """
    engine = manager.engine
    now = dt_util.utcnow()
    child = engine.child(submission.child_id)
    done = progress(engine, child.id, now)
    attempt = engine.rejections(task) + 1
    return {
        "id": submission.id,
        "created_at": _time(submission.created_at),
        "text": submission.text,
        "photo": submission.photo_path,
        "photo_media": submission.photo_media,
        "proposed_points": submission.proposed_points,
        "points": engine.default_points(submission),
        "automatic": submission.automatic,
        "attempt": attempt,
        "attempts_left": None
        if task.max_rejections is None
        else task.max_rejections - attempt,
        "previous": [
            {
                "id": other.id,
                "created_at": _time(other.created_at),
                "text": other.text,
                "photo_media": other.photo_media,
                "proposed_points": other.proposed_points,
                "status": other.status.value,
                "reason": other.reason,
                "reviewed_at": _time(other.reviewed_at),
            }
            for other in engine.attempts(task)
            if other.id != submission.id
        ],
        "task": {
            "id": task.id,
            "template": task.template,
            "title": task.title,
            "description": task.description,
            "icon": task.icon,
            "kind": task.kind.value,
            "mandatory": task.mandatory,
            "info": task.info,
            "from_pool": task.from_pool,
            "points": task.points,
            "points_mode": task.points_mode.value,
            "max_points": task.max_points,
            "penalty": task.penalty,
            "needs_photo": task.photo,
            "photo_hint": task.photo_hint,
            "reference": task.reference,
            "day": task.day.isoformat(),
            "created_at": _time(task.created_at),
            "available_from": _time(task.available_from),
            "deadline": _time(task.deadline),
            "claimed_at": _time(task.claimed_at),
            "depends_on": [
                engine.data.tasks[key].title
                for key in task.depends_on
                if key in engine.data.tasks
            ],
            "max_rejections": task.max_rejections,
        },
        "child": {
            "name": child.name,
            "device_id": manager.async_device_id(child.id),
            "person": next(
                (
                    state.entity_id
                    for state in hass.states.async_all("person")
                    if child.user_id
                    and state.attributes.get("user_id") == child.user_id
                ),
                None,
            ),
            "color": child.color,
            "icon": child.icon,
            "notify": child.notify,
            "balance": engine.balance(child.id),
            "today": {
                kind: {state: states.count(state) for state in _STATES}
                for kind, states in done.items()
            },
        },
        "currency": {
            "name": manager.currency_name,
            "singular": manager.currency_singular,
            "icon": manager.currency_icon,
        },
    }


@callback
def _decide(
    manager: Manager, submission_id: str, script: str, answer: dict[str, Any]
) -> None:
    """Do what the script answered; without an answer, the parents decide."""
    submission = manager.engine.data.submissions.get(submission_id)
    # A parent, or the script itself, may have decided already.
    if submission is None or submission.status is not SubmissionStatus.PENDING:
        return
    reason = str(answer.get("reason") or "").strip() or None
    result = answer.get("result")
    try:
        if result == APPROVED:
            manager.async_run(
                lambda engine, now: engine.approve_submission(
                    now, submission_id, reason=reason
                ),
                actor=script,
            )
            return
        if result == REJECTED:
            manager.async_run(
                lambda engine, now: engine.reject_submission(
                    now, submission_id, reason=reason
                ),
                actor=script,
            )
            return
    except HomeAssistantError as err:
        _LOGGER.warning("%s couldn't decide on %s: %s", script, submission_id, err)
    manager.async_run(
        lambda engine, _: engine.escalate_submission(submission_id, reason=reason),
        actor=script,
    )


@callback
def async_setup_checks(hass: HomeAssistant, entry: KinderarbeitConfigEntry) -> None:
    """Start scripts as long as the entry is loaded."""
    running = hass.data.setdefault(RUNNING, set())

    @callback
    def start(submission_id: str) -> None:
        if submission_id not in running:
            running.add(submission_id)
            # Goes on when the entry is reloaded.
            hass.async_create_background_task(run(submission_id), f"{DOMAIN} check")

    async def run(submission_id: str) -> None:
        try:
            await check(submission_id)
        finally:
            running.discard(submission_id)

    async def check(submission_id: str) -> None:
        manager = entry.runtime_data
        submission = manager.engine.submission(submission_id)
        task = manager.engine.data.tasks.get(submission.task_id or "")
        if task is None or task.script is None:
            return
        script = task.script
        values = {"submission": _describe(hass, manager, submission, task)}
        answer: dict[str, Any] | None = None
        try:
            # Limited, since parents don't have to be allowed to see everything.
            extra = render_complex(
                cv.template_complex(task.script_data), values, limited=True
            )
            answer = await hass.services.async_call(
                SCRIPT,
                async_script_action(hass, script),
                {**extra, **values},
                blocking=True,
                # Not as the child, who may do much less than the script.
                context=Context(),
                return_response=True,
            )
        except HomeAssistantError as err:
            _LOGGER.warning("%s failed for %s: %s", script, submission_id, err)
        # The entry may have been reloaded in the meantime.
        _decide(entry.runtime_data, submission_id, script, answer or {})

    @callback
    def listen(events: list[EngineEvent]) -> None:
        for event in events:
            if event.data.get("run_check"):
                start(event.data["submission_id"])

    async def resume(_hass: HomeAssistant) -> None:
        """Ask again about what was interrupted by a restart."""
        engine = entry.runtime_data.engine
        for submission in list(engine.data.submissions.values()):
            task = engine.data.tasks.get(submission.task_id or "")
            if (
                submission.status is SubmissionStatus.PENDING
                and not submission.escalated
                and task is not None
                and task.approval is Approval.AUTOMATIC
                and task.script is not None
            ):
                start(submission.id)

    entry.async_on_unload(entry.runtime_data.async_add_event_listener(listen))
    entry.async_on_unload(async_at_started(hass, resume))
