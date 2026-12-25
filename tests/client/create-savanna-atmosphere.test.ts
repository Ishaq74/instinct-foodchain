import * as THREE from "three";
import { afterEach, describe, expect, it } from "vitest";
import {
  createSavannaAtmosphere,
  updateSavannaAtmosphere,
} from "@/client/biomes/create-savanna-atmosphere";
import { savannaPresentation } from "@/client/biomes/savanna-presentation";

describe("createSavannaAtmosphere", () => {
  let motes: THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial> | undefined;

  afterEach(() => {
    motes?.geometry.dispose();
    motes?.material.dispose();
    motes = undefined;
  });

  it("creates the configured number of deterministic ambient particles", () => {
    motes = createSavannaAtmosphere(savannaPresentation, () => 0.5);

    const positions = motes.geometry.getAttribute("position") as THREE.BufferAttribute;
    expect(motes.name).toBe("savanna-atmosphere-motes");
    expect(motes.frustumCulled).toBe(false);
    expect(positions.count).toBe(savannaPresentation.atmosphere.moteCount);
    expect(positions.getX(0)).toBe(0);
    expect(positions.getY(0)).toBe(savannaPresentation.atmosphere.moteHeight / 2);
    expect(positions.getZ(0)).toBe(0);
    expect(motes.material.color.getHex()).toBe(savannaPresentation.atmosphere.moteColor);
    expect(motes.material.size).toBe(savannaPresentation.atmosphere.moteSize);
    expect(motes.material.opacity).toBe(savannaPresentation.atmosphere.moteOpacity);
    expect(motes.material.depthWrite).toBe(false);
  });

  it("drifts, falls, wraps horizontally and follows the player", () => {
    let calls = 0;
    motes = createSavannaAtmosphere(savannaPresentation, () => {
      calls += 1;
      return calls % 3 === 1 ? 0.9875 : calls % 3 === 2 ? 0.03125 : 0.5;
    });

    const positions = motes.geometry.getAttribute("position") as THREE.BufferAttribute;
    const initialX = positions.getX(0);
    const initialY = positions.getY(0);

    updateSavannaAtmosphere(motes, 1, 0, { x: 12, z: -8 });

    expect(positions.getX(0)).toBeCloseTo(
      initialX +
        savannaPresentation.atmosphere.moteDriftSpeed -
        savannaPresentation.atmosphere.moteHorizontalRange * 2,
    );
    expect(positions.getY(0)).toBeCloseTo(
      initialY - savannaPresentation.atmosphere.moteFallSpeed,
    );
    expect(motes.position.toArray()).toEqual([12, 0, -8]);
    expect(positions.version).toBe(1);
  });

  it("wraps particles back to the top after they fall below the field", () => {
    motes = createSavannaAtmosphere(savannaPresentation, () => 0.5);
    const positions = motes.geometry.getAttribute("position") as THREE.BufferAttribute;
    positions.setY(0, 0.01);

    updateSavannaAtmosphere(motes, 1, 0, { x: 0, z: 0 });

    expect(positions.getY(0)).toBe(savannaPresentation.atmosphere.moteHeight);
  });
});
