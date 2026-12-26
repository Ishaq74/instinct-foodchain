import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { prairiePresentation } from "@/client/biomes/prairie/prairie-presentation";
import { prairiePilotScenario } from "@/client/biomes/prairie/prairie-pilot";
import { createPrairieGrass } from "@/client/biomes/prairie/create-prairie-grass";
import { createPrairieRocks } from "@/client/biomes/prairie/create-prairie-rocks";
import { createPrairieHedgerows } from "@/client/biomes/prairie/create-prairie-hedgerows";
import { createPrairieFlowers } from "@/client/biomes/prairie/create-prairie-flowers";
import { createPrairieLandmarks } from "@/client/biomes/prairie/create-prairie-landmarks";

describe("prairie presentation layers", () => {
  it("creates the configured grass, rocks, hedgerows, flowers and landmarks", () => {
    const random = () => 0.5;
    const grass = createPrairieGrass(prairiePresentation, random, { value: 0 }, prairiePilotScenario.concealmentZones);
    const rocks = createPrairieRocks(prairiePresentation, random);
    const hedges = createPrairieHedgerows(prairiePresentation, random);
    const flowers = createPrairieFlowers(prairiePresentation, random);
    const landmarks = createPrairieLandmarks(prairiePresentation, random);
    expect(grass.count).toBe(9000);
    expect(rocks.count).toBe(500);
    expect(hedges.count).toBe(420);
    expect(flowers.children).toHaveLength(4);
    expect((flowers.children[0] as THREE.InstancedMesh).count).toBe(220);
    expect(landmarks.getObjectByName("prairie-pond")).toBeInstanceOf(THREE.Mesh);
    expect((landmarks.getObjectByName("prairie-distant-hills") as THREE.InstancedMesh).count).toBe(26);
    for (const root of [grass, rocks, hedges, flowers, landmarks]) {
      root.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;
        object.geometry.dispose();
        for (const material of (Array.isArray(object.material) ? object.material : [object.material])) material.dispose();
      });
    }
  });
});
