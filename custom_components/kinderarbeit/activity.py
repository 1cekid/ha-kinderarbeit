"""What a child sees: the tasks of today and what happened with them.

Like ``engine.py``, this doesn't know Home Assistant.
"""

from collections.abc import Iterator
from datetime import datetime
from typing import Any

from .engine import Engine
from .model import LedgerKind, SubmissionStatus, Task, TaskStatus


def progress(engine: Engine, child_id: str, now: datetime) -> list[str]:
    """Return "done", "missed" or "open" for each task that counts today."""
    today = engine.day(now)
    states: list[str] = []
    for task in engine.data.tasks.values():
        if task.child_id != child_id or task.repeatable or task.day > today:
            continue
        if task.status is TaskStatus.OPEN:
            states.append("open")
        elif task.day == today:
            states.append("missed" if task.status is TaskStatus.MISSED else "done")
    return sorted(states)


def activity(engine: Engine, child_id: str, now: datetime) -> dict[str, Any]:
    """Return what happened today, newest first, and the points it brought.

    The total always is the sum of the listed points.
    """
    today = engine.day(now)
    entries = [
        entry
        for entry in _entries(engine, child_id)
        if engine.day(entry["at"]) == today
    ]
    entries.sort(key=lambda entry: entry["at"], reverse=True)
    return {
        "total": sum(e["points"] for e in entries if e["type"] != "waiting"),
        "entries": [{**entry, "at": entry["at"].isoformat()} for entry in entries],
    }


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
    ) -> dict[str, Any]:
        return {
            "id": id_,
            "type": type_,
            "at": at,
            "title": title,
            "icon": task.icon if task else None,
            "points": points,
            "note": note if note != title else None,
        }

    booked: set[str | None] = set()
    for booking in data.ledger:
        if booking.child_id != child_id or booking.kind is LedgerKind.CARRY_OVER:
            continue
        booked |= {booking.submission_id}
        if booking.kind is LedgerKind.PENALTY:
            booked |= {booking.task_id}
        task = data.tasks.get(booking.task_id or "")
        submission = data.submissions.get(booking.submission_id or "")
        title = submission.title if submission else task.title if task else None
        yield entry(
            booking.id,
            booking.kind.value,
            booking.created_at,
            task,
            title=title or booking.reason,
            points=booking.points,
            note=booking.reason,
        )

    for submission in data.submissions.values():
        if submission.child_id != child_id or submission.id in booked:
            continue
        task = data.tasks.get(submission.task_id or "")
        if submission.status is SubmissionStatus.PENDING:
            points = submission.proposed_points
            if points is None:
                points = task.points if task else 0
            yield entry(
                submission.id,
                "waiting",
                submission.created_at,
                task,
                title=submission.title,
                points=points,
                note=submission.text,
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
            )

    for task in data.tasks.values():
        if (
            task.child_id == child_id
            and task.status is TaskStatus.MISSED
            and task.finished_at is not None
            and task.id not in booked
        ):
            yield entry(task.id, "missed", task.finished_at, task, title=task.title)
