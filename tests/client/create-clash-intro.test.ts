import { afterEach, describe, expect, it } from "vitest";
import * as THREE from "three";
import { createAnimalModel } from "@/client/animals/create-animal-model";
import {
  createClashIntro,
  updateClashIntro,
  type ClashIntro,
} from "@/client/effects/create-clash-intro";

describe("createClashIntro", () => {
  let intro: ClashIntro | undefined;

  afterEach(() => {
    intro?.playerModel.dispose();
    intro?.aiModel.dispose();
    intro = undefined;
  });

  it("starts the animals apart and facing one another", () => {
    const player = createAnimalModel("gazelle");
    const ai = createAnimalModel("lioness");
    intro = createClashIntro(1000, player, ai, false, false);
    const camera = new THREE.PerspectiveCamera(68, 16 / 9, 0.1, 260);

    expect(updateClashIntro(intro, 1000, camera, 16 / 9)).toBe(false);
    expect(player.group.position.x).toBeCloseTo(-9.3);
    expect(ai.group.position.x).toBeCloseTo(9.3);
    expect(player.group.rotation.y).toBeCloseTo(Math.PI / 2);
    expect(ai.group.rotation.y).toBeCloseTo(-Math.PI / 2);
    expect(camera.fov).toBe(55);
  });

  it("brings both animals together for the impact pose", () => {
    const player = createAnimalModel("gazelle");
    const ai = createAnimalModel("lioness");
    intro = createClashIntro(0, player, ai, false, false);
    const camera = new THREE.PerspectiveCamera(68, 16 / 9, 0.1, 260);

    updateClashIntro(intro, 1801, camera, 16 / 9);

    expect(player.group.position.x).toBeCloseTo(-1.3);
    expect(ai.group.position.x).toBeCloseTo(1.3);
    expect(player.group.position.y).toBeCloseTo(0.4792);
    const head = player.group.getObjectByName("animal-head") as THREE.Group | undefined;
    const headGeometry = head?.getObjectByName("animal-static-geometry") as THREE.Mesh | undefined;
    expect(head).toBeDefined();
    expect(headGeometry?.userData.staticPartNames).toContain("animal-head-shape");
    expect(head?.rotation.x).toBeCloseTo(-0.3 + Math.sin(54.03) * 0.08);
  });

  it("keeps flying species elevated during the approach", () => {
    const player = createAnimalModel("falcon");
    const ai = createAnimalModel("gazelle");
    intro = createClashIntro(0, player, ai, true, false);
    const camera = new THREE.PerspectiveCamera(68, 1, 0.1, 260);

    updateClashIntro(intro, 0, camera, 1);

    expect(player.group.position.y).toBeCloseTo(4.2);
    expect(camera.position.length()).toBeGreaterThan(10);
  });


  it("matches the prototype's leg and wing movement during the approach", () => {
    const player = createAnimalModel("gazelle");
    const ai = createAnimalModel("falcon");
    intro = createClashIntro(0, player, ai, false, true);
    const camera = new THREE.PerspectiveCamera(68, 16 / 9, 0.1, 260);
    const elapsedSeconds = 1.2;

    updateClashIntro(intro, elapsedSeconds * 1000, camera, 16 / 9, () => 0.5);

    const legs = player.group.children.filter((child) => child.name.startsWith("animal-leg-"));
    expect(legs).toHaveLength(4);
    for (const leg of legs) {
      const direction = Math.sign(leg.position.x) * Math.sign(leg.position.z);
      expect(leg.rotation.x).toBeCloseTo(Math.sin(elapsedSeconds * 18) * direction * 0.9);
    }

    const wings = ai.group.children.filter((child) => child.name.startsWith("animal-wing-"));
    expect(wings).toHaveLength(2);
    for (const wing of wings) {
      expect(wing.rotation.z).toBeCloseTo(
        Math.sign(wing.position.x) * Math.sin(elapsedSeconds * 12) * 0.6,
      );
    }
    expect(player.group.position.y).toBeCloseTo(Math.abs(Math.sin(elapsedSeconds * 14)) * 0.25);
  });

  it("normalizes species for the intro and fits both animals in landscape and portrait views", () => {
    const player = createAnimalModel("rabbit");
    const ai = createAnimalModel("deer");
    const playerScale = player.group.scale.clone();
    intro = createClashIntro(0, player, ai, false, false);
    const camera = new THREE.PerspectiveCamera(68, 16 / 9, 0.1, 260);

    expect(player.group.scale.x).toBeGreaterThan(playerScale.x);
    expect(player.group.scale.x).toBeGreaterThan(ai.group.scale.x);

    updateClashIntro(intro, 1000, camera, 16 / 9);
    const landscapeBounds = new THREE.Box3()
      .setFromObject(player.group)
      .union(new THREE.Box3().setFromObject(ai.group));
    const landscapeSize = landscapeBounds.getSize(new THREE.Vector3());
    const landscapeHalfVerticalFov = THREE.MathUtils.degToRad(camera.fov * 0.5);
    const landscapeHalfHorizontalFov = Math.atan(
      Math.tan(landscapeHalfVerticalFov) * (16 / 9),
    );
    const landscapeAngle = (1 - 1.6) * 0.22;
    const landscapeHalfWidth =
      (Math.abs(Math.cos(landscapeAngle)) * landscapeSize.x +
        Math.abs(Math.sin(landscapeAngle)) * landscapeSize.z) * 0.5;
    const landscapeHalfHeight =
      landscapeSize.y * 0.5 + (landscapeSize.x + landscapeSize.z) * 0.03;
    const landscapeDistance = camera.position.distanceTo(
      landscapeBounds.getCenter(new THREE.Vector3()),
    );
    expect(landscapeDistance * Math.tan(landscapeHalfHorizontalFov))
      .toBeGreaterThanOrEqual(landscapeHalfWidth);
    expect(landscapeDistance * Math.tan(landscapeHalfVerticalFov))
      .toBeGreaterThanOrEqual(landscapeHalfHeight);

    const landscapePlayerX = Math.abs(player.group.position.x);
    updateClashIntro(intro, 1200, camera, 9 / 16);
    const portraitBounds = new THREE.Box3()
      .setFromObject(player.group)
      .union(new THREE.Box3().setFromObject(ai.group));
    const portraitSize = portraitBounds.getSize(new THREE.Vector3());
    const portraitHalfVerticalFov = THREE.MathUtils.degToRad(camera.fov * 0.5);
    const portraitHalfHorizontalFov = Math.atan(
      Math.tan(portraitHalfVerticalFov) * (9 / 16),
    );
    const portraitAngle = (1.2 - 1.6) * 0.22;
    const portraitHalfWidth =
      (Math.abs(Math.cos(portraitAngle)) * portraitSize.x +
        Math.abs(Math.sin(portraitAngle)) * portraitSize.z) * 0.5;
    const portraitHalfHeight =
      portraitSize.y * 0.5 + (portraitSize.x + portraitSize.z) * 0.03;
    const portraitDistance = camera.position.distanceTo(
      portraitBounds.getCenter(new THREE.Vector3()),
    );
    expect(portraitDistance * Math.tan(portraitHalfHorizontalFov))
      .toBeGreaterThanOrEqual(portraitHalfWidth);
    expect(portraitDistance * Math.tan(portraitHalfVerticalFov))
      .toBeGreaterThanOrEqual(portraitHalfHeight);
    expect(Math.abs(player.group.position.x)).toBeLessThan(landscapePlayerX);
  });

  it("keeps deterministic camera shake around the fitted composition", () => {
    const player = createAnimalModel("gazelle");
    const ai = createAnimalModel("lioness");
    intro = createClashIntro(0, player, ai, false, false);
    const camera = new THREE.PerspectiveCamera(68, 16 / 9, 0.1, 260);

    updateClashIntro(intro, 2000, camera, 16 / 9, () => 0.5);
    const basePosition = camera.position.clone();
    updateClashIntro(intro, 2000, camera, 16 / 9, () => 0.75);

    const shake = (2.4 - 2) * 0.4;
    expect(camera.position.x - basePosition.x).toBeCloseTo(shake / 2);
    expect(camera.position.y - basePosition.y).toBeCloseTo(shake / 2);
    expect(camera.position.z).toBeCloseTo(basePosition.z);
  });

  it("reports completion after the historical 3.8-second sequence", () => {
    const player = createAnimalModel("gazelle");
    const ai = createAnimalModel("lioness");
    const playerScale = player.group.scale.clone();
    const aiScale = ai.group.scale.clone();
    intro = createClashIntro(500, player, ai, false, false);
    const camera = new THREE.PerspectiveCamera(68, 16 / 9, 0.1, 260);

    expect(updateClashIntro(intro, 4299, camera, 16 / 9)).toBe(false);
    expect(updateClashIntro(intro, 4300, camera, 16 / 9)).toBe(true);
    expect(player.group.scale.toArray()).toEqual(playerScale.toArray());
    expect(ai.group.scale.toArray()).toEqual(aiScale.toArray());
  });
});
