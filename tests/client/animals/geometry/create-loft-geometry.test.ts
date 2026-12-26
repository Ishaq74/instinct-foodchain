import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { createLoftGeometry } from "@/client/animals/shared/geometry/create-loft-geometry";

describe("createLoftGeometry", () => {
  it("creates finite indexed geometry with interpolated rings and vertex colours", () => {
    const geometry = createLoftGeometry(
      [
        [-1, 0, 0.01],
        [-0.5, 0, 0.2, 0.16],
        [0.5, 0.1, 0.18, 0.2],
        [1, 0.1, 0.01],
      ],
      () => new THREE.Color("#c5934e"),
    );

    const positions = geometry.getAttribute("position");
    const colors = geometry.getAttribute("color");
    const normals = geometry.getAttribute("normal");

    expect(positions.count).toBe(9 * 12);
    expect(colors.count).toBe(positions.count);
    expect(normals.count).toBe(positions.count);
    expect(geometry.index?.count).toBe(8 * 12 * 6);
    expect(Array.from(positions.array).every(Number.isFinite)).toBe(true);
    expect(Array.from(colors.array).every(Number.isFinite)).toBe(true);
    expect(Array.from(normals.array).every(Number.isFinite)).toBe(true);
    expect(geometry.boundingBox).toBeNull();

    geometry.dispose();
  });

  it("keeps the loft bounds inside the supplied ring extents", () => {
    const geometry = createLoftGeometry(
      [[-1, 0, 0.1], [0, 0, 0.2, 0.15], [1, 0, 0.1]],
      () => new THREE.Color("#ffffff"),
    );
    geometry.computeBoundingBox();

    expect(geometry.boundingBox?.min.z).toBe(-1);
    expect(geometry.boundingBox?.max.z).toBe(1);
    expect(geometry.boundingBox?.max.x).toBeLessThanOrEqual(0.2);
    expect(geometry.boundingBox?.max.y).toBeLessThanOrEqual(0.15);

    geometry.dispose();
  });
});
