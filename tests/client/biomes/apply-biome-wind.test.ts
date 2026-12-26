import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { applyBiomeWind } from "@/client/biomes/apply-biome-wind";

describe("applyBiomeWind", () => {
  it("injects the shared time uniform and keeps the material cache key distinct", () => {
    const material = new THREE.MeshLambertMaterial();
    const windTime = { value: 1.25 };
    applyBiomeWind(material, windTime, 0.18);
    const shader = {
      uniforms: {},
      vertexShader: "#include <begin_vertex>",
      fragmentShader: "",
    } as unknown as THREE.WebGLProgramParametersWithUniforms;

    material.onBeforeCompile(shader, {} as THREE.WebGLRenderer);

    expect(shader.uniforms["uBiomeWindTime"]).toBe(windTime);
    expect(shader.vertexShader).toContain("uniform float uBiomeWindTime;");
    expect(shader.vertexShader).toContain("instanceMatrix[3][0] * 0.3");
    expect(shader.vertexShader).toContain("instanceMatrix[3][2] * 0.2");
    expect(shader.vertexShader).toContain("max(position.y, 0.0)");
    expect(shader.vertexShader).toContain("* 0.18 * windHeight * windHeight");
    expect(material.customProgramCacheKey()).toContain("instinct-biome-wind:0.18");

    windTime.value = 2.5;
    expect(shader.uniforms["uBiomeWindTime"].value).toBe(2.5);
    material.dispose();
  });

  it("preserves an existing shader hook and program cache key", () => {
    const material = new THREE.MeshLambertMaterial();
    let previousHookCalled = false;
    material.onBeforeCompile = (shader) => {
      previousHookCalled = true;
      shader.vertexShader += "\n// existing shader extension";
    };
    material.customProgramCacheKey = () => "existing-material-key";
    applyBiomeWind(material, { value: 0 }, 0.1);
    const shader = {
      uniforms: {},
      vertexShader: "#include <begin_vertex>",
      fragmentShader: "",
    } as unknown as THREE.WebGLProgramParametersWithUniforms;

    material.onBeforeCompile(shader, {} as THREE.WebGLRenderer);

    expect(previousHookCalled).toBe(true);
    expect(shader.vertexShader).toContain("// existing shader extension");
    expect(material.customProgramCacheKey()).toBe(
      "existing-material-key|instinct-biome-wind:0.1",
    );
    material.dispose();
  });
});
