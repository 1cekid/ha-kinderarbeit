"""What the cards show: the tasks of today and what happened with them.

Like ``engine.py``, this doesn't know Home Assistant.
"""

from collections.abc import Iterator
from datetime import date, datetime, timedelta
from itertools import groupby
from typing import Any

from .const import ACTOR_TIME
from .engine import Engine
from .model import (
    Kind,
    LedgerEntry,
    LedgerKind,
    Purchase,
    Submission,
    SubmissionStatus,
    Task,
    TaskStatus,
)

LOG_DAYS = 7
LOG_LENGTH = 100


def progress(engine: Engine, child_id: str, now: datetime) -> dict[str, list[str]]:
    """Return "done", "missed" or "open" for all that counts today.

    What has to be done is apart from what a child does because it wants to.
    """
    today = engine.day(now)
    data = engine.data
    # Handed in today and not refused.
    handed_in = [
        submission.task_id
        for submission in data.submissions.values()
        if submission.child_id == child_id
        and submission.status in (SubmissionStatus.PENDING, SubmissionStatus.APPROVED)
        and engine.day(submission.created_at) == today
    ]
    mandatory: list[str] = []
    # Extras have no task.
    optional = ["done"] * handed_in.count(None)
    for task in data.tasks.values():
        if task.child_id != child_id or task.day > today:
            continue
        states = mandatory if task.mandatory else optional
        if task.id in handed_in:
            states.append("done")
        elif task.status is TaskStatus.OPEN:
            states.append("open")
        elif task.day == today:
            if task.status is not TaskStatus.MISSED:
                states.append("done")
            elif task.mandatory:
                states.append("missed")
    return {"mandatory": sorted(mandatory), "optional": sorted(optional)}


def activity(engine: Engine, child_id: str, now: datetime) -> list[dict[str, Any]]:
    """Return the last days on which something happened, newest first.

    The total of a day always is the sum of the listed points.
    """
    entries = [
        entry
        for entry in _entries(engine, child_id)
        if engine.day(entry["at"]) >= _first_day(engine, now)
    ]
    entries.sort(key=lambda entry: entry["at"], reverse=True)
    days = groupby(entries, key=lambda entry: engine.day(entry["at"]))
    return [_day(list(happened)) for _, happened in days]


def _day(entries: list[dict[str, Any]]) -> dict[str, Any]:
    return {
        "total": sum(e["points"] for e in entries if e["type"] != "waiting"),
        "entries": [
            {
                # Who did it is only for the parents.
                **{key: value for key, value in entry.items() if key != "actor"},
                "at": entry["at"].isoformat(),
            }
            for entry in entries
        ],
    }


def _first_day(engine: Engine, now: datetime) -> date:
    return engine.day(now) - timedelta(days=LOG_DAYS - 1)


def family_log(engine: Engine, now: datetime) -> list[dict[str, Any]]:
    """Return what happened lately with all children, newest first.

    What waits for a parent isn't part of it: that is shown on its own.
    """
    first = _first_day(engine, now)
    asked = {submission.id for submission in engine.pending_approvals()}
    entries = [
        {**entry, "child_id": child_id}
        for child_id in engine.data.children
        for entry in _entries(engine, child_id)
        if engine.day(entry["at"]) >= first and entry["id"] not in asked
    ]
    entries.sort(key=lambda entry: entry["at"], reverse=True)
    return [{**entry, "at": entry["at"].isoformat()} for entry in entries[:LOG_LENGTH]]


def booking_title(engine: Engine, booking: LedgerEntry) -> str | None:
    """Return what the points were for; None if that is gone or was never known."""
    data = engine.data
    if purchase := data.purchases.get(booking.purchase_id or ""):
        return purchase.label
    if submission := data.submissions.get(booking.submission_id or ""):
        return submission.title
    task = data.tasks.get(booking.task_id or "")
    return task.title if task else None


def submission_kind(engine: Engine, submission: Submission) -> Kind | None:
    """Return what sort of work was handed in; None if the task is gone."""
    if submission.task_id is None:
        return Kind.EXTRA
    task = engine.data.tasks.get(submission.task_id)
    return task.kind if task else None


def _can_try_again(engine: Engine, submission: Submission) -> bool | None:
    """Return if the child got it back; None if it wasn't refused, or that is gone."""
    if submission.status is not SubmissionStatus.REJECTED:
        return None
    if submission.task_id is None:
        # Otherwise it would have become a task.
        return False
    task = engine.data.tasks.get(submission.task_id)
    if task is None or submission.reviewed_at is None:
        return None
    # Given back and missed later is something else.
    return not (
        task.status is TaskStatus.MISSED
        and task.finished_at is not None
        and task.finished_at <= submission.reviewed_at
    )


def _bookings(
    engine: Engine, child_id: str
) -> Iterator[tuple[LedgerEntry, Submission | None, int]]:
    """Return the bookings with what they were for and the points.

    A refusal, the points it takes back and its penalty are one event.
    """
    data = engine.data
    refusals: dict[tuple[str | None, datetime | None], Submission] = {
        (submission.task_id, submission.reviewed_at): submission
        for submission in data.submissions.values()
        if submission.task_id and submission.status is SubmissionStatus.REJECTED
    }
    own = [
        booking
        for booking in data.ledger
        if booking.child_id == child_id and booking.kind is not LedgerKind.CARRY_OVER
    ]
    taken_back = {
        (booking.task_id, booking.created_at)
        for booking in own
        if booking.kind is LedgerKind.REVERSAL and booking.submission_id
    }
    penalties = {
        (booking.task_id, booking.created_at): booking.points
        for booking in own
        if booking.kind is LedgerKind.PENALTY
    }
    for booking in own:
        key = (booking.task_id, booking.created_at)
        refusal = refusals.get(key)
        if refusal and booking.kind is LedgerKind.PENALTY:
            if key not in taken_back:
                yield booking, refusal, booking.points
        elif refusal and booking.submission_id == refusal.id:
            yield booking, refusal, booking.points + penalties.get(key, 0)
        else:
            submission = data.submissions.get(booking.submission_id or "")
            yield booking, submission, booking.points


def _entries(engine: Engine, child_id: str) -> Iterator[dict[str, Any]]:
    data = engine.data

    def entry(
        id_: str,
        type_: str,
        at: datetime,
        task: Task | None,
        *,
        title: str | None,
        points: int = 0,
        note: str | None = None,
        submission: Submission | None = None,
        actor: str | None = None,
        purchase: Purchase | None = None,
    ) -> dict[str, Any]:
        if submission is not None:
            task = data.tasks.get(submission.task_id or "")
        return {
            "id": id_,
            "type": type_,
            "at": at,
            "title": title,
            "icon": task.icon if task else purchase.icon if purchase else None,
            # What a child should always be able to look up.
            "description": task.description if task else None,
            "mandatory": task is not None and task.mandatory,
            "info": task is not None and task.info,
            "from_pool": task is not None and task.from_pool,
            "points": points,
            "kind": submission_kind(engine, submission)
            if submission is not None
            else task.kind
            if task is not None
            else None,
            "actor": actor,
            "note": note if note != title else None,
            "photo": submission.photo_path if submission is not None else None,
            # Only what was approved can be taken back.
            "submission_id": submission.id
            if submission is not None
            and submission.status is SubmissionStatus.APPROVED
            and type_ in ("task", "request")
            else None,
            # A request can be done again, a deleted task can't.
            "can_repeat": task is not None
            or (submission is not None and submission.task_id is None),
            "deadline": task.deadline.isoformat()
            if task and task.deadline and not task.from_pool
            else None,
            # After a refusal: if the child got it back, or that was the end.
            "again": _can_try_again(engine, submission)
            if submission is not None and type_ in ("rejected", "reversal")
            else None,
            # What became of it is only told where it was bought.
            "purchase_id": purchase.id if purchase and type_ == "purchase" else None,
            "status": purchase.status if purchase and type_ == "purchase" else None,
        }

    booked: set[str | None] = set()
    for booking, submission, points in _bookings(engine, child_id):
        refused = booking.kind is LedgerKind.PENALTY and submission is not None
        booked |= {submission.id if submission else None}
        note = booking.reason
        if submission and (
            refused
            or (
                booking.kind in (LedgerKind.TASK, LedgerKind.REQUEST)
                # Once it is taken back, the reason is that of the refusal.
                and submission.status is SubmissionStatus.APPROVED
            )
        ):
            note = submission.reason
        if booking.kind is LedgerKind.PENALTY:
            booked |= {booking.task_id}
        yield entry(
            booking.id,
            "rejected" if refused else booking.kind.value,
            booking.created_at,
            data.tasks.get(booking.task_id or ""),
            title=booking_title(engine, booking) or booking.reason,
            points=points,
            note=note,
            submission=submission,
            actor=booking.actor,
            purchase=data.purchases.get(booking.purchase_id or ""),
        )

    for submission in data.submissions.values():
        if submission.child_id != child_id or submission.id in booked:
            continue
        task = data.tasks.get(submission.task_id or "")
        if submission.status is SubmissionStatus.PENDING:
            worth = submission.proposed_points
            if worth is None:
                worth = task.points if task else 0
            yield entry(
                submission.id,
                "waiting",
                submission.created_at,
                task,
                title=submission.title,
                points=worth,
                note=submission.text,
                submission=submission,
                actor=submission.actor,
            )
        elif submission.status is not SubmissionStatus.WITHDRAWN:
            approved = submission.status is SubmissionStatus.APPROVED
            yield entry(
                submission.id,
                "task" if approved else "rejected",
                submission.reviewed_at or submission.created_at,
                task,
                title=submission.title,
                note=submission.reason,
                submission=submission,
                actor=submission.actor,
            )

    # A rejection that ended the task already tells everything.
    rejected = {
        (submission.task_id, submission.reviewed_at)
        for submission in data.submissions.values()
        if submission.status is SubmissionStatus.REJECTED
    }
    for task in data.tasks.values():
        if (
            task.child_id == child_id
            and task.status is TaskStatus.MISSED
            and task.finished_at is not None
            and task.id not in booked
            and (task.id, task.finished_at) not in rejected
        ):
            yield entry(
                task.id,
                "missed",
                task.finished_at,
                task,
                title=task.title,
                actor=ACTOR_TIME,
            )
