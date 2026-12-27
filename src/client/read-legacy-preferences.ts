export type LegacyPreferences = Record<string, unknown>;

/**
 * Reads the prototype preference object once and safely handles unavailable
 * storage, malformed JSON, and values that are not objects.
 */
export function readLegacyPreferences(
  readValue: () => string | null,
): LegacyPreferences {
  try {
    const value: unknown = JSON.parse(readValue() ?? "{}");
    return value !== null && typeof value === "object"
      ? value as LegacyPreferences
      : {};
  } catch {
    return {};
  }
}
