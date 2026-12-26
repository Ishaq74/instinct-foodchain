import { describe, expect, it } from "vitest";
import { createBiomeVisualRandom } from "@/client/biomes/create-biome-visual-random";

describe("createBiomeVisualRandom", () => {
  it("repeats the same visual sequence for the same seed", () => {
    const first = createBiomeVisualRandom(0x12345678);
    const second = createBiomeVisualRandom(0x12345678);

    expect(Array.from({ length: 12 }, first)).toEqual(
      Array.from({ length: 12 }, second),
    );
  });

  it("uses independent sequences for different biome seeds", () => {
    const savanna = createBiomeVisualRandom(0x5a7a11a);
    const prairie = createBiomeVisualRandom(0x9a411e);

    expect(Array.from({ length: 8 }, savanna)).not.toEqual(
      Array.from({ length: 8 }, prairie),
    );
  });

  it("always returns values in the half-open unit interval", () => {
    const random = createBiomeVisualRandom(0xd35e47);

    for (let index = 0; index < 100; index += 1) {
      const value = random();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });
});
