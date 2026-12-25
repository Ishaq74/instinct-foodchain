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
    readonly grassTufts: { readonly count: number; readonly clumpSize: number; readonly color: number; readonly height: number; readonly lean: number; readonly width: number; readonly spreadRadius: number };
    readonly acacias: { readonly count: number; readonly color: number; readonly minimumScale: number; readonly maximumScale: number; readonly spreadRadius: number };
    readonly distantRocks: { readonly count: number; readonly color: number; readonly ringRadius: number; readonly ringJitter: number; readonly minimumHeight: number; readonly maximumHeight: number; readonly minimumScale: Readonly<{ x: number; y: number; z: number }>; readonly maximumScale: Readonly<{ x: number; y: number; z: number }> };
  };
  readonly atmosphere: {
    readonly moteCount: number;
    readonly moteColor: number;
    readonly moteSize: number;
    readonly moteOpacity: number;
    readonly moteFallSpeed: number;
    readonly moteDriftSpeed: number;
    readonly moteHorizontalRange: number;
    readonly moteHeight: number;
  };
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
    grassTufts: { count: 900, clumpSize: 9, color: 0xd9bd6a, height: 0.8, lean: 0.6, width: 0.8, spreadRadius: 70 },
    acacias: { count: 14, color: 0xa0623a, minimumScale: 0.5, maximumScale: 1.2, spreadRadius: 85 },
    distantRocks: {
      count: 18, color: 0x8c6a55, ringRadius: 75, ringJitter: 6,
      minimumHeight: 0, maximumHeight: 4,
      minimumScale: { x: 3, y: 2, z: 3 }, maximumScale: { x: 6, y: 5, z: 6 },
    },
  },
  atmosphere: {
    moteCount: 300,
    moteColor: 0xffe2a0,
    moteSize: 0.07,
    moteOpacity: 0.75,
    moteFallSpeed: 0.12,
    moteDriftSpeed: 0.6,
    moteHorizontalRange: 20,
    moteHeight: 8,
  },
  refuge: {
    ringColor: 0xe9d58a, ringEmissiveColor: 0x665020, ringRoughness: 0.55,
    ringRadius: 3.2, ringTube: 0.18, ringRadialSegments: 8, ringTubularSegments: 48,
    beaconColor: 0xffe8a1, beaconRadius: 0.08, beaconHeight: 9, beaconSegments: 12, beaconOpacity: 0.22,
  },
} as const satisfies SavannaPresentation;
