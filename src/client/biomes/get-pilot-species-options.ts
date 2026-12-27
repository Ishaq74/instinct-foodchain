import { animalCatalog } from "@/core/data/animals";
import type { AnimalRole, AnimalSpeciesId, BiomeId } from "@/core/types/animal";

export interface PilotSpeciesOptions {
  readonly playerSpecies: readonly AnimalSpeciesId[];
  readonly aiSpecies: readonly AnimalSpeciesId[];
}

/**
 * Returns the species available to the player and opposing AI for one biome.
 * Ordering follows the Core catalog, matching the menu's existing option order.
 */
export function getPilotSpeciesOptions(
  biome: BiomeId,
  playerRole: AnimalRole,
): PilotSpeciesOptions {
  const biomeSpecies = Object.values(animalCatalog).filter(
    (animal) => animal.biome === biome,
  );
  const aiRole: AnimalRole = playerRole === "prey" ? "predator" : "prey";

  return {
    playerSpecies: biomeSpecies
      .filter((animal) => animal.role === playerRole)
      .map((animal) => animal.id),
    aiSpecies: biomeSpecies
      .filter((animal) => animal.role === aiRole)
      .map((animal) => animal.id),
  };
}
