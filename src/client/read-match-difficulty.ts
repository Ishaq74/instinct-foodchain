export type MatchDifficulty = "easy" | "normal" | "hard";

/** Reads the current difficulty, migrating the legacy numeric value if needed. */
export function readMatchDifficulty(
  readValue: () => string | null,
  legacyDifficulty: number,
): MatchDifficulty {
  try {
    const stored = readValue();
    if (stored === "easy" || stored === "normal" || stored === "hard") return stored;
  } catch {
    return "normal";
  }

  if (legacyDifficulty <= 0.85) return "easy";
  if (legacyDifficulty >= 1.12) return "hard";
  return "normal";
}
