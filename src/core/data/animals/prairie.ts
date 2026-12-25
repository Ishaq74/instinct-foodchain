import type { AnimalDefinition } from "@/core/types/animal";

export const prairieAnimals = {
  falcon: {
    id: "falcon",
    biome: "prairie",
    role: "predator",
    normalSpeed: 12,
    sprintSpeed: 19,
    staminaDrain: 12,
    visionRange: 90,
    canFly: true,
  },

  fox: {
    id: "fox",
    biome: "prairie",
    role: "predator",
    normalSpeed: 5,
    sprintSpeed: 15,
    staminaDrain: 14,
    visionRange: 42,
    canFly: false,
  },

  rabbit: {
    id: "rabbit",
    biome: "prairie",
    role: "prey",
    normalSpeed: 4,
    sprintSpeed: 13,
    staminaDrain: 14,
    visionRange: 35,
    canFly: false,
  },
} as const satisfies Record<
  "falcon" | "fox" | "rabbit",
  AnimalDefinition
>;
