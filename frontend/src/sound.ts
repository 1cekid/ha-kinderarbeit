import type { Hass } from "./ha";

let context: AudioContext | undefined;

/** Play a short, happy arpeggio. Call it from a tap, or browsers block it. */
export async function playSuccess(): Promise<void> {
  context ??= new AudioContext();
  // Not awaited forever: without a tap, resume() can stay pending.
  await Promise.race([
    context.resume(),
    new Promise((resolve) => setTimeout(resolve, 500)),
  ]);
  if (context.state !== "running") throw new Error(`Audio ${context.state}`);
  const start = context.currentTime;
  [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => {
    const oscillator = context!.createOscillator();
    const gain = context!.createGain();
    const at = start + index * 0.09;
    oscillator.type = "triangle";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(0.25, at + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.3);
    oscillator.connect(gain).connect(context!.destination);
    oscillator.start(at);
    oscillator.stop(at + 0.32);
  });
}

/** Read a text aloud with one of Home Assistant's text-to-speech engines. */
export async function speak(
  hass: Hass,
  engineId: string,
  message: string,
): Promise<void> {
  const { path } = await hass.callApi<{ path: string }>("POST", "tts_get_url", {
    engine_id: engineId,
    message,
  });
  await new Audio(path).play();
}
