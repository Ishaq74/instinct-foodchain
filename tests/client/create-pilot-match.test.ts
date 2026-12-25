import { describe, expect, it } from "vitest";
import {
  createPilotMatch,
  PILOT_CONCEALMENT_ZONES,
  PILOT_REFUGE,
} from "@/client/create-pilot-match";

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

  it("rejects a predator selected as the player", () => {
    expect(() => createPilotMatch({ playerSpeciesId: "lioness" })).toThrow(
      "The pilot player must select a prey species.",
    );
  });

  it("rejects species from a biome not yet implemented by the pilot scene", () => {
    expect(() => createPilotMatch({ playerSpeciesId: "deer" })).toThrow(
      "The browser pilot currently supports savanna species only.",
    );
  });

  it("places the animals and refuge in a playable starting layout", () => {
    const match = createPilotMatch();

    expect(match.player).toMatchObject({ x: 0, y: 0, z: 0, stamina: 100 });
    expect(match.ai).toMatchObject({ x: 0, y: 0, z: -25, stamina: 100 });
    expect(match.refuge).toBe(PILOT_REFUGE);
    expect(match.concealmentZones).toBe(PILOT_CONCEALMENT_ZONES);
    expect(match.concealmentZones).toHaveLength(4);
  });

  it("starts with the standard Core match timers", () => {
    const match = createPilotMatch();

    expect(match.remainingTime).toBe(90);
    expect(match.predatorHunger).toBe(15);
    expect(match.flairSeconds).toBe(0);
    expect(match.victory).toBeNull();
  });
});
