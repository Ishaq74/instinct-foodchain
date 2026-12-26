import * as THREE from "three";

const clamp = (value: number, minimum: number, maximum: number): number =>
  Math.max(minimum, Math.min(maximum, value));

function interpolateCatmullRom(
  before: number,
  start: number,
  end: number,
  after: number,
  amount: number,
): number {
  const amountSquared = amount * amount;
  const amountCubed = amountSquared * amount;
  return 0.5 * (
    2 * start +
    (end - before) * amount +
    (2 * before - 5 * start + 4 * end - after) * amountSquared +
    (3 * start - before - 3 * end + after) * amountCubed
  );
}

export function createLoftGeometry(
  rings: readonly (readonly number[])[],
  paint: (x: number, y: number, z: number, normalY: number) => THREE.Color,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  const radialSegments = 12;
  let longitudinalSegments = 0;

  for (let ringIndex = 0; ringIndex < rings.length - 1; ringIndex += 1) {
    const subdivisions = ringIndex === rings.length - 2 ? 5 : 4;
    for (let step = 0; step < subdivisions; step += 1) {
      const amount = step / (subdivisions - 1);
      const values = [0, 1, 2, 3].map((component) => {
        const samples = [-1, 0, 1, 2].map((offset) => {
          const ring = rings[clamp(ringIndex + offset, 0, rings.length - 1)];
          if (component === 3 && ring[3] === undefined) return ring[2];
          return ring[component] ?? 0;
        });
        if (component === 0) return samples[1] + (samples[2] - samples[1]) * amount;
        return clamp(
          interpolateCatmullRom(samples[0], samples[1], samples[2], samples[3], amount),
          Math.min(samples[1], samples[2]),
          Math.max(samples[1], samples[2]),
        );
      });

      for (let radialIndex = 0; radialIndex < radialSegments; radialIndex += 1) {
        const angle = radialIndex / radialSegments * Math.PI * 2;
        const x = Math.max(0.004, values[2]) * Math.cos(angle);
        const y = values[1] + Math.max(0.004, values[3]) * Math.sin(angle);
        const color = paint(x, y, values[0], Math.sin(angle));
        positions.push(x, y, values[0]);
        colors.push(color.r, color.g, color.b);
      }
      longitudinalSegments += 1;
    }
  }

  for (let segment = 0; segment < longitudinalSegments - 1; segment += 1) {
    for (let radial = 0; radial < radialSegments; radial += 1) {
      const current = segment * radialSegments + radial;
      const next = segment * radialSegments + (radial + 1) % radialSegments;
      indices.push(current, next, current + radialSegments);
      indices.push(next, next + radialSegments, current + radialSegments);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}
