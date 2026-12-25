import { describe, expect, it, vi } from "vitest";
import { advanceMatchState } from "@/core/game/advance-match-state";
import { createMatchState } from "@/core/game/create-match-state";
import type { AiControlledAnimal } from "@/core/ai/advance-animal-ai-frame";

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
const state = () => createMatchState({
  player: { ...animal, x: -20 },
  ai: { ...animal, x: 20 },
  playerDefinition: prey,
  aiDefinition: predator,
  refuge: { x: 40, z: 75 },
  windAngle: 0,
  concealmentZones: [],
});

describe("advanceMatchState", () => {
  it("advances animals and match timers through one frame", () => {
    const initial = state();
    const result = advanceMatchState({
      state: initial,
      playerMovement: { moveX: 1, moveZ: 0, runRequested: false },
      cryRequested: false,
      manualFlairRequested: false,
      deltaSeconds: 0.1,
      random: () => 1,
    });

    expect(result.frame).not.toBeNull();
    expect(result.state.remainingTime).toBeCloseTo(89.9);
    expect(result.state.predatorHunger).toBeCloseTo(15.05);
    expect(result.state.player.x).toBeGreaterThan(initial.player.x);
  });

  it("stores a victory and makes the match terminal", () => {
    const initial = createMatchState({
      ...{
        player: { ...animal, x: 0 },
        ai: { ...animal, x: 1 },
        playerDefinition: predator,
        aiDefinition: prey,
        refuge: { x: 50, z: 75 },
        windAngle: 0,
        concealmentZones: [],
      },
    });
    const first = advanceMatchState({
      state: initial,
      playerMovement: { moveX: 0, moveZ: 0, runRequested: false },
      cryRequested: false,
      manualFlairRequested: false,
      // The prey sprints away at 15 units/s; this short frame keeps it
      // inside the historical 1.1-unit capture radius after moving.
      deltaSeconds: 0.001,
      random: () => 1,
    });

    expect(first.state.victory).toEqual({
      winner: "predator",
      reason: "prey-captured",
    });

    const random = vi.fn(() => 0);
    const second = advanceMatchState({
      state: first.state,
      playerMovement: { moveX: 1, moveZ: 1, runRequested: true },
      cryRequested: true,
      manualFlairRequested: true,
      deltaSeconds: 1,
      random,
    });

    expect(second.state).toBe(first.state);
    expect(second.frame).toBeNull();
    expect(random).not.toHaveBeenCalled();
  });

  it("preserves state and frame event details for the Client", () => {
    const initial = state();
    const result = advanceMatchState({
      state: initial,
      playerMovement: { moveX: 0, moveZ: 0, runRequested: false },
      cryRequested: true,
      manualFlairRequested: false,
      deltaSeconds: 0.1,
      random: () => 1,
    });

    expect(result.frame?.cryEmitted).toBe(true);
    expect(result.state.player.cryCooldownSeconds).toBeCloseTo(7.9);
    expect(result.state.flairSeconds).toBeCloseTo(1.9);
  });

  it("preserves caller-owned match and animal properties", () => {
    const initial = createMatchState({
      player: { ...animal, cosmeticKey: "skin-a" },
      ai: { ...animal, brainKey: "brain-a" },
      playerDefinition: prey,
      aiDefinition: predator,
      refuge: { x: 40, z: 75 },
      windAngle: 0,
      concealmentZones: [],
    });
    const result = advanceMatchState({
      state: initial,
      playerMovement: { moveX: 0, moveZ: 0, runRequested: false },
      cryRequested: false,
      manualFlairRequested: false,
      deltaSeconds: 0.1,
      random: () => 1,
    });

    expect(result.state.player.cosmeticKey).toBe("skin-a");
    expect(result.state.ai.brainKey).toBe("brain-a");
  });
});
