import type { AnimalDefinition } from "@/core/types/animal";

export const desertAnimals = {
  fennec: {
    id: "fennec",
    biome: "desert",
    role: "predator",
    normalSpeed: 5,
    sprintSpeed: 14,
    staminaDrain: 11,
    visionRange: 55,
    canFly: false,
  },

  "golden-eagle": {
    id: "golden-eagle",
    biome: "desert",
    role: "predator",
    normalSpeed: 12,
    sprintSpeed: 20,
    staminaDrain: 14,
    visionRange: 95,
    canFly: true,
  },

  jerboa: {
    id: "jerboa",
    biome: "desert",
    role: "prey",
    normalSpeed: 5,
    sprintSpeed: 15,
    staminaDrain: 12,
    visionRange: 36,
    canFly: false,
  },
} as const satisfies Record<
  "fennec" | "golden-eagle" | "jerboa",
  AnimalDefinition
>;
