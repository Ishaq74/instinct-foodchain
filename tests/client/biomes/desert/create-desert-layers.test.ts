import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { desertPresentation } from "@/client/biomes/desert/desert-presentation";
import { createDesertRocks } from "@/client/biomes/desert/create-desert-rocks";
import { createDesertScrub } from "@/client/biomes/desert/create-desert-scrub";
import { createDesertCacti } from "@/client/biomes/desert/create-desert-cacti";

describe("desert presentation layers", () => {
  it("creates the configured rock, scrub and cactus instances", () => {
    const scene = new THREE.Scene();
    createDesertRocks(scene, desertPresentation, () => 0.5);
    createDesertScrub(scene, desertPresentation, () => 0.5, { value: 0 });
    createDesertCacti(scene, desertPresentation, () => 0.5);
    expect((scene.getObjectByName("desert-rock-instances") as THREE.InstancedMesh).count).toBe(170);
    const scrub = scene.children.filter((object) => object.name.startsWith("desert-scrub-")) as THREE.InstancedMesh[];
    expect(scrub.reduce((sum, mesh) => sum + mesh.count, 0)).toBe(260);
    expect((scene.getObjectByName("desert-cactus-trunks") as THREE.InstancedMesh).count).toBe(32);
    scene.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      object.geometry.dispose();
      for (const material of (Array.isArray(object.material) ? object.material : [object.material])) material.dispose();
    });
  });
});
