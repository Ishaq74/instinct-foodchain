import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { createAnimalModel } from "@/client/animals/create-animal-model";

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
      const body = model.group.getObjectByName("animal-body");

      expect(body).toBeInstanceOf(THREE.Mesh);
      const geometry = (body as THREE.Mesh).geometry;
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

    expect(cheetah.group.getObjectByName("animal-spot-1-0")).toBeInstanceOf(THREE.Mesh);
    expect(cheetah.group.getObjectByName("animal-cheetah-tear-1")).toBeInstanceOf(THREE.Mesh);
    expect(wolf.group.getObjectByName("animal-cheek-tuft-1-0")).toBeInstanceOf(THREE.Mesh);
    expect(zebra.group.getObjectByName("animal-stripe-1-0")).toBeInstanceOf(THREE.Mesh);
    expect(gazelle.group.getObjectByName("animal-horn-1")).toBeInstanceOf(THREE.Mesh);
    expect(fox.group.getObjectByName("animal-tail")).toBeInstanceOf(THREE.Mesh);
    expect(falcon.group.getObjectByName("animal-wing-1")).toBeInstanceOf(THREE.Group);
    expect(eagle.group.scale.x).toBe(1.4);

    for (const model of [cheetah, zebra, gazelle, fox, falcon, eagle, wolf]) model.dispose();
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
    expect(groups[1].group.getObjectByName("animal-spot-1-0")).toBeInstanceOf(THREE.Mesh);
    expect(groups[2].group.getObjectByName("animal-horn-1")).toBeInstanceOf(THREE.Mesh);
    expect(groups[3].group.getObjectByName("animal-stripe-1-0")).toBeInstanceOf(THREE.Mesh);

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

  it("animates head movement independently from the locomotion gait", () => {
    const model = createAnimalModel("wolf");
    const head = model.group.getObjectByName("animal-head");

    expect(head).toBeInstanceOf(THREE.Group);
    model.updateAnimation(0, 0.25, false, 0);
    expect(Math.abs((head as THREE.Group).rotation.y)).toBeGreaterThan(0);

    model.dispose();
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

    expect(fox.group.getObjectByName("animal-tail")).toBeInstanceOf(THREE.Mesh);

    fox.dispose();
  });

  it("creates distinct forest animal models and deer antlers", () => {
    const wolf = createAnimalModel("wolf");
    const lynx = createAnimalModel("lynx");
    const deer = createAnimalModel("deer");
    const hare = createAnimalModel("hare");

    expect(wolf.group.name).toBe("animal-model-wolf");
    expect(wolf.group.getObjectByName("animal-tail-tip")).toBeInstanceOf(THREE.Mesh);
    expect(lynx.group.getObjectByName("animal-ear-tuft-1")).toBeInstanceOf(THREE.Mesh);
    expect(deer.group.getObjectByName("animal-antler-1")).toBeInstanceOf(THREE.Mesh);
    expect(deer.group.getObjectByName("animal-antler-tine-1")).toBeInstanceOf(THREE.Mesh);
    expect(hare.group.getObjectByName("animal-ear-1")).toBeInstanceOf(THREE.Mesh);

    hare.updateAnimation(8, 0.2, false, 0.4);
    expect(hare.group.position.y).toBeGreaterThan(0.4);

    for (const model of [wolf, lynx, deer, hare]) model.dispose();
  });

  it("creates desert animal models with fennec ears, eagle wings and jerboa hind legs", () => {
    const fennec = createAnimalModel("fennec");
    const eagle = createAnimalModel("golden-eagle");
    const jerboa = createAnimalModel("jerboa");

    expect(fennec.group.getObjectByName("animal-ear-1")).toBeInstanceOf(THREE.Mesh);
    expect(eagle.group.getObjectByName("animal-wing-1")).toBeInstanceOf(THREE.Group);
    expect(jerboa.group.getObjectByName("animal-leg-1--1")).toBeInstanceOf(THREE.Group);
    jerboa.updateAnimation(8, 0.2, false, 0.25);
    expect(jerboa.group.position.y).toBeGreaterThan(0.25);

    for (const model of [fennec, eagle, jerboa]) model.dispose();
  });

  it("rejects an unknown species without a presentation model", () => {
    expect(() => createAnimalModel("unknown" as never)).toThrow(
      'No 3D model is defined for "unknown".',
    );
  });
});
