"""Test the rules, without Home Assistant."""

from datetime import UTC, date, datetime, time, timedelta
from functools import partial
from itertools import count
from typing import Any
from zoneinfo import ZoneInfo

import pytest

from custom_components.kinderarbeit.engine import CreateResult, Engine, EngineError
from custom_components.kinderarbeit.model import (
    Approval,
    Child,
    Data,
    Group,
    LedgerKind,
    OnDeadline,
    PointsMode,
    SubmissionStatus,
    Task,
    TaskStatus,
    Template,
)

TZ = ZoneInfo("Europe/Berlin")
TODAY = date(2026, 12, 7)


def at(hour: int, minute: int = 0, days: int = 0) -> datetime:
    """Return a local time today, or some days later."""
    local = datetime.combine(TODAY, time(hour, minute), TZ) + timedelta(days=days)
    return local.astimezone(UTC)


NOW = at(6)


@pytest.fixture
def engine() -> Engine:
    """Return an engine with two children."""
    ids = count(1)
    data = Data(children={c: Child(id=c, name=c.title()) for c in ("anna", "ben")})
    return Engine(
        data,
        tz=TZ,
        new_id=lambda: f"id{next(ids)}",
        pool_limit=2,
        reminder=timedelta(minutes=30),
    )


def add(engine: Engine, title: str = "Task", **changes: Any) -> Task:
    """Create a task without a template and forget the events."""
    child = changes.pop("child", "anna")
    now = changes.pop("now", NOW)
    result = engine.create_task(
        now, template_key=None, child_id=child, changes={"title": title, **changes}
    )
    engine.take_events()
    return result.created[0]


def names(engine: Engine) -> list[str]:
    """Return the names of the events since the last call."""
    return [event.name for event in engine.take_events()]


def error(key: str) -> Any:
    """Expect an error."""
    return pytest.raises(EngineError, match=f"^{key}$")


def test_submit_and_approve(engine: Engine) -> None:
    """The normal way: hand in, parents are asked, points are booked."""
    task = add(engine, points=5)
    submission = engine.submit_task(NOW, task.id, "anna", text="done")
    assert task.status is TaskStatus.SUBMITTED
    assert names(engine) == ["task_changed", "submission_created", "approval_required"]
    assert engine.pending_approvals() == [submission]

    engine.approve_submission(NOW, submission.id)
    assert task.status is TaskStatus.APPROVED
    assert engine.balance("anna") == 5
    assert names(engine) == ["submission_reviewed", "points_changed", "task_changed"]
    with error("submission_already_reviewed"):
        engine.approve_submission(NOW, submission.id)
    with error("task_not_open"):
        engine.submit_task(NOW, task.id, "anna")


def test_approve_with_other_points(engine: Engine) -> None:
    """Parents can change the points."""
    task = add(engine, points=5)
    submission = engine.submit_task(NOW, task.id, "anna")
    engine.approve_submission(NOW, submission.id, points=2, reason="half")
    assert engine.balance("anna") == 2


def test_no_approval_needed(engine: Engine) -> None:
    """Without approval the points come right away."""
    task = add(engine, points=3, approval=Approval.NONE)
    engine.submit_task(NOW, task.id, "anna")
    assert task.status is TaskStatus.APPROVED
    assert engine.balance("anna") == 3
    assert "approval_required" not in names(engine)


def test_approval_by_an_automation(engine: Engine) -> None:
    """Parents see it and can decide, but aren't asked unless it gives up."""
    task = add(engine, approval=Approval.AUTOMATIC)
    submission = engine.submit_task(NOW, task.id, "anna")
    asked = engine.request_points(NOW, "anna", "Cooked", 1)
    assert names(engine).count("approval_required") == 1
    assert engine.pending_approvals() == [asked, submission]
    assert not submission.escalated

    engine.escalate_submission(submission.id, reason="Too dark")
    engine.escalate_submission(submission.id)
    assert submission.doubt == "Too dark"
    assert submission.reason is None
    assert names(engine) == ["approval_required"]
    assert engine.pending_approvals() == [submission, asked]


def test_reminder(engine: Engine) -> None:
    """A child is reminded once of what it has to do."""
    task = add(engine, mandatory=True, deadline=at(8))
    add(engine, "Voluntary", deadline=at(8))
    add(
        engine,
        "By itself",
        mandatory=True,
        deadline=at(8),
        on_deadline=OnDeadline.SUBMIT,
    )
    add(engine, "News", mandatory=True, deadline=at(6, 20))
    add(engine, "Late", mandatory=True, deadline=at(9), available_from=at(8, 45))
    done = add(engine, "Done", mandatory=True, deadline=at(8))
    engine.submit_task(NOW, done.id, "anna")
    pool = add(engine, "Pool", child=None, claim_timeout=1200)
    engine.take_events()

    def reminded(now: datetime) -> list[str]:
        engine.process(now)
        events = engine.take_events()
        return [e.data["title"] for e in events if e.name == "task_due_soon"]

    assert reminded(at(7, 29)) == []
    assert engine.next_due(at(7, 29)) == at(7, 30)
    assert sorted(reminded(at(7, 30))) == ["By itself", "Task", "Voluntary"]
    assert reminded(at(7, 31)) == []
    engine.claim_task(at(7, 31), pool.id, "anna")
    assert reminded(at(7, 41)) == ["Pool"]
    engine.update_task(at(7, 45), task.id, {"deadline": at(10)})
    assert reminded(at(8, 45)) == ["Late"]
    assert reminded(at(9, 30)) == ["Task"]

    # Too late after an outage.
    add(engine, "Outage", mandatory=True, deadline=at(12), now=at(10))
    assert reminded(at(13)) == []


def test_time_shift(engine: Engine) -> None:
    """All times of a group move together, even out of the past."""
    engine.save_template(
        Template(key="bed", title="Bed", available_from=time(5), deadline=time(5, 30))
    )
    engine.save_group(Group(key="morning", name="Morning", templates=["bed"]))
    create = partial(engine.create_group, NOW, group_key="morning", child_id="anna")
    assert create().skipped == [("bed", "deadline_passed")]
    [task] = create(time_shift=timedelta(hours=1, minutes=30)).created
    assert (task.available_from, task.deadline) == (at(6, 30), at(7))
    [other] = engine.create_task(
        NOW,
        template_key=None,
        child_id="anna",
        changes={"title": "Lunch", "deadline": time(13)},
        time_shift=timedelta(hours=-1),
    ).created
    assert (other.available_from, other.deadline) == (None, at(12))


def test_reject_before_deadline(engine: Engine) -> None:
    """A rejected task is open again and can be handed in once more."""
    task = add(engine, points=5, deadline=at(20))
    first = engine.submit_task(NOW, task.id, "anna")
    engine.reject_submission(NOW, first.id, reason="look again")
    assert task.status is TaskStatus.OPEN
    second = engine.submit_task(NOW, task.id, "anna")
    engine.approve_submission(NOW, second.id)
    assert engine.balance("anna") == 5


def test_reject_after_deadline(engine: Engine) -> None:
    """After the deadline the task is missed, unless there is a new one."""
    tasks = [
        add(engine, mandatory=True, penalty=2, deadline=at(7), on_deadline=on)
        for on in (OnDeadline.SUBMIT, OnDeadline.SUBMIT)
    ]
    engine.process(at(7))
    first, second = engine.pending_approvals()
    assert first.automatic
    engine.reject_submission(at(8), first.id)
    assert tasks[0].status is TaskStatus.MISSED
    assert engine.balance("anna") == -2

    with error("deadline_passed"):
        engine.reject_submission(at(8), second.id, new_deadline=at(7, 30))
    engine.reject_submission(at(8), second.id, new_deadline=at(9))
    assert tasks[1].status is TaskStatus.OPEN
    assert tasks[1].deadline == at(9)


def test_take_back_an_approval(engine: Engine) -> None:
    """An approval can be rejected later; the points are booked back."""
    task = add(engine, points=5, approval=Approval.NONE)
    submission = engine.submit_task(NOW, task.id, "anna")
    engine.reject_submission(NOW, submission.id)
    assert task.status is TaskStatus.OPEN
    assert engine.balance("anna") == 0
    assert [e.kind for e in engine.data.ledger] == [
        LedgerKind.TASK,
        LedgerKind.REVERSAL,
    ]
    with error("submission_already_reviewed"):
        engine.reject_submission(NOW, submission.id)


def test_not_available_yet(engine: Engine) -> None:
    """A task is locked before its start time."""
    task = add(engine, available_from=at(15))
    assert engine.lock_reason(task, NOW) == "not_yet_available"
    with error("task_locked"):
        engine.submit_task(NOW, task.id, "anna")
    assert engine.next_due(NOW) == at(15)
    engine.process(at(15))
    assert names(engine) == ["task_unlocked"]
    engine.submit_task(at(15), task.id, "anna")


def test_dependencies(engine: Engine) -> None:
    """A task waits for its prerequisites, which count once handed in."""
    first = add(engine, "First")
    second = add(engine, "Second", depends_on=[first.id])
    assert engine.lock_reason(second, NOW) == "dependencies"
    assert engine.missing_dependencies(second) == [first]
    with error("task_locked"):
        engine.submit_task(NOW, second.id, "anna")
    engine.submit_task(NOW, first.id, "anna")
    assert names(engine)[-1] == "task_unlocked"
    engine.submit_task(NOW, second.id, "anna")


def test_rejection_keeps_what_was_done(engine: Engine) -> None:
    """What was done after a rejected task stays done; the rest waits again."""
    first = add(engine, "First")
    second = add(engine, "Second", points=3, depends_on=[first.id])
    third = add(engine, "Third", depends_on=[first.id])
    submission = engine.submit_task(NOW, first.id, "anna")
    approved = engine.submit_task(NOW, second.id, "anna")
    engine.approve_submission(NOW, approved.id)
    engine.reject_submission(NOW, submission.id)
    assert first.status is TaskStatus.OPEN
    assert second.status is TaskStatus.APPROVED
    assert engine.balance("anna") == 3
    assert third.locked


def test_wait_for_approval(engine: Engine) -> None:
    """A task can wait until somebody approved what comes first."""
    first = add(engine, "First")
    second = add(engine, "Second", depends_on=[first.id], after_approval=True)
    submission = engine.submit_task(NOW, first.id, "anna")
    assert engine.lock_reason(second, NOW) == "dependencies"
    engine.take_events()
    engine.approve_submission(NOW, submission.id)
    assert names(engine)[-1] == "task_unlocked"
    engine.submit_task(NOW, second.id, "anna")


def test_missed_dependency_keeps_the_lock(engine: Engine) -> None:
    """A task stays locked when its prerequisite was missed."""
    first = add(engine, "First", deadline=at(7))
    second = add(
        engine,
        "Second",
        depends_on=[first.id],
        deadline=at(7),
        on_deadline=OnDeadline.SUBMIT,
    )
    engine.process(at(7))
    assert first.status is TaskStatus.MISSED
    # It could not be done, so the deadline doesn't hand it in either.
    assert second.status is TaskStatus.MISSED


def test_dependencies_with_the_same_deadline(engine: Engine) -> None:
    """The deadline hands in prerequisites first."""
    first = add(engine, "First", deadline=at(7), on_deadline=OnDeadline.SUBMIT)
    second = add(
        engine,
        "Second",
        depends_on=[first.id],
        deadline=at(7),
        on_deadline=OnDeadline.SUBMIT,
    )
    engine.data.tasks = dict(reversed(engine.data.tasks.items()))
    engine.process(at(7))
    assert first.status is second.status is TaskStatus.SUBMITTED


def test_invalid_dependencies(engine: Engine) -> None:
    """Only tasks of the same child, and no circles."""
    first = add(engine, "First")
    second = add(engine, "Second", depends_on=[first.id])
    with error("circular_dependency"):
        engine.update_task(NOW, first.id, {"depends_on": [second.id]})
    with error("dependency_other_child"):
        add(engine, child="ben", depends_on=[first.id])
    with error("dependency_other_child"):
        add(engine, child=None, depends_on=[first.id])
    with error("dependency_not_found"):
        add(engine, depends_on=["nope"])


def test_missed(engine: Engine) -> None:
    """Missing a mandatory task costs points, also below zero."""
    mandatory = add(engine, mandatory=True, penalty=4, deadline=at(7))
    optional = add(engine, penalty=4, deadline=at(7))
    assert not engine.mandatory_done("anna", NOW)
    engine.process(at(7))
    assert mandatory.status is optional.status is TaskStatus.MISSED
    assert engine.balance("anna") == -4
    assert engine.missed_today("anna", at(7)) == [mandatory]
    assert not engine.mandatory_done("anna", at(7))
    assert engine.mandatory_done("anna", at(7, days=1))
    with error("task_not_open"):
        engine.submit_task(at(8), mandatory.id, "anna")


def test_refused_after_midnight(engine: Engine) -> None:
    """What was due yesterday isn't missed today, but what is due today is."""
    yesterday = add(engine, mandatory=True, penalty=4, deadline=at(20))
    no_deadline = add(engine, mandatory=True)
    longer = add(engine, mandatory=True, deadline=at(20, days=1))
    for task in (yesterday, no_deadline, longer):
        submission = engine.submit_task(at(19), task.id, "anna")
        engine.reject_submission(at(0, 5, days=1), submission.id, final=True)
        assert task.status is TaskStatus.MISSED
    assert engine.balance("anna") == -4
    assert engine.missed_today("anna", at(7, days=1)) == [longer]


def test_reopen_missed(engine: Engine) -> None:
    """A new deadline brings a missed task back and returns the penalty."""
    task = add(engine, mandatory=True, penalty=4, deadline=at(7))
    engine.process(at(7))
    with error("task_finished"):
        engine.update_task(at(8), task.id, {"title": "New"})
    task = engine.update_task(at(8), task.id, {"deadline": time(9)})
    assert task.status is TaskStatus.OPEN
    assert engine.balance("anna") == 0
    engine.process(at(9))
    assert engine.balance("anna") == -4
    engine.update_task(at(9), task.id, {"deadline": time(10)})
    assert engine.balance("anna") == 0


def test_approval_by_deadline(engine: Engine) -> None:
    """Without an approval, the deadline gives the points."""
    add(
        engine,
        points=1,
        deadline=at(7),
        on_deadline=OnDeadline.SUBMIT,
        approval=Approval.NONE,
    )
    engine.process(at(7))
    assert engine.balance("anna") == 1
    assert "approval_required" not in names(engine)


def test_proposal(engine: Engine) -> None:
    """A child proposes points, up to a limit."""
    task = add(engine, points_mode=PointsMode.PROPOSAL, max_points=10)
    with error("proposal_required"):
        engine.submit_task(NOW, task.id, "anna")
    with error("proposal_too_high"):
        engine.submit_task(NOW, task.id, "anna", points=11)
    submission = engine.submit_task(NOW, task.id, "anna", points=5)
    engine.approve_submission(NOW, submission.id)
    assert engine.balance("anna") == 5


def test_proposal_start(engine: Engine) -> None:
    """The points of the task count as long as nobody proposes others."""
    proposal = {"points_mode": PointsMode.PROPOSAL, "points": 4}
    task = add(engine, **proposal)
    assert engine.submit_task(NOW, task.id, "anna").proposed_points == 4
    task = add(engine, **proposal)
    assert engine.submit_task(NOW, task.id, "anna", points=6).proposed_points == 6
    task = add(engine, **proposal, max_points=3)
    assert engine.submit_task(NOW, task.id, "anna").proposed_points == 3

    late = add(engine, **proposal, deadline=at(7), on_deadline=OnDeadline.SUBMIT)
    engine.process(at(7))
    [submission] = [s for s in engine.pending_approvals() if s.task_id == late.id]
    engine.approve_submission(at(7), submission.id)
    assert engine.balance("anna") == 4


def test_proposal_rules(engine: Engine) -> None:
    """Without a proposal somebody has to decide on the points."""
    proposal = {"points_mode": PointsMode.PROPOSAL, "deadline": at(7)}
    with error("proposal_not_allowed"):
        engine.submit_task(NOW, add(engine).id, "anna", points=3)

    add(engine, **proposal, on_deadline=OnDeadline.SUBMIT)
    engine.process(at(7))
    [submission] = engine.pending_approvals()
    with error("points_required"):
        engine.approve_submission(at(7), submission.id)
    engine.approve_submission(at(7), submission.id, points=2)
    assert engine.balance("anna") == 2


def test_request_points(engine: Engine) -> None:
    """Points can be requested without a task; parents always decide."""
    submission = engine.request_points(NOW, "anna", "An A in maths", 20)
    assert names(engine) == ["submission_created", "approval_required"]
    engine.approve_submission(NOW, submission.id, points=15)
    assert engine.balance("anna") == 15
    assert engine.data.ledger[0].kind is LedgerKind.REQUEST
    other = engine.request_points(NOW, "anna", "Because", 20)
    engine.reject_submission(NOW, other.id)
    assert engine.balance("anna") == 15


def test_pool(engine: Engine) -> None:
    """First come, first served, up to the limit."""
    first, second, third = (add(engine, child=None) for _ in range(3))
    engine.claim_task(NOW, first.id, "anna")
    with error("task_not_in_pool"):
        engine.claim_task(NOW, first.id, "ben")
    engine.claim_task(NOW, second.id, "anna")
    with error("pool_limit_reached"):
        engine.claim_task(NOW, third.id, "anna")
    engine.submit_task(NOW, second.id, "anna")
    engine.claim_task(NOW, third.id, "anna")

    with error("task_of_other_child"):
        engine.release_task(NOW, first.id, "ben")
    engine.take_events()
    engine.release_task(NOW, first.id, "anna")
    assert first.status is TaskStatus.POOL
    assert first.child_id is None
    [_, event] = engine.take_events()
    assert (event.name, event.data["reason"]) == ("pool_task_available", "released")
    with error("task_not_from_pool"):
        engine.release_task(NOW, add(engine).id, "anna")


def test_pool_claim_timeout(engine: Engine) -> None:
    """A child that doesn't get it done loses the task; rejection restarts."""
    task = add(engine, child=None, claim_timeout=3600)
    engine.claim_task(at(8), task.id, "anna")
    submission = engine.submit_task(at(8, 30), task.id, "anna")
    engine.process(at(10))
    assert task.status is TaskStatus.SUBMITTED
    engine.reject_submission(at(10), submission.id)
    engine.process(at(10, 59))
    assert task.child_id == "anna"
    engine.take_events()
    engine.process(at(11))
    assert task.status is TaskStatus.POOL
    assert engine.take_events()[-1].data["reason"] == "timeout"


def test_pool_time(engine: Engine) -> None:
    """A task nobody took disappears, and nobody is punished."""
    task = add(engine, child=None, mandatory=True, penalty=5, pool_time=3600)
    engine.process(at(7))
    assert task.status is TaskStatus.MISSED
    assert engine.data.ledger == []
    with error("task_finished"):
        engine.update_task(at(8), task.id, {"title": "New"})
    task = engine.update_task(at(8), task.id, {"pool_time": 60})
    assert task.status is TaskStatus.POOL
    assert task.pool_until == at(8, 1)
    for changes in ({"deadline": at(9)}, {"available_from": at(9)}):
        with error("pool_times"):
            add(engine, child=None, **changes)
        with error("pool_times"):
            engine.update_task(at(8), task.id, changes)


def test_pool_second_chance(engine: Engine) -> None:
    """Who let the time pass can't take it again; others can, for a while."""
    task = add(
        engine,
        "Dishes",
        child=None,
        mandatory=True,
        penalty=5,
        pool_time=1800,
        claim_timeout=900,
    )
    engine.claim_task(at(6, 5), task.id, "anna")
    assert task.deadline == at(6, 20)
    engine.take_events()
    # There is less time than usual, so the reminder comes halfway.
    engine.process(at(6, 13))
    assert names(engine) == ["task_due_soon"]
    engine.process(at(6, 20))
    assert task.status is TaskStatus.POOL
    with error("task_lapsed"):
        engine.claim_task(at(6, 21), task.id, "anna")
    engine.claim_task(at(6, 28), task.id, "ben")
    engine.process(at(6, 42))
    assert task.child_id == "ben"
    engine.process(at(6, 43))
    assert task.status is TaskStatus.MISSED
    assert task.child_id is None
    assert engine.data.ledger == []


def test_pool_keeps_what_was_left(engine: Engine) -> None:
    """A deadline becomes the time on the board; a child gets it without one."""
    task = add(engine, deadline=at(8), on_deadline=OnDeadline.SUBMIT)
    engine.assign_task(NOW, task.id, None)
    assert (task.deadline, task.pool_until) == (None, at(8))
    engine.assign_task(NOW, task.id, "ben")
    assert (task.deadline, task.pool_until) == (None, None)

    task = add(engine, child=None, claim_timeout=900)
    engine.claim_task(NOW, task.id, "anna")
    assert engine.update_task(NOW, task.id, {"claim_timeout": 1800}).deadline == at(
        6, 30
    )


def test_update_from_template(engine: Engine) -> None:
    """What is still open gets the values of today."""

    def create(now: datetime, child: str | None = "anna") -> CreateResult:
        return engine.create_task(
            now, template_key="dog", child_id=child, changes={}, refresh=True
        )

    engine.save_template(Template(key="dog", title="Dog", approval=Approval.AUTOMATIC))
    [task] = create(NOW).created
    submission = engine.submit_task(NOW, task.id, "anna")
    engine.reject_submission(NOW, submission.id)
    engine.save_template(Template(key="dog", title="Walk", approval=Approval.AUTOMATIC))
    engine.take_events()
    [same] = create(at(7)).updated
    assert (same.id, same.title) == (task.id, "Walk")
    assert engine.rejections(same) == 1
    assert names(engine) == []
    [same] = create(at(7, days=1)).updated
    assert same.day == date(2026, 12, 8)
    # A new day, a new chance.
    assert engine.rejections(same) == 0
    assert len(create(at(7, days=1), "ben").created) == 1

    # What was handed in is done.
    engine.submit_task(at(8, days=1), same.id, "anna")
    assert len(create(at(9, days=1)).created) == 1

    [pool] = create(NOW, None).created
    assert create(at(7), None).updated[0].id == pool.id
    engine.claim_task(at(7), pool.id, "anna")
    result = create(at(8), None)
    assert result.skipped == [("dog", "already_claimed")]
    assert not result.created


def test_deadline_ends_it(engine: Engine) -> None:
    """Creating the tasks of tomorrow leaves those with a deadline today alone."""
    engine.save_template(Template(key="bag", title="Bag", deadline=time(20)))
    create = partial(
        engine.create_task,
        NOW,
        template_key="bag",
        child_id="anna",
        changes={},
        refresh=True,
    )
    assert create().created
    assert create(day=date(2026, 12, 8)).created
    assert create().updated


def test_update_makes_no_circle(engine: Engine) -> None:
    """Updating can't make tasks wait for each other."""
    engine.save_template(Template(key="a", title="A"))
    engine.save_template(Template(key="b", title="B"))

    def create(key: str, depends_on: list[str]) -> CreateResult:
        return engine.create_task(
            NOW,
            template_key=key,
            child_id="anna",
            changes={"depends_on": depends_on} if depends_on else {},
            refresh=True,
        )

    create("a", [])
    create("b", ["a"])
    with error("circular_dependency"):
        create("a", ["b"])
    engine.save_template(Template(key="a", title="A", depends_on=["b"]))
    assert create("a", []).dropped


def test_assign(engine: Engine) -> None:
    """Parents can move unfinished tasks."""
    task = add(engine)
    engine.assign_task(NOW, task.id, "ben")
    assert task.child_id == "ben"
    engine.assign_task(NOW, task.id, None)
    assert task.status is TaskStatus.POOL
    engine.assign_task(NOW, task.id, "anna")
    assert task.status is TaskStatus.OPEN
    assert not task.from_pool
    add(engine, depends_on=[task.id])
    with error("task_has_dependencies"):
        engine.assign_task(NOW, task.id, "ben")
    engine.submit_task(NOW, task.id, "anna")
    with error("task_not_open"):
        engine.assign_task(NOW, task.id, "ben")


def test_delete_task(engine: Engine) -> None:
    """Deleting frees what depends on the task."""
    first = add(engine, "First", approval=Approval.AUTOMATIC)
    second = add(engine, "Second", depends_on=[first.id])
    assert second.locked
    submission = engine.submit_task(NOW, first.id, "anna")
    engine.delete_task(NOW, first.id)
    assert submission.status is SubmissionStatus.WITHDRAWN
    assert engine.next_due(NOW) is None
    assert not second.locked
    with error("task_not_found"):
        engine.delete_task(NOW, first.id)


def _school_morning(engine: Engine) -> None:
    for key, changes in {
        "wake_up": {"deadline": time(6, 30)},
        "pack": {"depends_on": ["wake_up"], "points": 2},
        "bus": {"depends_on": ["pack"], "deadline": time(7, 30)},
    }.items():
        engine.save_template(Template(key=key, title=key, **changes))
    engine.save_group(
        Group(key="school", name="School", templates=["bus", "pack", "wake_up"])
    )


def test_group(engine: Engine) -> None:
    """A group creates its tasks, linked to each other."""
    _school_morning(engine)
    result = engine.create_group(NOW, group_key="school", child_id="anna")
    bus, pack, wake_up = result.created
    assert bus.depends_on == [pack.id]
    assert pack.depends_on == [wake_up.id]
    assert bus.deadline == at(7, 30)
    assert result.skipped == result.dropped == []

    # A second time they are linked among themselves.
    again = engine.create_group(NOW, group_key="school", child_id="anna")
    assert again.skipped == []
    assert again.created[0].depends_on == [again.created[1].id]
    assert again.created[1].depends_on == [again.created[2].id]


def test_group_later(engine: Engine) -> None:
    """Tasks that are too late are left out, for another day they are not."""
    _school_morning(engine)
    result = engine.create_group(at(7), group_key="school", child_id="anna")
    assert result.skipped == [("wake_up", "deadline_passed")]
    [(task, key)] = result.dropped
    assert (task.template, key) == ("pack", "wake_up")
    tomorrow = TODAY + timedelta(days=1)
    result = engine.create_group(
        at(20), group_key="school", child_id="anna", day=tomorrow
    )
    assert result.created[0].deadline == at(7, 30, days=1)
    assert result.created[0] not in engine.open_tasks("anna", at(20))


def test_group_in_pool(engine: Engine) -> None:
    """Pool tasks can't depend on anything."""
    _school_morning(engine)
    result = engine.create_group(NOW, group_key="school", child_id=None)
    assert all(task.depends_on == [] for task in result.created)
    assert len(result.dropped) == 2


def test_create_from_template(engine: Engine) -> None:
    """Fields can be changed; prerequisites are found by template key."""
    _school_morning(engine)
    engine.create_task(NOW, template_key="wake_up", child_id="anna", changes={})
    [pack] = engine.create_task(
        NOW, template_key="pack", child_id="anna", changes={"points": 7}
    ).created
    assert pack.points == 7
    assert engine.data.tasks[pack.depends_on[0]].template == "wake_up"
    [extra] = engine.create_task(
        NOW,
        template_key=None,
        child_id="anna",
        changes={"title": "Extra", "depends_on": ["pack"]},
    ).created
    assert extra.depends_on == [pack.id]
    [again] = engine.create_task(
        NOW, template_key="pack", child_id="anna", changes={}
    ).created
    assert again.id != pack.id


def test_create_errors(engine: Engine) -> None:
    """Tasks that make no sense are refused."""
    with error("title_required"):
        engine.create_task(NOW, template_key=None, child_id="anna", changes={})
    with error("child_not_found"):
        add(engine, child="nobody")
    with error("deadline_passed"):
        add(engine, deadline=at(5))
    with error("deadline_before_start"):
        add(engine, available_from=at(9), deadline=at(8))
    with error("deadline_required"):
        add(engine, on_deadline=OnDeadline.SUBMIT)


def test_day_and_local_times(engine: Engine) -> None:
    """The day follows from the deadline; times without a zone are local."""
    task = add(engine, deadline=datetime(2026, 12, 9, 0, 30))
    assert task.day == date(2026, 12, 9)
    assert task.deadline == at(0, 30, days=2)


def test_template_rules(engine: Engine) -> None:
    """Templates are checked when they are saved."""
    _school_morning(engine)
    with error("circular_dependency"):
        engine.save_template(
            Template(key="wake_up", title="Wake up", depends_on=["bus"])
        )
    with error("circular_dependency"):
        engine.save_template(Template(key="self", title="Self", depends_on=["self"]))
    with error("template_not_found"):
        engine.save_template(Template(key="new", title="New", depends_on=["nope"]))
    with error("deadline_before_start"):
        engine.save_template(
            Template(key="new", title="New", available_from=time(9), deadline=time(8))
        )
    with error("template_not_found"):
        engine.save_group(Group(key="new", name="New", templates=["nope"]))
    with error("template_in_use"):
        engine.delete_template("bus")
    engine.delete_group("school")
    with error("template_in_use"):
        engine.delete_template("pack")
    engine.delete_template("bus")
    assert "bus" not in engine.data.templates


def test_children(engine: Engine) -> None:
    """Children are added, changed and removed with all their data."""
    child = engine.save_child(None, {"name": "Cleo", "user_id": "u1"})
    engine.save_child(child.id, {"color": "red"})
    assert engine.child(child.id).name == "Cleo"
    with error("user_already_linked"):
        engine.save_child("anna", {"user_id": "u1"})
    with error("name_required"):
        engine.save_child(None, {})
    add(engine, child=child.id)
    engine.request_points(NOW, child.id, "Please", 1)
    engine.add_points(NOW, child.id, 5, "Gift")
    engine.delete_child(child.id)
    assert engine.data.tasks == engine.data.submissions == {}
    assert engine.data.ledger == []


def test_cleanup(engine: Engine) -> None:
    """Old data goes, the balance stays."""
    done = add(engine, points=5, approval=Approval.NONE)
    engine.submit_task(NOW, done.id, "anna")
    waiting = add(engine, "Waiting", deadline=at(7), on_deadline=OnDeadline.SUBMIT)
    engine.process(at(7))
    needed = add(engine, "Needed", approval=Approval.NONE)
    engine.submit_task(NOW, needed.id, "anna")
    add(engine, "Open", depends_on=[needed.id])
    engine.add_points(NOW, "anna", -2, "Broken")

    engine.cleanup(at(6, days=29))
    assert done.id in engine.data.tasks
    engine.cleanup(at(8, days=31))
    assert done.id not in engine.data.tasks
    assert {waiting.id, needed.id} <= engine.data.tasks.keys()
    assert len(engine.data.ledger) == 2
    for days in (400, 401):
        engine.cleanup(at(6, days=days))
        [entry] = engine.data.ledger
        assert entry.kind is LedgerKind.CARRY_OVER
        assert engine.balance("anna") == 3


def test_data_survives_storage(engine: Engine) -> None:
    """What is stored can be read again."""
    _school_morning(engine)
    engine.create_group(NOW, group_key="school", child_id="anna")
    engine.process(at(6, 30))
    engine.request_points(NOW, "anna", "Please", 1)
    engine.add_points(NOW, "anna", 5, "Gift")
    reward = engine.save_reward(
        None, {"title": "Zoo", "price": 2, "script_data": {"a": [1]}}
    )
    engine.buy_reward(NOW, reward.id, "anna")
    stored = engine.data.as_dict()
    assert Data.from_dict(stored) == engine.data

    # Before there was a shop.
    del stored["rewards"], stored["purchases"]
    assert Data.from_dict(stored).rewards == {}


def test_forget_purchases(engine: Engine) -> None:
    """Purchases are kept until they are settled, and some time longer."""
    engine.add_points(NOW, "anna", 5, "Gift")
    reward = engine.save_reward(None, {"title": "Zoo", "price": 2})
    waiting = engine.buy_reward(NOW, reward.id, "anna")
    done = engine.buy_reward(NOW, reward.id, "anna")
    engine.redeem_purchase(NOW, done.id)
    engine.cleanup(at(6, days=29))
    assert len(engine.data.purchases) == 2
    engine.cleanup(at(6, days=31))
    assert list(engine.data.purchases) == [waiting.id]


def test_final_rejection(engine: Engine) -> None:
    """Without a second try the task is missed, even before its deadline."""
    task = add(engine, mandatory=True, penalty=2, points=5, deadline=at(18))
    submission = engine.submit_task(NOW, task.id, "anna")
    engine.approve_submission(NOW, submission.id)
    engine.reject_submission(NOW, submission.id, final=True)
    assert task.status is TaskStatus.MISSED
    assert engine.balance("anna") == -2


def test_rejected_request_can_be_done_again(engine: Engine) -> None:
    """A request comes back as a task, unless it's rejected for good."""
    request = engine.request_points(NOW, "anna", "Cooked", 4)
    engine.reject_submission(NOW, request.id, reason="And the dishes?")
    [task] = engine.open_tasks("anna", NOW)
    assert (task.title, task.points, task.points_mode) == (
        "Cooked",
        4,
        PointsMode.PROPOSAL,
    )
    again = engine.submit_task(NOW, task.id, "anna", points=3)
    engine.approve_submission(NOW, again.id)
    assert engine.balance("anna") == 3

    # The same goes for one that was approved by mistake.
    request = engine.request_points(NOW, "anna", "Sang", 2)
    engine.approve_submission(NOW, request.id)
    engine.reject_submission(NOW, request.id, new_deadline=at(18))
    [task] = engine.open_tasks("anna", NOW)
    assert task.deadline == at(18)
    assert engine.balance("anna") == 3

    engine.delete_task(NOW, task.id)
    request = engine.request_points(NOW, "anna", "Slept", 9)
    engine.reject_submission(NOW, request.id, final=True)
    assert engine.open_tasks("anna", NOW) == []
