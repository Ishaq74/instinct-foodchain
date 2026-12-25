import * as THREE from "three";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createFlairTrail,
  disposeFlairTrail,
  updateFlairTrail,
  type FlairTrail,
} from "@/client/effects/create-flair-trail";

describe("createFlairTrail", () => {
  let trail: FlairTrail | undefined;

  afterEach(() => {
    if (trail !== undefined) disposeFlairTrail(trail);
    trail = undefined;
  });

  it("creates fourteen particles with the historical role color", () => {
    trail = createFlairTrail("predator");

    const positions = trail.geometry.getAttribute("position") as THREE.BufferAttribute;
    expect(trail.name).toBe("match-flair-trail");
    expect(trail.frustumCulled).toBe(false);
    expect(trail.visible).toBe(false);
    expect(positions.count).toBe(14);
    expect(trail.material.color.getHex()).toBe(0x66ffee);
    expect(trail.material.depthWrite).toBe(false);
  });

  it("uses the prey color and follows the player-to-AI trail while active", () => {
    trail = createFlairTrail("prey");

    expect(trail.material.color.getHex()).toBe(0xff5533);
    updateFlairTrail(
      trail,
      0,
      { x: 10, z: 20 },
      { x: -10, z: -20 },
      true,
    );

    const positions = trail.geometry.getAttribute("position") as THREE.BufferAttribute;
    expect(trail.visible).toBe(true);
    expect(positions.getX(0)).toBe(-10);
    expect(positions.getY(0)).toBeCloseTo(0.5);
    expect(positions.getZ(0)).toBe(-20);
    expect(positions.getX(7)).toBeGreaterThan(-10);
    expect(positions.version).toBe(1);
  });

  it("hides and stops updating the trail when the Core flair expires", () => {
    trail = createFlairTrail("prey");
    updateFlairTrail(
      trail,
      1000,
      { x: 10, z: 20 },
      { x: -10, z: -20 },
      true,
    );
    const positions = trail.geometry.getAttribute("position") as THREE.BufferAttribute;
    const previousVersion = positions.version;
    const previousX = positions.getX(0);

    updateFlairTrail(
      trail,
      2000,
      { x: 30, z: 40 },
      { x: -30, z: -40 },
      false,
    );

    expect(trail.visible).toBe(false);
    expect(positions.version).toBe(previousVersion);
    expect(positions.getX(0)).toBe(previousX);
  });

  it("disposes its geometry and material", () => {
    trail = createFlairTrail("predator");
    const geometry = trail.geometry;
    const material = trail.material;
    const geometryDispose = vi.spyOn(geometry, "dispose");
    const materialDispose = vi.spyOn(material, "dispose");

    disposeFlairTrail(trail);

    expect(geometryDispose).toHaveBeenCalledOnce();
    expect(materialDispose).toHaveBeenCalledOnce();
    trail = undefined;
  });
});
