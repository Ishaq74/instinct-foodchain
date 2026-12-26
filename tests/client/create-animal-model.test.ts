import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { createAnimalModel, type AnimalModel } from "@/client/animals/create-animal-model";
import { mergeStaticAnimalGeometry } from "@/client/animals/shared/merge-static-animal-geometry";
function staticParts(model: AnimalModel): string[] {
 const parts: string[] = [];
 model.group.traverse((object) => {
  if (object instanceof THREE.Mesh && object.name === "animal-static-geometry") {
   parts.push(...(object.userData.staticPartNames as string[]));
  }
 });
 expect(parts.length).toBeGreaterThan(0);
 return parts;
}

describe("createAnimalModel", () => {
  it("builds a detailed, vertex-coloured body for every playable species", () => {
    const species = [
      "lioness",
      "cheetah",
      "gazelle",
      "zebra",
      "falcon",
      "fox",
      "rabbit",
      "wolf",
      "lynx",
      "deer",
      "hare",
      "fennec",
      "golden-eagle",
      "jerboa",
    ] as const;

    for (const speciesId of species) {
      const model = createAnimalModel(speciesId);
      const body=model.group.getObjectByName("animal-static-geometry");
      expect(body).toBeInstanceOf(THREE.Mesh);
      expect(staticParts(model)).toContain("animal-body");
      const geometry=(body as THREE.Mesh).geometry;
      const positions = geometry.getAttribute("position");
      const colors = geometry.getAttribute("color");
      expect(positions.count).toBeGreaterThan(100);
      expect(colors.count).toBe(positions.count);
      expect(Array.from(positions.array).every(Number.isFinite)).toBe(true);
      expect(Array.from(colors.array).every(Number.isFinite)).toBe(true);
      model.dispose();
    }
  });

  it("keeps the prototype's distinctive model details available by species", () => {
    const cheetah = createAnimalModel("cheetah");
    const zebra = createAnimalModel("zebra");
    const gazelle = createAnimalModel("gazelle");
    const fox = createAnimalModel("fox");
    const falcon = createAnimalModel("falcon");
    const eagle = createAnimalModel("golden-eagle");
    const wolf = createAnimalModel("wolf");
    const lioness = createAnimalModel("lioness");
    const lynx = createAnimalModel("lynx");
    const deer = createAnimalModel("deer");
    const fennec = createAnimalModel("fennec");

    expect(staticParts(lioness)).toContain("animal-whisker-1-0");
    expect(staticParts(cheetah)).toContain("animal-spot-1-0");
    expect(staticParts(cheetah)).toContain("animal-cheetah-tear-1");
    expect(staticParts(wolf)).toContain("animal-cheek-tuft-1-0");
    expect(staticParts(fox)).toContain("animal-cheek-tuft-1-0");
    expect(staticParts(lynx)).toContain("animal-ear-tuft-1");
    expect(staticParts(deer)).toContain("animal-antler-tine-1");
    expect(staticParts(deer)).toContain("animal-rump-patch-1");
    expect(staticParts(fennec)).toContain("animal-whisker-1-0");
    expect(staticParts(zebra)).toContain("animal-stripe-1-0");
    expect(staticParts(gazelle)).toContain("animal-horn-1");
    expect(staticParts(fox)).toContain("animal-tail");
    expect(falcon.group.getObjectByName("animal-wing-1")).toBeInstanceOf(THREE.Group);
    expect(eagle.group.scale.x).toBe(1.4);

    for (const model of [
      lioness, cheetah, zebra, gazelle, fox, falcon, eagle, wolf, lynx, deer, fennec,
    ]) model.dispose();
  });
  it("creates distinct models for the four currently selectable savanna species", () => {
    const models = ["lioness", "cheetah", "gazelle", "zebra"] as const;
    const groups = models.map((species) => createAnimalModel(species));

    expect(groups.map(({ group }) => group.name)).toEqual([
      "animal-model-lioness",
      "animal-model-cheetah",
      "animal-model-gazelle",
      "animal-model-zebra",
    ]);
    expect(staticParts(groups[1])).toContain("animal-spot-1-0");
    expect(staticParts(groups[2])).toContain("animal-horn-1");
    expect(staticParts(groups[3])).toContain("animal-stripe-1-0");

    for (const model of groups) model.dispose();
  });

  it("animates the four legs with speed and preserves the ground height", () => {
    const model = createAnimalModel("gazelle");
    const leg = model.group.getObjectByName("animal-leg-1--1");

    expect(leg).toBeInstanceOf(THREE.Group);
    model.updateAnimation(8, 0.25, false, 1.5);

    expect((leg as THREE.Group).rotation.x).not.toBe(0);
    expect(model.group.position.y).toBe(1.5);

    model.dispose();
  });

  it("keeps an independently rotatable head pivot for every playable species", () => {
    const species = [
      "lioness",
      "cheetah",
      "gazelle",
      "zebra",
      "falcon",
      "fox",
      "rabbit",
      "wolf",
      "lynx",
      "deer",
      "hare",
      "fennec",
      "golden-eagle",
      "jerboa",
    ] as const;

    for (const speciesId of species) {
      const model = createAnimalModel(speciesId);
      const head = model.group.getObjectByName("animal-head");

      expect(head, speciesId).toBeInstanceOf(THREE.Group);
      (head as THREE.Group).rotation.x = 0.2;
      expect((head as THREE.Group).rotation.x, speciesId).toBe(0.2);

      model.dispose();
    }
  });

  it("keeps every species within the expected mesh and geometry budgets", () => {
    const species = [
      "lioness",
      "cheetah",
      "gazelle",
      "zebra",
      "falcon",
      "fox",
      "rabbit",
      "wolf",
      "lynx",
      "deer",
      "hare",
      "fennec",
      "golden-eagle",
      "jerboa",
    ] as const;

    for (const speciesId of species) {
      const model = createAnimalModel(speciesId);
      const isBird = speciesId === "falcon" || speciesId === "golden-eagle";
      let meshCount = 0;
      let vertexCount = 0;

      model.group.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;
        meshCount += 1;
        const positions = object.geometry.getAttribute("position");
        expect(positions, speciesId).toBeDefined();
        vertexCount += positions.count;
        expect(Array.from(positions.array).every(Number.isFinite), speciesId).toBe(true);
        object.geometry.computeBoundingBox();
        expect(object.geometry.boundingBox, speciesId).not.toBeNull();
        expect(object.geometry.boundingBox!.getSize(new THREE.Vector3()).length(), speciesId)
          .toBeGreaterThan(0);
      });

      expect(meshCount, speciesId).toBe(isBird ? 4 : 6);
      expect(vertexCount, speciesId).toBeGreaterThan(0);
      expect(vertexCount, speciesId).toBeLessThan(20_000);
      model.dispose();
    }
  });

  it("merges head details while preserving an independently animated head pivot", () => {
    const model = createAnimalModel("wolf");
    const head = model.group.getObjectByName("animal-head");
    const headMesh = head?.getObjectByName("animal-static-geometry");

    expect(head).toBeInstanceOf(THREE.Group);
    expect(headMesh).toBeInstanceOf(THREE.Mesh);
    expect((headMesh as THREE.Mesh).userData.staticPartNames).toContain("animal-head-shape");
    expect((headMesh as THREE.Mesh).userData.staticPartNames).toContain("animal-cheek-tuft-1-0");
    const bodyMesh = model.group.children.find(
      (object): object is THREE.Mesh =>
        object instanceof THREE.Mesh && object.name === "animal-static-geometry",
    );
    expect(bodyMesh).toBeInstanceOf(THREE.Mesh);
    expect(bodyMesh?.userData.staticPartNames).not.toContain("animal-head-shape");
    expect(staticParts(model)).toContain("animal-head-shape");

    (head as THREE.Group).rotation.x = 0.25;
    expect((head as THREE.Group).rotation.x).toBe(0.25);
    model.dispose();
  });

  it("supports the prototype preview wing amplitude without changing match animation", () => {
    const matchFalcon = createAnimalModel("falcon");
    const matchWing = matchFalcon.group.getObjectByName("animal-wing-1") as THREE.Group;
    matchFalcon.updateAnimation(0, 0.1, false, 0);
    expect(matchWing.rotation.z).toBeCloseTo(Math.sin(0.1 * (1000 / 150)) * 0.45);
    matchFalcon.dispose();

    const previewFalcon = createAnimalModel("falcon");
    const previewWing = previewFalcon.group.getObjectByName("animal-wing-1") as THREE.Group;
    previewFalcon.updateAnimation(0, 0.075, false, 1.8, 0.4);
    expect(previewWing.rotation.z).toBeCloseTo(Math.sin(0.5) * 0.4);
    expect(previewFalcon.group.position.y).toBe(1.8);
    previewFalcon.dispose();
  });

  it("animates falcon wings and the rabbit's running bounce", () => {
    const falcon = createAnimalModel("falcon");
    const wing = falcon.group.getObjectByName("animal-wing-1");
    expect(wing).toBeInstanceOf(THREE.Group);
    falcon.updateAnimation(12, 0.1, true, 14);
    expect((wing as THREE.Group).rotation.z).toBe(-0.7);
    expect(falcon.group.position.y).toBe(14);
    falcon.dispose();

    const rabbit = createAnimalModel("rabbit");
    rabbit.updateAnimation(4, 0.25, false, 0);
    expect(rabbit.group.position.y).toBeGreaterThan(0);
    rabbit.dispose();
  });

  it("builds the fox's distinct tail silhouette", () => {
    const fox = createAnimalModel("fox");

    expect(staticParts(fox)).toContain("animal-tail");

    fox.dispose();
  });

  it("creates distinct forest animal models and deer antlers", () => {
    const wolf = createAnimalModel("wolf");
    const lynx = createAnimalModel("lynx");
    const deer = createAnimalModel("deer");
    const hare = createAnimalModel("hare");

    expect(wolf.group.name).toBe("animal-model-wolf");
    expect(staticParts(wolf)).toContain("animal-tail-tip");
    expect(staticParts(lynx)).toContain("animal-ear-tuft-1");
    expect(staticParts(deer)).toContain("animal-antler-1");
    expect(staticParts(deer)).toContain("animal-antler-tine-1");
    expect(staticParts(hare)).toContain("animal-ear-1");

    hare.updateAnimation(8, 0.2, false, 0.4);
    expect(hare.group.position.y).toBe(0.4);

    for (const model of [wolf, lynx, deer, hare]) model.dispose();
  });

  it("creates desert animal models with fennec ears, eagle wings and jerboa hind legs", () => {
    const fennec = createAnimalModel("fennec");
    const eagle = createAnimalModel("golden-eagle");
    const jerboa = createAnimalModel("jerboa");

    expect(staticParts(fennec)).toContain("animal-ear-1");
    expect(eagle.group.getObjectByName("animal-wing-1")).toBeInstanceOf(THREE.Group);
    expect(jerboa.group.getObjectByName("animal-leg-1--1")).toBeInstanceOf(THREE.Group);
    jerboa.updateAnimation(8, 0.2, false, 0.25);
    expect(jerboa.group.position.y).toBe(0.25);

    for (const model of [fennec, eagle, jerboa]) model.dispose();
  });

  it("keeps one merged body and head mesh plus animated leg or wing meshes", () => {
    const quadruped=createAnimalModel("gazelle"), bird=createAnimalModel("falcon");
    const countMeshes=(model:AnimalModel):number=>{
      let count=0;model.group.traverse(object=>{if(object instanceof THREE.Mesh)count+=1;});return count;
    };
    const quadrupedStatic=quadruped.group.getObjectByName("animal-static-geometry") as THREE.Mesh;
    const birdStatic=bird.group.getObjectByName("animal-static-geometry") as THREE.Mesh;
    const leg=quadruped.group.getObjectByName("animal-leg-mesh") as THREE.Mesh;
    const wing=bird.group.getObjectByName("animal-wing-shape") as THREE.Mesh;
    expect(countMeshes(quadruped)).toBe(6);
    expect(countMeshes(bird)).toBe(4);
    expect(quadruped.group.getObjectByName("animal-head")).toBeInstanceOf(THREE.Group);
    expect(bird.group.getObjectByName("animal-head")).toBeInstanceOf(THREE.Group);
    expect(quadrupedStatic.material).toBe(birdStatic.material);
    expect(leg.material).toBe(wing.material);
    quadruped.dispose();
    expect(wing.material).toBe(birdStatic.material);
    bird.dispose();
  });


  it("preserves source meshes and owned geometry when a static merge fails", () => {
    const group = new THREE.Group();
    const material = new THREE.MeshStandardMaterial({ color: 0xffffff });
    const firstGeometry = new THREE.BoxGeometry(1, 1, 1);
    const secondGeometry = new THREE.BoxGeometry(1, 1, 1);
    secondGeometry.setAttribute(
      "customOnlyOnSecondMesh",
      new THREE.Float32BufferAttribute([0, 0, 0], 1),
    );
    const firstMesh = new THREE.Mesh(firstGeometry, material);
    const secondMesh = new THREE.Mesh(secondGeometry, material);
    group.add(firstMesh, secondMesh);
    const ownedGeometries = new Set([firstGeometry, secondGeometry]);
    const disposeFirst = vi.spyOn(firstGeometry, "dispose");
    const disposeSecond = vi.spyOn(secondGeometry, "dispose");

    expect(() => mergeStaticAnimalGeometry(group, [], ownedGeometries)).toThrow(
      "Unable to merge static animal geometry: incompatible vertex attributes.",
    );
    expect(firstMesh.parent).toBe(group);
    expect(secondMesh.parent).toBe(group);
    expect(ownedGeometries).toEqual(new Set([firstGeometry, secondGeometry]));
    expect(disposeFirst).not.toHaveBeenCalled();
    expect(disposeSecond).not.toHaveBeenCalled();

    firstGeometry.dispose();
    secondGeometry.dispose();
    material.dispose();
  });

  it("preserves the prototype's rabbit-only hop and locomotion cadence", () => {
    const rabbit = createAnimalModel("rabbit");
    const rabbitLeg = rabbit.group.getObjectByName("animal-leg-1--1") as THREE.Group;
    rabbit.updateAnimation(4, 0.25, false, 0.2);
    expect(rabbit.group.position.y).toBeGreaterThan(0.2);
    expect(rabbit.group.position.y).toBeLessThanOrEqual(0.55);
    expect(rabbitLeg.rotation.x).toBeCloseTo(-Math.sin(5) * 0.4);
    rabbit.dispose();

    for (const species of ["hare", "jerboa"] as const) {
      const model = createAnimalModel(species);
      const leg = model.group.getObjectByName("animal-leg-1--1") as THREE.Group;
      model.updateAnimation(4, 0.25, false, 0.2);
      expect(model.group.position.y).toBe(0.2);
      expect(leg.rotation.x).toBeCloseTo(-Math.sin(2.8) * 0.4);
      model.dispose();
    }
  });

  it("preserves species-specific tail details after moving them into presentation data", () => {
    const lioness = createAnimalModel("lioness");
    const fox = createAnimalModel("fox");
    const wolf = createAnimalModel("wolf");
    const lynx = createAnimalModel("lynx");

    expect(staticParts(lioness)).toContain("animal-tail");
    expect(staticParts(fox)).toContain("animal-tail");
    expect(staticParts(wolf)).toContain("animal-tail-tip");
    expect(staticParts(lynx)).toContain("animal-tail-tip");
    expect(staticParts(lioness)).not.toContain("animal-tail-tip");

    for (const model of [lioness, fox, wolf, lynx]) model.dispose();
  });

  it("rejects an unknown species without a presentation model", () => {
    expect(() => createAnimalModel("unknown" as never)).toThrow(
      'No 3D model is defined for "unknown".',
    );
  });
});
