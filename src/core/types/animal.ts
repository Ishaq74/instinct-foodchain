
export type BiomeId =
  | "savanna"
  | "prairie"
  | "forest"
  | "desert";

export type AnimalRole = "predator" | "prey";

export type AnimalSpeciesId =
  | "lioness"
  | "cheetah"
  | "gazelle"
  | "zebra"
  | "falcon"
  | "fox"
  | "rabbit"
  | "wolf"
  | "lynx"
  | "deer"
  | "hare"
  | "fennec"
  | "golden-eagle"
  | "jerboa";

export interface AnimalDefinition {
  readonly id: AnimalSpeciesId;
  readonly biome: BiomeId;
  readonly role: AnimalRole;

  readonly normalSpeed: number;
  readonly sprintSpeed: number;
  readonly staminaDrain: number;
  readonly visionRange: number;

  readonly canFly: boolean;
}
