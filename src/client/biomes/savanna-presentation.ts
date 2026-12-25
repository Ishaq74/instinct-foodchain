/**
 * Visual configuration for the current savanna environment.
 * Contains presentation values only: no gameplay rules or Three.js objects.
 */
export interface SavannaPresentation {
  readonly scene: { readonly backgroundColor: number; readonly fog: { readonly color: number; readonly near: number; readonly far: number } };
  readonly lighting: {
    readonly hemisphere: { readonly skyColor: number; readonly groundColor: number; readonly intensity: number };
    readonly sun: { readonly color: number; readonly intensity: number; readonly position: Readonly<{ x: number; y: number; z: number }>; readonly shadowMapSize: number };
  };
  readonly ground: { readonly size: number; readonly color: number; readonly roughness: number };
  readonly concealment: {
    readonly patchColor: number; readonly patchRoughness: number; readonly patchOpacity: number;
    readonly grassColor: number; readonly grassRoughness: number; readonly grassBladeRadius: number;
    readonly grassBladeHeight: number; readonly grassBladeSegments: number; readonly bladesPerZone: number;
  };
  readonly refuge: {
    readonly ringColor: number; readonly ringEmissiveColor: number; readonly ringRoughness: number;
    readonly ringRadius: number; readonly ringTube: number; readonly ringRadialSegments: number;
    readonly ringTubularSegments: number; readonly beaconColor: number; readonly beaconRadius: number;
    readonly beaconHeight: number; readonly beaconSegments: number; readonly beaconOpacity: number;
  };
}
export const savannaPresentation = {
  scene: { backgroundColor: 0x9ba978, fog: { color: 0x9ba978, near: 55, far: 190 } },
  lighting: {
    hemisphere: { skyColor: 0xe4edff, groundColor: 0x59452c, intensity: 1.25 },
    sun: { color: 0xffe2b0, intensity: 2, position: { x: -35, y: 55, z: -20 }, shadowMapSize: 1024 },
  },
  ground: { size: 220, color: 0x77834b, roughness: 1 },
  concealment: {
    patchColor: 0x9ba84c, patchRoughness: 1, patchOpacity: 0.5,
    grassColor: 0x9da94f, grassRoughness: 1, grassBladeRadius: 0.11,
    grassBladeHeight: 1.2, grassBladeSegments: 4, bladesPerZone: 18,
  },
  refuge: {
    ringColor: 0xe9d58a, ringEmissiveColor: 0x665020, ringRoughness: 0.55,
    ringRadius: 3.2, ringTube: 0.18, ringRadialSegments: 8, ringTubularSegments: 48,
    beaconColor: 0xffe8a1, beaconRadius: 0.08, beaconHeight: 9, beaconSegments: 12, beaconOpacity: 0.22,
  },
} as const satisfies SavannaPresentation;
