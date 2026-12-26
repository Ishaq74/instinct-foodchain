import * as THREE from "three";
import type { PrairiePresentation } from "@/client/biomes/prairie/prairie-presentation";

export function createPrairieSky(
  presentation: PrairiePresentation,
): THREE.Mesh<THREE.SphereGeometry, THREE.ShaderMaterial> {
  const skyGeometry = new THREE.SphereGeometry(350, 24, 16);
  const skyMaterial = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      horizonColor: { value: new THREE.Color(presentation.scene.horizonColor) },
      zenithColor: { value: new THREE.Color(presentation.scene.zenithColor) },
    },
    vertexShader: `
      varying vec3 vPosition;
      void main() {
        vPosition = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 horizonColor;
      uniform vec3 zenithColor;
      varying vec3 vPosition;
      void main() {
        float height = smoothstep(-0.08, 0.62, normalize(vPosition).y);
        gl_FragColor = vec4(mix(horizonColor, zenithColor, height), 1.0);
      }
    `,
  });
  const sky = new THREE.Mesh(skyGeometry, skyMaterial);
  sky.name = "prairie-sky";
  sky.frustumCulled = false;
  return sky;
}
