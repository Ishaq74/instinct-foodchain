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
