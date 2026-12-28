import type { AnimalRole, AnimalSpeciesId } from "@/core/types/animal";

export interface StoredMatchSelection {
  readonly playerRole: AnimalRole;
  readonly playerSpecies?: AnimalSpeciesId;
  readonly aiSpecies?: AnimalSpeciesId;
}

/** Reads and validates the persisted player/opponent selection. */
export function readMatchSelection(
  readValue: () => string | null,
  isKnownSpecies: (value: string) => boolean,
): StoredMatchSelection {
  try {
    const raw: unknown = JSON.parse(readValue() ?? "null");
    if (raw === null || typeof raw !== "object") return { playerRole: "prey" };
    const value = raw as Record<string, unknown>;
    const isSpecies = (candidate: unknown): candidate is AnimalSpeciesId =>
      typeof candidate === "string" && isKnownSpecies(candidate);

    return {
      playerRole: value.playerRole === "predator" ? "predator" : "prey",
      ...(isSpecies(value.playerSpecies) ? { playerSpecies: value.playerSpecies } : {}),
      ...(isSpecies(value.aiSpecies) ? { aiSpecies: value.aiSpecies } : {}),
    };
  } catch {
    return { playerRole: "prey" };
  }
}
