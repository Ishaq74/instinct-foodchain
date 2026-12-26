import * as THREE from "three";

/** Creates and fills an InstancedMesh while keeping placement logic with each biome. */
export function createBiomeInstances(
  scene: THREE.Scene,
  name: string,
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  count: number,
  configure: (index: number, transform: THREE.Object3D) => void,
): THREE.InstancedMesh {
  const instances = new THREE.InstancedMesh(geometry, material, count);
  instances.name = name;
  instances.castShadow = true;
  instances.receiveShadow = true;
  instances.frustumCulled = false;
  const transform = new THREE.Object3D();
  for (let index = 0; index < count; index += 1) {
    configure(index, transform);
    transform.updateMatrix();
    instances.setMatrixAt(index, transform.matrix);
  }
  instances.instanceMatrix.needsUpdate = true;
  scene.add(instances);
  return instances;
}
