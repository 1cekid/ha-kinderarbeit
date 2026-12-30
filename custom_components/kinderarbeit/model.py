"""The data of Kinderarbeit. Nothing in here depends on Home Assistant."""

from collections.abc import Callable, Mapping
from dataclasses import dataclass, field, fields
from datetime import date, datetime, time
from enum import StrEnum
from typing import Any, Self

# So that nobody makes a sport of fooling an AI.
DEFAULT_MAX_REJECTIONS = 2


class Notice(StrEnum):
    """What a child gets a notification about."""

    NEW_TASK = "new_task"
    UNLOCKED = "unlocked"
    REMINDER = "reminder"
    MISSED = "missed"
    FEEDBACK = "feedback"
    POOL = "pool"


class Sound(StrEnum):
    """What a child hears when something is done."""

    CANNON = "cannon"
    FANFARE = "fanfare"
    LEVEL_UP = "level_up"
    CASH_REGISTER = "cash_register"
    APPLAUSE = "applause"
    MAGIC = "magic"
    CHIME = "chime"
    NONE = "none"


class Confetti(StrEnum):
    """What a child sees flying when something is done."""

    PAPER = "paper"
    STARS = "stars"
    CURRENCY = "currency"
    FIREWORKS = "fireworks"
    BALLOONS = "balloons"
    NONE = "none"


class Kind(StrEnum):
    """What sort of work something is, as a parent would put it."""

    TASK = "task"
    MANDATORY = "mandatory"
    POOL = "pool"
    # Done without being asked: a request for points.
    EXTRA = "extra"


class TaskStatus(StrEnum):
    """The life cycle of a task."""

    POOL = "pool"
    OPEN = "open"
    SUBMITTED = "submitted"
    APPROVED = "approved"
    MISSED = "missed"


PHOTO_URL = "/api/kinderarbeit/photo"

FINISHED = frozenset({TaskStatus.APPROVED, TaskStatus.MISSED})


class PointsMode(StrEnum):
    """Who decides on the points of a task."""

    FIXED = "fixed"
    PROPOSAL = "proposal"


class OnDeadline(StrEnum):
    """What happens to an open task when its deadline passes."""

    MISS = "miss"
    SUBMIT = "submit"


class Approval(StrEnum):
    """Who approves a submission.

    With ``AUTOMATIC`` a script or an automation decides. Parents can, too, but
    aren't asked to.
    """

    PARENT = "parent"
    AUTOMATIC = "automatic"
    NONE = "none"


class SubmissionStatus(StrEnum):
    """The life cycle of a submission."""

    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"
    WITHDRAWN = "withdrawn"


class PurchaseStatus(StrEnum):
    """The life cycle of a purchase."""

    # Paid, but a parent has to agree.
    PENDING = "pending"
    # A parent still has to hand it over.
    OPEN = "open"
    DONE = "done"
    REFUNDED = "refunded"


class LedgerKind(StrEnum):
    """Why points were booked."""

    TASK = "task"
    REQUEST = "request"
    PENALTY = "penalty"
    REVERSAL = "reversal"
    MANUAL = "manual"
    PURCHASE = "purchase"
    REFUND = "refund"
    CARRY_OVER = "carry_over"


def _encode(value: Any) -> Any:
    if isinstance(value, StrEnum):
        return value.value
    if isinstance(value, date | time):  # A datetime is a date, too.
        return value.isoformat()
    if isinstance(value, list):
        return [_encode(item) for item in value]
    return value


_DECODERS: dict[Any, Callable[[Any], Any]] = {
    Sound: Sound,
    Confetti: Confetti,
    TaskStatus: TaskStatus,
    PointsMode: PointsMode,
    OnDeadline: OnDeadline,
    Approval: Approval,
    SubmissionStatus: SubmissionStatus,
    LedgerKind: LedgerKind,
    PurchaseStatus: PurchaseStatus,
    date: date.fromisoformat,
    time | None: time.fromisoformat,
    datetime: datetime.fromisoformat,
    datetime | None: datetime.fromisoformat,
}


class Record:
    """Conversion between a dataclass and JSON data."""

    def as_dict(self) -> dict[str, Any]:
        """Return the data as JSON types."""
        return {
            item.name: _encode(getattr(self, item.name))
            for item in fields(self)  # type: ignore[arg-type]
        }

    @classmethod
    def from_dict(cls, data: Mapping[str, Any]) -> Self:
        """Create the record; ignores data it doesn't know."""
        values: dict[str, Any] = {}
        for item in fields(cls):  # type: ignore[arg-type]
            if item.name not in data:
                continue
            value = data[item.name]
            decoder = _DECODERS.get(item.type)
            values[item.name] = (
                value if value is None or decoder is None else decoder(value)
            )
        return cls(**values)


@dataclass(kw_only=True, slots=True)
class Child(Record):
    """A child tasks are assigned to."""

    id: str
    name: str
    color: str | None = None
    # Shown instead of a picture.
    icon: str | None = None
    picture: str | None = None
    user_id: str | None = None
    sound: Sound = Sound.CANNON
    confetti: Confetti = Confetti.PAPER
    # The notify action or entity that reaches the child.
    notify: str | None = None
    notices: list[str] = field(default_factory=lambda: list(Notice))


@dataclass(kw_only=True, slots=True)
class TaskSpec(Record):
    """What a template and a task have in common."""

    title: str
    description: str | None = None
    icon: str | None = None
    mandatory: bool = False
    points: int = 0
    points_mode: PointsMode = PointsMode.FIXED
    max_points: int | None = None
    penalty: int = 0
    on_deadline: OnDeadline = OnDeadline.MISS
    # It can only be handed in with a photo.
    photo: bool = False
    # How to take it, for the child and whoever checks it.
    photo_hint: str | None = None
    # A media source that shows what it looks like when it is done.
    reference: str | None = None
    # Whether the child sees it, too.
    show_reference: bool = False
    # The child only sees it and can't hand it in.
    info: bool = False
    approval: Approval = Approval.PARENT
    # Decides with ``AUTOMATIC``; None leaves that to an automation.
    script: str | None = None
    # What the script is started with, besides the submission; may be templates.
    script_data: dict[str, Any] = field(default_factory=dict)
    # After that many the parents decide; None means never.
    max_rejections: int | None = DEFAULT_MAX_REJECTIONS
    # Tasks it depends on have to be approved; handed in isn't enough.
    after_approval: bool = False
    # Only for the pool, which knows no other times; seconds, None is no limit.
    # How long it is up for grabs, and how long a child then has.
    pool_time: int | None = None
    claim_timeout: int | None = None


SPEC_FIELDS = frozenset(item.name for item in fields(TaskSpec))


@dataclass(kw_only=True, slots=True)
class Template(TaskSpec):
    """Default values for tasks, found by its key."""

    key: str
    # Only to find it again in a long list.
    tags: list[str] = field(default_factory=list)
    available_from: time | None = None
    deadline: time | None = None
    depends_on: list[str] = field(default_factory=list)


@dataclass(kw_only=True, slots=True)
class Group(Record):
    """Templates that are used together."""

    key: str
    name: str
    templates: list[str]


@dataclass(kw_only=True, slots=True)
class Task(TaskSpec):
    """A task for one child, or in the pool."""

    id: str
    status: TaskStatus
    day: date
    created_at: datetime
    template: str | None = None
    child_id: str | None = None
    from_pool: bool = False
    available_from: datetime | None = None
    deadline: datetime | None = None
    depends_on: list[str] = field(default_factory=list)
    # When it is no longer up for grabs.
    pool_until: datetime | None = None
    claimed_at: datetime | None = None
    # The children who didn't get it done in time.
    lapsed: list[str] = field(default_factory=list)
    # Creating it again from its template updates it, unless it was made by hand.
    refreshable: bool = False
    # What was handed in before that no longer counts.
    refreshed_at: datetime | None = None
    finished_at: datetime | None = None
    # Began as a request for points that was given back to the child.
    extra: bool = False
    # The child was reminded, or there was no time to.
    reminded: bool = False
    # Remembered to notice when a task becomes doable.
    locked: bool = False

    @property
    def kind(self) -> Kind:
        """Return what sort of task it is."""
        if self.extra:
            return Kind.EXTRA
        if self.from_pool:
            return Kind.POOL
        return Kind.MANDATORY if self.mandatory else Kind.TASK


@dataclass(kw_only=True, slots=True)
class Submission(Record):
    """Something a child wants to have approved, with or without a task."""

    id: str
    child_id: str
    title: str
    created_at: datetime
    task_id: str | None = None
    text: str | None = None
    # The id of a photo; None again once that was deleted.
    photo: str | None = None
    proposed_points: int | None = None
    status: SubmissionStatus = SubmissionStatus.PENDING
    # Submitted by the deadline instead of the child.
    automatic: bool = False
    # Parents are asked, instead of an automation.
    escalated: bool = False
    # What made the automation ask them; not for the child.
    doubt: str | None = None
    points: int | None = None
    reason: str | None = None
    reviewed_at: datetime | None = None
    # Who changed it last; see Engine.actor.
    actor: str | None = None

    @property
    def photo_path(self) -> str | None:
        """Return where the photo can be seen, by those who may."""
        return f"{PHOTO_URL}/{self.photo}" if self.photo else None

    @property
    def photo_media(self) -> str | None:
        """Return the photo as a media source, for example for an AI task."""
        return f"media-source://kinderarbeit/{self.photo}" if self.photo else None


@dataclass(kw_only=True, slots=True)
class LedgerEntry(Record):
    """A booking of points."""

    id: str
    child_id: str
    points: int
    kind: LedgerKind
    created_at: datetime
    reason: str | None = None
    task_id: str | None = None
    submission_id: str | None = None
    purchase_id: str | None = None
    actor: str | None = None


@dataclass(kw_only=True, slots=True)
class Reward(Record):
    """Something children can buy with their points."""

    id: str
    title: str
    price: int
    description: str | None = None
    icon: str | None = None
    # Who can buy it; nobody means it's not in the shop right now.
    children: list[str] = field(default_factory=list)
    # The script that hands it over; None means a parent does.
    script: str | None = None
    # What the script is started with, besides the purchase; may be templates.
    script_data: dict[str, Any] = field(default_factory=dict)
    approval: bool = False
    # How many can be bought at once.
    max_quantity: int = 1


@dataclass(kw_only=True, slots=True)
class Purchase(Record):
    """A reward a child bought, as it was at that time."""

    id: str
    child_id: str
    reward_id: str
    title: str
    # For all of them together.
    price: int
    status: PurchaseStatus
    created_at: datetime
    quantity: int = 1
    icon: str | None = None
    script: str | None = None
    script_data: dict[str, Any] = field(default_factory=dict)
    # The script couldn't do it, so a parent has to.
    failed: bool = False
    finished_at: datetime | None = None

    @property
    def label(self) -> str:
        """Return the title with how many there are."""
        if self.quantity == 1:
            return self.title
        return f"{self.quantity} × {self.title}"  # noqa: RUF001


@dataclass(kw_only=True, slots=True)
class Data:
    """Everything that is stored."""

    children: dict[str, Child] = field(default_factory=dict)
    templates: dict[str, Template] = field(default_factory=dict)
    groups: dict[str, Group] = field(default_factory=dict)
    tasks: dict[str, Task] = field(default_factory=dict)
    submissions: dict[str, Submission] = field(default_factory=dict)
    ledger: list[LedgerEntry] = field(default_factory=list)
    rewards: dict[str, Reward] = field(default_factory=dict)
    purchases: dict[str, Purchase] = field(default_factory=dict)

    def as_dict(self) -> dict[str, Any]:
        """Return the data as JSON types."""
        return {
            "children": [item.as_dict() for item in self.children.values()],
            "templates": [item.as_dict() for item in self.templates.values()],
            "groups": [item.as_dict() for item in self.groups.values()],
            "tasks": [item.as_dict() for item in self.tasks.values()],
            "submissions": [item.as_dict() for item in self.submissions.values()],
            "ledger": [item.as_dict() for item in self.ledger],
            "rewards": [item.as_dict() for item in self.rewards.values()],
            "purchases": [item.as_dict() for item in self.purchases.values()],
        }

    @classmethod
    def from_dict(cls, data: Mapping[str, Any]) -> Self:
        """Create the data from what was stored."""
        return cls(
            children={d["id"]: Child.from_dict(d) for d in data["children"]},
            templates={d["key"]: Template.from_dict(d) for d in data["templates"]},
            groups={d["key"]: Group.from_dict(d) for d in data["groups"]},
            tasks={d["id"]: Task.from_dict(d) for d in data["tasks"]},
            submissions={d["id"]: Submission.from_dict(d) for d in data["submissions"]},
            ledger=[LedgerEntry.from_dict(d) for d in data["ledger"]],
            # Missing in what was stored before there was a shop.
            rewards={d["id"]: Reward.from_dict(d) for d in data.get("rewards", [])},
            purchases={
                d["id"]: Purchase.from_dict(d) for d in data.get("purchases", [])
            },
        )
