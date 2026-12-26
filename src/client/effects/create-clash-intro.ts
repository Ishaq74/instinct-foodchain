import * as THREE from "three";
import type { AnimalModel } from "@/client/animals/create-animal-model";

const INTRO_DURATION_SECONDS = 3.8;
const APPROACH_START_SECONDS = 0.7;
const APPROACH_DURATION_SECONDS = 1.1;
const IMPACT_SECONDS = 1.8;

export interface ClashIntro {
  readonly startedAtMilliseconds: number;
  readonly playerModel: AnimalModel;
  readonly aiModel: AnimalModel;
  readonly playerCanFly: boolean;
  readonly aiCanFly: boolean;
}

export function createClashIntro(
  startedAtMilliseconds: number,
  playerModel: AnimalModel,
  aiModel: AnimalModel,
  playerCanFly: boolean,
  aiCanFly: boolean,
): ClashIntro {
  return {
    startedAtMilliseconds,
    playerModel,
    aiModel,
    playerCanFly,
    aiCanFly,
  };
}

/**
 * Reproduces the prototype's pre-match approach, impact pose and camera orbit.
 * Returns true once the 3.8-second presentation has elapsed.
 */
export function updateClashIntro(
  intro: ClashIntro,
  timestampMilliseconds: number,
  camera: THREE.PerspectiveCamera,
  aspectRatio: number,
  random: () => number = Math.random,
): boolean {
  const elapsedSeconds = Math.max(
    0,
    (timestampMilliseconds - intro.startedAtMilliseconds) / 1000,
  );
  const approachProgress = Math.min(
    1,
    Math.max(
      0,
      (elapsedSeconds - APPROACH_START_SECONDS) / APPROACH_DURATION_SECONDS,
    ),
  );
  const impactStarted = elapsedSeconds > IMPACT_SECONDS;
  updateAnimalPose(intro.playerModel, -1, intro.playerCanFly, elapsedSeconds,
    approachProgress, impactStarted);
  updateAnimalPose(intro.aiModel, 1, intro.aiCanFly, elapsedSeconds,
    approachProgress, impactStarted);

  const shake = impactStarted ? Math.max(0, 2.4 - elapsedSeconds) * 0.4 : 0;
  const orbitAngle = (elapsedSeconds - 1.6) * 0.22;
  const orbitRadius = Math.max(aspectRatio < 1 ? 13 : 7, 11 - elapsedSeconds * 2);
  const randomShake = () => (random() * 2 - 1) * shake;
  camera.fov = 55;
  camera.updateProjectionMatrix();
  camera.position.set(
    Math.sin(orbitAngle) * orbitRadius + randomShake(),
    1.5 + randomShake(),
    Math.cos(orbitAngle) * orbitRadius,
  );
  camera.lookAt(0, 1, 0);

  return elapsedSeconds >= INTRO_DURATION_SECONDS;
}

function updateAnimalPose(
  model: AnimalModel,
  side: -1 | 1,
  canFly: boolean,
  elapsedSeconds: number,
  approachProgress: number,
  impactStarted: boolean,
): void {
  const impactBounce = impactStarted
    ? Math.max(0, 0.6 - (elapsedSeconds - IMPACT_SECONDS)) * 0.8
    : 0;
  const isApproaching = approachProgress > 0 && approachProgress < 1;
  const approachBounce = isApproaching
    ? Math.abs(Math.sin(elapsedSeconds * 14)) * 0.25
    : 0;
  const height = canFly
    ? 1.2 + 3 * (1 - approachProgress)
    : approachBounce + impactBounce;

  model.group.position.set(
    side * (1.3 + 8 * (1 - approachProgress ** 3)),
    height,
    0,
  );
  model.group.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;

  for (const pivot of model.group.children) {
    if (pivot.name.startsWith("animal-leg-")) {
      const direction = Math.sign(pivot.position.x) * Math.sign(pivot.position.z);
      pivot.rotation.x = isApproaching
        ? Math.sin(elapsedSeconds * 18) * direction * 0.9
        : 0;
    } else if (pivot.name.startsWith("animal-wing-")) {
      pivot.rotation.z = Math.sign(pivot.position.x) * Math.sin(elapsedSeconds * 12) * 0.6;
    }
  }

  const head = model.group.getObjectByName("animal-head");
  if (head instanceof THREE.Group) {
    head.rotation.x = impactStarted
      ? -0.3 + Math.sin(elapsedSeconds * 30) * 0.08
      : 0.2;
  }
}
