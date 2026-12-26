import type { BiomeAtmosphereConfig } from "@/client/biomes/create-biome-atmosphere";

/**
 * Forest rendering values only. Gameplay coordinates remain in the scenario
 * and animal behavior remains in Core.
 */
export interface ForestPresentation {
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
  };
  readonly trees: {
    readonly count: number;
    readonly trunkColor: number;
    readonly canopyColors: readonly number[];
    readonly minimumHeight: number;
    readonly heightVariation: number;
    readonly canopyRadius: number;
  };
  readonly understory: {
    readonly shrubCount: number;
    readonly fernCount: number;
    readonly shrubColors: readonly number[];
    readonly fernColor: number;
  };
  readonly rocks: {
    readonly count: number;
    readonly color: number;
  };
  readonly logs: {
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

export const forestPresentation = {
  scene: {
    backgroundColor: 0x829b83,
    fogColor: 0x829b83,
    fogNear: 24,
    fogFar: 175,
    horizonColor: 0x829b83,
    zenithColor: 0x294638,
  },
  lighting: {
    hemisphereSky: 0xc3d6c1,
    hemisphereGround: 0x263b2b,
    hemisphereIntensity: 0.9,
    sunColor: 0xffe6bd,
    sunIntensity: 0.85,
    sunPosition: { x: -28, y: 48, z: -18 },
  },
  ground: {
    size: 600,
    color: 0x4b6240,
  },
  trees: {
    count: 190,
    trunkColor: 0x60432d,
    canopyColors: [0x294f35, 0x356342, 0x416d45, 0x244631],
    minimumHeight: 7,
    heightVariation: 5,
    canopyRadius: 3.8,
  },
  understory: {
    shrubCount: 440,
    fernCount: 280,
    shrubColors: [0x315b38, 0x416b40, 0x526f3c],
    fernColor: 0x66834a,
  },
  rocks: {
    count: 150,
    color: 0x77796b,
  },
  logs: {
    count: 28,
    color: 0x513a2b,
  },
  wind: { amplitude: 0.075 },
  atmosphere: {
    count: 140,
    color: 0xd5e5bd,
    size: 0.055,
    opacity: 0.32,
    horizontalRange: 18,
    height: 9,
    driftSpeed: 0.12,
    fallSpeed: 0.16,
  },
  refuge: {
    ringColor: 0xc7e4a0,
    beaconColor: 0xe7ffd1,
  },
} as const satisfies ForestPresentation;
