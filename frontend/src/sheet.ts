import type {
  Booking,
  Child,
  Kid,
  Kind,
  Reward,
  Settings,
  Task,
  TaskDraft,
  Template,
} from "./view";

export type ChildDraft = Pick<
  Child,
  | "name"
  | "color"
  | "icon"
  | "picture"
  | "person"
  | "sound"
  | "confetti"
  | "notify"
  | "notices"
>;

/** What the dialog is about. Drafts hold what isn't typed into a field. */
export type Sheet =
  | { kind: "points"; kid: Kid; points: number; take: boolean }
  | {
      kind: "new";
      targets: string[];
      /** The template that filled in the form. */
      template?: string;
      draft: TaskDraft;
      /** Children get a message. */
      notify: boolean;
    }
  | { kind: "task"; task: Task; kid?: Kid; notify?: boolean }
  | { kind: "photo"; title: string; path: string }
  | {
      kind: "refund";
      id: string;
      title: string;
      price: number;
      kid?: Kid;
      /** It wasn't agreed to yet. */
      pending: boolean;
    }
  | {
      kind: "reject";
      id: string;
      title: string;
      work: Kind | null;
      /** An approval is taken back, instead of never given. */
      revoke: boolean;
      /** A deleted task can't be done again. */
      canRepeat: boolean;
      /** The deadline has passed, so doing it again needs a new one. */
      late: boolean;
      /** The child gets no second try. */
      final: boolean;
    }
  | { kind: "child"; child?: Child; draft: ChildDraft }
  | {
      kind: "template";
      template?: Template;
      draft: TaskDraft;
      tags: string[];
      /** What is typed for a new one. */
      tag: string;
    }
  | { kind: "reward"; reward?: Reward; draft: Omit<Reward, "id"> }
  | { kind: "ledger"; child: Child; balance?: number; entries?: Booking[] }
  | {
      kind: "settings";
      draft: Settings;
      users: { id: string; name: string }[];
      targets: string[];
    }
  | {
      kind: "delete";
      title: string;
      warning: string;
      action: string;
      data: Record<string, unknown>;
    };

/** One of the dialogs. */
export type SheetOf<K extends Sheet["kind"]> = Sheet & { kind: K };
