import * as THREE from "three";

/** Adds a lightweight vertex-shader sway to an instanced vegetation material. */
export function applyBiomeWind(
  material: THREE.Material,
  windTime: { readonly value: number },
  amplitude: number,
): void {
  const previousOnBeforeCompile = material.onBeforeCompile.bind(material);
  const previousProgramCacheKey = material.customProgramCacheKey.bind(material);

  material.onBeforeCompile = (shader, renderer) => {
    previousOnBeforeCompile(shader, renderer);
    shader.uniforms.uBiomeWindTime = windTime;
    shader.vertexShader = `uniform float uBiomeWindTime;\n${shader.vertexShader.replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
float windHeight = max(position.y, 0.0);
transformed.x += sin(
  uBiomeWindTime +
  instanceMatrix[3][0] * 0.3 +
  instanceMatrix[3][2] * 0.2
) * ${amplitude} * windHeight * windHeight;`,
    )}`;
  };

  material.customProgramCacheKey = () =>
    `${previousProgramCacheKey()}|instinct-biome-wind:${amplitude}`;
}
