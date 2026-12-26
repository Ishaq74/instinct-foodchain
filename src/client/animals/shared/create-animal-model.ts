import type { AnimalSpeciesId } from "@/core/types/animal";
import type { AnimalModel } from "./animal-model";
import { createAnimalModelBuildContext } from "./create-animal-model-context";
import { buildBirdAnimalModel } from "./create-bird-animal-model";
import { buildQuadrupedAnimalModel } from "./create-quadruped-animal-model";
import { mergeStaticAnimalGeometry } from "./merge-static-animal-geometry";
import type { SharedAnimalModelConfig } from "./animal-model-config";

export type { BirdAnimalPresentation, SharedAnimalModelConfig } from "./animal-model-config";

export function createSharedAnimalModel(
  speciesId: AnimalSpeciesId,
  config: SharedAnimalModelConfig,
): AnimalModel {
  const hasBirdPresentation = config.birdPresentation !== undefined;
  const hasQuadrupedShape = config.quadrupedShape !== undefined;
  if (hasBirdPresentation === hasQuadrupedShape) {
    throw new Error(`No 3D model is defined for "${speciesId}".`);
  }

  const context = createAnimalModelBuildContext(speciesId, config);
  if (config.birdPresentation) {
    buildBirdAnimalModel(context, config.birdPresentation);
  } else if (config.quadrupedShape) {
    buildQuadrupedAnimalModel(context, config.quadrupedShape, config.buildHeadDetails);
  }

  const { group, geometries, headPivots, legPivots, wingPivots } = context;
  mergeStaticAnimalGeometry(
    group,
    [...headPivots, ...legPivots.map(({ pivot }) => pivot), ...wingPivots.map(({ pivot }) => pivot)],
    geometries,
  );

  let animationPhase = 0;
  let animationTime = 0;
  const quadrupedShape = config.quadrupedShape;

  return {
    group,
    updateAnimation(speed, deltaSeconds, isDashing, groundHeight, wingAnimationAmplitude = 0.45) {
      animationTime += deltaSeconds;
      animationPhase += Math.max(0, speed) * deltaSeconds *
        (quadrupedShape?.locomotion === "bound" ? (quadrupedShape.gaitMultiplier ?? 2.5) : 1.4);
      const gait = Math.min(0.8, Math.max(0, speed) / 10);
      for (const { pivot, direction } of legPivots) {
        pivot.rotation.x = Math.sin(animationPhase * 2) * direction * gait;
      }
      for (const { pivot, direction } of wingPivots) {
        pivot.rotation.z = isDashing
          ? -direction * 0.7
          : direction * Math.sin(animationTime * (1000 / 150)) * wingAnimationAmplitude;
      }
      group.position.y = groundHeight +
        (quadrupedShape?.locomotion === "bound" && speed > 1
          ? Math.abs(Math.sin(animationPhase)) * (quadrupedShape.hopHeight ?? 0.35)
          : 0);
    },
    dispose() {
      for (const geometry of geometries) geometry.dispose();
    },
  };
}
