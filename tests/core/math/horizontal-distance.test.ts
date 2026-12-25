import { describe, expect, it } from "vitest";
import { horizontalDistance } from "@/core/math/horizontal-distance";

describe("horizontalDistance", () => {
  it("returns zero for the same horizontal position", () => {
    expect(horizontalDistance({ x: 4, z: -2 }, { x: 4, z: -2 })).toBe(0);
  });

  it("measures distance along one axis", () => {
    expect(horizontalDistance({ x: 1, z: 2 }, { x: 7, z: 2 })).toBe(6);
    expect(horizontalDistance({ x: 1, z: 2 }, { x: 1, z: -3 })).toBe(5);
  });

  it("uses the Pythagorean distance on the XZ plane", () => {
    expect(horizontalDistance({ x: 0, z: 0 }, { x: 3, z: 4 })).toBe(5);
  });

  it("handles negative coordinates", () => {
    expect(horizontalDistance({ x: -3, z: -4 }, { x: 0, z: 0 })).toBe(5);
  });

  it("ignores vertical position", () => {
    const first = { x: 0, y: 100, z: 0 };
    const second = { x: 3, y: -20, z: 4 };

    expect(horizontalDistance(first, second)).toBe(5);
  });
});
