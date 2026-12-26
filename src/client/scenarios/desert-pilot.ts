import type { PilotScenario } from "@/client/scenarios/pilot-scenario";

/**
 * Fixed gameplay layout for the desert. Sparse cover is placed away from the
 * direct route to the refuge so the open terrain remains readable.
 */
export const desertPilotScenario = {
  id: "desert-pilot",
  biome: "desert",
  playerSpawn: { x: 0, z: 0, angle: 0 },
  aiSpawn: { x: 0, z: -25, angle: Math.PI },
  refuge: { x: 0, z: 75 },
  windAngle: Math.PI / 3,
  concealmentZones: [
    { x: -20, z: 10, radius: 9 },
    { x: 19, z: 27, radius: 9 },
    { x: -16, z: 47, radius: 10 },
    { x: 18, z: 59, radius: 8 },
  ],
} as const satisfies PilotScenario;
