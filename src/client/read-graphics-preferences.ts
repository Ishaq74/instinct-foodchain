export type RenderQualityMode = "auto" | "low" | "high";
export type GraphicsAmbience = "day" | "dusk" | "night";
export type ShadowPreference = "on" | "off";

/** Reads the current quality setting, then falls back to the legacy value. */
export function readRenderQualityPreference(
  readValue: () => string | null,
  readLegacyValue: () => unknown,
): RenderQualityMode {
  try {
    const stored = readValue();
    if (stored === "auto" || stored === "low" || stored === "high") return stored;

    const legacy = readLegacyValue();
    if (legacy === "auto" || legacy === "low" || legacy === "high") return legacy;
  } catch {
    // Automatic quality is the safe fallback when storage cannot be read.
  }
  return "auto";
}

/** Reads the ambience setting; storage errors deliberately skip legacy migration. */
export function readAmbiencePreference(
  readValue: () => string | null,
  readLegacyValue: () => unknown,
): GraphicsAmbience {
  try {
    const stored = readValue();
    if (stored === "day" || stored === "dusk" || stored === "night") return stored;
  } catch {
    return "day";
  }

  const legacy = readLegacyValue();
  return legacy === "dusk" || legacy === "night" ? legacy : "day";
}

/** Reads shadows and preserves the legacy threshold even when storage throws. */
export function readShadowPreference(
  readValue: () => string | null,
  readLegacyValue: () => number,
): ShadowPreference {
  const readLegacy = (): ShadowPreference => readLegacyValue() >= 0.5 ? "on" : "off";

  try {
    const stored = readValue();
    if (stored === "on" || stored === "off") return stored;
  } catch {
    return readLegacy();
  }

  return readLegacy();
}
