import { describe, expect, it } from "vitest";
import { createMatch } from "@/client/biomes/create-match-match";
import { savannaScenario } from "@/client/biomes/savanna/savanna-scenario";
import { prairieScenario } from "@/client/biomes/prairie/prairie-scenario";
import { forestScenario } from "@/client/biomes/forest/forest-scenario";
import { desertScenario } from "@/client/biomes/desert/desert-scenario";
import { randomizeMatchScenario } from "@/client/biomes/match-scenario";

describe("randomizeMatchScenario", () => {
  it("uses independent historical animal and refuge offsets without mutating the scenario", () => {
    const randomValues = [0, 0.75, 0.25];
    const random = () => randomValues.shift() ?? 0.5;
    const randomized = randomizeMatchScenario(savannaScenario, random);

    expect(randomized.playerSpawn).toEqual({ x: -15, z: 0, angle: 0 });
    expect(randomized.aiSpawn).toEqual({ x: 7.5, z: -45, angle: 0 });
    expect(randomized.refuge).toEqual({ x: -15, z: 75 });
    expect(randomized.refuge).not.toBe(savannaScenario.refuge);
    expect(randomized.concealmentZones).toHaveLength(30);
    expect(randomized.concealmentZones[0]).toEqual({ x: 0, z: 0, radius: 8 });
    expect(randomized.concealmentZones).not.toBe(savannaScenario.concealmentZones);
    expect(randomized.randomizeHistoricalWorld).toBe(false);
    expect(randomized.windAngle).toBe(3.5);
    expect(savannaScenario.playerSpawn.x).toBe(0);
    expect(savannaScenario.aiSpawn.x).toBe(0);
    expect(savannaScenario.refuge.x).toBe(0);
  });

  it("generates prototype cover patches for the prairie and passes them to Core", () => {
    const scenario = randomizeMatchScenario(prairieScenario, () => 0.5);

    expect(scenario.concealmentZones).toHaveLength(30);
    expect(scenario.concealmentZones[0]).toEqual({ x: 0, z: 0, radius: 8 });
    expect(scenario.randomizeHistoricalWorld).toBe(false);
    expect(scenario.windAngle).toBe(3.5);

    const match = createMatch(
      { playerSpeciesId: "rabbit", aiSpeciesId: "falcon" },
      scenario,
    );
    expect(match.concealmentZones).toBe(scenario.concealmentZones);
    expect(match.player.y).toBe(0);
    expect(match.ai.y).toBe(14);
  });

  it("preserves the authored cover layout for the new forest and desert biomes", () => {
    const forest = randomizeMatchScenario(forestScenario, () => 0.5);
    const desert = randomizeMatchScenario(desertScenario, () => 0.5);

    expect(forest.concealmentZones).toBe(forestScenario.concealmentZones);
    expect(desert.concealmentZones).toBe(desertScenario.concealmentZones);
  });

  it("rejects random values outside the Math.random contract", () => {
    expect(() => randomizeMatchScenario(savannaScenario, () => 1))
      .toThrow("The scenario random source must return a value in [0, 1).");
    expect(() => randomizeMatchScenario(savannaScenario, () => Number.NaN))
      .toThrow("The scenario random source must return a value in [0, 1).");
  });
});

describe("createMatch", () => {
  it("creates a gazelle player against a lioness AI", () => {
    const match = createMatch();

    expect(match.playerDefinition.id).toBe("gazelle");
    expect(match.playerDefinition.role).toBe("prey");
    expect(match.aiDefinition.id).toBe("lioness");
    expect(match.aiDefinition.role).toBe("predator");
  });

  it("accepts another prey and predator from the same supported biome", () => {
    const match = createMatch({
      playerSpeciesId: "zebra",
      aiSpeciesId: "cheetah",
    });

    expect(match.playerDefinition.id).toBe("zebra");
    expect(match.aiDefinition.id).toBe("cheetah");
  });

  it("creates a prairie match from prairie prey and predator definitions", () => {
    const match = createMatch(
      { playerSpeciesId: "rabbit", aiSpeciesId: "falcon" },
      prairieScenario,
    );

    expect(match.playerDefinition.id).toBe("rabbit");
    expect(match.aiDefinition.id).toBe("falcon");
    expect(match.playerDefinition.biome).toBe("prairie");
    expect(match.aiDefinition.biome).toBe("prairie");
    expect(match.player).toMatchObject({ x: 0, z: 0, angle: 0 });
    expect(match.ai).toMatchObject({ x: 0, z: -45, angle: 0 });
    expect(match.refuge).toBe(prairieScenario.refuge);
  });

  it("creates a forest match with deer prey and wolf predator definitions", () => {
    const match = createMatch(
      { playerSpeciesId: "deer", aiSpeciesId: "wolf" },
      forestScenario,
    );

    expect(match.playerDefinition.id).toBe("deer");
    expect(match.aiDefinition.id).toBe("wolf");
    expect(match.playerDefinition.biome).toBe("forest");
    expect(match.aiDefinition.biome).toBe("forest");
    expect(match.player).toMatchObject({ x: 0, z: 0, angle: 0 });
    expect(match.ai).toMatchObject({ x: 0, z: -25, angle: 0 });
    expect(match.refuge).toBe(forestScenario.refuge);
  });

  it("creates a desert match with jerboa prey and fennec predator definitions", () => {
    const match = createMatch(
      { playerSpeciesId: "jerboa", aiSpeciesId: "fennec" },
      desertScenario,
    );

    expect(match.playerDefinition.id).toBe("jerboa");
    expect(match.aiDefinition.id).toBe("fennec");
    expect(match.playerDefinition.biome).toBe("desert");
    expect(match.aiDefinition.biome).toBe("desert");
    expect(match.player).toMatchObject({ x: 0, z: 0, angle: 0 });
    expect(match.ai).toMatchObject({ x: 0, z: -25, angle: 0 });
    expect(match.refuge).toBe(desertScenario.refuge);

    const eagleMatch = createMatch(
      { playerSpeciesId: "jerboa", aiSpeciesId: "golden-eagle" },
      desertScenario,
    );
    expect(eagleMatch.aiDefinition.canFly).toBe(true);
    expect(eagleMatch.ai.y).toBe(14);
  });

  it("starts a player-controlled flying predator at the historical altitude", () => {
    const match = createMatch(
      { playerSpeciesId: "falcon", aiSpeciesId: "rabbit" },
      prairieScenario,
    );

    expect(match.playerDefinition.canFly).toBe(true);
    expect(match.player.y).toBe(14);
    expect(match.ai.y).toBe(0);
  });

  it("scales only the AI movement speeds according to the selected difficulty", () => {
    const normal = createMatch();
    const easy = createMatch({ difficulty: "easy" });
    const hard = createMatch({ difficulty: "hard" });

    expect(easy.aiDefinition.normalSpeed).toBeCloseTo(normal.aiDefinition.normalSpeed * 0.85);
    expect(easy.aiDefinition.sprintSpeed).toBeCloseTo(normal.aiDefinition.sprintSpeed * 0.85);
    expect(hard.aiDefinition.normalSpeed).toBeCloseTo(normal.aiDefinition.normalSpeed * 1.12);
    expect(hard.aiDefinition.sprintSpeed).toBeCloseTo(normal.aiDefinition.sprintSpeed * 1.12);
    expect(easy.playerDefinition).toBe(normal.playerDefinition);
    expect(easy.aiDefinition.visionRange).toBe(normal.aiDefinition.visionRange);
    expect(easy.aiDefinition.staminaDrain).toBe(normal.aiDefinition.staminaDrain);
  });

  it("supports controlling the predator while the AI controls the prey", () => {
    const match = createMatch({
      playerSpeciesId: "lioness",
      aiSpeciesId: "gazelle",
    });

    expect(match.playerDefinition.id).toBe("lioness");
    expect(match.playerDefinition.role).toBe("predator");
    expect(match.aiDefinition.id).toBe("gazelle");
    expect(match.aiDefinition.role).toBe("prey");
    expect(match.player).toMatchObject({ x: 0, z: -45, angle: 0 });
    expect(match.ai).toMatchObject({ x: 0, z: 0, angle: 0 });
  });

  it("rejects two species with the same role", () => {
    expect(() => createMatch({
      playerSpeciesId: "gazelle",
      aiSpeciesId: "zebra",
    })).toThrow("The match match requires one predator and one prey.");
  });

  it("rejects species from a different biome than the supplied scenario", () => {
    expect(() => createMatch({ playerSpeciesId: "deer" })).toThrow(
      'The selected species must belong to the "savanna" match scenario.',
    );
  });

  it("places the animals and refuge in a playable starting layout", () => {
    const match = createMatch();

    expect(match.player).toMatchObject({ x: 0, y: 0, z: 0, angle: 0, stamina: 100 });
    expect(match.ai).toMatchObject({ x: 0, y: 0, z: -45, angle: 0, stamina: 100 });
    expect(match.refuge).toBe(savannaScenario.refuge);
    expect(match.windAngle).toBe(savannaScenario.windAngle);
    expect(match.concealmentZones).toBe(savannaScenario.concealmentZones);
    expect(match.concealmentZones).toHaveLength(4);
  });

  it("builds the Core state from the supplied scenario data", () => {
    const scenario = {
      ...savannaScenario,
      playerSpawn: { x: 12, z: 34, angle: 0.5 },
      aiSpawn: { x: -8, z: -16, angle: 2 },
      refuge: { x: 40, z: 60 },
      windAngle: 0.25,
      concealmentZones: [{ x: 3, z: 4, radius: 5 }],
    };

    const match = createMatch({}, scenario);

    expect(match.player).toMatchObject({ x: 12, z: 34, angle: 0.5 });
    expect(match.ai).toMatchObject({ x: -8, z: -16, angle: 2 });
    expect(match.refuge).toBe(scenario.refuge);
    expect(match.windAngle).toBe(0.25);
    expect(match.concealmentZones).toBe(scenario.concealmentZones);
  });

  it("starts with the standard Core match timers", () => {
    const match = createMatch();

    expect(match.remainingTime).toBe(90);
    expect(match.predatorHunger).toBe(15);
    expect(match.flairSeconds).toBe(0);
    expect(match.victory).toBeNull();
  });
});
