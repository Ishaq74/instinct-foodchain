import * as THREE from "three";
export const animalSurfaceMaterial = new THREE.MeshStandardMaterial({
 color:0xffffff,vertexColors:true,roughness:0.92,side:THREE.DoubleSide,
});
const detailMaterials = new Map<string,THREE.MeshStandardMaterial>();
export function getAnimalDetailMaterial(color:THREE.ColorRepresentation,roughness=1):THREE.MeshStandardMaterial {
 const normalizedColor=new THREE.Color(color).getHexString();
 const key=`${normalizedColor}:${roughness}`;
 const cached=detailMaterials.get(key);
 if(cached)return cached;
 const material=new THREE.MeshStandardMaterial({color:new THREE.Color(color),roughness});
 detailMaterials.set(key,material);
 return material;
}
