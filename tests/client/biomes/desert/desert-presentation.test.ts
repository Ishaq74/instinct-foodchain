import { describe, expect, it } from "vitest";
import { desertPresentation } from "@/client/biomes/desert/desert-presentation";

describe("desertPresentation", () => {
  it("defines independent dune, rock, scrub and cactus layers", () => {
    expect(desertPresentation.dunes.amplitude).toBe(0.45);
    expect(desertPresentation.dunes.frequency).toBe(0.035);
    expect(desertPresentation.rocks.count).toBe(170);
    expect(desertPresentation.scrub.count).toBe(260);
    expect(desertPresentation.cacti.count).toBe(32);
    expect(desertPresentation.atmosphere.count).toBe(180);
    expect(desertPresentation.wind.amplitude).toBe(0.035);
  });
});
