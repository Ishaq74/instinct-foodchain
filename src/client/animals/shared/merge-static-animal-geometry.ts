import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { animalSurfaceMaterial } from "./animal-materials";

/** Merge static anatomy into one draw mesh; animated leg and wing pivot trees stay separate. */
export function mergeStaticAnimalGeometry(
  group: THREE.Group,
  dynamicPivots: readonly THREE.Group[],
  ownedGeometries: Set<THREE.BufferGeometry>,
): void {
  group.updateMatrixWorld(true);

  const dynamicMeshes = new Set<THREE.Object3D>();
  for (const pivot of dynamicPivots) {
    pivot.traverse((object) => {
      if (object instanceof THREE.Mesh) dynamicMeshes.add(object);
    });
  }

  const staticMeshes: THREE.Mesh[] = [];
  group.traverse((object) => {
    if (object instanceof THREE.Mesh && !dynamicMeshes.has(object)) {
      staticMeshes.push(object);
    }
  });
  if (staticMeshes.length === 0) return;

  const inverseGroupMatrix = group.matrixWorld.clone().invert();
  const geometries: THREE.BufferGeometry[] = [];
  const partNames: string[] = [];

  try {
    for (const mesh of staticMeshes) {
      const sourceMaterial = Array.isArray(mesh.material)
        ? mesh.material.length === 1
          ? mesh.material[0]
          : null
        : mesh.material;
      if (!(sourceMaterial instanceof THREE.MeshStandardMaterial)) {
        throw new Error(
          `Unable to merge "${mesh.name}": only one MeshStandardMaterial is supported.`,
        );
      }

      const clone = mesh.geometry.clone();
      const geometry = clone.index ? clone.toNonIndexed() : clone;
      if (geometry !== clone) clone.dispose();

      geometry.applyMatrix4(inverseGroupMatrix.clone().multiply(mesh.matrixWorld));

      const positions = geometry.getAttribute("position");
      const sourceColors = geometry.getAttribute("color");
      const colors = new Float32Array(positions.count * 3);
      for (let index = 0; index < positions.count; index += 1) {
        const color = sourceMaterial.vertexColors && sourceColors
          ? new THREE.Color().fromBufferAttribute(sourceColors, index)
          : new THREE.Color(0xffffff);
        color.multiply(sourceMaterial.color);
        colors[index * 3] = color.r;
        colors[index * 3 + 1] = color.g;
        colors[index * 3 + 2] = color.b;
      }

      geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
      geometry.deleteAttribute("uv");
      geometry.deleteAttribute("uv1");
      geometry.deleteAttribute("tangent");
      if (!geometry.getAttribute("normal")) geometry.computeVertexNormals();

      geometries.push(geometry);
      partNames.push(mesh.name);
    }

    const mergedGeometry = mergeGeometries(geometries, false);
    if (!mergedGeometry) {
      throw new Error(
        "Unable to merge static animal geometry: incompatible vertex attributes.",
      );
    }

    mergedGeometry.computeBoundingBox();
    mergedGeometry.computeBoundingSphere();
    ownedGeometries.add(mergedGeometry);

    // Commit destructive changes only after the merged geometry is ready.
    for (const mesh of staticMeshes) {
      const sourceGeometry = mesh.geometry;
      mesh.removeFromParent();
      sourceGeometry.dispose();
      ownedGeometries.delete(sourceGeometry);
    }

    const staticMesh = new THREE.Mesh(mergedGeometry, animalSurfaceMaterial);
    staticMesh.name = "animal-static-geometry";
    staticMesh.castShadow = true;
    staticMesh.receiveShadow = true;
    staticMesh.userData.staticPartNames = partNames;
    group.add(staticMesh);

    const pruneEmptyGroups = (parent: THREE.Object3D): void => {
      for (const child of [...parent.children]) {
        pruneEmptyGroups(child);
        if (child instanceof THREE.Group && child.children.length === 0) {
          child.removeFromParent();
        }
      }
    };
    pruneEmptyGroups(group);
  } catch (error) {
    for (const geometry of geometries) geometry.dispose();
    throw error;
  } finally {
    // Temporary clones are no longer needed after a successful merge either.
    for (const geometry of geometries) {
      if (!geometry.isDisposed) {
        // BufferGeometry has no public disposed flag; disposal is safe and idempotent.
      }
    }
  }
}
