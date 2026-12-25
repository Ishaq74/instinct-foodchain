import * as THREE from "three";
import type { AiControlledAnimal } from "@/core/ai/advance-animal-ai-frame";
import type { AnimalSpeciesId } from "@/core/types/animal";
import type { AdvanceMatchFrameResult } from "@/core/game/advance-match-frame";
import {
  pauseMatch,
  resumeMatch,
  returnToMenu,
  startMatch,
} from "@/application/match-lifecycle";
import type { MenuApplicationState } from "@/application/match-lifecycle";
import { isHidden } from "@/core/perception/is-hidden";
import {
  advanceClientMatchFrame,
  type ClientApplicationState,
} from "@/client/advance-client-match-frame";
import {
  createPlayerAction,
  KeyboardMatchInput,
} from "@/client/keyboard-match-input";
import { TouchMatchInput } from "@/client/touch-match-input";
import { createPilotMatch } from "@/client/create-pilot-match";
import { savannaPilotScenario } from "@/client/scenarios/savanna-pilot";
import { savannaPresentation } from "@/client/biomes/savanna-presentation";

type PilotState = ClientApplicationState<
  AiControlledAnimal,
  AiControlledAnimal
>;

function requiredElement<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!(element instanceof HTMLElement)) {
    throw new Error(`Required pilot element #${id} was not found.`);
  }
  return element as T;
}

const menu = requiredElement<HTMLElement>("menu");
const playerSpeciesSelect = requiredElement<HTMLSelectElement>("player-species");
const aiSpeciesSelect = requiredElement<HTMLSelectElement>("ai-species");
const playerSpeciesLabel = requiredElement<HTMLElement>("player-species-label");
const aiSpeciesLabel = requiredElement<HTMLElement>("ai-species-label");
const hud = requiredElement<HTMLElement>("hud");
const pauseButton = requiredElement<HTMLButtonElement>("pause-button");
const pausePanel = requiredElement<HTMLElement>("pause-panel");
const resultPanel = requiredElement<HTMLElement>("result-panel");
const resultTitle = requiredElement<HTMLElement>("result-title");
const resultDescription = requiredElement<HTMLElement>("result-description");
const message = requiredElement<HTMLElement>("message");
const help = requiredElement<HTMLElement>("help");
const staminaBar = requiredElement<HTMLElement>("stamina");
const hungerBar = requiredElement<HTMLElement>("hunger");
const statusText = requiredElement<HTMLElement>("status");
const touchControls = requiredElement<HTMLElement>("touch-controls");
const touchJoystick = requiredElement<HTMLElement>("touch-joystick");
const touchJoystickKnob = requiredElement<HTMLElement>("touch-joystick-knob");

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
document.body.prepend(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(savannaPresentation.scene.backgroundColor);
scene.fog = new THREE.Fog(savannaPresentation.scene.fog.color, savannaPresentation.scene.fog.near, savannaPresentation.scene.fog.far);

const camera = new THREE.PerspectiveCamera(
  68,
  window.innerWidth / window.innerHeight,
  0.1,
  260,
);
camera.position.set(0, 6, -10);

const hemisphere = savannaPresentation.lighting.hemisphere;
scene.add(new THREE.HemisphereLight(hemisphere.skyColor, hemisphere.groundColor, hemisphere.intensity));
const sun = savannaPresentation.lighting.sun;
const sunlight = new THREE.DirectionalLight(sun.color, sun.intensity);
sunlight.position.set(sun.position.x, sun.position.y, sun.position.z);
sunlight.castShadow = true;
sunlight.shadow.mapSize.set(sun.shadowMapSize, sun.shadowMapSize);
scene.add(sunlight);

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(savannaPresentation.ground.size, savannaPresentation.ground.size),
  new THREE.MeshStandardMaterial({ color: savannaPresentation.ground.color, roughness: savannaPresentation.ground.roughness }),
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

const zoneMaterial = new THREE.MeshStandardMaterial({
  color: savannaPresentation.concealment.patchColor,
  roughness: savannaPresentation.concealment.patchRoughness,
  transparent: true,
  opacity: savannaPresentation.concealment.patchOpacity,
});
const refugeMaterial = new THREE.MeshStandardMaterial({
  color: savannaPresentation.refuge.ringColor,
  emissive: savannaPresentation.refuge.ringEmissiveColor,
  roughness: savannaPresentation.refuge.ringRoughness,
});
const grassMaterial = new THREE.MeshStandardMaterial({
  color: savannaPresentation.concealment.grassColor,
  roughness: savannaPresentation.concealment.grassRoughness,
});
const grassGeometry = new THREE.ConeGeometry(
  savannaPresentation.concealment.grassBladeRadius,
  savannaPresentation.concealment.grassBladeHeight,
  savannaPresentation.concealment.grassBladeSegments,
);
const sceneZones = savannaPilotScenario.concealmentZones;

for (const zone of sceneZones) {
  const patch = new THREE.Mesh(
    new THREE.CircleGeometry(zone.radius, 32),
    zoneMaterial,
  );
  patch.rotation.x = -Math.PI / 2;
  patch.position.set(zone.x, 0.025, zone.z);
  scene.add(patch);

  for (let index = 0; index < savannaPresentation.concealment.bladesPerZone; index += 1) {
    const angle = (index / savannaPresentation.concealment.bladesPerZone) * Math.PI * 2;
    const radius = zone.radius * (0.35 + (index % 3) * 0.15);
    const blade = new THREE.Mesh(grassGeometry, grassMaterial);
    blade.position.set(
      zone.x + Math.cos(angle) * radius,
      0.55,
      zone.z + Math.sin(angle) * radius,
    );
    blade.rotation.z = Math.sin(index * 3) * 0.18;
    scene.add(blade);
  }
}

const refuge = new THREE.Group();
const refugeRing = new THREE.Mesh(
  new THREE.TorusGeometry(
    savannaPresentation.refuge.ringRadius,
    savannaPresentation.refuge.ringTube,
    savannaPresentation.refuge.ringRadialSegments,
    savannaPresentation.refuge.ringTubularSegments,
  ),
  refugeMaterial,
);
refugeRing.rotation.x = Math.PI / 2;
refugeRing.position.set(savannaPilotScenario.refuge.x, 0.25, savannaPilotScenario.refuge.z);
refuge.add(refugeRing);
const refugeBeacon = new THREE.Mesh(
  new THREE.CylinderGeometry(
    savannaPresentation.refuge.beaconRadius,
    savannaPresentation.refuge.beaconRadius,
    savannaPresentation.refuge.beaconHeight,
    savannaPresentation.refuge.beaconSegments,
  ),
  new THREE.MeshBasicMaterial({
    color: savannaPresentation.refuge.beaconColor,
    transparent: true,
    opacity: savannaPresentation.refuge.beaconOpacity,
    depthWrite: false,
  }),
);
refugeBeacon.position.set(savannaPilotScenario.refuge.x, savannaPresentation.refuge.beaconHeight / 2, savannaPilotScenario.refuge.z);
refuge.add(refugeBeacon);
scene.add(refuge);

function createAnimalMesh(color: number): THREE.Group {
  const animal = new THREE.Group();
  const coat = new THREE.MeshStandardMaterial({ color, roughness: 0.9 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x30271e, roughness: 1 });
  const body = new THREE.Mesh(
    new THREE.SphereGeometry(1, 18, 14),
    coat,
  );
  body.scale.set(0.58, 0.62, 0.95);
  body.position.y = 0.95;
  body.castShadow = true;
  animal.add(body);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.34, 16, 12),
    coat,
  );
  head.position.set(0, 1.35, 0.85);
  head.castShadow = true;
  animal.add(head);

  const muzzle = new THREE.Mesh(
    new THREE.SphereGeometry(0.15, 12, 10),
    dark,
  );
  muzzle.position.set(0, 1.25, 1.12);
  animal.add(muzzle);

  for (const x of [-0.34, 0.34]) {
    for (const z of [-0.55, 0.55]) {
      const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.075, 0.09, 0.65, 8),
        coat,
      );
      leg.position.set(x, 0.38, z);
      leg.castShadow = true;
      animal.add(leg);
    }
  }

  return animal;
}

const playerMesh = createAnimalMesh(0xc58a45);
const aiMesh = createAnimalMesh(0x987044);
scene.add(playerMesh, aiMesh);

const flairRing = new THREE.Mesh(
  new THREE.TorusGeometry(1.3, 0.055, 8, 32),
  new THREE.MeshBasicMaterial({
    color: 0xf2d66f,
    transparent: true,
    opacity: 0.8,
  }),
);
flairRing.rotation.x = Math.PI / 2;
flairRing.position.y = 0.12;
flairRing.visible = false;
scene.add(flairRing);

const keyboard = new KeyboardMatchInput();
const touch = new TouchMatchInput();
let joystickPointerId: number | null = null;
let sprintPointerId: number | null = null;
let cameraTouchPointerId: number | null = null;
let cameraTouchLastPosition: { x: number; y: number } | null = null;
let applicationState: PilotState = { status: "menu" };
let accumulatorSeconds = 0;
let lastFrameTimestamp: number | null = null;
let cameraYaw = 0;
let cameraPitch = -0.12;
let closeCamera = false;

function currentMatch() {
  switch (applicationState.status) {
    case "playing":
    case "paused":
    case "finished":
      return applicationState.match;
    case "menu":
      return null;
  }
}

const FRENCH_SPECIES_NAMES: Partial<Record<AnimalSpeciesId, string>> = {
  gazelle: "Gazelle",
  zebra: "Zèbre",
  lioness: "Lionne",
  cheetah: "Guépard",
};

function speciesName(speciesId: AnimalSpeciesId): string {
  return FRENCH_SPECIES_NAMES[speciesId] ?? speciesId
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function selectedSetup() {
  return {
    playerSpeciesId: playerSpeciesSelect.value as AnimalSpeciesId,
    aiSpeciesId: aiSpeciesSelect.value as AnimalSpeciesId,
  };
}

function showMessage(text: string): void {
  message.textContent = text;
}

function updatePanels(): void {
  menu.hidden = applicationState.status !== "menu";
  hud.hidden = applicationState.status === "menu";
  pauseButton.hidden = applicationState.status !== "playing";
  help.hidden = applicationState.status === "menu";
  pausePanel.hidden = applicationState.status !== "paused";
  resultPanel.hidden = applicationState.status !== "finished";
  touchControls.hidden = applicationState.status !== "playing";
  if (applicationState.status !== "playing") releaseTouchHeldControls();

  const match = currentMatch();
  if (match !== null) {
    playerSpeciesLabel.textContent = `${speciesName(match.playerDefinition.id)} — proie`;
    aiSpeciesLabel.textContent = `${speciesName(match.aiDefinition.id)} — prédateur`;
  }

  if (applicationState.status === "finished") {
    const victory = applicationState.match.victory;
    const playerName = speciesName(applicationState.match.playerDefinition.id);
    const aiName = speciesName(applicationState.match.aiDefinition.id);
    resultTitle.textContent =
      victory.winner === "prey" ? "La proie a gagné" : "Le prédateur a gagné";
    resultDescription.textContent = {
      "prey-captured": `${aiName} a capturé ${playerName}.`,
      "prey-reached-refuge": `${playerName} a rejoint le refuge.`,
      "time-expired": `${playerName} a survécu jusqu'à la fin du temps.`,
      "predator-starved": `${aiName} a abandonné, à bout de forces.`,
    }[victory.reason];
  }
}

function startPilot(): void {
  keyboard.releaseAllHeldKeys();
  touch.reset();
  keyboard.consumeOneShot();
  keyboard.consumeViewToggleRequest();
  const menuState: MenuApplicationState = { status: "menu" };
  const setup = selectedSetup();
  const match = createPilotMatch(setup);
  applicationState = startMatch(menuState, match);
  accumulatorSeconds = 0;
  lastFrameTimestamp = null;
  cameraYaw = 0;
  cameraPitch = -0.12;
  closeCamera = false;
  showMessage("Échappez au prédateur et rejoignez le refuge lumineux.");
  updatePanels();
}

function pausePilot(): void {
  if (applicationState.status !== "playing") return;
  applicationState = pauseMatch(applicationState);
  keyboard.releaseAllHeldKeys();
  releaseTouchHeldControls();
  lastFrameTimestamp = null;
  if (document.pointerLockElement === renderer.domElement) {
    document.exitPointerLock();
  }
  updatePanels();
}

function resumePilot(): void {
  if (applicationState.status !== "paused") return;
  applicationState = resumeMatch(applicationState);
  lastFrameTimestamp = null;
  updatePanels();
}

function returnToMenuScreen(): void {
  if (applicationState.status !== "finished") return;
  applicationState = returnToMenu(applicationState);
  keyboard.releaseAllHeldKeys();
  keyboard.consumeOneShot();
  keyboard.consumeViewToggleRequest();
  touch.reset();
  accumulatorSeconds = 0;
  lastFrameTimestamp = null;
  showMessage("");
  updatePanels();
}

function updateHud(): void {
  const match = currentMatch();
  if (match === null) return;

  const player = match.player;
  const hidden = isHidden(
    {
      x: player.x,
      z: player.z,
      speed: player.speed,
      canFly: match.playerDefinition.canFly,
    },
    match.concealmentZones,
  );
  const exactRefugeDistance = Math.hypot(
    player.x - match.refuge.x,
    player.z - match.refuge.z,
  );
  const displayedRefugeDistance = Math.round(exactRefugeDistance);

  staminaBar.style.width = `${player.stamina}%`;
  hungerBar.style.width = `${Math.min(100, match.predatorHunger)}%`;
  statusText.dataset.refugeDistance = exactRefugeDistance.toString();
  statusText.textContent =
    `${Math.ceil(match.remainingTime)} s · refuge : ${displayedRefugeDistance} m` +
    (hidden ? " · cachée dans les herbes" : "");
}

function renderMatch(): void {
  const match = currentMatch();
  if (match === null) return;

  playerMesh.position.set(match.player.x, match.player.y, match.player.z);
  playerMesh.rotation.y = match.player.angle;
  aiMesh.position.set(match.ai.x, match.ai.y, match.ai.z);
  aiMesh.rotation.y = match.ai.angle;

  flairRing.position.set(match.player.x, 0.12, match.player.z);
  flairRing.visible = match.flairSeconds > 0;

  const forwardX = Math.sin(cameraYaw);
  const forwardZ = Math.cos(cameraYaw);
  const distance = closeCamera ? 3.2 : 9;
  const target = new THREE.Vector3(
    match.player.x + forwardX * 2.2,
    match.player.y + 1.1 + Math.sin(cameraPitch) * 3,
    match.player.z + forwardZ * 2.2,
  );
  const cameraPosition = new THREE.Vector3(
    match.player.x - forwardX * distance,
    match.player.y + (closeCamera ? 2.2 : 5.2),
    match.player.z - forwardZ * distance,
  );

  camera.position.lerp(cameraPosition, 0.18);
  camera.lookAt(target);
  updateHud();
}

function handleFrameEvents(
  frames: readonly AdvanceMatchFrameResult<
    AiControlledAnimal,
    AiControlledAnimal
  >[],
): void {
  for (const frame of frames) {
    if (frame.cryEmitted) {
      showMessage("Votre cri révèle votre position au prédateur.");
    } else if (frame.manualFlairActivated) {
      showMessage("Votre flair est activé.");
    }

    if (frame.playerPredatorDashPenaltyApplied || frame.aiPredatorDashPenaltyApplied) {
      showMessage("Attaque manquée : le prédateur perd de l'énergie.");
    }
  }
}

function createInputSnapshot() {
  const keyboardSnapshot = keyboard.createSnapshot(cameraYaw);
  const touchSnapshot = touch.createSnapshot(cameraYaw);
  let moveX =
    keyboardSnapshot.held.playerMovement.moveX +
    touchSnapshot.held.playerMovement.moveX;
  let moveZ =
    keyboardSnapshot.held.playerMovement.moveZ +
    touchSnapshot.held.playerMovement.moveZ;
  const magnitude = Math.hypot(moveX, moveZ);
  if (magnitude > 1) {
    moveX /= magnitude;
    moveZ /= magnitude;
  }

  return {
    held: {
      playerMovement: {
        moveX,
        moveZ,
        runRequested:
          keyboardSnapshot.held.playerMovement.runRequested ||
          touchSnapshot.held.playerMovement.runRequested,
      },
    },
    oneShot: {
      ...(keyboardSnapshot.oneShot.playerAction === undefined
        ? touchSnapshot.oneShot.playerAction === undefined
          ? {}
          : { playerAction: touchSnapshot.oneShot.playerAction }
        : { playerAction: keyboardSnapshot.oneShot.playerAction }),
      cryRequested:
        keyboardSnapshot.oneShot.cryRequested ||
        touchSnapshot.oneShot.cryRequested,
      manualFlairRequested:
        keyboardSnapshot.oneShot.manualFlairRequested ||
        touchSnapshot.oneShot.manualFlairRequested,
    },
  };
}

function animate(timestamp: number): void {
  if (document.visibilityState === "hidden") return;

  if (applicationState.status === "playing") {
    const elapsedSeconds =
      lastFrameTimestamp === null
        ? 0
        : Math.max(0, (timestamp - lastFrameTimestamp) / 1000);
    lastFrameTimestamp = timestamp;

    const keyboardViewToggle = keyboard.consumeViewToggleRequest();
    const touchViewToggle = touch.consumeViewToggleRequest();
    if (keyboardViewToggle || touchViewToggle) {
      closeCamera = !closeCamera;
    }

    const result = advanceClientMatchFrame({
      state: applicationState,
      accumulatorSeconds,
      elapsedSeconds,
      snapshot: createInputSnapshot(),
      random: Math.random,
    });

    applicationState = result.state;
    accumulatorSeconds = result.accumulatorSeconds;

    if (result.oneShotConsumed) {
      keyboard.consumeOneShot();
      touch.consumeOneShot();
    }

    handleFrameEvents(result.frames);
    updatePanels();
  } else {
    lastFrameTimestamp = null;
    keyboard.consumeViewToggleRequest();
    touch.consumeViewToggleRequest();
  }

  renderMatch();
  renderer.render(scene, camera);
}

function resize(): void {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

playerSpeciesSelect.addEventListener("change", () => {
  playerSpeciesLabel.textContent = `${speciesName(playerSpeciesSelect.value as AnimalSpeciesId)} — proie`;
});
aiSpeciesSelect.addEventListener("change", () => {
  aiSpeciesLabel.textContent = `${speciesName(aiSpeciesSelect.value as AnimalSpeciesId)} — prédateur`;
});
requiredElement<HTMLButtonElement>("start-button").addEventListener("click", startPilot);
pauseButton.addEventListener("click", pausePilot);
requiredElement<HTMLButtonElement>("resume-button").addEventListener("click", resumePilot);
requiredElement<HTMLButtonElement>("menu-button").addEventListener("click", returnToMenuScreen);

function createCurrentPlayerAction() {
  return createPlayerAction(
    currentMatch()?.playerDefinition.role ?? "prey",
    {
      x: Math.sin(cameraYaw) * Math.cos(cameraPitch),
      y: Math.sin(cameraPitch),
      z: Math.cos(cameraYaw) * Math.cos(cameraPitch),
    },
    Math.random,
  );
}

function releaseTouchHeldControls(): void {
  touch.releaseHeldControls();
  joystickPointerId = null;
  sprintPointerId = null;
  cameraTouchPointerId = null;
  cameraTouchLastPosition = null;
  touchJoystickKnob.style.transform = "";
}

function updateTouchJoystick(clientX: number, clientY: number): void {
  const bounds = touchJoystick.getBoundingClientRect();
  const offsetX = clientX - (bounds.left + bounds.width / 2);
  const offsetY = clientY - (bounds.top + bounds.height / 2);
  const distance = Math.hypot(offsetX, offsetY);
  const clampedScale = distance > 42 ? 42 / distance : 1;

  touch.setJoystickOffset(offsetX, offsetY);
  touchJoystickKnob.style.transform =
    `translate(${offsetX * clampedScale}px, ${offsetY * clampedScale}px)`;
}

touchJoystick.addEventListener("pointerdown", (event: PointerEvent) => {
  if (applicationState.status !== "playing" || joystickPointerId !== null) return;
  event.preventDefault();
  joystickPointerId = event.pointerId;
  updateTouchJoystick(event.clientX, event.clientY);
  if (event.isTrusted) touchJoystick.setPointerCapture(event.pointerId);
});

window.addEventListener("pointermove", (event: PointerEvent) => {
  if (event.pointerId === joystickPointerId) {
    updateTouchJoystick(event.clientX, event.clientY);
  }

  if (event.pointerId === cameraTouchPointerId && cameraTouchLastPosition !== null) {
    const deltaX = event.clientX - cameraTouchLastPosition.x;
    const deltaY = event.clientY - cameraTouchLastPosition.y;
    cameraYaw -= deltaX * 0.0025;
    cameraPitch = Math.max(-0.8, Math.min(0.45, cameraPitch - deltaY * 0.002));
    cameraTouchLastPosition = { x: event.clientX, y: event.clientY };
  }
});

function finishTouchPointer(event: PointerEvent): void {
  if (event.pointerId === joystickPointerId) {
    joystickPointerId = null;
    touch.setJoystickOffset(0, 0);
    touchJoystickKnob.style.transform = "";
  }
  if (event.pointerId === sprintPointerId) {
    sprintPointerId = null;
    touch.setRunPressed(false);
  }
  if (event.pointerId === cameraTouchPointerId) {
    cameraTouchPointerId = null;
    cameraTouchLastPosition = null;
  }
}

window.addEventListener("pointerup", finishTouchPointer);
window.addEventListener("pointercancel", finishTouchPointer);

function bindTouchButton(
  id: string,
  onPress: (event: PointerEvent) => void,
): void {
  requiredElement<HTMLButtonElement>(id).addEventListener(
    "pointerdown",
    (event: PointerEvent) => {
      if (applicationState.status !== "playing") return;
      event.preventDefault();
      event.stopPropagation();
      onPress(event);
    },
  );
}

bindTouchButton("touch-run", (event) => {
  sprintPointerId = event.pointerId;
  touch.setRunPressed(true);
});
bindTouchButton("touch-action", () => {
  touch.pressAction(createCurrentPlayerAction);
});
bindTouchButton("touch-cry", () => touch.pressCommand("cry"));
bindTouchButton("touch-flair", () => touch.pressCommand("flair"));
bindTouchButton("touch-view", () => touch.pressCommand("view"));

window.addEventListener("keydown", (event: KeyboardEvent) => {
  if (event.code === "Escape") {
    if (applicationState.status === "playing") pausePilot();
    else if (applicationState.status === "paused") resumePilot();
    return;
  }

  if (applicationState.status !== "playing") return;
  if (event.code === "Space" || event.code.startsWith("Arrow")) {
    event.preventDefault();
  }

  const createAction =
    event.code === "Space" ? createCurrentPlayerAction : undefined;

  keyboard.pressKey(event.code, createAction);
});

window.addEventListener("keyup", (event: KeyboardEvent) => {
  keyboard.releaseKey(event.code);
});

window.addEventListener("blur", () => {
  keyboard.releaseAllHeldKeys();
  releaseTouchHeldControls();
  lastFrameTimestamp = null;
});

document.addEventListener("visibilitychange", () => {
  keyboard.releaseAllHeldKeys();
  releaseTouchHeldControls();
  lastFrameTimestamp = null;
  if (document.visibilityState === "hidden" && document.pointerLockElement === renderer.domElement) {
    document.exitPointerLock();
  }
});

renderer.domElement.addEventListener("pointerdown", (event: PointerEvent) => {
  if (
    event.pointerType === "mouse" ||
    applicationState.status !== "playing" ||
    event.clientX <= window.innerWidth * 0.42
  ) {
    return;
  }

  cameraTouchPointerId = event.pointerId;
  cameraTouchLastPosition = { x: event.clientX, y: event.clientY };
  if (event.isTrusted) renderer.domElement.setPointerCapture(event.pointerId);
});

renderer.domElement.addEventListener("click", (event: MouseEvent) => {
  if (
    event instanceof PointerEvent &&
    event.pointerType !== "mouse"
  ) {
    return;
  }

  if (
    applicationState.status === "playing" &&
    document.pointerLockElement !== renderer.domElement
  ) {
    renderer.domElement.requestPointerLock();
  }
});

document.addEventListener("mousemove", (event: MouseEvent) => {
  if (document.pointerLockElement !== renderer.domElement || applicationState.status !== "playing") {
    return;
  }

  cameraYaw -= event.movementX * 0.0025;
  cameraPitch = Math.max(
    -0.8,
    Math.min(0.45, cameraPitch - event.movementY * 0.002),
  );
});

window.addEventListener("resize", resize);
window.addEventListener("pagehide", () => {
  renderer.setAnimationLoop(null);
  renderer.dispose();
});

renderer.setAnimationLoop(animate);
updatePanels();
