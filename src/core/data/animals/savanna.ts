
import type { AnimalDefinition } from "@/core/types/animal";

export const savannaAnimals = {
  lioness: {
    id: "lioness",
    biome: "savanna",
    role: "predator",
    normalSpeed: 4,
    sprintSpeed: 17,
    staminaDrain: 22,
    visionRange: 45,
    canFly: false,
  },

  cheetah: {
    id: "cheetah",
    biome: "savanna",
    role: "predator",
    normalSpeed: 4,
    sprintSpeed: 21,
    staminaDrain: 34,
    visionRange: 45,
    canFly: false,
  },

  gazelle: {
    id: "gazelle",
    biome: "savanna",
    role: "prey",
    normalSpeed: 5,
    sprintSpeed: 15,
    staminaDrain: 8,
    visionRange: 40,
    canFly: false,
  },

  zebra: {
    id: "zebra",
    biome: "savanna",
    role: "prey",
    normalSpeed: 5,
    sprintSpeed: 14,
    staminaDrain: 6,
    visionRange: 46,
    canFly: false,
  },
} as const satisfies Record<
  "lioness" | "cheetah" | "gazelle" | "zebra",
  AnimalDefinition
>;
