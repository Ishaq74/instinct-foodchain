import type { MatchScenario } from "@/client/biomes/match-scenario";

/**
 * Fixed gameplay layout for the forest. The open central corridor gives the
 * prey a readable route to the refuge while concealment zones sit off-path.
 */
export const forestScenario = {
  id: "forest-match",
  biome: "forest",
  playerSpawn: { x: 0, z: 0, angle: 0 },
  aiSpawn: { x: 0, z: -25, angle: 0 },
  refuge: { x: 0, z: 75 },
  windAngle: Math.PI / 4,
  concealmentZones: [
    { x: -18, z: 8, radius: 10 },
    { x: 17, z: 24, radius: 10 },
    { x: -12, z: 43, radius: 11 },
    { x: 20, z: 56, radius: 9 },
  ],
} as const satisfies MatchScenario;
