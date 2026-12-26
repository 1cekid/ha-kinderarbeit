import type { Hass } from "./ha";
import type { Translate } from "./i18n";

const RETRY_TIME = 5000;

/**
 * Get a view now and after every change, also after Home Assistant restarted.
 * Returns how to stop that, which also drops everything still on its way.
 */
export function subscribeView<T>(
  { connection }: Hass,
  message: { type: string; [key: string]: unknown },
  receive: (view: T) => void,
  fail: (problem: Parameters<Translate>[0]) => void,
): () => void {
  let active = true;
  let timer: number | undefined;
  let stop: (() => Promise<void>) | undefined;

  const start = async (): Promise<void> => {
    clearTimeout(timer);
    try {
      const end = await connection.subscribeMessage<T>(
        (view) => active && receive(view),
        message,
        // Home Assistant may be back before the integration is, so retry ourselves.
        { resubscribe: false },
      );
      if (active) stop = end;
      else void end().catch(() => undefined);
    } catch (err) {
      if (!active) return;
      const { code, translation_key: key } = err as {
        code?: string;
        translation_key?: string;
      };
      if (code === "unauthorized") fail("not_allowed");
      else if (key === "child_required") fail("choose_child");
      else if (key === "child_not_found") fail("child_gone");
      else timer = window.setTimeout(start, RETRY_TIME);
    }
  };
  const restart = () => void start();
  connection.addEventListener("ready", restart);
  void start();
  return () => {
    active = false;
    clearTimeout(timer);
    connection.removeEventListener("ready", restart);
    void stop?.().catch(() => undefined);
  };
}
