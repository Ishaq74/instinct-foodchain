import type { ActionInitializationResult } from "@/core/movement/initialize-action";

interface AudioAnimalPosition {
  readonly x: number;
  readonly z: number;
  readonly speed: number;
}

interface MatchAudioFrame {
  readonly player: AudioAnimalPosition;
  readonly ai: AudioAnimalPosition;
  readonly playerCanFly: boolean;
}

/**
 * Owns synthesized Client audio for one browser session.
 *
 * The AudioContext is created lazily from the start-button gesture so browser
 * autoplay policies are respected. Presentation randomness uses a private
 * generator and never consumes the Core's injected gameplay random source.
 */
export interface MatchAudio {
  setVolume(volume: number): void;
  resume(): void;
  suspend(): void;
  playAction(action: ActionInitializationResult | null): void;
  playCry(role: "predator" | "prey"): void;
  playManualFlair(): void;
  playClashImpact(): void;
  playVictory(playerWon: boolean): void;
  update(deltaSeconds: number, frame: MatchAudioFrame): void;
  dispose(): void;
}

function createPresentationRandom(): () => number {
  let state = 0x6d2b79f5;
  return () => {
    state = Math.imul(state ^ (state >>> 15), state | 1);
    state ^= state + Math.imul(state ^ (state >>> 7), state | 61);
    return ((state ^ (state >>> 14)) >>> 0) / 4294967296;
  };
}

export function createMatchAudio(
  createContext?: () => AudioContext,
): MatchAudio {
  let context: AudioContext | null = null;
  let masterGain: GainNode | null = null;
  let noiseBuffer: AudioBuffer | null = null;
  let volume = 1;
  let heartbeatSeconds = 0;
  let disposed = false;
  const random = createPresentationRandom();
  const contextFactory = createContext ?? (() => new AudioContext());

  function ensureContext(): AudioContext | null {
    if (disposed || (createContext === undefined && typeof AudioContext === "undefined")) {
      return null;
    }

    if (context !== null) return context;

    try {
      context = contextFactory();
      masterGain = context.createGain();
      masterGain.gain.setValueAtTime(volume, context.currentTime);
      masterGain.connect(context.destination);
      noiseBuffer = context.createBuffer(1, context.sampleRate, context.sampleRate);
      const samples = noiseBuffer.getChannelData(0);
      for (let index = 0; index < samples.length; index += 1) {
        samples[index] = random() * 2 - 1;
      }
      return context;
    } catch {
      context = null;
      masterGain = null;
      noiseBuffer = null;
      return null;
    }
  }

  function play(
    frequency: number,
    durationSeconds: number,
    volume: number,
    noise = false,
  ): void {
    const audio = context;
    if (audio === null || disposed || audio.state !== "running") return;

    const startTime = audio.currentTime;
    const gain = audio.createGain();
    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + durationSeconds);
    gain.connect(masterGain ?? audio.destination);

    if (noise && noiseBuffer !== null) {
      const source = audio.createBufferSource();
      const filter = audio.createBiquadFilter();
      source.buffer = noiseBuffer;
      filter.frequency.value = frequency;
      source.connect(filter);
      filter.connect(gain);
      source.start(startTime);
      source.stop(startTime + durationSeconds);
      return;
    }

    const oscillator = audio.createOscillator();
    oscillator.frequency.setValueAtTime(frequency, startTime);
    oscillator.frequency.exponentialRampToValueAtTime(
      frequency * 0.5,
      startTime + durationSeconds,
    );
    oscillator.connect(gain);
    oscillator.start(startTime);
    oscillator.stop(startTime + durationSeconds);
  }

  return {
    setVolume(nextVolume): void {
      volume = Number.isFinite(nextVolume)
        ? Math.min(1.5, Math.max(0, nextVolume))
        : 1;
      if (context !== null && masterGain !== null) {
        masterGain.gain.setValueAtTime(volume, context.currentTime);
      }
    },

    resume(): void {
      const audio = ensureContext();
      if (audio === null || audio.state === "running") return;
      void audio.resume().catch(() => undefined);
    },

    suspend(): void {
      if (context === null || context.state !== "running") return;
      void context.suspend().catch(() => undefined);
    },

    playAction(action): void {
      if (action === null) return;
      switch (action.kind) {
        case "flying-predator-dash":
          play(1800, 1, 0.3, true);
          break;
        case "ground-predator-dash":
          play(130, 0.5, 0.4);
          break;
        case "prey-dodge":
          play(900, 0.2, 0.2, true);
          break;
      }
    },

    playCry(role): void {
      play(role === "predator" ? 110 : 700, 0.9, 0.5);
    },

    playManualFlair(): void {
      play(2500, 0.4, 0.15, true);
    },

    playClashImpact(): void {
      play(90, 1.2, 0.6);
      play(500, 0.5, 0.5, true);
    },

    playVictory(playerWon): void {
      play(playerWon ? 520 : 90, 1.2, 0.4);
    },

    update(deltaSeconds, frame): void {
      if (context === null || context.state !== "running" || disposed || deltaSeconds <= 0) return;

      const distance = Math.hypot(
        frame.player.x - frame.ai.x,
        frame.player.z - frame.ai.z,
      );

      heartbeatSeconds -= deltaSeconds;
      if (distance < 35 && heartbeatSeconds <= 0) {
        heartbeatSeconds = 0.3 + distance / 50;
        play(60, 0.18, 0.6);
      }

      if (
        frame.player.speed > 7 &&
        !frame.playerCanFly &&
        random() < deltaSeconds * 9
      ) {
        play(250, 0.09, 0.25, true);
      }

      if (random() < deltaSeconds * 1.5) {
        play(400, 1.5, 0.04, true);
      }

      if (
        frame.ai.speed > 7 &&
        distance < 22 &&
        random() < deltaSeconds * 8
      ) {
        play(180, 0.1, 0.3 * (1 - distance / 22), true);
      }
    },

    dispose(): void {
      if (disposed) return;
      disposed = true;
      if (context !== null) void context.close().catch(() => undefined);
      context = null;
      noiseBuffer = null;
    },
  };
}
