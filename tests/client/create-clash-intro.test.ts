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

  it("reports completion after the historical 3.8-second sequence", () => {
    const player = createAnimalModel("gazelle");
    const ai = createAnimalModel("lioness");
    intro = createClashIntro(500, player, ai, false, false);
    const camera = new THREE.PerspectiveCamera(68, 16 / 9, 0.1, 260);

    expect(updateClashIntro(intro, 4299, camera, 16 / 9)).toBe(false);
    expect(updateClashIntro(intro, 4300, camera, 16 / 9)).toBe(true);
  });
});
