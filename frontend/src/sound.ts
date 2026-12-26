import type { Hass } from "./ha";
import type { ChildView } from "./view";

let context: AudioContext | undefined;
let speaking: AudioBufferSourceNode | undefined;

/** Return the running context. Browsers only allow it after a tap. */
async function running(): Promise<AudioContext> {
  context ??= new AudioContext();
  // Not awaited forever: without a tap, resume() can stay pending.
  await Promise.race([
    context.resume(),
    new Promise((resolve) => setTimeout(resolve, 500)),
  ]);
  if (context.state !== "running") throw new Error(`Audio ${context.state}`);
  return context;
}

function play(make: (audio: AudioContext) => void): void {
  // Sounds are a bonus, so a device that can't play them is fine.
  running().then(make, () => undefined);
}

/** Play short notes one after the other. */
function melody(...frequencies: number[]): void {
  play((audio) => {
    frequencies.forEach((frequency, index) => {
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      const at = audio.currentTime + index * 0.09;
      oscillator.type = "triangle";
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.25, at + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.3);
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start(at);
      oscillator.stop(at + 0.32);
    });
  });
}

export const playSuccess = () => melody(659.25, 880, 1318.5);
export const playPoints = () => melody(880, 1174.7);
export const playTake = () => melody(523.25, 783.99);

/** The thud of the stamp. */
export function playStamp(): void {
  navigator.vibrate?.(40);
  play((audio) => {
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    const at = audio.currentTime;
    oscillator.frequency.setValueAtTime(170, at);
    oscillator.frequency.exponentialRampToValueAtTime(45, at + 0.14);
    gain.gain.setValueAtTime(0.7, at);
    gain.gain.exponentialRampToValueAtTime(0.001, at + 0.18);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start(at);
    oscillator.stop(at + 0.2);
  });
}

/**
 * Read a text aloud with the voice chosen in Home Assistant, until its end.
 * `ready` is called when the voice arrived, and says if it's still wanted.
 */
export async function speak(
  hass: Hass,
  speech: NonNullable<ChildView["speech"]>,
  message: string,
  ready: () => boolean,
): Promise<void> {
  // First, while the tap still counts: a new voice can take some seconds.
  const audio = await running();
  const { path } = await hass.callApi<{ path: string }>("POST", "tts_get_url", {
    engine_id: speech.engine_id,
    language: speech.language ?? undefined,
    message,
  });
  const response = await fetch(path);
  if (!response.ok) throw new Error(`TTS ${response.status}`);
  const buffer = await audio.decodeAudioData(await response.arrayBuffer());
  if (!ready()) return;
  stopSpeaking();
  const voice = (speaking = audio.createBufferSource());
  voice.buffer = buffer;
  voice.connect(audio.destination);
  await new Promise<void>((resolve) => {
    voice.onended = () => resolve();
    voice.start();
  });
}

export function stopSpeaking(): void {
  speaking?.stop();
  speaking = undefined;
}
