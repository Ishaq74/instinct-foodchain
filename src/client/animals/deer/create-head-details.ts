import type { AnimalHeadDetailsBuilder } from "../shared/animal-head-details-context";

export const createDeerHeadDetails: AnimalHeadDetailsBuilder = (head, context) => {
  const { shape, pale, addCylinder } = context;
  for (const side of [-1, 1]) {
    const branches = [
      [0.28, -0.06, 0.35, 0.55],
      [0.55, -0.1, 0.9, 0.35],
      [0.45, 0.06, -0.1, 0.28],
      [0.65, -0.14, -0.2, 0.3],
    ] as const;
    for (const [index, [y, z, rotation, length]] of branches.entries()) {
      const antler = addCylinder(
        head,
        index === 0 ? `animal-antler-${side}` : `animal-antler-${side}-branch-${index}`,
        pale, 0.01, 0.028, length,
        side * (shape.headRadius * 0.3 + y * 0.38),
        shape.headRadius + y,
        z,
      );
      antler.rotation.z = -side * rotation;
      if (index === 0) {
        const tine = addCylinder(
          head, `animal-antler-tine-${side}`, pale,
          0.012, 0.025, 0.28,
          side * (shape.headRadius * 0.3 + y * 0.38 + 0.08),
          shape.headRadius + y + 0.13,
          z,
        );
        tine.rotation.z = -side * 0.7;
      }
    }
  }
};
