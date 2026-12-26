/** What `kinderarbeit/subscribe_child` sends; see websocket.py. */
export interface ChildView {
  child: {
    id: string;
    device_id: string;
    name: string;
    color: string | null;
    picture: string | null;
    view: "normal" | "simple";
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
  currency: { name: string; icon: string };
  balance: number;
  speech: { engine_id: string; language: string | null } | null;
  progress: ("done" | "missed" | "open")[];
  tasks: Task[];
  pool: Task[];
  today: { total: number; entries: Entry[] };
}

export interface Task {
  id: string;
  title: string;
  description: string | null;
  icon: string | null;
  image: string | null;
  mandatory: boolean;
  points: number;
  points_mode: "fixed" | "proposal";
  max_points: number | null;
  repeatable: boolean;
  from_pool: boolean;
  available_from: string | null;
  deadline: string | null;
  claimed_at: string | null;
  claim_timeout: number | null;
  lock_reason: "missed" | "not_yet_available" | "dependencies" | null;
  waits_for: string[];
  rejected: boolean;
  rejection_reason: string | null;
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
    | "missed";
  at: string;
  title: string | null;
  icon: string | null;
  points: number;
  note: string | null;
}

/** When a task has to be done: by its deadline, or before it goes back. */
export function dueAt(task: Task): Date | undefined {
  const times: number[] = [];
  if (task.deadline) times.push(Date.parse(task.deadline));
  if (task.claimed_at && task.claim_timeout)
    times.push(Date.parse(task.claimed_at) + task.claim_timeout * 1000);
  return times.length ? new Date(Math.min(...times)) : undefined;
}

/** What comes first: whatever is due first. */
export function byDueTime(a: Task, b: Task): number {
  return (dueAt(a)?.getTime() ?? Infinity) - (dueAt(b)?.getTime() ?? Infinity) || 0;
}
