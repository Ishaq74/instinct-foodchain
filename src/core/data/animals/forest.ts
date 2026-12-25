import type { AnimalDefinition } from "@/core/types/animal";

export const forestAnimals = {
  wolf: {
    id: "wolf",
    biome: "forest",
    role: "predator",
    normalSpeed: 5,
    sprintSpeed: 15,
    staminaDrain: 9,
    visionRange: 48,
    canFly: false,
  },

  lynx: {
    id: "lynx",
    biome: "forest",
    role: "predator",
    normalSpeed: 4,
    sprintSpeed: 18,
    staminaDrain: 24,
    visionRange: 50,
    canFly: false,
  },

  deer: {
    id: "deer",
    biome: "forest",
    role: "prey",
    normalSpeed: 5,
    sprintSpeed: 14,
    staminaDrain: 8,
    visionRange: 42,
    canFly: false,
  },

  hare: {
    id: "hare",
    biome: "forest",
    role: "prey",
    normalSpeed: 5,
    sprintSpeed: 16,
    staminaDrain: 13,
    visionRange: 38,
    canFly: false,
  },
} as const satisfies Record<
  "wolf" | "lynx" | "deer" | "hare",
  AnimalDefinition
>;
