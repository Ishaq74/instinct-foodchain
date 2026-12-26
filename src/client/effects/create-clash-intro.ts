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
  lastTimestampMilliseconds: number | null;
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
    lastTimestampMilliseconds: null,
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
  const deltaSeconds = intro.lastTimestampMilliseconds === null
    ? 0
    : Math.min(
      0.05,
      Math.max(0, (timestampMilliseconds - intro.lastTimestampMilliseconds) / 1000),
    );
  intro.lastTimestampMilliseconds = timestampMilliseconds;

  updateAnimalPose(intro.playerModel, -1, intro.playerCanFly, elapsedSeconds,
    approachProgress, impactStarted, deltaSeconds);
  updateAnimalPose(intro.aiModel, 1, intro.aiCanFly, elapsedSeconds,
    approachProgress, impactStarted, deltaSeconds);

  const shake = impactStarted ? Math.max(0, 2.4 - elapsedSeconds) * 0.4 : 0;
  const orbitAngle = (elapsedSeconds - 1.6) * 0.22;
  const orbitRadius = Math.max(aspectRatio < 1 ? 13 : 7, 11 - elapsedSeconds * 2);
  camera.fov = 55;
  camera.updateProjectionMatrix();
  camera.position.set(
    Math.sin(orbitAngle) * orbitRadius + Math.sin(timestampMilliseconds * 0.071) * shake,
    1.5 + Math.cos(timestampMilliseconds * 0.083) * shake,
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
  deltaSeconds: number,
): void {
  model.updateAnimation(12, deltaSeconds, false, 0);

  const impactBounce = impactStarted
    ? Math.max(0, 0.6 - (elapsedSeconds - IMPACT_SECONDS)) * 0.8
    : 0;
  const approachBounce = approachProgress > 0 && approachProgress < 1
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

  const head = model.group.getObjectByName("animal-head");
  if (head instanceof THREE.Group) {
    head.rotation.x = impactStarted
      ? -0.3 + Math.sin(elapsedSeconds * 30) * 0.08
      : 0.2;
  }
}
