import type { PilotScenario } from "@/client/biomes/pilot-scenario";

export type { PilotScenario } from "@/client/biomes/pilot-scenario";

/**
 * Deterministic gameplay layout for the current savanna pilot.
 * These are world/gameplay coordinates, not Three.js objects or materials.
 */
export const savannaPilotScenario = {
  id: "savanna-pilot",
  biome: "savanna",
  playerSpawn: { x: 0, z: 0, angle: 0 },
  aiSpawn: { x: 0, z: -25, angle: Math.PI },
  refuge: { x: 0, z: 75 },
  windAngle: Math.PI / 2,
  randomizeConcealmentZones: true,
  concealmentZones: [
    { x: -18, z: 8, radius: 8 },
    { x: 17, z: 24, radius: 9 },
    { x: -12, z: 43, radius: 10 },
    { x: 20, z: 56, radius: 8 },
  ],
} as const satisfies PilotScenario;
