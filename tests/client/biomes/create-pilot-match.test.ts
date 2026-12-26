import { describe, expect, it } from "vitest";
import { createPilotMatch } from "@/client/biomes/create-pilot-match";
import { savannaPilotScenario } from "@/client/biomes/savanna/savanna-pilot";
import { prairiePilotScenario } from "@/client/biomes/prairie/prairie-pilot";
import { forestPilotScenario } from "@/client/biomes/forest/forest-pilot";
import { desertPilotScenario } from "@/client/biomes/desert/desert-pilot";
import { randomizePilotScenario } from "@/client/biomes/pilot-scenario";

describe("randomizePilotScenario", () => {
  it("uses independent historical animal and refuge offsets without mutating the scenario", () => {
    const randomValues = [0, 0.75, 0.25];
    const random = () => randomValues.shift() ?? 0.5;
    const randomized = randomizePilotScenario(savannaPilotScenario, random);

    expect(randomized.playerSpawn).toEqual({ x: -15, z: 0, angle: 0 });
    expect(randomized.aiSpawn).toEqual({ x: 7.5, z: -45, angle: 0 });
    expect(randomized.refuge).toEqual({ x: -15, z: 75 });
    expect(randomized.refuge).not.toBe(savannaPilotScenario.refuge);
    expect(randomized.concealmentZones).toHaveLength(30);
    expect(randomized.concealmentZones[0]).toEqual({ x: 0, z: 0, radius: 8 });
    expect(randomized.concealmentZones).not.toBe(savannaPilotScenario.concealmentZones);
    expect(randomized.randomizeHistoricalWorld).toBe(false);
    expect(randomized.windAngle).toBe(3.5);
    expect(savannaPilotScenario.playerSpawn.x).toBe(0);
    expect(savannaPilotScenario.aiSpawn.x).toBe(0);
    expect(savannaPilotScenario.refuge.x).toBe(0);
  });

  it("generates prototype cover patches for the prairie and passes them to Core", () => {
    const scenario = randomizePilotScenario(prairiePilotScenario, () => 0.5);

    expect(scenario.concealmentZones).toHaveLength(30);
    expect(scenario.concealmentZones[0]).toEqual({ x: 0, z: 0, radius: 8 });
    expect(scenario.randomizeHistoricalWorld).toBe(false);
    expect(scenario.windAngle).toBe(3.5);

    const match = createPilotMatch(
      { playerSpeciesId: "rabbit", aiSpeciesId: "falcon" },
      scenario,
    );
    expect(match.concealmentZones).toBe(scenario.concealmentZones);
    expect(match.player.y).toBe(0);
    expect(match.ai.y).toBe(14);
  });

  it("preserves the authored cover layout for the new forest and desert biomes", () => {
    const forest = randomizePilotScenario(forestPilotScenario, () => 0.5);
    const desert = randomizePilotScenario(desertPilotScenario, () => 0.5);

    expect(forest.concealmentZones).toBe(forestPilotScenario.concealmentZones);
    expect(desert.concealmentZones).toBe(desertPilotScenario.concealmentZones);
  });

  it("rejects random values outside the Math.random contract", () => {
    expect(() => randomizePilotScenario(savannaPilotScenario, () => 1))
      .toThrow("The scenario random source must return a value in [0, 1).");
    expect(() => randomizePilotScenario(savannaPilotScenario, () => Number.NaN))
      .toThrow("The scenario random source must return a value in [0, 1).");
  });
});

describe("createPilotMatch", () => {
  it("creates a gazelle player against a lioness AI", () => {
    const match = createPilotMatch();

    expect(match.playerDefinition.id).toBe("gazelle");
    expect(match.playerDefinition.role).toBe("prey");
    expect(match.aiDefinition.id).toBe("lioness");
    expect(match.aiDefinition.role).toBe("predator");
  });

  it("accepts another prey and predator from the same supported biome", () => {
    const match = createPilotMatch({
      playerSpeciesId: "zebra",
      aiSpeciesId: "cheetah",
    });

    expect(match.playerDefinition.id).toBe("zebra");
    expect(match.aiDefinition.id).toBe("cheetah");
  });

  it("creates a prairie match from prairie prey and predator definitions", () => {
    const match = createPilotMatch(
      { playerSpeciesId: "rabbit", aiSpeciesId: "falcon" },
      prairiePilotScenario,
    );

    expect(match.playerDefinition.id).toBe("rabbit");
    expect(match.aiDefinition.id).toBe("falcon");
    expect(match.playerDefinition.biome).toBe("prairie");
    expect(match.aiDefinition.biome).toBe("prairie");
    expect(match.player).toMatchObject({ x: 0, z: 0, angle: 0 });
    expect(match.ai).toMatchObject({ x: 0, z: -45, angle: 0 });
    expect(match.refuge).toBe(prairiePilotScenario.refuge);
  });

  it("creates a forest match with deer prey and wolf predator definitions", () => {
    const match = createPilotMatch(
      { playerSpeciesId: "deer", aiSpeciesId: "wolf" },
      forestPilotScenario,
    );

    expect(match.playerDefinition.id).toBe("deer");
    expect(match.aiDefinition.id).toBe("wolf");
    expect(match.playerDefinition.biome).toBe("forest");
    expect(match.aiDefinition.biome).toBe("forest");
    expect(match.player).toMatchObject({ x: 0, z: 0, angle: 0 });
    expect(match.ai).toMatchObject({ x: 0, z: -25, angle: 0 });
    expect(match.refuge).toBe(forestPilotScenario.refuge);
  });

  it("creates a desert match with jerboa prey and fennec predator definitions", () => {
    const match = createPilotMatch(
      { playerSpeciesId: "jerboa", aiSpeciesId: "fennec" },
      desertPilotScenario,
    );

    expect(match.playerDefinition.id).toBe("jerboa");
    expect(match.aiDefinition.id).toBe("fennec");
    expect(match.playerDefinition.biome).toBe("desert");
    expect(match.aiDefinition.biome).toBe("desert");
    expect(match.player).toMatchObject({ x: 0, z: 0, angle: 0 });
    expect(match.ai).toMatchObject({ x: 0, z: -25, angle: 0 });
    expect(match.refuge).toBe(desertPilotScenario.refuge);

    const eagleMatch = createPilotMatch(
      { playerSpeciesId: "jerboa", aiSpeciesId: "golden-eagle" },
      desertPilotScenario,
    );
    expect(eagleMatch.aiDefinition.canFly).toBe(true);
    expect(eagleMatch.ai.y).toBe(14);
  });

  it("starts a player-controlled flying predator at the historical altitude", () => {
    const match = createPilotMatch(
      { playerSpeciesId: "falcon", aiSpeciesId: "rabbit" },
      prairiePilotScenario,
    );

    expect(match.playerDefinition.canFly).toBe(true);
    expect(match.player.y).toBe(14);
    expect(match.ai.y).toBe(0);
  });

  it("scales only the AI movement speeds according to the selected difficulty", () => {
    const normal = createPilotMatch();
    const easy = createPilotMatch({ difficulty: "easy" });
    const hard = createPilotMatch({ difficulty: "hard" });

    expect(easy.aiDefinition.normalSpeed).toBeCloseTo(normal.aiDefinition.normalSpeed * 0.85);
    expect(easy.aiDefinition.sprintSpeed).toBeCloseTo(normal.aiDefinition.sprintSpeed * 0.85);
    expect(hard.aiDefinition.normalSpeed).toBeCloseTo(normal.aiDefinition.normalSpeed * 1.12);
    expect(hard.aiDefinition.sprintSpeed).toBeCloseTo(normal.aiDefinition.sprintSpeed * 1.12);
    expect(easy.playerDefinition).toBe(normal.playerDefinition);
    expect(easy.aiDefinition.visionRange).toBe(normal.aiDefinition.visionRange);
    expect(easy.aiDefinition.staminaDrain).toBe(normal.aiDefinition.staminaDrain);
  });

  it("supports controlling the predator while the AI controls the prey", () => {
    const match = createPilotMatch({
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
    expect(() => createPilotMatch({
      playerSpeciesId: "gazelle",
      aiSpeciesId: "zebra",
    })).toThrow("The pilot match requires one predator and one prey.");
  });

  it("rejects species from a different biome than the supplied scenario", () => {
    expect(() => createPilotMatch({ playerSpeciesId: "deer" })).toThrow(
      'The selected species must belong to the "savanna" pilot scenario.',
    );
  });

  it("places the animals and refuge in a playable starting layout", () => {
    const match = createPilotMatch();

    expect(match.player).toMatchObject({ x: 0, y: 0, z: 0, angle: 0, stamina: 100 });
    expect(match.ai).toMatchObject({ x: 0, y: 0, z: -45, angle: 0, stamina: 100 });
    expect(match.refuge).toBe(savannaPilotScenario.refuge);
    expect(match.windAngle).toBe(savannaPilotScenario.windAngle);
    expect(match.concealmentZones).toBe(savannaPilotScenario.concealmentZones);
    expect(match.concealmentZones).toHaveLength(4);
  });

  it("builds the Core state from the supplied scenario data", () => {
    const scenario = {
      ...savannaPilotScenario,
      playerSpawn: { x: 12, z: 34, angle: 0.5 },
      aiSpawn: { x: -8, z: -16, angle: 2 },
      refuge: { x: 40, z: 60 },
      windAngle: 0.25,
      concealmentZones: [{ x: 3, z: 4, radius: 5 }],
    };

    const match = createPilotMatch({}, scenario);

    expect(match.player).toMatchObject({ x: 12, z: 34, angle: 0.5 });
    expect(match.ai).toMatchObject({ x: -8, z: -16, angle: 2 });
    expect(match.refuge).toBe(scenario.refuge);
    expect(match.windAngle).toBe(0.25);
    expect(match.concealmentZones).toBe(scenario.concealmentZones);
  });

  it("starts with the standard Core match timers", () => {
    const match = createPilotMatch();

    expect(match.remainingTime).toBe(90);
    expect(match.predatorHunger).toBe(15);
    expect(match.flairSeconds).toBe(0);
    expect(match.victory).toBeNull();
  });
});
