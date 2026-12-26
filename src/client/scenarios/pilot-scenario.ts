import type { ConcealmentZone } from "@/core/perception/is-hidden";
import type { BiomeId } from "@/core/types/animal";

/**
 * Gameplay coordinates shared by Core match creation and Client scene setup.
 * This contract intentionally contains no Three.js objects or presentation data.
 */
export interface PilotScenario {
  readonly id: string;
  readonly biome: BiomeId;
  readonly playerSpawn: Readonly<{ x: number; z: number; angle: number }>;
  readonly aiSpawn: Readonly<{ x: number; z: number; angle: number }>;
  readonly refuge: Readonly<{ x: number; z: number }>;
  readonly windAngle: number;
  readonly concealmentZones: readonly ConcealmentZone[];
}

function randomScenarioValue(): number {
  const values = new Uint32Array(1);
  crypto.getRandomValues(values);
  return values[0] / 0x1_0000_0000;
}

/**
 * Reproduces the prototype's independent horizontal spawn offsets.
 * Web Crypto keeps presentation randomness separate from the AI's Math.random stream.
 * The refuge and biome-specific presentation data remain unchanged.
 */
export function randomizePilotScenarioSpawns(
  scenario: PilotScenario,
  random: () => number = randomScenarioValue,
): PilotScenario {
  const randomSpawnX = (): number => {
    const value = random();
    if (!Number.isFinite(value) || value < 0 || value >= 1) {
      throw new RangeError("The scenario random source must return a value in [0, 1).");
    }
    return -15 + value * 30;
  };

  return {
    ...scenario,
    playerSpawn: { ...scenario.playerSpawn, x: randomSpawnX() },
    aiSpawn: { ...scenario.aiSpawn, x: randomSpawnX() },
  };
}
