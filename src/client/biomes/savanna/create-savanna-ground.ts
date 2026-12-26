import * as THREE from "three";
import type { SavannaPresentation } from "@/client/biomes/savanna/savanna-presentation";

function createRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function createSoilTexture(
  presentation: SavannaPresentation,
): THREE.DataTexture {
  const settings = presentation.ground;
  const size = settings.textureResolution;
  const pixels = new Uint8Array(size * size * 4);
  const random = createRandom(settings.textureSeed);

  for (let pixel = 0; pixel < size * size; pixel += 1) {
    const offset = pixel * 4;
    pixels[offset] = 228;
    pixels[offset + 1] = 228;
    pixels[offset + 2] = 228;
    pixels[offset + 3] = 255;
  }

  // Reproduce the prototype's small, randomly placed grayscale soil flecks.
  for (let speckle = 0; speckle < settings.textureSpeckles; speckle += 1) {
    const centerX = Math.floor(random() * size);
    const centerY = Math.floor(random() * size);
    const radiusX = 0.5 + random() * 2.3;
    const radiusY = 0.5 + random() * 1.1;
    const rotation = random() * Math.PI;
    const value =
      random() < 0.5
        ? Math.floor(150 + random() * 50)
        : Math.floor(235 + random() * 20);
    const extent = Math.ceil(Math.max(radiusX, radiusY));

    for (let y = -extent; y <= extent; y += 1) {
      for (let x = -extent; x <= extent; x += 1) {
        const rotatedX = x * Math.cos(rotation) - y * Math.sin(rotation);
        const rotatedY = x * Math.sin(rotation) + y * Math.cos(rotation);
        if (
          (rotatedX * rotatedX) / (radiusX * radiusX) +
            (rotatedY * rotatedY) / (radiusY * radiusY) >
          1
        ) {
          continue;
        }
        const textureX = (centerX + x + size) % size;
        const textureY = (centerY + y + size) % size;
        const offset = (textureY * size + textureX) * 4;
        pixels[offset] = value;
        pixels[offset + 1] = value;
        pixels[offset + 2] = value;
      }
    }
  }

  const texture = new THREE.DataTexture(
    pixels,
    size,
    size,
    THREE.RGBAFormat,
    THREE.UnsignedByteType,
  );
  texture.name = "savanna-soil-texture";
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(settings.textureRepeat, settings.textureRepeat);
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

/** Builds the subdivided, vertex-tinted and procedurally textured savanna floor. */
export function createSavannaGround(
  presentation: SavannaPresentation,
): THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial> {
  const settings = presentation.ground;
  const geometry = new THREE.PlaneGeometry(
    settings.size,
    settings.size,
    settings.segments,
    settings.segments,
  );
  const positions = geometry.attributes.position;
  const colors: number[] = [];
  const baseColor = new THREE.Color(settings.color);
  const random = createRandom(settings.textureSeed ^ 0x9e3779b9);

  for (let index = 0; index < positions.count; index += 1) {
    const x = positions.getX(index);
    const y = positions.getY(index);
    const variation =
      0.85 +
      0.18 * Math.sin(x * 0.13) * Math.cos(y * 0.11) +
      random() * 0.14;
    const color = baseColor.clone().multiplyScalar(variation);
    colors.push(color.r, color.g, color.b);
  }
  geometry.setAttribute(
    "color",
    new THREE.Float32BufferAttribute(colors, 3),
  );

  const material = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: createSoilTexture(presentation),
    vertexColors: true,
    roughness: settings.roughness,
  });
  const ground = new THREE.Mesh(geometry, material);
  ground.name = "savanna-ground";
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  return ground;
}
