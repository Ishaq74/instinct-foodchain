import type { BiomeAtmosphereConfig } from "@/client/biomes/create-biome-atmosphere";

/**
 * Visual configuration for the current savanna environment.
 * Contains presentation values only: no gameplay rules or Three.js objects.
 */
export interface SavannaPresentation {
  readonly scene: {
    readonly backgroundColor: number;
    readonly fog: { readonly color: number; readonly near: number; readonly far: number };
    readonly sky: {
      readonly radius: number;
      readonly horizonColor: number;
      readonly zenithColor: number;
      readonly sunDirection: Readonly<{ x: number; y: number; z: number }>;
      readonly sunGlowColor: Readonly<{ r: number; g: number; b: number }>;
      readonly sunGlowPower: number;
    };
  };
  readonly lighting: {
    readonly hemisphere: { readonly skyColor: number; readonly groundColor: number; readonly intensity: number };
    readonly sun: { readonly color: number; readonly intensity: number; readonly position: Readonly<{ x: number; y: number; z: number }>; readonly shadowMapSize: number };
  };
  readonly ground: {
    readonly size: number;
    readonly color: number;
    readonly roughness: number;
    readonly segments: number;
    readonly textureResolution: number;
    readonly textureSpeckles: number;
    readonly textureRepeat: number;
    readonly textureSeed: number;
  };
  readonly concealment: {
    readonly patchColor: number; readonly patchRoughness: number; readonly patchOpacity: number;
    readonly grassColor: number; readonly grassRoughness: number; readonly grassBladeRadius: number;
    readonly grassBladeHeight: number; readonly grassBladeSegments: number; readonly bladesPerZone: number;
  };
  readonly decor: {
    readonly rocks: { readonly count: number; readonly color: number; readonly minimumScale: number; readonly maximumScale: number; readonly verticalScale: number; readonly spreadRadius: number; readonly innerRadius: number };
    readonly grassTufts: { readonly count: number; readonly tallBladeCount: number; readonly color: number; readonly tallScale: number; readonly shortScale: number; readonly lean: number; readonly width: number; readonly spreadRadius: number };
    readonly trees: { readonly count: number; readonly trunkColor: number; readonly canopyColor: number; readonly canopyHeightScale: number };
    readonly distantRocks: { readonly count: number; readonly color: number; readonly ringRadius: number; readonly ringJitter: number; readonly minimumHeight: number; readonly maximumHeight: number; readonly minimumScale: Readonly<{ x: number; y: number; z: number }>; readonly maximumScale: Readonly<{ x: number; y: number; z: number }> };
  };
  readonly atmosphere: BiomeAtmosphereConfig;
  readonly wind: { readonly amplitude: number };
  readonly refuge: {
    readonly ringColor: number; readonly ringEmissiveColor: number; readonly ringRoughness: number;
    readonly ringRadius: number; readonly ringTube: number; readonly ringRadialSegments: number;
    readonly ringTubularSegments: number; readonly beaconColor: number; readonly beaconRadius: number;
    readonly beaconHeight: number; readonly beaconSegments: number; readonly beaconOpacity: number;
  };
}
export const savannaPresentation = {
  scene: {
    backgroundColor: 0xe8b980,
    fog: { color: 0xe8b980, near: 35, far: 190 },
    sky: {
      radius: 350,
      horizonColor: 0xe8b980,
      zenithColor: 0x7a5a86,
      sunDirection: { x: 0.6, y: 0.25, z: 0.75 },
      sunGlowColor: { r: 1, g: 0.8, b: 0.4 },
      sunGlowPower: 300,
    },
  },
  lighting: {
    hemisphere: { skyColor: 0xcfe0ff, groundColor: 0x5a4326, intensity: 0.65 },
    sun: { color: 0xffc47a, intensity: 1.1, position: { x: -35, y: 55, z: -20 }, shadowMapSize: 1024 },
  },
  ground: { size: 600, color: 0xb59a55, roughness: 1, segments: 150, textureResolution: 256, textureSpeckles: 4200, textureRepeat: 90, textureSeed: 0x51a7 },
  concealment: {
    patchColor: 0x9ba84c, patchRoughness: 1, patchOpacity: 0.5,
    grassColor: 0x9da94f, grassRoughness: 1, grassBladeRadius: 0.11,
    grassBladeHeight: 1.2, grassBladeSegments: 4, bladesPerZone: 18,
  },
  decor: {
    rocks: { count: 500, color: 0x9a8660, minimumScale: 0.04, maximumScale: 0.22, verticalScale: 0.6, spreadRadius: 85, innerRadius: 9 },
    grassTufts: { count: 9000, tallBladeCount: 6500, color: 0xc4a64a, tallScale: 1.15, shortScale: 0.2875, lean: 0.2, width: 1, spreadRadius: 90 },
    trees: { count: 45, trunkColor: 0x5a3d24, canopyColor: 0x6d7a2e, canopyHeightScale: 0.6 },
    distantRocks: {
      count: 18, color: 0x8c6a55, ringRadius: 75, ringJitter: 6,
      minimumHeight: 0, maximumHeight: 4,
      minimumScale: { x: 3, y: 2, z: 3 }, maximumScale: { x: 6, y: 5, z: 6 },
    },
  },
  wind: { amplitude: 0.22 },
  atmosphere: {
    count: 300,
    color: 0xffe2a0,
    size: 0.07,
    opacity: 0.75,
    fallSpeed: 0.12,
    driftSpeed: 0.6,
    horizontalRange: 20,
    height: 8,
    fallVariation: 0.15,
  },
  refuge: {
    ringColor: 0xe9d58a, ringEmissiveColor: 0x665020, ringRoughness: 0.55,
    ringRadius: 3.2, ringTube: 0.18, ringRadialSegments: 8, ringTubularSegments: 48,
    beaconColor: 0xffe8a1, beaconRadius: 0.08, beaconHeight: 9, beaconSegments: 12, beaconOpacity: 0.22,
  },
} as const satisfies SavannaPresentation;
