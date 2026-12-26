import * as THREE from "three";
import type { SavannaPresentation } from "@/client/biomes/savanna/savanna-presentation";

/** Builds the prototype's procedural horizon-to-zenith sky gradient. */
export function createSavannaSky(
  presentation: SavannaPresentation,
): THREE.Mesh<THREE.SphereGeometry, THREE.ShaderMaterial> {
  const sky = presentation.scene.sky;
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      horizonColor: { value: new THREE.Color(sky.horizonColor) },
      zenithColor: { value: new THREE.Color(sky.zenithColor) },
      sunDirection: {
        value: new THREE.Vector3(
          sky.sunDirection.x,
          sky.sunDirection.y,
          sky.sunDirection.z,
        ).normalize(),
      },
      sunGlowColor: {
        value: new THREE.Vector3(
          sky.sunGlowColor.r,
          sky.sunGlowColor.g,
          sky.sunGlowColor.b,
        ),
      },
      sunGlowPower: { value: sky.sunGlowPower },
    },
    vertexShader: `
      varying vec3 skyPosition;
      void main() {
        skyPosition = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 horizonColor;
      uniform vec3 zenithColor;
      uniform vec3 sunDirection;
      uniform vec3 sunGlowColor;
      uniform float sunGlowPower;
      varying vec3 skyPosition;
      void main() {
        vec3 direction = normalize(skyPosition);
        vec3 color = mix(
          horizonColor,
          zenithColor,
          smoothstep(0.0, 0.55, direction.y)
        );
        float glow = pow(
          max(dot(direction, sunDirection), 0.0),
          sunGlowPower
        );
        color += sunGlowColor * glow;
        gl_FragColor = vec4(color, 1.0);
      }
    `,
  });
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(sky.radius, 24, 16),
    material,
  );
  mesh.name = "savanna-sky";
  mesh.frustumCulled = false;
  return mesh;
}
