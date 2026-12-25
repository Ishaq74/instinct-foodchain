import { describe, expect, it, vi } from "vitest";
import { createMatchAudio } from "@/client/audio/create-match-audio";

function createFakeAudioContext() {
  const tones: number[] = [];
  const filters: number[] = [];
  const noiseSources: Array<{ start: ReturnType<typeof vi.fn>; stop: ReturnType<typeof vi.fn> }> = [];
  let state: AudioContextState = "suspended";
  const resume = vi.fn(async () => { state = "running"; });
  const suspend = vi.fn(async () => { state = "suspended"; });
  const close = vi.fn(async () => undefined);
  const context = {
    currentTime: 12,
    sampleRate: 8,
    get state() { return state; },
    destination: {},
    createBuffer: vi.fn(() => ({
      getChannelData: () => new Float32Array(8),
    })),
    createGain: () => ({
      gain: {
        setValueAtTime: vi.fn(),
        exponentialRampToValueAtTime: vi.fn(),
      },
      connect: vi.fn(),
    }),
    createOscillator: () => ({
      frequency: {
        setValueAtTime: (frequency: number) => tones.push(frequency),
        exponentialRampToValueAtTime: vi.fn(),
      },
      connect: vi.fn(),
      start: vi.fn(),
      stop: vi.fn(),
    }),
    createBiquadFilter: () => ({
      frequency: {
        set value(frequency: number) {
          filters.push(frequency);
        },
      },
      connect: vi.fn(),
    }),
    createBufferSource: () => {
      const source = { start: vi.fn(), stop: vi.fn(), connect: vi.fn(), buffer: null };
      noiseSources.push(source);
      return source;
    },
    resume,
    suspend,
    close,
  } as unknown as AudioContext;

  return { context, tones, filters, noiseSources, resume, suspend, close };
}

describe("createMatchAudio", () => {
  it("creates and resumes the AudioContext lazily", () => {
    const fake = createFakeAudioContext();
    const createContext = vi.fn(() => fake.context);
    const audio = createMatchAudio(createContext);

    expect(createContext).not.toHaveBeenCalled();
    audio.resume();

    expect(createContext).toHaveBeenCalledOnce();
    expect(fake.context.createBuffer).toHaveBeenCalledOnce();
    expect(fake.resume).toHaveBeenCalledOnce();
    audio.resume();
    expect(createContext).toHaveBeenCalledOnce();
  });

  it("maps predator dashes and prey dodges to their historical synthesized sounds", () => {
    const fake = createFakeAudioContext();
    const audio = createMatchAudio(() => fake.context);
    audio.resume();

    audio.playAction({
      kind: "ground-predator-dash",
      staminaAfter: 85,
      cooldownAfter: 1.5,
      dashDuration: 0.45,
      velocityX: 21,
      velocityZ: 0,
    });
    audio.playAction({
      kind: "prey-dodge",
      staminaAfter: 85,
      cooldownAfter: 1.5,
      dashDuration: 0.25,
      velocityX: 15,
      velocityZ: 0,
    });
    audio.playAction({
      kind: "flying-predator-dash",
      staminaAfter: 85,
      cooldownAfter: 1.5,
      dashDuration: 1.1,
      velocityX: 0,
      velocityY: -7.5,
      velocityZ: 30,
    });

    expect(fake.tones).toEqual([130, 900]);
    expect(fake.filters).toEqual([1800]);
    expect(fake.noiseSources).toHaveLength(2);
  });

  it("plays role-specific cries, manual flair and match results", () => {
    const fake = createFakeAudioContext();
    const audio = createMatchAudio(() => fake.context);
    audio.resume();

    audio.playCry("predator");
    audio.playCry("prey");
    audio.playManualFlair();
    audio.playClashImpact();
    audio.playVictory(true);
    audio.playVictory(false);

    expect(fake.tones).toEqual([110, 700, 90, 520, 90]);
    expect(fake.filters).toEqual([2500, 500]);
    expect(fake.noiseSources).toHaveLength(2);
  });

  it("adds a proximity heartbeat and keeps running sounds out of flying species", () => {
    const terrestrial = createFakeAudioContext();
    const terrestrialAudio = createMatchAudio(() => terrestrial.context);
    terrestrialAudio.resume();
    terrestrialAudio.update(1, {
      player: { x: 0, z: 0, speed: 9 },
      ai: { x: 10, z: 0, speed: 0 },
      playerCanFly: false,
    });

    expect(terrestrial.tones).toContain(60);
    expect(terrestrial.filters).toContain(250);

    const flying = createFakeAudioContext();
    const flyingAudio = createMatchAudio(() => flying.context);
    flyingAudio.resume();
    flyingAudio.update(1, {
      player: { x: 0, z: 0, speed: 9 },
      ai: { x: 10, z: 0, speed: 0 },
      playerCanFly: true,
    });

    expect(flying.tones).toContain(60);
    expect(flying.filters).not.toContain(250);
  });

  it("suspends and closes the context without throwing", () => {
    const fake = createFakeAudioContext();
    const audio = createMatchAudio(() => fake.context);
    audio.resume();
    audio.suspend();
    audio.dispose();
    audio.dispose();

    expect(fake.suspend).toHaveBeenCalledOnce();
    expect(fake.close).toHaveBeenCalledOnce();
  });
});
