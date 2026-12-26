import * as THREE from "three";
import type { AnimalModel } from "@/client/animals/create-animal-model";

const INTRO_DURATION_SECONDS = 3.8;
const APPROACH_START_SECONDS = 0.7;
const APPROACH_DURATION_SECONDS = 1.1;
const IMPACT_SECONDS = 1.8;
const CLASH_ANIMAL_HEIGHT = 2.2;
const MIN_CLASH_SCALE = 0.65;
const MAX_CLASH_SCALE = 3.2;
const CAMERA_FIT_MARGIN = 1.16;

export interface ClashIntro {
  readonly startedAtMilliseconds: number;
  readonly playerModel: AnimalModel;
  readonly aiModel: AnimalModel;
  readonly playerCanFly: boolean;
  readonly aiCanFly: boolean;
  readonly playerOriginalScale: THREE.Vector3;
  readonly aiOriginalScale: THREE.Vector3;
}

export function createClashIntro(
  startedAtMilliseconds: number,
  playerModel: AnimalModel,
  aiModel: AnimalModel,
  playerCanFly: boolean,
  aiCanFly: boolean,
): ClashIntro {
  const playerOriginalScale = playerModel.group.scale.clone();
  const aiOriginalScale = aiModel.group.scale.clone();

  normalizeClashAnimal(playerModel, playerOriginalScale);
  normalizeClashAnimal(aiModel, aiOriginalScale);

  return {
    startedAtMilliseconds,
    playerModel,
    aiModel,
    playerCanFly,
    aiCanFly,
    playerOriginalScale,
    aiOriginalScale,
  };
}

/**
 * Reproduces the prototype's pre-match approach and impact while fitting both
 * selected species inside the camera frustum. Temporary display scaling is
 * restored before the match starts, so gameplay model proportions are intact.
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

  updateAnimalPose(
    intro.playerModel,
    -1,
    intro.playerCanFly,
    elapsedSeconds,
    approachProgress,
    impactStarted,
    aspectRatio,
  );
  updateAnimalPose(
    intro.aiModel,
    1,
    intro.aiCanFly,
    elapsedSeconds,
    approachProgress,
    impactStarted,
    aspectRatio,
  );

  const shake = impactStarted ? Math.max(0, 2.4 - elapsedSeconds) * 0.4 : 0;
  const orbitAngle = (elapsedSeconds - 1.6) * 0.22;
  fitClashCamera(
    intro,
    camera,
    aspectRatio,
    orbitAngle,
    () => (random() * 2 - 1) * shake,
  );

  if (elapsedSeconds < INTRO_DURATION_SECONDS) return false;

  intro.playerModel.group.scale.copy(intro.playerOriginalScale);
  intro.aiModel.group.scale.copy(intro.aiOriginalScale);
  return true;
}

function normalizeClashAnimal(
  model: AnimalModel,
  originalScale: THREE.Vector3,
): void {
  const bounds = new THREE.Box3().setFromObject(model.group);
  const size = bounds.getSize(new THREE.Vector3());
  const visualHeight = Math.max(size.y, size.x * 0.78, size.z * 0.78);
  if (!Number.isFinite(visualHeight) || visualHeight <= 0) return;

  const factor = THREE.MathUtils.clamp(
    CLASH_ANIMAL_HEIGHT / visualHeight,
    MIN_CLASH_SCALE,
    MAX_CLASH_SCALE,
  );
  model.group.scale.copy(originalScale).multiplyScalar(factor);
}

function fitClashCamera(
  intro: ClashIntro,
  camera: THREE.PerspectiveCamera,
  aspectRatio: number,
  orbitAngle: number,
  randomShake: () => number,
): void {
  const bounds = new THREE.Box3()
    .setFromObject(intro.playerModel.group)
    .union(new THREE.Box3().setFromObject(intro.aiModel.group));
  const size = bounds.getSize(new THREE.Vector3());
  const center = bounds.getCenter(new THREE.Vector3());
  const safeAspectRatio = Math.max(0.1, aspectRatio);

  camera.fov = 55;
  camera.aspect = safeAspectRatio;
  camera.updateProjectionMatrix();

  const halfVerticalFov = THREE.MathUtils.degToRad(camera.fov * 0.5);
  const halfHorizontalFov = Math.atan(
    Math.tan(halfVerticalFov) * safeAspectRatio,
  );
  const halfWidth =
    (Math.abs(Math.cos(orbitAngle)) * size.x +
      Math.abs(Math.sin(orbitAngle)) * size.z) * 0.5;
  const halfHeight = size.y * 0.5 + (size.x + size.z) * 0.03;
  const horizontalDistance = halfWidth / Math.tan(halfHorizontalFov);
  const verticalDistance = halfHeight / Math.tan(halfVerticalFov);
  const distance = Math.max(
    6,
    Math.max(horizontalDistance, verticalDistance) * CAMERA_FIT_MARGIN,
  );
  const orbitDirection = new THREE.Vector3(
    Math.sin(orbitAngle),
    0,
    Math.cos(orbitAngle),
  );

  camera.position.copy(center).addScaledVector(orbitDirection, distance);
  camera.position.y += distance * 0.06;
  camera.position.x += randomShake();
  camera.position.y += randomShake();
  camera.lookAt(center);
}

function updateAnimalPose(
  model: AnimalModel,
  side: -1 | 1,
  canFly: boolean,
  elapsedSeconds: number,
  approachProgress: number,
  impactStarted: boolean,
  aspectRatio: number,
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

  const horizontalSpread = THREE.MathUtils.clamp(aspectRatio, 0.62, 1);
  model.group.position.set(
    side * (1.3 + 8 * (1 - approachProgress ** 3)) * horizontalSpread,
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
