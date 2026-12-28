"""The rules of Kinderarbeit. Nothing in here depends on Home Assistant.

Every change goes through an ``Engine`` method that gets the current time,
checks everything first, then changes the data and collects events. The
manager stores the data, fires the events and calls ``process`` when
``next_due`` is reached.
"""

from collections.abc import Callable, Iterable
from dataclasses import dataclass, field, replace
from datetime import UTC, date, datetime, time, timedelta, tzinfo
from functools import partial
from typing import Any

from .model import (
    FINISHED,
    SPEC_FIELDS,
    Approval,
    Child,
    Data,
    Group,
    LedgerEntry,
    LedgerKind,
    OnDeadline,
    PointsMode,
    Purchase,
    PurchaseStatus,
    Reward,
    Submission,
    SubmissionStatus,
    Task,
    TaskStatus,
    Template,
)

KEEP_FINISHED = timedelta(days=30)
KEEP_LEDGER = timedelta(days=365)

_COUNTS = (SubmissionStatus.PENDING, SubmissionStatus.APPROVED)


class EngineError(Exception):
    """A request that breaks a rule; the key is also the translation key."""

    def __init__(self, key: str, **placeholders: str) -> None:
        """Initialize the error."""
        super().__init__(key)
        self.key = key
        self.placeholders = placeholders


@dataclass(frozen=True, slots=True)
class EngineEvent:
    """Something that happened."""

    name: str
    child_id: str | None
    data: dict[str, Any]


@dataclass(slots=True)
class CreateResult:
    """What came out of creating tasks from a template or group."""

    created: list[Task] = field(default_factory=list)
    # Template key and why there is no new task for it.
    skipped: list[tuple[str, str]] = field(default_factory=list)
    # Task and the template key of a prerequisite that doesn't exist that day.
    dropped: list[tuple[Task, str]] = field(default_factory=list)


class Engine:
    """Applies the rules to the data."""

    def __init__(
        self,
        data: Data,
        *,
        tz: tzinfo,
        new_id: Callable[[], str],
        pool_limit: int,
        reminder: timedelta,
        photo_keep: timedelta = timedelta(days=7),
    ) -> None:
        """Initialize the engine."""
        self.data = data
        self.tz = tz
        # Who makes the next changes: a user, an automation, or the time.
        self.actor: str | None = None
        self._new_id = new_id
        self._pool_limit = pool_limit
        # How long before the deadline a child is reminded; zero means never.
        self._reminder = reminder
        self._photo_keep = photo_keep
        self._events: list[EngineEvent] = []

    def take_events(self) -> list[EngineEvent]:
        """Return the events since the last call."""
        events, self._events = self._events, []
        return events

    # Lookups

    def child(self, child_id: str) -> Child:
        """Return a child."""
        return self._get(self.data.children, child_id, "child_not_found")

    def template(self, key: str) -> Template:
        """Return a template."""
        return self._get(self.data.templates, key, "template_not_found")

    def group(self, key: str) -> Group:
        """Return a group."""
        return self._get(self.data.groups, key, "group_not_found")

    def task(self, task_id: str) -> Task:
        """Return a task."""
        return self._get(self.data.tasks, task_id, "task_not_found")

    def submission(self, submission_id: str) -> Submission:
        """Return a submission."""
        return self._get(self.data.submissions, submission_id, "submission_not_found")

    def reward(self, reward_id: str) -> Reward:
        """Return a reward."""
        return self._get(self.data.rewards, reward_id, "reward_not_found")

    def purchase(self, purchase_id: str) -> Purchase:
        """Return a purchase."""
        return self._get(self.data.purchases, purchase_id, "purchase_not_found")

    @staticmethod
    def _get[T](items: dict[str, T], key: str, error: str) -> T:
        if (item := items.get(key)) is None:
            raise EngineError(error, id=key)
        return item

    def balance(self, child_id: str) -> int:
        """Return the points of a child."""
        return sum(e.points for e in self.data.ledger if e.child_id == child_id)

    def day(self, now: datetime) -> date:
        """Return the local day."""
        return now.astimezone(self.tz).date()

    def is_fulfilled(self, task: Task) -> bool:
        """Return if the task counts as done for tasks that depend on it."""
        if task.repeatable:
            return any(s.status in _COUNTS for s in self._submissions_of(task))
        return task.status in (TaskStatus.SUBMITTED, TaskStatus.APPROVED)

    def missing_dependencies(self, task: Task) -> list[Task]:
        """Return the prerequisites that aren't done yet."""
        return [
            dependency
            for task_id in task.depends_on
            if (dependency := self.data.tasks.get(task_id)) is not None
            and not self.is_fulfilled(dependency)
        ]

    def lock_reason(self, task: Task, now: datetime) -> str | None:
        """Return why an unfinished task can't be done right now."""
        if task.status is TaskStatus.MISSED:
            return "missed"
        if task.available_from is not None and now < task.available_from:
            return "not_yet_available"
        if self.missing_dependencies(task):
            return "dependencies"
        return None

    def open_tasks(self, child_id: str, now: datetime) -> list[Task]:
        """Return what a child still has to do up to today."""
        return [
            task
            for task in self.data.tasks.values()
            if task.child_id == child_id
            and task.status is TaskStatus.OPEN
            and task.day <= self.day(now)
        ]

    def missed_today(self, child_id: str, now: datetime) -> list[Task]:
        """Return the mandatory tasks a child missed today."""
        return [
            task
            for task in self.data.tasks.values()
            if task.child_id == child_id
            and task.mandatory
            and task.status is TaskStatus.MISSED
            and task.finished_at is not None
            and self.day(task.finished_at) == self.day(now)
        ]

    def mandatory_done(self, child_id: str, now: datetime) -> bool:
        """Return if a child has done everything mandatory up to today."""
        return not self.missed_today(child_id, now) and all(
            self.is_fulfilled(task)
            for task in self.open_tasks(child_id, now)
            if task.mandatory
        )

    def pool_tasks(self) -> list[Task]:
        """Return the tasks up for grabs."""
        return [t for t in self.data.tasks.values() if t.status is TaskStatus.POOL]

    def pending_approvals(self) -> list[Submission]:
        """Return what can be approved; first what only parents decide on."""
        pending = (
            s
            for s in self.data.submissions.values()
            if s.status is SubmissionStatus.PENDING
        )
        return sorted(pending, key=lambda submission: not submission.escalated)

    def rewards_for(self, child_id: str) -> list[Reward]:
        """Return what a child can buy, cheapest first."""
        return sorted(
            (r for r in self.data.rewards.values() if child_id in r.children),
            key=lambda reward: reward.price,
        )

    def waiting_purchases(self, child_id: str | None = None) -> list[Purchase]:
        """Return the purchases a parent still has to do something about."""
        return [
            purchase
            for purchase in self.data.purchases.values()
            if purchase.status in (PurchaseStatus.PENDING, PurchaseStatus.OPEN)
            and child_id in (None, purchase.child_id)
        ]

    def _submissions_of(self, task: Task) -> list[Submission]:
        return [s for s in self.data.submissions.values() if s.task_id == task.id]

    # Children, templates and groups

    def save_child(self, child_id: str | None, changes: dict[str, Any]) -> Child:
        """Add a child, or change the given fields of one."""
        user_id = changes.get("user_id")
        if user_id is not None and any(
            c.user_id == user_id and c.id != child_id
            for c in self.data.children.values()
        ):
            raise EngineError("user_already_linked")
        if child_id is None:
            if "name" not in changes:
                raise EngineError("name_required")
            child = Child(id=self._new_id(), **changes)
        else:
            child = replace(self.child(child_id), **changes)
        self.data.children[child.id] = child
        return child

    def delete_child(self, child_id: str) -> None:
        """Remove a child with everything that belongs to it."""
        self.child(child_id)
        data = self.data
        data.tasks = {k: t for k, t in data.tasks.items() if t.child_id != child_id}
        data.submissions = {
            k: s for k, s in data.submissions.items() if s.child_id != child_id
        }
        data.ledger = [e for e in data.ledger if e.child_id != child_id]
        data.purchases = {
            k: p for k, p in data.purchases.items() if p.child_id != child_id
        }
        for reward in data.rewards.values():
            if child_id in reward.children:
                reward.children.remove(child_id)
        del data.children[child_id]

    def save_template(self, template: Template) -> None:
        """Add or replace a template."""
        _check_spec(template)
        if (
            template.available_from is not None
            and template.deadline is not None
            and template.available_from >= template.deadline
        ):
            raise EngineError("deadline_before_start")
        for key in template.depends_on:
            if key != template.key:
                self.template(key)
        self._check_cycle(
            template.key,
            template.depends_on,
            lambda key: self.data.templates[key].depends_on,
        )
        self.data.templates[template.key] = template

    def delete_template(self, key: str) -> None:
        """Remove a template nothing refers to."""
        self.template(key)
        users = [g.name for g in self.data.groups.values() if key in g.templates]
        users += [t.title for t in self.data.templates.values() if key in t.depends_on]
        if users:
            raise EngineError("template_in_use", users=", ".join(users))
        del self.data.templates[key]

    def save_group(self, group: Group) -> None:
        """Add or replace a group."""
        for key in group.templates:
            self.template(key)
        self.data.groups[group.key] = group

    def delete_group(self, key: str) -> None:
        """Remove a group; its templates stay."""
        self.group(key)
        del self.data.groups[key]

    def save_reward(self, reward_id: str | None, changes: dict[str, Any]) -> Reward:
        """Add a reward, or change the given fields of one."""
        if reward_id is None:
            if "title" not in changes or "price" not in changes:
                raise EngineError("reward_incomplete")
            # Without a choice it's for everyone.
            values = {"children": list(self.data.children), **changes}
            reward = Reward(id=self._new_id(), **values)
        else:
            reward = self.reward(reward_id)
            if changes.get("script", reward.script) != reward.script:
                # The values were for another script.
                changes = {"script_data": {}, **changes}
            reward = replace(reward, **changes)
        self.data.rewards[reward.id] = reward
        return reward

    def delete_reward(self, reward_id: str) -> None:
        """Remove a reward; what was bought stays."""
        self.reward(reward_id)
        del self.data.rewards[reward_id]

    @staticmethod
    def _check_cycle(
        start: str,
        depends_on: Iterable[str],
        dependencies_of: Callable[[str], list[str]],
    ) -> None:
        todo, seen = list(depends_on), set[str]()
        while todo:
            key = todo.pop()
            if key == start:
                raise EngineError("circular_dependency")
            if key not in seen:
                seen.add(key)
                todo.extend(dependencies_of(key))

    # Creating and changing tasks

    def create_task(
        self,
        now: datetime,
        *,
        template_key: str | None,
        child_id: str | None,
        day: date | None = None,
        changes: dict[str, Any],
        time_shift: timedelta = timedelta(),
        allow_duplicate: bool = False,
        notify: bool = True,
    ) -> CreateResult:
        """Create a task, from a template or from scratch.

        ``changes`` holds fields of the task. A plain time for
        ``available_from`` or ``deadline`` means that time on ``day``.
        ``time_shift`` moves both. Without ``notify`` children aren't told.
        """
        result = CreateResult()
        explicit = changes.get("depends_on")
        task = self._new_task(
            now, template_key, child_id, day, changes, shift=time_shift
        )
        if task.template and not allow_duplicate and self._exists(task):
            result.skipped.append((task.template, "exists"))
            return result
        if explicit is not None:
            task.depends_on = self._resolve(task, explicit)
        self._add_tasks(now, [task], result, resolve=explicit is None, notify=notify)
        return result

    def create_group(
        self,
        now: datetime,
        *,
        group_key: str,
        child_id: str | None,
        day: date | None = None,
        time_shift: timedelta = timedelta(),
        allow_duplicate: bool = False,
        notify: bool = True,
    ) -> CreateResult:
        """Create the tasks of a group that make sense right now."""
        result = CreateResult()
        tasks: list[Task] = []
        for key in self.group(group_key).templates:
            try:
                task = self._new_task(now, key, child_id, day, {}, shift=time_shift)
            except EngineError as err:
                if err.key != "deadline_passed":
                    raise
                result.skipped.append((key, "deadline_passed"))
                continue
            if not allow_duplicate and self._exists(task):
                result.skipped.append((key, "exists"))
            else:
                tasks.append(task)
        self._add_tasks(now, tasks, result, resolve=True, notify=notify)
        return result

    def _new_task(
        self,
        now: datetime,
        template_key: str | None,
        child_id: str | None,
        day: date | None,
        changes: dict[str, Any],
        *,
        shift: timedelta,
    ) -> Task:
        if child_id is not None:
            self.child(child_id)
        values: dict[str, Any] = {}
        if template_key is not None:
            template = self.template(template_key)
            values = {name: getattr(template, name) for name in SPEC_FIELDS}
            values["available_from"] = template.available_from
            values["deadline"] = template.deadline
            if changes.get("script", template.script) != template.script:
                # The values were for another script.
                values["script_data"] = {}
        values |= {k: v for k, v in changes.items() if k != "depends_on"}
        if "title" not in values:
            raise EngineError("title_required")

        if day is None:
            day = next(
                (
                    self.day(self.as_utc(value))
                    for name in ("deadline", "available_from")
                    if isinstance(value := values.get(name), datetime)
                ),
                self.day(now),
            )
        for name in ("available_from", "deadline"):
            at = self._at(day, values.get(name))
            values[name] = at and at + shift
        task = Task(
            id=self._new_id(),
            status=TaskStatus.POOL if child_id is None else TaskStatus.OPEN,
            day=day,
            created_at=now,
            template=template_key,
            child_id=child_id,
            from_pool=child_id is None,
            **values,
        )
        _check_spec(task)
        _check_task(task, now)
        return task

    def _at(self, day: date, value: datetime | time | None) -> datetime | None:
        if value is None:
            return None
        if isinstance(value, time):
            value = datetime.combine(day, value)
        return self.as_utc(value)

    def as_utc(self, value: datetime) -> datetime:
        """Return the time in UTC; without a time zone it is a local time."""
        if value.tzinfo is None:
            value = value.replace(tzinfo=self.tz)
        return value.astimezone(UTC)

    def _exists(self, new: Task) -> bool:
        return any(
            task.template == new.template
            and task.day == new.day
            and (
                task.from_pool
                if new.child_id is None
                else task.child_id == new.child_id and not task.from_pool
            )
            for task in self.data.tasks.values()
        )

    def _resolve(self, task: Task, dependencies: Iterable[str]) -> list[str]:
        """Turn task ids and template keys into ids of tasks of the same child."""
        ids: list[str] = []
        for name in dependencies:
            found = self.data.tasks.get(name) or self._find(task, name)
            if found is None:
                raise EngineError("dependency_not_found", id=name)
            if task.child_id is None or found.child_id != task.child_id:
                raise EngineError("dependency_other_child")
            ids.append(found.id)
        return list(dict.fromkeys(ids))

    def _find(self, task: Task, template_key: str) -> Task | None:
        """Return the newest task from a template for the same child and day."""
        return next(
            (
                other
                for other in reversed(self.data.tasks.values())
                if other.template == template_key
                and other.child_id == task.child_id
                and other.day == task.day
                and other.id != task.id
            ),
            None,
        )

    def _add_tasks(
        self,
        now: datetime,
        tasks: list[Task],
        result: CreateResult,
        *,
        resolve: bool,
        notify: bool = True,
    ) -> None:
        for task in tasks:
            self.data.tasks[task.id] = task
        for task in tasks:
            if not resolve or task.template is None:
                continue
            for key in self.data.templates[task.template].depends_on:
                # A pool task has no child yet, so it can't depend on anything.
                found = self._find(task, key) if task.child_id else None
                if found is None:
                    result.dropped.append((task, key))
                else:
                    task.depends_on.append(found.id)
        for task in tasks:
            task.locked = self.lock_reason(task, now) is not None
            self._plan_reminder(task, now)
            result.created.append(task)
            self._task_event("task_created", task, notify=notify)
            if task.status is TaskStatus.POOL:
                self._task_event(
                    "pool_task_available", task, reason="new", notify=notify
                )

    def update_task(self, now: datetime, task_id: str, changes: dict[str, Any]) -> Task:
        """Change a task. A new deadline brings a missed task back."""
        task = self.task(task_id)
        if task.status is TaskStatus.APPROVED:
            raise EngineError("task_finished", title=task.title)
        values = dict(changes)
        if values.get("script", task.script) != task.script:
            # The values were for another script.
            values.setdefault("script_data", {})
        for name in ("available_from", "deadline"):
            if name in values:
                values[name] = self._at(task.day, values[name])
        reopen = task.status is TaskStatus.MISSED
        if reopen and values.get("deadline") is None:
            raise EngineError("task_finished", title=task.title)
        if "depends_on" in values:
            values["depends_on"] = self._resolve(task, values["depends_on"])
            self._check_cycle(
                task.id,
                values["depends_on"],
                lambda key: (
                    self.data.tasks[key].depends_on if key in self.data.tasks else []
                ),
            )
        changed = replace(task, **values)
        _check_spec(changed)
        if reopen or "deadline" in values or "available_from" in values:
            _check_task(changed, now)
            self._plan_reminder(changed, now)
        self.data.tasks[task.id] = changed
        if reopen:
            self._reverse_penalty(changed, now)
            changed.claimed_at = now if changed.from_pool else None
            self._set_status(
                changed,
                TaskStatus.OPEN if changed.child_id else TaskStatus.POOL,
                now,
                reason="reopened",
            )
        self._refresh_locks(now)
        return changed

    def delete_task(self, now: datetime, task_id: str) -> None:
        """Remove a task. Points that were booked for it stay."""
        task = self.task(task_id)
        for submission in self._submissions_of(task):
            if submission.status is SubmissionStatus.PENDING:
                submission.status = SubmissionStatus.WITHDRAWN
        del self.data.tasks[task_id]
        for other in self.data.tasks.values():
            if task_id in other.depends_on:
                other.depends_on.remove(task_id)
        self._task_event("task_deleted", task)
        self._refresh_locks(now)

    def assign_task(
        self,
        now: datetime,
        task_id: str,
        child_id: str | None,
        *,
        notify: bool = True,
    ) -> Task:
        """Give an unfinished task to a child, or put it into the pool."""
        task = self.task(task_id)
        if child_id is not None:
            self.child(child_id)
        if task.status not in (TaskStatus.OPEN, TaskStatus.POOL):
            raise EngineError("task_not_open", title=task.title)
        if task.depends_on or any(
            task.id in other.depends_on for other in self.data.tasks.values()
        ):
            raise EngineError("task_has_dependencies", title=task.title)
        if child_id is None:
            _check_spec(task, pool=True)
            self._to_pool(task, now, "released", notify=notify)
        else:
            task.child_id = child_id
            task.from_pool = False
            task.claimed_at = None
            self._set_status(
                task, TaskStatus.OPEN, now, reason="assigned", force=True, notify=notify
            )
        self._refresh_locks(now)
        return task

    # What children do

    def claim_task(self, now: datetime, task_id: str, child_id: str) -> Task:
        """Take a task from the pool."""
        task = self.task(task_id)
        self.child(child_id)
        if task.status is not TaskStatus.POOL:
            raise EngineError("task_not_in_pool", title=task.title)
        held = sum(
            1
            for other in self.data.tasks.values()
            if other.child_id == child_id
            and other.from_pool
            and other.status is TaskStatus.OPEN
        )
        if held >= self._pool_limit:
            raise EngineError("pool_limit_reached", limit=str(self._pool_limit))
        task.child_id = child_id
        task.claimed_at = now
        self._set_status(task, TaskStatus.OPEN, now, reason="claimed")
        self._refresh_locks(now)
        return task

    def release_task(self, now: datetime, task_id: str, child_id: str) -> Task:
        """Give a task back to the pool."""
        task = self._own_open_task(task_id, child_id)
        if not task.from_pool:
            raise EngineError("task_not_from_pool", title=task.title)
        self._to_pool(task, now, "released")
        return task

    def submit_task(
        self,
        now: datetime,
        task_id: str,
        child_id: str,
        *,
        text: str | None = None,
        points: int | None = None,
        photo: str | None = None,
    ) -> Submission:
        """Hand in a task."""
        task = self._own_open_task(task_id, child_id)
        if task.deadline is not None and task.deadline <= now:
            raise EngineError("deadline_passed", title=task.title)
        if task.info:
            raise EngineError("task_info", title=task.title)
        if self.lock_reason(task, now) is not None:
            raise EngineError("task_locked", title=task.title)
        if task.points_mode is PointsMode.PROPOSAL:
            if points is None:
                raise EngineError("proposal_required")
            if task.max_points is not None and points > task.max_points:
                raise EngineError("proposal_too_high", max=str(task.max_points))
        elif points is not None:
            raise EngineError("proposal_not_allowed")
        if task.photo and photo is None:
            raise EngineError("photo_required", title=task.title)
        submission = self._submit(
            task, now, task.approval, text=text, points=points, photo=photo
        )
        self._refresh_locks(now)
        return submission

    def request_points(
        self,
        now: datetime,
        child_id: str,
        text: str,
        points: int,
        photo: str | None = None,
    ) -> Submission:
        """Ask for points without a task."""
        self.child(child_id)
        submission = Submission(
            id=self._new_id(),
            child_id=child_id,
            title=text,
            text=text,
            photo=photo,
            proposed_points=points,
            created_at=now,
            actor=self.actor,
        )
        self.data.submissions[submission.id] = submission
        self._submission_event("submission_created", submission)
        self._escalate(submission)
        return submission

    def _own_open_task(self, task_id: str, child_id: str) -> Task:
        task = self.task(task_id)
        self.child(child_id)
        if task.child_id != child_id:
            raise EngineError("task_of_other_child", title=task.title)
        if task.status is not TaskStatus.OPEN:
            raise EngineError("task_not_open", title=task.title)
        return task

    def _submit(
        self,
        task: Task,
        now: datetime,
        approval: Approval,
        *,
        text: str | None = None,
        points: int | None = None,
        photo: str | None = None,
        automatic: bool = False,
    ) -> Submission:
        assert task.child_id is not None
        submission = Submission(
            id=self._new_id(),
            child_id=task.child_id,
            title=task.title,
            created_at=now,
            task_id=task.id,
            text=text,
            photo=photo,
            proposed_points=points,
            automatic=automatic,
            actor=self.actor,
        )
        self.data.submissions[submission.id] = submission
        if not task.repeatable:
            self._set_status(
                task,
                TaskStatus.SUBMITTED,
                now,
                reason="deadline" if automatic else None,
            )
        # Whoever fails too often has to convince the parents.
        enough = (
            task.max_rejections is not None
            and self.rejections(task) >= task.max_rejections
        )
        checked = approval is Approval.AUTOMATIC and not enough
        self._submission_event(
            "submission_created",
            submission,
            run_check=checked and task.script is not None,
        )
        if approval is Approval.NONE:
            self._approve(
                submission,
                now,
                self.default_points(submission) or 0,
                instant=not automatic,
            )
        elif not checked:
            self._escalate(submission)
        return submission

    def rejections(self, task: Task) -> int:
        """Return how often it was rejected without asking the parents."""
        return sum(
            submission.status is SubmissionStatus.REJECTED and not submission.escalated
            for submission in self._submissions_of(task)
        )

    # Reviewing

    def approve_submission(
        self,
        now: datetime,
        submission_id: str,
        *,
        points: int | None = None,
        reason: str | None = None,
    ) -> Submission:
        """Approve a submission, with other points if given."""
        submission = self._pending(submission_id)
        if points is None:
            points = self.default_points(submission)
        if points is None:
            raise EngineError("points_required")
        self._approve(submission, now, points, reason)
        self._refresh_locks(now)
        return submission

    def reject_submission(
        self,
        now: datetime,
        submission_id: str,
        *,
        reason: str | None = None,
        new_deadline: datetime | None = None,
        final: bool = False,
    ) -> Submission:
        """Reject a submission, or take back an approval.

        The task is open again, or missed if its deadline has passed and there
        is no new one. The same goes for everything that depends on it.
        With ``final`` the child gets no second try: the task is missed.

        A request for points becomes a task, so the child can try again, too.
        """
        submission = self.submission(submission_id)
        if submission.status not in _COUNTS:
            raise EngineError("submission_already_reviewed")
        if new_deadline is not None:
            new_deadline = self.as_utc(new_deadline)
            if new_deadline <= now:
                raise EngineError("deadline_passed", title=submission.title)
        self._reverse(submission, now, reason)
        submission.status = SubmissionStatus.REJECTED
        submission.reason = reason
        submission.reviewed_at = now
        submission.actor = self.actor
        self._submission_event("submission_reviewed", submission, instant=False)
        if submission.task_id is None:
            if not final:
                self._request_to_task(submission, now, new_deadline)
            return submission
        task = self.data.tasks.get(submission.task_id)
        if task is not None and not self._still_fulfilled(task):
            if new_deadline is not None and not final:
                task.deadline = new_deadline
            self._undo(task, now, new_deadline, "rejected", final=final)
        self._refresh_locks(now)
        return submission

    def _request_to_task(
        self, submission: Submission, now: datetime, deadline: datetime | None
    ) -> None:
        task = Task(
            id=self._new_id(),
            title=submission.title,
            icon="mdi:hand-heart",
            points=submission.proposed_points or 0,
            points_mode=PointsMode.PROPOSAL,
            status=TaskStatus.OPEN,
            day=self.day(now),
            created_at=now,
            child_id=submission.child_id,
            deadline=deadline,
            extra=True,
        )
        submission.task_id = task.id
        self._add_tasks(now, [task], CreateResult(), resolve=False)

    def _still_fulfilled(self, task: Task) -> bool:
        # Without repeats, the rejected submission was the only one that counted.
        return task.repeatable and self.is_fulfilled(task)

    def escalate_submission(self, submission_id: str) -> Submission:
        """Ask the parents, because the automation can't decide."""
        submission = self._pending(submission_id)
        if not submission.escalated:
            self._escalate(submission)
        return submission

    def _pending(self, submission_id: str) -> Submission:
        submission = self.submission(submission_id)
        if submission.status is not SubmissionStatus.PENDING:
            raise EngineError("submission_already_reviewed")
        return submission

    def default_points(self, submission: Submission) -> int | None:
        """Return the points an approval gives unless a parent changes them."""
        if submission.proposed_points is not None:
            return submission.proposed_points
        task = self.data.tasks.get(submission.task_id or "")
        if task is None or task.points_mode is PointsMode.PROPOSAL:
            return None
        return task.points

    def _escalate(self, submission: Submission) -> None:
        submission.escalated = True
        task = self.data.tasks.get(submission.task_id or "")
        self._submission_event(
            "approval_required",
            submission,
            rejections=self.rejections(task) if task else 0,
        )

    def _approve(
        self,
        submission: Submission,
        now: datetime,
        points: int,
        reason: str | None = None,
        *,
        instant: bool = False,
    ) -> None:
        submission.status = SubmissionStatus.APPROVED
        submission.points = points
        submission.reason = reason
        submission.reviewed_at = now
        submission.actor = self.actor
        self._submission_event("submission_reviewed", submission, instant=instant)
        task = self.data.tasks.get(submission.task_id or "")
        self._book(
            submission.child_id,
            points,
            LedgerKind.REQUEST if submission.task_id is None else LedgerKind.TASK,
            now,
            reason=submission.title,
            task_id=submission.task_id,
            submission_id=submission.id,
            instant=instant,
        )
        if task is not None and not task.repeatable:
            self._set_status(task, TaskStatus.APPROVED, now)

    def _reverse(
        self, submission: Submission, now: datetime, reason: str | None
    ) -> None:
        """Take back the points of an approved submission."""
        if submission.status is SubmissionStatus.APPROVED and submission.points:
            self._book(
                submission.child_id,
                -submission.points,
                LedgerKind.REVERSAL,
                now,
                reason=reason or submission.title,
                task_id=submission.task_id,
                submission_id=submission.id,
            )

    def _undo(
        self,
        task: Task,
        now: datetime,
        new_deadline: datetime | None,
        reason: str,
        *,
        final: bool = False,
    ) -> None:
        """Open a task that no longer counts as done, and all that depend on it."""
        if final:
            # A repeatable task that is still open can be done again anyway.
            if task.status not in (TaskStatus.OPEN, TaskStatus.MISSED):
                self._miss(task, now, reason)
        elif task.deadline is not None and task.deadline <= now:
            if new_deadline is not None:
                task.deadline = new_deadline
            elif task.status is not TaskStatus.MISSED:
                self._miss(task, now, reason)
        if (
            not final
            and (task.deadline is None or task.deadline > now)
            and task.status is not TaskStatus.OPEN
        ):
            task.claimed_at = now if task.from_pool else None
            self._set_status(task, TaskStatus.OPEN, now, reason=reason)
        for other in list(self.data.tasks.values()):
            if task.id not in other.depends_on or not self.is_fulfilled(other):
                continue
            for submission in self._submissions_of(other):
                if submission.status in _COUNTS:
                    self._reverse(submission, now, None)
                    submission.status = SubmissionStatus.WITHDRAWN
            self._undo(other, now, new_deadline, "dependency_rejected")

    # Shop

    def buy_reward(self, now: datetime, reward_id: str, child_id: str) -> Purchase:
        """Pay for a reward, and get it unless a parent has to agree."""
        reward = self.reward(reward_id)
        self.child(child_id)
        if child_id not in reward.children:
            raise EngineError("reward_not_for_child", title=reward.title)
        missing = reward.price - self.balance(child_id)
        if missing > 0:
            raise EngineError(
                "not_enough_points", title=reward.title, missing=str(missing)
            )
        purchase = Purchase(
            id=self._new_id(),
            child_id=child_id,
            reward_id=reward.id,
            title=reward.title,
            price=reward.price,
            icon=reward.icon,
            script=reward.script,
            script_data=reward.script_data,
            status=PurchaseStatus.PENDING,
            created_at=now,
        )
        self.data.purchases[purchase.id] = purchase
        self._book(
            child_id,
            -purchase.price,
            LedgerKind.PURCHASE,
            now,
            reason=purchase.title,
            purchase_id=purchase.id,
        )
        run = not reward.approval and self._hand_over(purchase, now)
        self._purchase_event("reward_bought", purchase, run_script=run)
        return purchase

    def approve_purchase(self, now: datetime, purchase_id: str) -> Purchase:
        """Agree to a purchase."""
        purchase = self.purchase(purchase_id)
        if purchase.status is not PurchaseStatus.PENDING:
            raise EngineError("purchase_already_decided")
        run = self._hand_over(purchase, now)
        self._purchase_changed(purchase, PurchaseStatus.PENDING, run_script=run)
        return purchase

    def redeem_purchase(self, now: datetime, purchase_id: str) -> Purchase:
        """Note that a parent handed the reward over."""
        purchase = self.purchase(purchase_id)
        if purchase.status is not PurchaseStatus.OPEN:
            raise EngineError("purchase_not_open")
        purchase.status = PurchaseStatus.DONE
        purchase.finished_at = now
        self._purchase_changed(purchase, PurchaseStatus.OPEN)
        return purchase

    def refund_purchase(
        self, now: datetime, purchase_id: str, *, reason: str | None = None
    ) -> Purchase:
        """Refuse or take back a purchase; the child gets the points back."""
        purchase = self.purchase(purchase_id)
        old = purchase.status
        if old is PurchaseStatus.REFUNDED:
            raise EngineError("purchase_already_refunded")
        purchase.status = PurchaseStatus.REFUNDED
        purchase.finished_at = now
        self._book(
            purchase.child_id,
            purchase.price,
            LedgerKind.REFUND,
            now,
            reason=reason or purchase.title,
            purchase_id=purchase.id,
        )
        self._purchase_changed(purchase, old, reason=reason)
        return purchase

    def fail_purchase(self, purchase_id: str) -> None:
        """Leave it to a parent, because the script didn't work."""
        purchase = self.data.purchases.get(purchase_id)
        # The script may have refunded it already.
        if purchase is None or purchase.status is not PurchaseStatus.DONE:
            return
        purchase.status = PurchaseStatus.OPEN
        purchase.finished_at = None
        purchase.failed = True
        self._purchase_changed(purchase, PurchaseStatus.DONE)

    @staticmethod
    def _hand_over(purchase: Purchase, now: datetime) -> bool:
        """Return if a script has to do it now; otherwise a parent has to."""
        if purchase.script is None:
            purchase.status = PurchaseStatus.OPEN
            return False
        purchase.status = PurchaseStatus.DONE
        purchase.finished_at = now
        return True

    def _purchase_changed(
        self,
        purchase: Purchase,
        old: PurchaseStatus,
        *,
        reason: str | None = None,
        run_script: bool = False,
    ) -> None:
        self._purchase_event(
            "purchase_changed",
            purchase,
            old_status=old.value,
            reason=reason,
            run_script=run_script,
        )

    def _purchase_event(self, name: str, purchase: Purchase, **extra: Any) -> None:
        self._events.append(
            EngineEvent(
                name,
                purchase.child_id,
                {
                    "purchase_id": purchase.id,
                    "reward_id": purchase.reward_id,
                    "title": purchase.title,
                    "price": purchase.price,
                    "status": purchase.status.value,
                    "failed": purchase.failed,
                    **extra,
                },
            )
        )

    # Points

    def add_points(
        self, now: datetime, child_id: str, points: int, reason: str
    ) -> None:
        """Book points by hand; a negative number takes points away."""
        self.child(child_id)
        self._book(child_id, points, LedgerKind.MANUAL, now, reason=reason)

    def _book(
        self,
        child_id: str,
        points: int,
        kind: LedgerKind,
        now: datetime,
        *,
        reason: str | None = None,
        task_id: str | None = None,
        submission_id: str | None = None,
        purchase_id: str | None = None,
        instant: bool = False,
    ) -> None:
        if points == 0:
            return
        self.data.ledger.append(
            LedgerEntry(
                id=self._new_id(),
                child_id=child_id,
                points=points,
                kind=kind,
                created_at=now,
                reason=reason,
                task_id=task_id,
                submission_id=submission_id,
                purchase_id=purchase_id,
                actor=self.actor,
            )
        )
        self._events.append(
            EngineEvent(
                "points_changed",
                child_id,
                {
                    "points": points,
                    "balance": self.balance(child_id),
                    "kind": kind.value,
                    "reason": reason,
                    "task_id": task_id,
                    "submission_id": submission_id,
                    "purchase_id": purchase_id,
                    # Booked the moment the child handed it in.
                    "instant": instant,
                },
            )
        )

    def _miss(self, task: Task, now: datetime, reason: str) -> None:
        self._set_status(task, TaskStatus.MISSED, now, reason=reason)
        if task.child_id is not None and task.mandatory:
            self._book(
                task.child_id,
                -task.penalty,
                LedgerKind.PENALTY,
                now,
                reason=task.title,
                task_id=task.id,
            )

    def _reverse_penalty(self, task: Task, now: datetime) -> None:
        if task.child_id is None:
            return
        penalty = sum(
            entry.points
            for entry in self.data.ledger
            if entry.task_id == task.id and entry.submission_id is None
        )
        self._book(
            task.child_id,
            -penalty,
            LedgerKind.REVERSAL,
            now,
            reason=task.title,
            task_id=task.id,
        )

    # Time

    def next_due(self, now: datetime) -> datetime | None:
        """Return when ``process`` has something to do."""
        due = [at for at, _, _ in self._due_items()]
        due += [
            task.available_from
            for task in self.data.tasks.values()
            if task.status not in FINISHED
            and task.available_from is not None
            and task.available_from > now
        ]
        return min(due, default=None)

    def process(self, now: datetime) -> None:
        """Do everything that is due, oldest first."""
        while due := [item for item in self._due_items() if item[0] <= now]:
            _, _, action = min(due, key=lambda item: item[:2])
            action(now)
            self._refresh_locks(now)
        self._refresh_locks(now)

    def _due_items(
        self,
    ) -> list[tuple[datetime, int, Callable[[datetime], None]]]:
        """Return time, rank and action; the rank puts prerequisites first."""
        items: list[tuple[datetime, int, Callable[[datetime], None]]] = []
        for task in self.data.tasks.values():
            if task.status not in (TaskStatus.OPEN, TaskStatus.POOL):
                continue
            if task.deadline is not None:
                items.append(
                    (
                        task.deadline,
                        self._depth(task),
                        partial(self._deadline, task),
                    )
                )
            if (
                task.status is TaskStatus.OPEN
                and task.claimed_at is not None
                and task.claim_timeout is not None
            ):
                items.append(
                    (
                        task.claimed_at + timedelta(seconds=task.claim_timeout),
                        0,
                        partial(self._to_pool, task, reason="timeout"),
                    )
                )
            if not task.reminded and (at := self._reminder_at(task)) is not None:
                items.append((at, 0, partial(self._remind, task)))
        return items

    def _reminder_at(self, task: Task) -> datetime | None:
        """Return when to remind a child of something it has to do."""
        if (
            not self._reminder
            or not task.mandatory
            or task.child_id is None
            or task.deadline is None
            # Otherwise it hands itself in.
            or task.on_deadline is not OnDeadline.MISS
            or task.info
        ):
            return None
        at = task.deadline - self._reminder
        # Before that the child couldn't do it anyway.
        return at if task.available_from is None else max(at, task.available_from)

    def _plan_reminder(self, task: Task, now: datetime) -> None:
        """Remind of a new deadline, unless that is what the child hears about now."""
        at = self._reminder_at(task)
        task.reminded = at is not None and at <= now

    def _remind(self, task: Task, now: datetime) -> None:
        task.reminded = True
        # The deadline may have passed while Home Assistant was down.
        if (
            task.deadline is not None
            and task.deadline > now
            and not self.is_fulfilled(task)
        ):
            self._task_event("task_due_soon", task)

    def _depth(self, task: Task) -> int:
        return max(
            (
                1 + self._depth(self.data.tasks[key])
                for key in task.depends_on
                if key in self.data.tasks
            ),
            default=0,
        )

    def _deadline(self, task: Task, now: datetime) -> None:
        if task.repeatable and self.is_fulfilled(task):
            self._set_status(task, TaskStatus.APPROVED, now, reason="deadline")
        elif (
            task.child_id is None
            or (task.on_deadline is OnDeadline.MISS and not task.info)
            or self.missing_dependencies(task)
        ):
            self._miss(task, now, "deadline")
        else:
            self._submit(
                task,
                now,
                Approval.NONE
                if task.on_deadline is OnDeadline.APPROVE and not task.info
                else task.approval,
                automatic=True,
            )
            if task.repeatable:
                self._set_status(task, TaskStatus.APPROVED, now, reason="deadline")

    def cleanup(self, now: datetime) -> None:
        """Forget finished tasks and sum up old bookings."""
        data = self.data
        limit = now - KEEP_FINISHED
        pending = {
            s.task_id
            for s in data.submissions.values()
            if s.status is SubmissionStatus.PENDING
        }
        needed = {
            key
            for task in data.tasks.values()
            if task.status not in FINISHED
            for key in task.depends_on
        }
        data.tasks = {
            key: task
            for key, task in data.tasks.items()
            if task.finished_at is None
            or task.finished_at > limit
            or key in pending
            or key in needed
        }
        data.submissions = {
            key: s
            for key, s in data.submissions.items()
            if s.status is SubmissionStatus.PENDING
            or s.created_at > limit
            or s.task_id in data.tasks
        }
        for s in data.submissions.values():
            decided = s.reviewed_at or s.created_at
            if (
                s.status is not SubmissionStatus.PENDING
                and decided <= now - self._photo_keep
            ):
                s.photo = None
        data.purchases = {
            key: p
            for key, p in data.purchases.items()
            if p.finished_at is None or p.finished_at > limit
        }

        old = [e for e in data.ledger if e.created_at <= now - KEEP_LEDGER]
        if len(old) == len({e.child_id for e in old}):
            return  # Nothing to sum up.
        sums: dict[str, int] = {}
        for entry in old:
            sums[entry.child_id] = sums.get(entry.child_id, 0) + entry.points
        data.ledger = [
            LedgerEntry(
                id=self._new_id(),
                child_id=child_id,
                points=points,
                kind=LedgerKind.CARRY_OVER,
                created_at=old[-1].created_at,
            )
            for child_id, points in sums.items()
        ] + [e for e in data.ledger if e.created_at > now - KEEP_LEDGER]

    # Shared steps

    def _to_pool(
        self, task: Task, now: datetime, reason: str, *, notify: bool = True
    ) -> None:
        task.child_id = None
        task.claimed_at = None
        task.from_pool = True
        self._set_status(task, TaskStatus.POOL, now, reason=reason)
        self._task_event("pool_task_available", task, reason=reason, notify=notify)

    def _set_status(
        self,
        task: Task,
        status: TaskStatus,
        now: datetime,
        *,
        reason: str | None = None,
        force: bool = False,
        notify: bool = True,
    ) -> None:
        old = task.status
        if old is status and not force:
            return
        task.status = status
        task.finished_at = now if status in FINISHED else None
        if status is TaskStatus.OPEN:
            self._plan_reminder(task, now)
        self._task_event(
            "task_changed", task, old_status=old.value, reason=reason, notify=notify
        )

    def _refresh_locks(self, now: datetime) -> None:
        """Notice tasks that became doable."""
        for task in self.data.tasks.values():
            if task.status in FINISHED:
                continue
            locked = self.lock_reason(task, now) is not None
            if task.locked and not locked and task.status is TaskStatus.OPEN:
                self._task_event("task_unlocked", task)
            task.locked = locked

    def _task_event(self, name: str, task: Task, **extra: Any) -> None:
        self._events.append(
            EngineEvent(
                name,
                task.child_id,
                {
                    "task_id": task.id,
                    "title": task.title,
                    "template": task.template,
                    "deadline": task.deadline.isoformat() if task.deadline else None,
                    "status": task.status.value,
                    "mandatory": task.mandatory,
                    "points": task.points,
                    **extra,
                },
            )
        )

    def _submission_event(
        self, name: str, submission: Submission, **extra: Any
    ) -> None:
        task = self.data.tasks.get(submission.task_id or "")
        self._events.append(
            EngineEvent(
                name,
                submission.child_id,
                {
                    "submission_id": submission.id,
                    "task_id": submission.task_id,
                    "title": submission.title,
                    "template": task.template if task else None,
                    "description": task.description if task else None,
                    "text": submission.text,
                    "photo": submission.photo_path,
                    "photo_media": submission.photo_media,
                    "reference": task.reference if task else None,
                    "status": submission.status.value,
                    "automatic": submission.automatic,
                    "proposed_points": submission.proposed_points,
                    "points": self.default_points(submission)
                    if submission.points is None
                    else submission.points,
                    "reason": submission.reason,
                    **extra,
                },
            )
        )


def _check_spec(spec: Template | Task, *, pool: bool = False) -> None:
    """Refuse combinations that make no sense."""
    pool = pool or (isinstance(spec, Task) and spec.from_pool)
    if pool and spec.repeatable:
        raise EngineError("pool_task_repeatable")
    if spec.info:
        if spec.deadline is None:
            raise EngineError("info_deadline")
        if (
            pool
            or spec.photo
            or spec.repeatable
            or spec.points_mode is PointsMode.PROPOSAL
        ):
            raise EngineError("info_not_possible")
    if spec.deadline is None and spec.on_deadline is not OnDeadline.MISS:
        raise EngineError("deadline_required")
    if spec.photo and spec.on_deadline is not OnDeadline.MISS:
        # Only the child can take one.
        raise EngineError("photo_by_deadline")
    if (
        spec.points_mode is PointsMode.PROPOSAL
        and spec.on_deadline is OnDeadline.APPROVE
    ):
        raise EngineError("proposal_needs_approval")
    if (
        spec.points_mode is PointsMode.PROPOSAL
        and spec.on_deadline is OnDeadline.SUBMIT
        and spec.approval is Approval.NONE
    ):
        raise EngineError("proposal_needs_approval")


def _check_task(task: Task, now: datetime) -> None:
    if task.deadline is None:
        return
    if task.deadline <= now:
        raise EngineError("deadline_passed", title=task.title)
    if task.available_from is not None and task.available_from >= task.deadline:
        raise EngineError("deadline_before_start")
