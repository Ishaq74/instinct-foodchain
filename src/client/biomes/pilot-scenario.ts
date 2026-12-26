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
  /** Generate the prototype's 30 random cover patches for this biome on match setup. */
  readonly randomizeHistoricalWorld?: boolean;
}

function randomScenarioValue(): number {
  const values = new Uint32Array(1);
  crypto.getRandomValues(values);
  return values[0] / 0x1_0000_0000;
}

/**
 * Reproduces the prototype's independent animal spawns, refuge, wind and 30 cover patches.
 * Web Crypto keeps scenario generation separate from the AI's Math.random stream.
 * The source scenario and biome-specific animal Z coordinates remain unchanged.
 */
export function randomizePilotScenario(
  scenario: PilotScenario,
  random: () => number = randomScenarioValue,
): PilotScenario {
  const randomBetween = (minimum: number, maximum: number): number => {
    const value = random();
    if (!Number.isFinite(value) || value < 0 || value >= 1) {
      throw new RangeError("The scenario random source must return a value in [0, 1).");
    }
    return minimum + value * (maximum - minimum);
  };

  return {
    ...scenario,
    playerSpawn: { ...scenario.playerSpawn, x: randomBetween(-15, 15) },
    aiSpawn: { ...scenario.aiSpawn, x: randomBetween(-15, 15) },
    refuge: { ...scenario.refuge, x: randomBetween(-30, 30) },
    windAngle: scenario.randomizeHistoricalWorld
      ? randomBetween(0, 7)
      : scenario.windAngle,
    randomizeHistoricalWorld: false,
    concealmentZones: scenario.randomizeHistoricalWorld
      ? Array.from({ length: 30 }, () => ({
          x: randomBetween(-80, 80),
          z: randomBetween(-80, 80),
          radius: randomBetween(5, 11),
        }))
      : scenario.concealmentZones,
  };
}
