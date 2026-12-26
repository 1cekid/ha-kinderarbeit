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

interface Tone {
  type?: OscillatorType;
  volume?: number;
  attack?: number;
  /** Where the pitch glides to. */
  to?: number;
}

interface Noise {
  frequency: number;
  q?: number;
  volume?: number;
  filter?: BiquadFilterType;
  to?: number;
}

/** A few simple instruments; all times are seconds from now. */
class Instruments {
  private _out: AudioNode;
  private _noise: AudioBuffer;
  private _now: number;

  constructor(private _audio: AudioContext) {
    this._now = _audio.currentTime;
    // Keeps many notes at once from distorting.
    this._out = new DynamicsCompressorNode(_audio);
    this._out.connect(_audio.destination);
    this._noise = _audio.createBuffer(1, _audio.sampleRate * 2, _audio.sampleRate);
    const samples = this._noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  }

  private _envelope(at: number, volume: number, attack: number, length: number) {
    const gain = this._audio.createGain();
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(volume, at + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + attack + length);
    gain.connect(this._out);
    return gain;
  }

  tone(
    frequency: number,
    start: number,
    length: number,
    { type = "triangle", volume = 0.3, attack = 0.01, to }: Tone = {},
  ): void {
    const at = this._now + start;
    const oscillator = this._audio.createOscillator();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, at);
    if (to) oscillator.frequency.exponentialRampToValueAtTime(to, at + length);
    oscillator.connect(this._envelope(at, volume, attack, length));
    oscillator.start(at);
    oscillator.stop(at + attack + length + 0.05);
  }

  noise(
    start: number,
    length: number,
    { frequency, q = 0.8, volume = 0.5, filter = "bandpass", to }: Noise,
  ): void {
    const at = this._now + start;
    const source = new AudioBufferSourceNode(this._audio, { buffer: this._noise });
    const band = this._audio.createBiquadFilter();
    band.type = filter;
    band.Q.value = q;
    band.frequency.setValueAtTime(frequency, at);
    if (to) band.frequency.exponentialRampToValueAtTime(to, at + length);
    source.connect(band).connect(this._envelope(at, volume, 0.002, length));
    source.start(at, Math.random());
    source.stop(at + length + 0.05);
  }

  bell(frequency: number, start: number, length = 0.7, volume = 0.2): void {
    [1, 2.76, 5.4].forEach((partial, index) =>
      this.tone(frequency * partial, start, length / (index + 1), {
        type: "sine",
        volume: volume / (index * 2 + 1),
      }),
    );
  }

  brass(chord: number[], start: number, length: number): void {
    for (const note of chord) {
      this.tone(note, start, length, { type: "sawtooth", volume: 0.09, attack: 0.025 });
      this.tone(note * 1.004, start, length, {
        type: "square",
        volume: 0.04,
        attack: 0.025,
      });
    }
  }

  claps(count: number, length: number): void {
    for (let i = 0; i < count; i++) {
      const start = Math.random() ** 0.8 * length;
      this.noise(start, 0.03 + Math.random() * 0.03, {
        frequency: 900 + Math.random() * 1300,
        q: 1.4,
        volume: 0.5 * (1 - start / (length * 1.2)),
      });
    }
  }
}

type Play = (play: Instruments) => void;

/**
 * For each sound a child can have: the big one for something done, and a small
 * one for everything else, like taking a task.
 */
const SOUNDS: Record<ChildView["child"]["sound"], { done: Play; small: Play }> = {
  cannon: {
    done: (play) => {
      play.noise(0, 0.16, { frequency: 900, to: 200, volume: 1.4, q: 0.5 });
      play.tone(260, 0, 0.14, { type: "sine", volume: 0.9, to: 60, attack: 0.002 });
      for (let i = 0; i < 14; i++)
        play.bell(
          1300 + Math.random() * 2200,
          0.12 + i * 0.055 + Math.random() * 0.03,
          0.35,
          0.09,
        );
    },
    small: (play) => {
      play.noise(0, 0.07, { frequency: 1400, to: 500, volume: 0.8 });
      [1568, 2093, 2637].forEach((note, i) => play.bell(note, 0.06 + i * 0.06, 0.3, 0.1));
    },
  },
  fanfare: {
    done: (play) => {
      for (const start of [0, 0.15, 0.3]) play.brass([392, 523], start, 0.12);
      play.brass([523, 659, 784], 0.45, 0.75);
      play.noise(0.45, 0.6, { frequency: 7000, filter: "highpass", volume: 0.12 });
    },
    small: (play) => {
      play.brass([392, 523], 0, 0.1);
      play.brass([523, 659], 0.13, 0.3);
    },
  },
  level_up: {
    done: (play) =>
      [523, 659, 784, 1047, 784, 1047, 1319].forEach((note, i) =>
        play.tone(note, i * 0.075, i === 6 ? 0.4 : 0.09, {
          type: "square",
          volume: 0.22,
          attack: 0.004,
        }),
      ),
    small: (play) =>
      [988, 1319].forEach((note, i) =>
        play.tone(note, i * 0.08, i ? 0.3 : 0.08, {
          type: "square",
          volume: 0.2,
          attack: 0.004,
        }),
      ),
  },
  cash_register: {
    done: (play) => {
      play.noise(0, 0.05, { frequency: 2500, volume: 0.8 });
      play.noise(0.09, 0.05, { frequency: 3200, volume: 0.7 });
      play.bell(1568, 0.17, 1.1, 0.28);
      play.bell(2093, 0.2, 1.1, 0.24);
    },
    small: (play) => play.bell(2093, 0, 0.6, 0.24),
  },
  applause: {
    done: (play) => {
      play.claps(110, 1.5);
      for (const start of [0, 0.12])
        play.tone(700, start, 0.35, { type: "sine", volume: 0.05, to: 1500 });
    },
    small: (play) => play.claps(18, 0.4),
  },
  magic: {
    done: (play) =>
      [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24].forEach((step, i) =>
        play.bell(784 * 2 ** (step / 12), i * 0.05, 0.7, 0.13),
      ),
    small: (play) =>
      [12, 16, 19, 24].forEach((step, i) =>
        play.bell(784 * 2 ** (step / 12), i * 0.05, 0.5, 0.12),
      ),
  },
  chime: {
    done: (play) =>
      [659, 880, 1318].forEach((note, i) => play.tone(note, i * 0.09, 0.3)),
    small: (play) => [880, 1175].forEach((note, i) => play.tone(note, i * 0.09, 0.3)),
  },
  none: { done: () => undefined, small: () => undefined },
};

function perform(play: Play): void {
  // Sounds are a bonus, so a device that can't play them is fine.
  running().then(
    (audio) => play(new Instruments(audio)),
    () => undefined,
  );
}

export function playDone(sound: ChildView["child"]["sound"]): void {
  perform((SOUNDS[sound] ?? SOUNDS.cannon).done);
}

export function playSmall(sound: ChildView["child"]["sound"]): void {
  perform((SOUNDS[sound] ?? SOUNDS.cannon).small);
}

/** The thud of the stamp. It belongs to the look of the card, not to a sound. */
export function playStamp(): void {
  navigator.vibrate?.(40);
  perform((play) => {
    play.tone(170, 0, 0.16, { type: "sine", volume: 0.9, to: 45, attack: 0.002 });
    play.noise(0, 0.06, { frequency: 500, volume: 0.6 });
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
