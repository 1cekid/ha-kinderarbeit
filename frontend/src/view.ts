import type { Progress } from "./progress";

/** What `kinderarbeit/subscribe_child` sends; see websocket.py. */
export interface ChildView {
  child: {
    id: string;
    device_id: string;
    name: string;
    color: string | null;
    /** Shown instead of a picture. */
    icon: string | null;
    picture: string | null;
    sound:
      | "cannon"
      | "fanfare"
      | "level_up"
      | "cash_register"
      | "applause"
      | "magic"
      | "chime"
      | "none";
    confetti: "paper" | "stars" | "currency" | "fireworks" | "balloons" | "none";
  };
  /** What points are called, and a single one. */
  currency: { name: string; singular: string; icon: string };
  balance: number;
  speech: { engine_id: string; language: string | null } | null;
  progress: Progress;
  tasks: Task[];
  pool: Task[];
  /** The last days on which something happened, newest first. */
  log: { total: number; entries: Entry[] }[];
  /** When the child last handed in something without a task. */
  last_extra: string | null;
  /** What the child can buy, cheapest first. */
  rewards: Offer[];
  /** What is paid, but not there yet. */
  purchases: Purchase[];
}

export interface Offer {
  id: string;
  title: string;
  description: string | null;
  icon: string | null;
  price: number;
  /** How many can be bought at once. */
  max_quantity: number;
  /** A parent has to agree. */
  approval: boolean;
}

export interface Purchase {
  id: string;
  child_id: string;
  title: string;
  icon: string | null;
  price: number;
  status: PurchaseStatus;
  /** The script didn't work. */
  failed: boolean;
  at: string;
}

export type PurchaseStatus = "pending" | "open" | "done" | "refunded";

/** What tasks are drawn in, all dark enough for white. */
export const TASK_COLORS = ["#c8324a", "#2f6fd6", "#7a4fc0", "#2f8f5b", "#c9540a", "#0f7f8c"];

/** What sort of work it is; an extra was done without being asked. */
export type Kind = "task" | "mandatory" | "pool" | "extra";

export interface Task {
  id: string;
  /** The key of the template it was created from. */
  template: string | null;
  title: string;
  description: string | null;
  icon: string | null;
  mandatory: boolean;
  points: number;
  points_mode: "fixed" | "proposal";
  max_points: number | null;
  /** It can only be handed in with a photo. */
  photo: boolean;
  /** How to take it. */
  photo_hint: string | null;
  /** The child only sees it and can't hand it in. */
  info: boolean;
  /** Parents decide at the end if it worked. */
  judged: boolean;
  /** What it should look like, if the child may see it; a media source. */
  reference: string | null;
  from_pool: boolean;
  available_from: string | null;
  deadline: string | null;
  /** When it is no longer up for grabs. */
  pool_until: string | null;
  claim_timeout: number | null;
  kind: Kind;
  lock_reason: "missed" | "not_yet_available" | "dependencies" | null;
  waits_for: string[];
  rejected: boolean;
  rejection_reason: string | null;
  /** When it came back, if somebody has to look at it again. */
  rejected_at: string | null;
}

export interface Entry {
  id: string;
  type:
    | "task"
    | "request"
    | "penalty"
    | "reversal"
    | "manual"
    | "waiting"
    | "rejected"
    | "missed"
    | "purchase"
    | "refund";
  at: string;
  title: string | null;
  icon: string | null;
  /** What it was about, as long as the task is known. */
  description: string | null;
  mandatory: boolean;
  info: boolean;
  from_pool: boolean;
  points: number;
  note: string | null;
  /** Where the photo is, as long as it is kept. */
  photo: string | null;
  /** Set when the approval can be taken back. */
  submission_id: string | null;
  /** After a refusal: if the child got it back. Unknown once the task is gone. */
  again: boolean | null;
  /** Set for a purchase, with what became of it. */
  purchase_id: string | null;
  status: PurchaseStatus | null;
}

/** What `kinderarbeit/subscribe_parent` sends. */
export interface ParentView {
  currency: ChildView["currency"];
  approvals: Approval[];
  purchases: Purchase[];
  children: Kid[];
  pool: Task[];
  log: LogEntry[];
  templates: Template[];
  rewards: Reward[];
  persons: Person[];
  /** Everything that can deliver a notification. */
  notify_targets: string[];
  scripts: Script[];
}

/** What applies to the whole family. */
export interface Settings {
  currency_name: string;
  /** Empty if it is like the name. */
  currency_singular: string;
  currency_icon: string;
  /** The users that are parents without being admins. */
  parents: string[];
  parents_notify: string[];
  parents_missed: boolean;
  parents_pool: boolean;
  pool_limit: number;
  /** Days. */
  photo_days: number;
  /** Minutes. */
  reminder: number;
}

/** A script of Home Assistant, with the action that starts it. */
export interface Script {
  entity_id: string;
  name: string;
  action: string;
}

export type Kid = Child & Pick<ChildView, "progress" | "tasks">;

export interface Approval {
  id: string;
  child_id: string;
  title: string;
  text: string | null;
  /** Where the photo is. */
  photo: string | null;
  icon: string | null;
  at: string;
  automatic: boolean;
  kind: Kind | null;
  /** What an approval brings unless a parent changes it; null means they have to. */
  points: number | null;
  proposed: boolean;
  /** Otherwise an automation should decide, but parents can, too. */
  asked: boolean;
  /** Why the automation wasn't sure. */
  doubt: string | null;
  /** How often it was turned down before. */
  rejections: number;
  can_repeat: boolean;
  deadline: string | null;
}

/** Who did something. */
export type Actor =
  | { type: "time" | "automation"; name: string | null }
  | {
      type: "user";
      id: string;
      name: string | null;
      color: string | null;
      icon?: string | null;
      picture: string | null;
    };

export interface LogEntry extends Entry {
  /** What waits is shown as an approval instead. */
  type: Exclude<Entry["type"], "waiting">;
  child_id: string;
  kind: Kind | null;
  /** Null for what happened before this was recorded. */
  actor: Actor | null;
  can_repeat: boolean;
  deadline: string | null;
}

export interface Reward extends Offer {
  /** The ids of those who can buy it. */
  children: string[];
  /** What hands it over; otherwise a parent does. */
  script: string | null;
  /** What the script is started with. */
  script_data: Record<string, unknown>;
}

export type Child = ChildView["child"] & {
  balance: number;
  /** The entity of the person whose user is the child. */
  person: string | null;
  notify: string | null;
  notices: Notice[];
};

/** What a child gets a notification about. */
export type Notice = "new_task" | "unlocked" | "reminder" | "missed" | "feedback" | "pool";

export interface Person {
  entity_id: string;
  name: string;
  picture: string | null;
}

/** What can be said about a task before somebody gets it. */
export interface TaskDraft {
  title: string;
  description: string | null;
  icon: string | null;
  mandatory: boolean;
  points: number;
  points_mode: "fixed" | "proposal";
  max_points: number | null;
  penalty: number;
  on_deadline: "miss" | "submit";
  photo: boolean;
  /** How to take it. */
  photo_hint: string | null;
  /** A media source that shows what it looks like when it is done. */
  reference: string | null;
  show_reference: boolean;
  /** The child only sees it and can't hand it in. */
  info: boolean;
  approval: "parent" | "automatic" | "none";
  /** Decides if it's automatic; otherwise an automation has to. */
  script: string | null;
  script_data: Record<string, unknown>;
  /** After that many the parents decide. */
  max_rejections: number | null;
  /** What has to be done first has to be approved, too. */
  after_approval: boolean;
  /** Seconds on the notice board, and seconds once taken. */
  pool_time: number | null;
  claim_timeout: number | null;
  available_from: string | null;
  deadline: string | null;
  depends_on: string[];
}

export interface Template extends TaskDraft {
  key: string;
  /** To find it again, and to use several at once. */
  tags: string[];
}

/** A line of what `kinderarbeit.get_ledger` returns. */
export interface Booking {
  id: string;
  points: number;
  kind: "task" | "request" | "penalty" | "reversal" | "manual" | "purchase" | "refund" | "carry_over";
  created_at: string;
  title: string | null;
  reason: string | null;
}

/** What comes first: whatever is due first. */
export function byDueTime(a: Task, b: Task): number {
  const due = ({ deadline }: Task) => (deadline ? Date.parse(deadline) : Infinity);
  return due(a) - due(b) || 0;
}
