import * as THREE from "three";
import { animalCatalog } from "@/core/data/animals";
import type { AiControlledAnimal } from "@/core/ai/advance-animal-ai-frame";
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
import { createPilotMatch } from "@/client/create-pilot-match";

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

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
document.body.prepend(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9ba978);
scene.fog = new THREE.Fog(0x9ba978, 55, 190);

const camera = new THREE.PerspectiveCamera(
  68,
  window.innerWidth / window.innerHeight,
  0.1,
  260,
);
camera.position.set(0, 6, -10);

scene.add(new THREE.HemisphereLight(0xe4edff, 0x59452c, 1.25));
const sunlight = new THREE.DirectionalLight(0xffe2b0, 2);
sunlight.position.set(-35, 55, -20);
sunlight.castShadow = true;
sunlight.shadow.mapSize.set(1024, 1024);
scene.add(sunlight);

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(220, 220),
  new THREE.MeshStandardMaterial({ color: 0x77834b, roughness: 1 }),
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

const zoneMaterial = new THREE.MeshStandardMaterial({
  color: 0x9ba84c,
  roughness: 1,
  transparent: true,
  opacity: 0.5,
});
const refugeMaterial = new THREE.MeshStandardMaterial({
  color: 0xe9d58a,
  emissive: 0x665020,
  roughness: 0.55,
});
const grassMaterial = new THREE.MeshStandardMaterial({
  color: 0x9da94f,
  roughness: 1,
});
const grassGeometry = new THREE.ConeGeometry(0.11, 1.2, 4);
const sceneZones = [
  { x: -18, z: 8, radius: 8 },
  { x: 17, z: 24, radius: 9 },
  { x: -12, z: 43, radius: 10 },
  { x: 20, z: 56, radius: 8 },
];

for (const zone of sceneZones) {
  const patch = new THREE.Mesh(
    new THREE.CircleGeometry(zone.radius, 32),
    zoneMaterial,
  );
  patch.rotation.x = -Math.PI / 2;
  patch.position.set(zone.x, 0.025, zone.z);
  scene.add(patch);

  for (let index = 0; index < 18; index += 1) {
    const angle = (index / 18) * Math.PI * 2;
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
  new THREE.TorusGeometry(3.2, 0.18, 8, 48),
  refugeMaterial,
);
refugeRing.rotation.x = Math.PI / 2;
refugeRing.position.set(0, 0.25, 75);
refuge.add(refugeRing);
const refugeBeacon = new THREE.Mesh(
  new THREE.CylinderGeometry(0.08, 0.08, 9, 12),
  new THREE.MeshBasicMaterial({
    color: 0xffe8a1,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
  }),
);
refugeBeacon.position.set(0, 4.5, 75);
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

  if (applicationState.status === "finished") {
    const victory = applicationState.match.victory;
    resultTitle.textContent =
      victory.winner === "prey" ? "La proie a gagné" : "Le prédateur a gagné";
    resultDescription.textContent = {
      "prey-captured": "La lionne a capturé la gazelle.",
      "prey-reached-refuge": "La gazelle a rejoint le refuge.",
      "time-expired": "La gazelle a survécu jusqu'à la fin du temps.",
      "predator-starved": "La lionne a abandonné, épuisée par la faim.",
    }[victory.reason];
  }
}

function startPilot(): void {
  keyboard.releaseAllHeldKeys();
  keyboard.consumeOneShot();
  keyboard.consumeViewToggleRequest();
  const menuState: MenuApplicationState = { status: "menu" };
  applicationState = startMatch(menuState, createPilotMatch());
  accumulatorSeconds = 0;
  lastFrameTimestamp = null;
  cameraYaw = 0;
  cameraPitch = -0.12;
  closeCamera = false;
  showMessage("Échappez à la lionne et rejoignez le refuge lumineux.");
  updatePanels();
}

function pausePilot(): void {
  if (applicationState.status !== "playing") return;
  applicationState = pauseMatch(applicationState);
  keyboard.releaseAllHeldKeys();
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
      canFly: animalCatalog.gazelle.canFly,
    },
    match.concealmentZones,
  );
  const refugeDistance = Math.round(
    Math.hypot(player.x - match.refuge.x, player.z - match.refuge.z),
  );

  staminaBar.style.width = `${player.stamina}%`;
  hungerBar.style.width = `${Math.min(100, match.predatorHunger)}%`;
  statusText.textContent =
    `${Math.ceil(match.remainingTime)} s · refuge : ${refugeDistance} m` +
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
      showMessage("Votre cri révèle votre position à la lionne.");
    } else if (frame.manualFlairActivated) {
      showMessage("Votre flair est activé.");
    }

    if (frame.playerPredatorDashPenaltyApplied || frame.aiPredatorDashPenaltyApplied) {
      showMessage("Attaque manquée : le prédateur perd de l'énergie.");
    }
  }
}

function animate(timestamp: number): void {
  if (document.visibilityState === "hidden") return;

  if (applicationState.status === "playing") {
    const elapsedSeconds =
      lastFrameTimestamp === null
        ? 0
        : Math.max(0, (timestamp - lastFrameTimestamp) / 1000);
    lastFrameTimestamp = timestamp;

    if (keyboard.consumeViewToggleRequest()) {
      closeCamera = !closeCamera;
    }

    const result = advanceClientMatchFrame({
      state: applicationState,
      accumulatorSeconds,
      elapsedSeconds,
      snapshot: keyboard.createSnapshot(cameraYaw),
      random: Math.random,
    });

    applicationState = result.state;
    accumulatorSeconds = result.accumulatorSeconds;

    if (result.oneShotConsumed) {
      keyboard.consumeOneShot();
    }

    handleFrameEvents(result.frames);
    updatePanels();
  } else {
    lastFrameTimestamp = null;
    keyboard.consumeViewToggleRequest();
  }

  renderMatch();
  renderer.render(scene, camera);
}

function resize(): void {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

requiredElement<HTMLButtonElement>("start-button").addEventListener("click", startPilot);
pauseButton.addEventListener("click", pausePilot);
requiredElement<HTMLButtonElement>("resume-button").addEventListener("click", resumePilot);
requiredElement<HTMLButtonElement>("menu-button").addEventListener("click", returnToMenuScreen);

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
    event.code === "Space"
      ? () =>
          createPlayerAction(
            animalCatalog.gazelle.role,
            {
              x: Math.sin(cameraYaw) * Math.cos(cameraPitch),
              y: Math.sin(cameraPitch),
              z: Math.cos(cameraYaw) * Math.cos(cameraPitch),
            },
            Math.random,
          )
      : undefined;

  keyboard.pressKey(event.code, createAction);
});

window.addEventListener("keyup", (event: KeyboardEvent) => {
  keyboard.releaseKey(event.code);
});

window.addEventListener("blur", () => {
  keyboard.releaseAllHeldKeys();
  lastFrameTimestamp = null;
});

document.addEventListener("visibilitychange", () => {
  keyboard.releaseAllHeldKeys();
  lastFrameTimestamp = null;
  if (document.visibilityState === "hidden" && document.pointerLockElement === renderer.domElement) {
    document.exitPointerLock();
  }
});

renderer.domElement.addEventListener("click", () => {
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
