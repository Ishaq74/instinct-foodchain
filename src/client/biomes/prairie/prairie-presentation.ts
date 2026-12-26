import type { BiomeAtmosphereConfig } from "@/client/biomes/create-biome-atmosphere";

/**
 * Presentation-only values for the prairie. Gameplay rules and Three.js
 * objects are deliberately kept out of this configuration.
 */
export interface PrairiePresentation {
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
  readonly grass: {
    readonly count: number;
    readonly color: number;
    readonly tallBladeCount: number;
    readonly tallScale: number;
    readonly shortScale: number;
    readonly width: number;
    readonly spreadRadius: number;
  };
  readonly trees: {
    readonly count: number;
    readonly trunkColor: number;
    readonly canopyColor: number;
    readonly canopyHeightScale: number;
  };
  readonly hedgerow: {
    readonly count: number;
    readonly color: number;
    readonly rowOffset: number;
  };
  readonly flowers: {
    readonly countPerColor: number;
    readonly colors: readonly number[];
    readonly spreadRadius: number;
  };
  readonly rocks: {
    readonly count: number;
    readonly color: number;
    readonly spreadRadius: number;
    readonly innerRadius: number;
  };
  readonly hills: {
    readonly count: number;
    readonly color: number;
    readonly ringRadius: number;
  };
  readonly atmosphere: BiomeAtmosphereConfig;
  readonly wind: { readonly amplitude: number };
  readonly refuge: {
    readonly ringColor: number;
    readonly beaconColor: number;
  };
}

export const prairiePresentation = {
  scene: {
    backgroundColor: 0x9cc4e4,
    fogColor: 0x9cc4e4,
    fogNear: 35,
    fogFar: 190,
    horizonColor: 0x9cc4e4,
    zenithColor: 0x2f6fb5,
  },
  lighting: {
    hemisphereSky: 0xcfe7ff,
    hemisphereGround: 0x49613a,
    hemisphereIntensity: 0.8,
    sunColor: 0xfff0d0,
    sunIntensity: 1.1,
    sunPosition: { x: -35, y: 55, z: -20 },
  },
  ground: { size: 600, color: 0x5f8a3d, segments: 100 },
  grass: {
    count: 9000,
    tallBladeCount: 6500,
    color: 0x7faa45,
    tallScale: 0.65,
    shortScale: 0.1625,
    width: 1,
    spreadRadius: 90,
  },
  trees: { count: 45, trunkColor: 0x5a3d24, canopyColor: 0x3f6b2e, canopyHeightScale: 1.8 },
  hedgerow: { count: 420, color: 0x3d6b2c, rowOffset: 48 },
  flowers: {
    countPerColor: 220,
    colors: [0xffffff, 0xffd83a, 0xd84a6a, 0x8a7ae0],
    spreadRadius: 60,
  },
  rocks: { count: 500, color: 0x9a8660, spreadRadius: 85, innerRadius: 9 },
  hills: { count: 26, color: 0x52705c, ringRadius: 118 },
  wind: { amplitude: 0.13 },
  atmosphere: {
    count: 220,
    color: 0xfff0b5,
    size: 0.045,
    opacity: 0.38,
    horizontalRange: 20,
    height: 6,
    driftSpeed: 0.32,
    fallSpeed: 0.035,
  },
  refuge: { ringColor: 0xe9f0b0, beaconColor: 0xf4ffd0 },
} as const satisfies PrairiePresentation;
