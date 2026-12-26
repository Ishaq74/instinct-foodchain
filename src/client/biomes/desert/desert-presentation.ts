import type { BiomeAtmosphereConfig } from "@/client/biomes/create-biome-atmosphere";

/**
 * Desert rendering values only. Core gameplay and scene objects stay elsewhere.
 */
export interface DesertPresentation {
  readonly scene: {
    readonly backgroundColor: number;
    readonly fogColor: number;
    readonly fogNear: number;
    readonly fogFar: number;
    readonly horizonColor: number;
    readonly zenithColor: number;
  };
  readonly lighting: {
    readonly hemisphereSky: number;
    readonly hemisphereGround: number;
    readonly hemisphereIntensity: number;
    readonly sunColor: number;
    readonly sunIntensity: number;
    readonly sunPosition: Readonly<{ x: number; y: number; z: number }>;
  };
  readonly ground: {
    readonly size: number;
    readonly color: number;
    readonly segments: number;
  };
  readonly dunes: {
    readonly amplitude: number;
    readonly frequency: number;
    readonly colors: readonly number[];
  };
  readonly rocks: {
    readonly count: number;
    readonly color: number;
  };
  readonly scrub: {
    readonly count: number;
    readonly colors: readonly number[];
  };
  readonly cacti: {
    readonly count: number;
    readonly color: number;
  };
  readonly atmosphere: BiomeAtmosphereConfig;
  readonly wind: { readonly amplitude: number };
  readonly refuge: {
    readonly ringColor: number;
    readonly beaconColor: number;
  };
}

export const desertPresentation = {
  scene: {
    backgroundColor: 0xe9bd83,
    fogColor: 0xe9bd83,
    fogNear: 45,
    fogFar: 220,
    horizonColor: 0xf2d6a5,
    zenithColor: 0x397db0,
  },
  lighting: {
    hemisphereSky: 0xd8eaff,
    hemisphereGround: 0x8b6038,
    hemisphereIntensity: 0.95,
    sunColor: 0xffe1a3,
    sunIntensity: 1.35,
    sunPosition: { x: -32, y: 58, z: -24 },
  },
  ground: { size: 600, color: 0xc99a58, segments: 120 },
  dunes: {
    amplitude: 0.45,
    frequency: 0.035,
    colors: [0xd8ad70, 0xc89551, 0xe2bd7f],
  },
  rocks: { count: 170, color: 0x987653 },
  scrub: { count: 260, colors: [0x788047, 0x59683c, 0x9a8b4e] },
  cacti: { count: 32, color: 0x527348 },
  wind: { amplitude: 0.035 },
  atmosphere: {
    count: 180,
    color: 0xe9c58f,
    size: 0.1,
    opacity: 0.28,
    horizontalRange: 24,
    height: 7,
    driftSpeed: 1.15,
    fallSpeed: 0.025,
  },
  refuge: { ringColor: 0xffe28a, beaconColor: 0xfff0c2 },
} as const satisfies DesertPresentation;
