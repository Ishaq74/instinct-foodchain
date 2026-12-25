import { describe, expect, it } from "vitest";
import type { AiControlledAnimal } from "@/core/ai/advance-animal-ai-frame";
import { createMatchState } from "@/core/game/create-match-state";
import {
  advancePlayingMatch,
  pauseMatch,
  resumeMatch,
  returnToMenu,
  startMatch,
} from "@/application/match-lifecycle";

const predator = {
  id: "lioness", biome: "savanna", role: "predator",
  normalSpeed: 4, sprintSpeed: 17, staminaDrain: 22,
  visionRange: 45, canFly: false,
} as const;
const prey = {
  id: "gazelle", biome: "savanna", role: "prey",
  normalSpeed: 5, sprintSpeed: 15, staminaDrain: 8,
  visionRange: 40, canFly: false,
} as const;
const animal: AiControlledAnimal = {
  x: 0, y: 0, z: 0, angle: 0, speed: 0, stamina: 100,
  actionCooldownSeconds: 0, cryCooldownSeconds: 0,
  frozenRemainingSeconds: 0, dashRemainingSeconds: 0,
  velocityX: 0, velocityY: 0, velocityZ: 0, knownTarget: null,
};
const createMatch = (predatorX = 0, preyX = 20) => createMatchState({
  player: { ...animal, x: predatorX },
  ai: { ...animal, x: preyX },
  playerDefinition: predator,
  aiDefinition: prey,
  refuge: { x: 40, z: 75 },
  windAngle: 0,
  concealmentZones: [],
});
const noMovement = { moveX: 0, moveZ: 0, runRequested: false };

describe("match application lifecycle", () => {
  it("starts a prepared Core match in the playing phase", () => {
    const match = createMatch();
    const state = startMatch({ status: "menu" }, match);
    expect(state.status).toBe("playing");
    expect(state.match).toBe(match);
  });

  it("rejects starting a match that already has a result", () => {
    const match = {
      ...createMatch(),
      victory: { winner: "prey", reason: "time-expired" },
    } as const;
    expect(() => startMatch({ status: "menu" }, match)).toThrow(
      "A match with an existing victory cannot be started.",
    );
  });

  it("pauses without changing the Core match", () => {
    const match = createMatch();
    const paused = pauseMatch(startMatch({ status: "menu" }, match));
    expect(paused.status).toBe("paused");
    expect(paused.match).toBe(match);
  });

  it("resumes the same match state", () => {
    const match = createMatch();
    const resumed = resumeMatch(pauseMatch(startMatch({ status: "menu" }, match)));
    expect(resumed.status).toBe("playing");
    expect(resumed.match).toBe(match);
  });

  it("advances the match only through the playing phase", () => {
    const result = advancePlayingMatch(startMatch({ status: "menu" }, createMatch()), {
      playerMovement: noMovement,
      cryRequested: false,
      manualFlairRequested: false,
      deltaSeconds: 0.1,
      random: () => 1,
    });
    expect(result.state.status).toBe("playing");
    expect(result.state.match.remainingTime).toBeCloseTo(89.9);
    expect(result.frame).not.toBeNull();
  });

  it("transitions to finished as soon as Core records a victory", () => {
    const result = advancePlayingMatch(startMatch({ status: "menu" }, createMatch(0, 1)), {
      playerMovement: noMovement,
      cryRequested: false,
      manualFlairRequested: false,
      deltaSeconds: 0.001,
      random: () => 1,
    });
    expect(result.state.status).toBe("finished");
    if (result.state.status !== "finished") {
      throw new Error("Expected a finished application state.");
    }
    expect(result.state.match.victory).toEqual({
      winner: "predator",
      reason: "prey-captured",
    });
  });

  it("returns to the menu after the result phase", () => {
    const result = advancePlayingMatch(startMatch({ status: "menu" }, createMatch(0, 1)), {
      playerMovement: noMovement,
      cryRequested: false,
      manualFlairRequested: false,
      deltaSeconds: 0.001,
      random: () => 1,
    });
    if (result.state.status !== "finished") {
      throw new Error("Expected a finished application state.");
    }
    expect(returnToMenu(result.state)).toEqual({ status: "menu" });
  });
});
