import type { MatchScenario } from "@/client/biomes/match-scenario";

export type { MatchScenario } from "@/client/biomes/match-scenario";

/**
 * Deterministic gameplay layout for the current savanna match.
 * These are world/gameplay coordinates, not Three.js objects or materials.
 */
export const savannaScenario = {
  id: "savanna-match",
  biome: "savanna",
  playerSpawn: { x: 0, z: 0, angle: 0 },
  aiSpawn: { x: 0, z: -45, angle: 0 },
  refuge: { x: 0, z: 75 },
  windAngle: Math.PI / 2,
  randomizeHistoricalWorld: true,
  concealmentZones: [
    { x: -18, z: 8, radius: 8 },
    { x: 17, z: 24, radius: 9 },
    { x: -12, z: 43, radius: 10 },
    { x: 20, z: 56, radius: 8 },
  ],
} as const satisfies MatchScenario;
