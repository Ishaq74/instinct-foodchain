import * as THREE from "three";
import type { SavannaPresentation } from "@/client/biomes/savanna/savanna-presentation";

export type SavannaAmbience = "day" | "dusk" | "night";

interface AmbienceProfile {
  readonly hemisphereIntensity: number;
  readonly sunIntensity: number;
  readonly tint: number;
  readonly skyMultiplier: number;
  readonly fogMultiplier: number;
}

const AMBIENCE_PROFILES: Readonly<Record<SavannaAmbience, AmbienceProfile>> = {
  day: { hemisphereIntensity: 1, sunIntensity: 1, tint: 0xffffff, skyMultiplier: 1, fogMultiplier: 1 },
  dusk: { hemisphereIntensity: 0.75, sunIntensity: 0.85, tint: 0xff9a66, skyMultiplier: 1, fogMultiplier: 1 },
  night: { hemisphereIntensity: 0.4, sunIntensity: 0.3, tint: 0x6d8ce0, skyMultiplier: 0.35, fogMultiplier: 0.35 },
};

/**
 * Applies the historical prototype's day/dusk/night color and light changes.
 * Values are derived from the immutable presentation baseline, so changing
 * modes never compounds adjustments from the previously selected mode.
 */
export function applySavannaAmbience(
  scene: THREE.Scene,
  presentation: SavannaPresentation,
  ambience: SavannaAmbience,
): void {
  const profile = AMBIENCE_PROFILES[ambience];
  const tint = new THREE.Color(profile.tint);
  scene.background = new THREE.Color(presentation.scene.backgroundColor).multiply(tint);

  if (scene.fog instanceof THREE.Fog) {
    scene.fog.color
      .setHex(presentation.scene.fog.color)
      .multiply(tint)
      .multiplyScalar(profile.fogMultiplier);
  }

  scene.traverse((object) => {
    if (object instanceof THREE.HemisphereLight && object.name === "savanna-hemisphere-light") {
      object.intensity = presentation.lighting.hemisphere.intensity * profile.hemisphereIntensity;
    }

    if (object instanceof THREE.DirectionalLight && object.name === "savanna-sunlight") {
      object.color.setHex(presentation.lighting.sun.color).multiply(tint);
      object.intensity = presentation.lighting.sun.intensity * profile.sunIntensity;
    }

    if (object instanceof THREE.Mesh && object.name === "savanna-sky") {
      if (!(object.material instanceof THREE.ShaderMaterial)) return;
      const uniforms = object.material.uniforms;
      const sky = presentation.scene.sky;
      const horizon = new THREE.Color(sky.horizonColor).multiply(tint).multiplyScalar(profile.skyMultiplier);
      const zenith = new THREE.Color(sky.zenithColor).multiply(tint).multiplyScalar(profile.skyMultiplier);
      const glow = new THREE.Vector3(sky.sunGlowColor.r, sky.sunGlowColor.g, sky.sunGlowColor.b)
        .multiply(new THREE.Vector3(tint.r, tint.g, tint.b))
        .multiplyScalar(profile.skyMultiplier);
      (uniforms.horizonColor.value as THREE.Color).copy(horizon);
      (uniforms.zenithColor.value as THREE.Color).copy(zenith);
      (uniforms.sunGlowColor.value as THREE.Vector3).copy(glow);
    }
  });
}
