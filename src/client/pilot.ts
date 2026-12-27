import * as THREE from "three";
import { advanceCameraShake } from "@/client/camera/advance-camera-shake";
import { calculateCameraPose } from "@/client/camera/calculate-camera-pose";
import { createMatchAudio } from "@/client/audio/create-match-audio";
import type { AiControlledAnimal } from "@/core/ai/advance-animal-ai-frame";
import { animalCatalog } from "@/core/data/animals";
import type { AnimalRole, AnimalSpeciesId } from "@/core/types/animal";
import type { AdvanceMatchFrameResult } from "@/core/game/advance-match-frame";
import {
  pauseMatch,
  resumeMatch,
  returnToMenu,
  startMatch,
} from "@/application/match-lifecycle";
import { canDetect } from "@/core/perception/can-detect";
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
import { createPilotMatch } from "@/client/biomes/create-pilot-match";
import { createAnimalModel, type AnimalModel } from "@/client/animals/create-animal-model";
import { animalPresentation, getAnimalStealthRating } from "@/client/animals/animal-presentation";
import {
  createFlairTrail,
  disposeFlairTrail,
  updateFlairTrail,
  type FlairTrail,
} from "@/client/effects/create-flair-trail";
import {
  createClashIntro,
  updateClashIntro,
  type ClashIntro,
} from "@/client/effects/create-clash-intro";
import { createSavannaEnvironment } from "@/client/biomes/savanna/create-savanna-environment";
import { createBiomeAtmosphere, updateBiomeAtmosphere, type BiomeAtmosphereConfig } from "@/client/biomes/create-biome-atmosphere";
import { createPrairieEnvironment } from "@/client/biomes/prairie/create-prairie-environment";
import { createForestEnvironment } from "@/client/biomes/forest/create-forest-environment";
import { forestPresentation } from "@/client/biomes/forest/forest-presentation";
import { forestPilotScenario } from "@/client/biomes/forest/forest-pilot";
import { createDesertEnvironment } from "@/client/biomes/desert/create-desert-environment";
import { desertPresentation } from "@/client/biomes/desert/desert-presentation";
import { desertPilotScenario } from "@/client/biomes/desert/desert-pilot";
import { prairiePresentation } from "@/client/biomes/prairie/prairie-presentation";
import { prairiePilotScenario } from "@/client/biomes/prairie/prairie-pilot";
import {
  randomizePilotScenario,
  type PilotScenario,
} from "@/client/biomes/pilot-scenario";
import { savannaPresentation } from "@/client/biomes/savanna/savanna-presentation";
import { applySavannaAmbience, type SavannaAmbience } from "@/client/biomes/savanna/apply-savanna-ambience";
import { savannaPilotScenario } from "@/client/biomes/savanna/savanna-pilot";
import { createAdaptiveRenderQualityController } from "@/client/graphics/adaptive-render-quality";
import {
  createDefaultKeyboardBindings,
  createKeyboardMovementKeys,
  KEYBOARD_ACTIONS,
  normalizeKeyboardBindings,
  readLegacyKeyboardBindings,
  rebindKeyboardAction,
  resolveKeyboardCode,
  type KeyboardActionId,
  type KeyboardBindings,
} from "@/client/keyboard-bindings";
import {
  applyDocumentLanguage,
  translateText,
  type PilotLanguage,
} from "@/client/localization";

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
const biomeSelect = requiredElement<HTMLSelectElement>("biome");
const playerRoleSelect = requiredElement<HTMLSelectElement>("player-role");
const playerSpeciesFieldLabel = requiredElement<HTMLElement>("player-species-field-label");
const aiSpeciesFieldLabel = requiredElement<HTMLElement>("ai-species-field-label");
const playerSpeciesSelect = requiredElement<HTMLSelectElement>("player-species");
const aiSpeciesSelect = requiredElement<HTMLSelectElement>("ai-species");
const selectedAnimalCard = requiredElement<HTMLElement>("selected-animal-card");
const selectedAnimalName = requiredElement<HTMLElement>("selected-animal-name");
const selectedAnimalDescription = requiredElement<HTMLElement>("selected-animal-description");
const selectedAnimalSpeed = requiredElement<HTMLElement>("selected-animal-speed");
const selectedAnimalStamina = requiredElement<HTMLElement>("selected-animal-stamina");
const selectedAnimalPerception = requiredElement<HTMLElement>("selected-animal-perception");
const selectedAnimalStealth = requiredElement<HTMLElement>("selected-animal-stealth");
const biomeChoices = requiredElement<HTMLElement>("biome-choices");
const playerSideTitle = requiredElement<HTMLElement>("player-side-title");
const aiSideTitle = requiredElement<HTMLElement>("ai-side-title");
const playerAnimalChoices = requiredElement<HTMLElement>("player-animal-choices");
const aiAnimalChoices = requiredElement<HTMLElement>("ai-animal-choices");
const aiAnimalCard = requiredElement<HTMLElement>("ai-animal-card");
const aiAnimalName = requiredElement<HTMLElement>("ai-animal-name");
const aiAnimalDescription = requiredElement<HTMLElement>("ai-animal-description");
const aiAnimalSpeed = requiredElement<HTMLElement>("ai-animal-speed");
const aiAnimalStamina = requiredElement<HTMLElement>("ai-animal-stamina");
const aiAnimalPerception = requiredElement<HTMLElement>("ai-animal-perception");
const aiAnimalStealth = requiredElement<HTMLElement>("ai-animal-stealth");
const playerCardRole = requiredElement<HTMLElement>("player-card-role");
const aiCardRole = requiredElement<HTMLElement>("ai-card-role");
const aiRoleIndicator = requiredElement<HTMLElement>("ai-role-indicator");
const matchSummary = requiredElement<HTMLElement>("match-summary");
const menuOptionsPanel = requiredElement<HTMLElement>("menu-options-panel");
const menuOptionsContent = requiredElement<HTMLElement>("menu-options-content");
const menuOptionsButton = requiredElement<HTMLButtonElement>("menu-options-button");
const menuOptionsCloseButton = requiredElement<HTMLButtonElement>("menu-options-close");
const menuOptionsDoneButton = requiredElement<HTMLButtonElement>("menu-options-done");
const switchCampButton = requiredElement<HTMLButtonElement>("switch-camp-button");
const audioVolumeInput = requiredElement<HTMLInputElement>("audio-volume");
const audioVolumeOutput = requiredElement<HTMLOutputElement>("audio-volume-value");
const cameraSensitivityInput = requiredElement<HTMLInputElement>("camera-sensitivity");
const cameraSensitivityOutput = requiredElement<HTMLOutputElement>("camera-sensitivity-value");
const difficultySelect = requiredElement<HTMLSelectElement>("difficulty");
const ambienceSelect = requiredElement<HTMLSelectElement>("ambience");
const exposureInput = requiredElement<HTMLInputElement>("exposure");
const exposureOutput = requiredElement<HTMLOutputElement>("exposure-value");
const shadowsSelect = requiredElement<HTMLSelectElement>("shadows");
const renderQualityOutput = requiredElement<HTMLElement>("render-quality");
const renderQualitySelect = requiredElement<HTMLSelectElement>("render-quality-mode");
const languageSelect = requiredElement<HTMLSelectElement>("language");
const keyboardBindingsList = requiredElement<HTMLElement>("keyboard-bindings");
const resetPreferencesButton = requiredElement<HTMLButtonElement>("reset-preferences");
const playerSpeciesLabel = requiredElement<HTMLElement>("player-species-label");
const aiSpeciesLabel = requiredElement<HTMLElement>("ai-species-label");
const hud = requiredElement<HTMLElement>("hud");
const pauseButton = requiredElement<HTMLButtonElement>("pause-button");
const pausePanel = requiredElement<HTMLElement>("pause-panel");
const pauseMenuView = requiredElement<HTMLElement>("pause-menu-view");
const pauseOptionsView = requiredElement<HTMLElement>("pause-options-view");
const pauseOptionsContent = requiredElement<HTMLElement>("pause-options-content");
const pauseOptionsButton = requiredElement<HTMLButtonElement>("pause-options-button");
const pauseOptionsBackButton = requiredElement<HTMLButtonElement>("pause-options-back-button");
const pauseTitle = requiredElement<HTMLElement>("pause-title");
const pauseDescription = requiredElement<HTMLElement>("pause-description");
const pauseOptionsTitle = requiredElement<HTMLElement>("pause-options-title");
const settingsControls = requiredElement<HTMLElement>("settings-controls");
const settingsControlsAnchor = requiredElement<HTMLElement>("settings-controls-anchor");
const resultPanel = requiredElement<HTMLElement>("result-panel");
const resultTitle = requiredElement<HTMLElement>("result-title");
const lastResultSummary = requiredElement<HTMLElement>("last-result");
const resultDescription = requiredElement<HTMLElement>("result-description");
const message = requiredElement<HTMLElement>("message");
const help = requiredElement<HTMLElement>("help");
const keyboardMenuHelp = requiredElement<HTMLElement>("keyboard-menu-help");
const staminaBar = requiredElement<HTMLElement>("stamina");
const hungerBar = requiredElement<HTMLElement>("hunger");
const statusText = requiredElement<HTMLElement>("status");
const instinctIndicator = requiredElement<HTMLElement>("instinct-indicator");
const instinctArrow = requiredElement<HTMLElement>("instinct-arrow");
const dangerVignette = requiredElement<HTMLElement>("danger-vignette");
const developerOverlay = requiredElement<HTMLElement>("developer-overlay");
const developerMetrics = requiredElement<HTMLElement>("developer-metrics");
const developerJournalTitle = requiredElement<HTMLElement>("developer-journal-title");
const developerJournal = requiredElement<HTMLElement>("developer-journal");
const developerModeSelect = requiredElement<HTMLSelectElement>("developer-mode");
const touchControls = requiredElement<HTMLElement>("touch-controls");
const touchJoystick = requiredElement<HTMLElement>("touch-joystick");
const touchJoystickKnob = requiredElement<HTMLElement>("touch-joystick-knob");
const clashIntroElement = requiredElement<HTMLElement>("clash-intro");
const clashPlayerName = requiredElement<HTMLElement>("clash-player-name");
const clashAiName = requiredElement<HTMLElement>("clash-ai-name");
const clashPlayerRole = requiredElement<HTMLElement>("clash-player-role");
const clashAiRole = requiredElement<HTMLElement>("clash-ai-role");
const resultStats = requiredElement<HTMLElement>("result-stats");

const matchAudio = createMatchAudio();
const AUDIO_VOLUME_STORAGE_KEY = "instinct.client.audio.volume";
const CAMERA_SENSITIVITY_STORAGE_KEY = "instinct.client.camera.sensitivity";
const AI_DIFFICULTY_STORAGE_KEY = "instinct.client.ai.difficulty";
const AMBIENCE_STORAGE_KEY = "instinct.client.graphics.ambience";
const EXPOSURE_STORAGE_KEY = "instinct.client.graphics.exposure";
const SHADOWS_STORAGE_KEY = "instinct.client.graphics.shadows";
const RENDER_QUALITY_STORAGE_KEY = "instinct.client.graphics.quality";
const DEVELOPER_MODE_STORAGE_KEY = "instinct.client.developer-mode";
const LANGUAGE_STORAGE_KEY = "instinct.client.language";
const BIOME_STORAGE_KEY = "instinct.client.biome";
type PilotBiome = "savanna" | "prairie" | "forest" | "desert";
const PILOT_SELECTION_STORAGE_KEY = "instinct.client.selection";

function readStoredDeveloperMode(): boolean {
  try {
    return localStorage.getItem(DEVELOPER_MODE_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

let developerMode = readStoredDeveloperMode();
const journalEntries: string[] = [];

function recordJournalEntry(text: string): void {
  const timestamp = (performance.now() / 1000).toFixed(1);
  journalEntries.push(`${timestamp}s ${text}`);
  if (journalEntries.length > 9) journalEntries.shift();
  developerJournal.dataset.entryCount = String(journalEntries.length);
  developerJournal.textContent = journalEntries.join("\n");
}

window.addEventListener("error", (event: ErrorEvent) => {
  recordJournalEntry(`ERREUR ${event.message} L${event.lineno}`);
});

window.addEventListener("unhandledrejection", (event: PromiseRejectionEvent) => {
  const reason = event.reason;
  recordJournalEntry(`ERREUR ${reason instanceof Error ? reason.message : String(reason)}`);
});

function applyDeveloperMode(enabled: boolean, persist = true): void {
  developerMode = enabled;
  developerModeSelect.value = enabled ? "on" : "off";
  developerOverlay.hidden = !enabled;
  renderer.domElement.dataset.developerMode = String(enabled);
  if (persist) {
    try {
      localStorage.setItem(DEVELOPER_MODE_STORAGE_KEY, String(enabled));
    } catch {
      // The diagnostic overlay remains available for this session.
    }
  }
}

function updateDangerVignette(distance: number | null, playerRole?: AnimalRole): void {
  const safeDistance = distance !== null && Number.isFinite(distance) ? distance : null;
  const alert = safeDistance !== null && playerRole === "prey" && safeDistance < 30;
  const blur = safeDistance !== null && safeDistance < 30
    ? 220 - Math.round(safeDistance / 5) * 25
    : 60;
  const color = alert ? "#a00" : "#000";
  dangerVignette.dataset.vignetteAlert = String(alert);
  dangerVignette.dataset.vignetteDistance = safeDistance === null ? "" : safeDistance.toFixed(2);
  dangerVignette.dataset.vignetteBlur = String(blur);
  dangerVignette.dataset.vignetteColor = color;
  dangerVignette.style.boxShadow = `inset 0 0 ${blur}px ${color}`;
}

interface StoredPilotSelection {
  readonly playerRole: AnimalRole;
  readonly playerSpecies?: AnimalSpeciesId;
  readonly aiSpecies?: AnimalSpeciesId;
}

function readStoredPilotSelection(): StoredPilotSelection {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(PILOT_SELECTION_STORAGE_KEY) ?? "null");
    if (raw === null || typeof raw !== "object") return { playerRole: "prey" };
    const value = raw as Record<string, unknown>;
    const isSpecies = (candidate: unknown): candidate is AnimalSpeciesId =>
      typeof candidate === "string" &&
      Object.prototype.hasOwnProperty.call(animalCatalog, candidate);
    return {
      playerRole: value.playerRole === "predator" ? "predator" : "prey",
      ...(isSpecies(value.playerSpecies) ? { playerSpecies: value.playerSpecies } : {}),
      ...(isSpecies(value.aiSpecies) ? { aiSpecies: value.aiSpecies } : {}),
    };
  } catch {
    return { playerRole: "prey" };
  }
}

const storedPilotSelection = readStoredPilotSelection();
let playerRole: AnimalRole = storedPilotSelection.playerRole;
type PauseView = "menu" | "options";
let pauseView: PauseView = "menu";
let menuOptionsOpen = false;

function savePilotSelection(): void {
  try {
    localStorage.setItem(PILOT_SELECTION_STORAGE_KEY, JSON.stringify({
      playerRole,
      playerSpecies: playerSpeciesSelect.value,
      aiSpecies: aiSpeciesSelect.value,
    }));
  } catch {
    // The selection remains active for this session when storage is unavailable.
  }
}

function readStoredBiome(): PilotBiome {
  try {
    const stored = localStorage.getItem(BIOME_STORAGE_KEY);
    return stored === "prairie" || stored === "forest" || stored === "desert" ? stored : "savanna";
  } catch {
    return "savanna";
  }
}
const KEYBOARD_BINDINGS_STORAGE_KEY = "instinct.client.input.bindings";
type PilotDifficulty = "easy" | "normal" | "hard";
type RenderQualityMode = "auto" | "low" | "high";
let renderQualityMode: RenderQualityMode = "auto";
let language: PilotLanguage = readStoredLanguage();
let cameraSensitivity = 1;

function saveLanguage(): void {
  try { localStorage.setItem(LANGUAGE_STORAGE_KEY, language); } catch { /* Session-only when storage is unavailable. */ }
}

function saveKeyboardBindings(): void {
  try {
    localStorage.setItem(KEYBOARD_BINDINGS_STORAGE_KEY, JSON.stringify(keyboardBindings));
  } catch { /* Session-only when storage is unavailable. */ }
}

function rebuildKeyboardInput(): void {
  keyboard.releaseAllHeldKeys();
  keyboard = new KeyboardMatchInput(createKeyboardMovementKeys());
}

function displayKeyboardBindingLabel(actionId: KeyboardActionId): string {
  const binding = keyboardBindings[actionId];
  if (binding.code === "Space") return translateText("Espace", language);
  if (binding.code === "ShiftLeft" || binding.code === "ShiftRight") {
    return translateText("Maj", language);
  }
  return binding.label;
}

function renderKeyboardBindings(): void {
  keyboardBindingsList.replaceChildren();
  for (const action of KEYBOARD_ACTIONS) {
    const row = document.createElement("label");
    row.className = "key-binding-row";
    const name = document.createElement("span");
    name.textContent = translateText(action.label, language);
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.keyAction = action.id;
    button.dataset.test = `key-binding-${action.id}`;
    button.textContent = pendingKeyboardAction === action.id
      ? translateText("Appuyez sur une touche", language)
      : displayKeyboardBindingLabel(action.id);
    row.append(name, button);
    keyboardBindingsList.append(row);
  }
}

function updateKeyboardHelp(): void {
  const binding = (id: KeyboardActionId) => displayKeyboardBindingLabel(id);
  const helpText = [
    translateText("ZQSD / flèches", language),
    `${translateText("Sprint", language)} (${binding("run")})`,
    `${translateText("Attaque / esquive", language)} (${binding("action")})`,
    `${translateText("Cri", language)} (${binding("cry")})`,
    `${translateText("Flair", language)} (${binding("flair")})`,
    `${translateText("Vue", language)} (${binding("view")})`,
    translateText("Échap pause", language),
    translateText("clic dans la scène puis souris pour regarder", language),
  ].join(" · ");
  help.textContent = helpText;
  keyboardMenuHelp.textContent = helpText;
}

function applyLanguage(): void {
  languageSelect.value = language;
  applyDocumentLanguage(document.body, language);
  updateSpeciesOptionsForBiome();
  updateSelectionLabels();
  renderCurrentMessage();
  renderKeyboardBindings();
  updateKeyboardHelp();
  updatePanels();
  const match = currentMatch();
  if (match !== null) updateHud();
  if (applicationState.status === "finished") updatePanels();
  renderQualityOutput.textContent = `${translateText("Échelle de rendu : ", language)}${Math.round(appliedRenderQualityScale * 100)} %`;
  document.title = translateText("Instinct — Pilote navigateur", language);
}

function keyboardLabel(event: KeyboardEvent): string {
  if (event.code === "Space") return "Espace";
  if (event.code === "ShiftLeft" || event.code === "ShiftRight") return "Maj";
  if (event.code.startsWith("Arrow")) {
    const arrowLabels: Record<string, string> = {
      ArrowUp: "↑",
      ArrowDown: "↓",
      ArrowLeft: "←",
      ArrowRight: "→",
    };
    return arrowLabels[event.code] ?? event.code;
  }
  return event.key.length === 1 ? event.key.toUpperCase() : event.key;
}

function beginKeyboardRebind(actionId: KeyboardActionId): void {
  pendingKeyboardAction = actionId;
  renderKeyboardBindings();
}

function completeKeyboardRebind(event: KeyboardEvent): boolean {
  if (pendingKeyboardAction === null) return false;
  event.preventDefault();
  if (event.code === "Escape") {
    pendingKeyboardAction = null;
    renderKeyboardBindings();
    return true;
  }
  if (event.code === "Unidentified" || ["ControlLeft", "ControlRight", "AltLeft", "AltRight", "MetaLeft", "MetaRight", "Tab"].includes(event.code)) {
    return true;
  }
  keyboardBindings = rebindKeyboardAction(
    keyboardBindings,
    pendingKeyboardAction,
    event.code,
    keyboardLabel(event),
  );
  pendingKeyboardAction = null;
  saveKeyboardBindings();
  rebuildKeyboardInput();
  renderKeyboardBindings();
  updateKeyboardHelp();
  return true;
}

function readStoredNumber(key: string, fallback: number, minimum: number, maximum: number): number {
  try {
    const stored = localStorage.getItem(key);
    if (stored === null) return fallback;
    const parsed = Number(stored);
    return Number.isFinite(parsed) ? Math.min(maximum, Math.max(minimum, parsed)) : fallback;
  } catch {
    return fallback;
  }
}

function readStoredDifficulty(): PilotDifficulty {
  try {
    const stored = localStorage.getItem(AI_DIFFICULTY_STORAGE_KEY);
    if (stored === "easy" || stored === "hard" || stored === "normal") return stored;
  } catch {
    return "normal";
  }

  const legacyDifficulty = readLegacyNumber("diff", 1);
  if (legacyDifficulty <= 0.85) return "easy";
  if (legacyDifficulty >= 1.12) return "hard";
  return "normal";
}

function applyCameraSensitivity(value: number): void {
  cameraSensitivity = Number.isFinite(value) ? Math.min(2.5, Math.max(0.3, value)) : 1;
  cameraSensitivityInput.value = String(cameraSensitivity);
  cameraSensitivityOutput.value = String(Math.round(cameraSensitivity * 100)) + " %";
  try {
    localStorage.setItem(CAMERA_SENSITIVITY_STORAGE_KEY, String(cameraSensitivity));
  } catch {
    // The setting remains active for this session when storage is unavailable.
  }
}

function applyDifficulty(value: string): void {
  const difficulty: PilotDifficulty = value === "easy" || value === "hard" ? value : "normal";
  difficultySelect.value = difficulty;
  try {
    localStorage.setItem(AI_DIFFICULTY_STORAGE_KEY, difficulty);
  } catch {
    // The setting remains active for this session when storage is unavailable.
  }
}

function readLegacyNumber(key: "vol" | "sens" | "diff" | "expo" | "shadow", fallback: number): number {
  try {
    const legacy = JSON.parse(localStorage.getItem("instinct") ?? "{}") as Record<string, unknown>;
    const value = legacy[key];
    return typeof value === "number" && Number.isFinite(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

function readLegacyAmbience(): SavannaAmbience {
  try {
    const legacy = JSON.parse(localStorage.getItem("instinct") ?? "{}") as Record<string, unknown>;
    const value = legacy.amb;
    return value === "dusk" || value === "night" ? value : "day";
  } catch { return "day"; }
}

function readStoredAmbience(): SavannaAmbience {
  try {
    const stored = localStorage.getItem(AMBIENCE_STORAGE_KEY);
    if (stored === "day" || stored === "dusk" || stored === "night") return stored;
  } catch { return "day"; }
  return readLegacyAmbience();
}

function applyAmbience(value: string): void {
  const ambience: SavannaAmbience = value === "dusk" || value === "night" ? value : "day";
  ambienceSelect.value = ambience;
  if (currentBiome === "savanna") {
    applySavannaAmbience(scene, savannaPresentation, ambience);
  }
  try { localStorage.setItem(AMBIENCE_STORAGE_KEY, ambience); } catch { /* Session-only when storage is unavailable. */ }
}

function applyExposure(value: number): void {
  const exposure = Number.isFinite(value) ? Math.min(1.8, Math.max(0.6, value)) : 1.15;
  renderer.toneMappingExposure = exposure;
  exposureInput.value = String(exposure);
  exposureOutput.value = `${Math.round(exposure * 100)} %`;
  try { localStorage.setItem(EXPOSURE_STORAGE_KEY, String(exposure)); } catch { /* Session-only when storage is unavailable. */ }
}

function readStoredShadows(): "on" | "off" {
  try {
    const stored = localStorage.getItem(SHADOWS_STORAGE_KEY);
    if (stored === "on" || stored === "off") return stored;
  } catch { return readLegacyNumber("shadow", 1) >= 0.5 ? "on" : "off"; }
  return readLegacyNumber("shadow", 1) >= 0.5 ? "on" : "off";
}

function applyShadows(value: string): void {
  const enabled = value !== "off";
  shadowsSelect.value = enabled ? "on" : "off";
  renderer.shadowMap.enabled = enabled;
  try { localStorage.setItem(SHADOWS_STORAGE_KEY, enabled ? "on" : "off"); } catch { /* Session-only when storage is unavailable. */ }
}
function readStoredRenderQuality(): RenderQualityMode {
  try {
    const stored = localStorage.getItem(RENDER_QUALITY_STORAGE_KEY);
    if (stored === "auto" || stored === "low" || stored === "high") return stored;

    const legacy = JSON.parse(localStorage.getItem("instinct") ?? "{}") as Record<string, unknown>;
    const legacyQuality = legacy.q;
    if (legacyQuality === "auto" || legacyQuality === "low" || legacyQuality === "high") {
      return legacyQuality;
    }
  } catch {
    // Use automatic quality when storage is unavailable or malformed.
  }
  return "auto";
}

function readStoredAudioVolume(): number {
  return readStoredNumber(AUDIO_VOLUME_STORAGE_KEY, readLegacyNumber("vol", 1), 0, 1.5);
}

function applyAudioVolume(value: number): void {
  const volume = Number.isFinite(value) ? Math.min(1.5, Math.max(0, value)) : 1;
  matchAudio.setVolume(volume);
  audioVolumeInput.value = String(Math.round(volume * 100));
  audioVolumeOutput.value = `${audioVolumeInput.value} %`;
  try {
    localStorage.setItem(AUDIO_VOLUME_STORAGE_KEY, String(volume));
  } catch {
    // Audio remains adjustable for this session when storage is unavailable.
  }
}

const renderer = new THREE.WebGLRenderer({ antialias: true });
applyAudioVolume(readStoredAudioVolume());
applyCameraSensitivity(readStoredNumber(CAMERA_SENSITIVITY_STORAGE_KEY, readLegacyNumber("sens", 1), 0.3, 2.5));
applyDifficulty(readStoredDifficulty());
const adaptiveRenderQuality = createAdaptiveRenderQualityController();
const maximumDevicePixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
let appliedRenderQualityScale = adaptiveRenderQuality.scale;
let lastQualityFrameTimestamp: number | null = null;
renderer.setPixelRatio(maximumDevicePixelRatio * appliedRenderQualityScale);
renderer.setSize(window.innerWidth, window.innerHeight);

function applyRenderQualityMode(value: string): void {
  renderQualityMode = value === "low" || value === "high" ? value : "auto";
  renderQualitySelect.value = renderQualityMode;

  const scale = renderQualityMode === "low"
    ? 0.75 / maximumDevicePixelRatio
    : renderQualityMode === "high"
      ? Math.min(window.devicePixelRatio || 1, 2) / maximumDevicePixelRatio
      : adaptiveRenderQuality.scale;

  appliedRenderQualityScale = scale;
  scene.traverse((object) => {
    if (!(object instanceof THREE.InstancedMesh)) return;
    const fullCount =
      typeof object.userData.fullInstanceCount === "number"
        ? object.userData.fullInstanceCount
        : object.count;
    object.userData.fullInstanceCount = fullCount;
    object.count = renderQualityMode === "low"
      ? Math.max(1, Math.floor(fullCount * 0.3))
      : fullCount;
  });
  renderer.setPixelRatio(maximumDevicePixelRatio * scale);
  renderQualityOutput.dataset.renderScale = String(scale);
  renderQualityOutput.dataset.renderMode = renderQualityMode;
  renderQualityOutput.textContent =
    `${translateText("Échelle de rendu : ", language)}${Math.round(scale * 100)} %`;

  try {
    localStorage.setItem(RENDER_QUALITY_STORAGE_KEY, renderQualityMode);
  } catch {
    // The selected mode remains active for this session when storage is unavailable.
  }
}

renderer.shadowMap.enabled = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
document.body.prepend(renderer.domElement);

const biomeWindTime = { value: 0 };
let currentBiome: PilotBiome = readStoredBiome();
let currentScenario: PilotScenario = savannaPilotScenario;
let biomeAtmosphere: THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial> | null = null;
let biomeAtmosphereConfig: BiomeAtmosphereConfig | null = null;
let atmosphereParticleCount = 0;
let scene: THREE.Scene;

function createBiomeScene(
  biome: PilotBiome,
  scenarioOverride?: PilotScenario,
): THREE.Scene {
  const startedAtMilliseconds = performance.now();
  const finishScene = (createdScene: THREE.Scene): THREE.Scene => {
    recordJournalEntry(`Décor ${Math.round(performance.now() - startedAtMilliseconds)} ms`);
    return createdScene;
  };
  biomeAtmosphere = null;
  biomeAtmosphereConfig = null;
  atmosphereParticleCount = 0;

  const scenario = scenarioOverride ?? (
    biome === "desert"
      ? desertPilotScenario
      : biome === "forest"
        ? forestPilotScenario
        : biome === "prairie"
          ? prairiePilotScenario
          : savannaPilotScenario
  );
  currentScenario = scenario;
  renderer.domElement.dataset.concealmentZones = String(scenario.concealmentZones.length);

  if (biome === "desert") {
    const atmosphereConfig = desertPresentation.atmosphere;
    biomeAtmosphereConfig = atmosphereConfig;
    atmosphereParticleCount = atmosphereConfig.count;
    const desertScene = createDesertEnvironment(
      scenario,
      desertPresentation,
      undefined,
      biomeWindTime,
    );
    biomeAtmosphere = createBiomeAtmosphere("desert", atmosphereConfig);
    desertScene.add(biomeAtmosphere);
    return finishScene(desertScene);
  }

  if (biome === "forest") {
    const atmosphereConfig = forestPresentation.atmosphere;
    biomeAtmosphereConfig = atmosphereConfig;
    atmosphereParticleCount = atmosphereConfig.count;
    const forestScene = createForestEnvironment(
      scenario,
      forestPresentation,
      undefined,
      biomeWindTime,
    );
    biomeAtmosphere = createBiomeAtmosphere("forest", atmosphereConfig);
    forestScene.add(biomeAtmosphere);
    return finishScene(forestScene);
  }

  if (biome === "prairie") {
    const atmosphereConfig = prairiePresentation.atmosphere;
    biomeAtmosphereConfig = atmosphereConfig;
    atmosphereParticleCount = atmosphereConfig.count;
    const prairieScene = createPrairieEnvironment(
      scenario,
      prairiePresentation,
      undefined,
      biomeWindTime,
    );
    biomeAtmosphere = createBiomeAtmosphere("prairie", atmosphereConfig);
    prairieScene.add(biomeAtmosphere);
    return finishScene(prairieScene);
  }

  const atmosphereConfig = savannaPresentation.atmosphere;
  biomeAtmosphereConfig = atmosphereConfig;
  atmosphereParticleCount = atmosphereConfig.count;
  const savannaScene = createSavannaEnvironment(
    scenario,
    savannaPresentation,
    biomeWindTime,
  );
  biomeAtmosphere = createBiomeAtmosphere("savanna", atmosphereConfig);
  savannaScene.add(biomeAtmosphere);
  return finishScene(savannaScene);
}
scene = createBiomeScene(currentBiome);
renderer.domElement.dataset.biome = currentBiome;
renderer.domElement.dataset.atmosphereParticles = String(atmosphereParticleCount);
renderer.domElement.dataset.refugeX = String(currentScenario.refuge.x);
ambienceSelect.disabled = currentBiome !== "savanna";
applyRenderQualityMode(readStoredRenderQuality());
applyAmbience(readStoredAmbience());
applyExposure(readStoredNumber(EXPOSURE_STORAGE_KEY, readLegacyNumber("expo", 1.15), 0.6, 1.8));
applyShadows(readStoredShadows());
applyDeveloperMode(developerMode, false);

const camera = new THREE.PerspectiveCamera(
  68,
  window.innerWidth / window.innerHeight,
  0.1,
  260,
);
camera.position.set(0, 4.2, -11);
camera.lookAt(0, 1, 0);

let playerModel: AnimalModel | null = null;
let aiModel: AnimalModel | null = null;

let flairTrail: FlairTrail | null = null;
let clashIntro: ClashIntro | null = null;
let clashImpactPlayed = false;
let pendingMatch: ReturnType<typeof createPilotMatch> | null = null;

function readLegacyPreferences(): Record<string, unknown> {
  try {
    const value: unknown = JSON.parse(localStorage.getItem("instinct") ?? "{}");
    return value !== null && typeof value === "object"
      ? value as Record<string, unknown>
      : {};
  } catch {
    return {};
  }
}

function readStoredLanguage(): PilotLanguage {
  try {
    const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (stored === "fr" || stored === "en" || stored === "es" || stored === "ar") return stored;
  } catch {
    return "fr";
  }
  const legacyLanguage = readLegacyPreferences().lang;
  return legacyLanguage === "en" || legacyLanguage === "es" || legacyLanguage === "ar"
    ? legacyLanguage
    : "fr";
}

function readStoredKeyboardBindings(): KeyboardBindings {
  try {
    const stored = localStorage.getItem(KEYBOARD_BINDINGS_STORAGE_KEY);
    if (stored !== null) return normalizeKeyboardBindings(JSON.parse(stored));
  } catch {
    // Fall through to the prototype preference object.
  }
  return readLegacyKeyboardBindings(readLegacyPreferences());
}

let keyboardBindings = readStoredKeyboardBindings();
let pendingKeyboardAction: KeyboardActionId | null = null;
let keyboard = new KeyboardMatchInput(createKeyboardMovementKeys());
const touch = new TouchMatchInput();
let joystickPointerId: number | null = null;
let sprintPointerId: number | null = null;
let cameraTouchPointerId: number | null = null;
let cameraTouchLastPosition: { x: number; y: number } | null = null;
let applicationState: PilotState = { status: "menu" };
let accumulatorSeconds = 0;
let lastFrameTimestamp: number | null = null;
let lastAtmosphereTimestamp: number | null = null;
let cameraYaw = 0;
let cameraPitch = -0.12;
let firstPersonView = false;
let playerAnimationPhase = 0;
let cameraShakeIntensity = 0;
let minimumAnimalDistance = Number.POSITIVE_INFINITY;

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
  rabbit: "Lapin",
  fox: "Renard",
  falcon: "Faucon",
  wolf: "Loup",
  lynx: "Lynx",
  deer: "Cerf",
  hare: "Lièvre",
  fennec: "Fennec",
  "golden-eagle": "Aigle royal",
  jerboa: "Gerboise",
};

function speciesName(speciesId: AnimalSpeciesId): string {
  const name = FRENCH_SPECIES_NAMES[speciesId] ?? speciesId
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
  return translateText(name, language);
}

function selectedSetup() {
  return {
    playerSpeciesId: playerSpeciesSelect.value as AnimalSpeciesId,
    aiSpeciesId: aiSpeciesSelect.value as AnimalSpeciesId,
  };
}

function replaceSpeciesOptions(
  select: HTMLSelectElement,
  species: readonly AnimalSpeciesId[],
): void {
  select.replaceChildren(...species.map((speciesId) => {
    const option = document.createElement("option");
    option.value = speciesId;
    option.textContent = speciesName(speciesId);
    return option;
  }));
}

function disposeScene(sceneToDispose: THREE.Scene): void {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();

  sceneToDispose.traverse((object) => {
    if (!(object instanceof THREE.Mesh) && !(object instanceof THREE.Points)) return;
    geometries.add(object.geometry);
    const objectMaterials = Array.isArray(object.material)
      ? object.material
      : [object.material];
    for (const material of objectMaterials) materials.add(material);
  });

  for (const geometry of geometries) geometry.dispose();
  for (const material of materials) material.dispose();
}

function selectBiome(biome: PilotBiome): void {
  if (applicationState.status !== "menu" || biome === currentBiome) return;

  const previousScene = scene;
  if (flairTrail !== null) {
    previousScene.remove(flairTrail);
    disposeFlairTrail(flairTrail);
    flairTrail = null;
  }
  if (playerModel !== null) {
    previousScene.remove(playerModel.group);
    playerModel.dispose();
    playerModel = null;
  }
  if (aiModel !== null) {
    previousScene.remove(aiModel.group);
    aiModel.dispose();
    aiModel = null;
  }

  currentBiome = biome;
  scene = createBiomeScene(currentBiome);
  renderer.domElement.dataset.biome = currentBiome;
  renderer.domElement.dataset.atmosphereParticles = String(atmosphereParticleCount);
  renderer.domElement.dataset.refugeX = String(currentScenario.refuge.x);
  disposeScene(previousScene);
  camera.position.set(0, 4.2, -11);
  camera.lookAt(0, 1, 0);

  updateSpeciesOptionsForBiome();
  updateSelectionLabels();
  savePilotSelection();
  applyRenderQualityMode(renderQualityMode);
  if (currentBiome === "savanna") applyAmbience(ambienceSelect.value);

  try {
    localStorage.setItem(BIOME_STORAGE_KEY, currentBiome);
  } catch {
    // The selected biome remains active for this session when storage is unavailable.
  }
}

function updateSpeciesOptionsForBiome(
  preferredPlayerSpecies?: AnimalSpeciesId,
  preferredAiSpecies?: AnimalSpeciesId,
): void {
  const selectedPlayerSpecies =
    preferredPlayerSpecies ?? playerSpeciesSelect.value as AnimalSpeciesId;
  const selectedAiSpecies =
    preferredAiSpecies ?? aiSpeciesSelect.value as AnimalSpeciesId;
  const biomeSpecies = Object.values(animalCatalog).filter(
    (animal) => animal.biome === currentBiome,
  );
  const aiRole: AnimalRole = playerRole === "prey" ? "predator" : "prey";
  const playerSpecies = biomeSpecies
    .filter((animal) => animal.role === playerRole)
    .map((animal) => animal.id);
  const aiSpecies = biomeSpecies
    .filter((animal) => animal.role === aiRole)
    .map((animal) => animal.id);

  replaceSpeciesOptions(playerSpeciesSelect, playerSpecies);
  replaceSpeciesOptions(aiSpeciesSelect, aiSpecies);
  playerSpeciesSelect.value = playerSpecies.includes(selectedPlayerSpecies)
    ? selectedPlayerSpecies
    : playerSpecies[0] ?? "";
  aiSpeciesSelect.value = aiSpecies.includes(selectedAiSpecies)
    ? selectedAiSpecies
    : aiSpecies[0] ?? "";
  playerRoleSelect.value = playerRole;
  biomeSelect.value = currentBiome;
  ambienceSelect.disabled = currentBiome !== "savanna";
}

function updateMenuPreview(): void {
  if (applicationState.status !== "menu" || clashIntro !== null) return;

  const playerSpeciesId = playerSpeciesSelect.value as AnimalSpeciesId;
  const aiSpeciesId = aiSpeciesSelect.value as AnimalSpeciesId;

  if (playerModel?.group.name !== "animal-model-" + playerSpeciesId) {
    if (playerModel !== null) {
      scene.remove(playerModel.group);
      playerModel.dispose();
    }
    playerModel = createAnimalModel(playerSpeciesId);
    scene.add(playerModel.group);
  }

  if (aiModel?.group.name !== "animal-model-" + aiSpeciesId) {
    if (aiModel !== null) {
      scene.remove(aiModel.group);
      aiModel.dispose();
    }
    aiModel = createAnimalModel(aiSpeciesId);
    scene.add(aiModel.group);
  }

  const playerCanFly = animalCatalog[playerSpeciesId].canFly;
  const aiCanFly = animalCatalog[aiSpeciesId].canFly;

  playerModel.group.position.set(0, 0, 0);
  playerModel.group.rotation.y = 0.5;
  playerModel.updateAnimation(0, 0, false, playerCanFly ? 1.8 : 0, 0.4);

  aiModel.group.position.set(2.6, 0, -2.5);
  aiModel.group.rotation.y = -0.6;
  aiModel.updateAnimation(0, 0, false, aiCanFly ? 1.8 : 0, 0.4);

  renderer.domElement.dataset.previewActive = "true";
  renderer.domElement.dataset.previewPlayer = playerSpeciesId;
  renderer.domElement.dataset.previewAi = aiSpeciesId;
  renderer.domElement.dataset.previewPlayerModelId = playerModel.group.uuid;
  renderer.domElement.dataset.previewAiModelId = aiModel.group.uuid;
  renderer.domElement.dataset.previewPlayerPosition =
    playerModel.group.position.toArray().map((value) => value.toFixed(2)).join(",");
  renderer.domElement.dataset.previewAiPosition =
    aiModel.group.position.toArray().map((value) => value.toFixed(2)).join(",");
}

function updateMenuPreviewCamera(timestampMilliseconds: number): void {
  if (applicationState.status !== "menu" || clashIntro !== null) return;

  const playerSpeciesId = playerSpeciesSelect.value as AnimalSpeciesId;
  const targetHeight = animalCatalog[playerSpeciesId].canFly ? 1.8 : 0.8;
  const angle = Math.sin(timestampMilliseconds / 4000) * 0.5 + 0.25;

  if (camera.fov !== 50) {
    camera.fov = 50;
    camera.updateProjectionMatrix();
  }
  camera.position.set(
    Math.sin(angle) * 6.5,
    targetHeight + 0.9,
    Math.cos(angle) * 6.5,
  );
  camera.lookAt(0.6, targetHeight, -0.5);

  renderer.domElement.dataset.previewCameraFov = camera.fov.toFixed(2);
  renderer.domElement.dataset.previewCameraAngle = angle.toFixed(4);
}

const speciesDescriptions = {
  lioness: "Embuscade et rugissement qui fige",
  cheetah: "Le plus rapide, vite épuisé",
  gazelle: "Endurante, esquive en zigzag",
  zebra: "Infatigable, guette de loin",
  falcon: "Vol, vue perçante, piqué",
  fox: "Rusé, bond rapide au sol",
  rabbit: "Petit, caché dans la moindre herbe",
  wolf: "Endurant, traque à l’odeur",
  lynx: "Affût et bond éclair",
  deer: "Grand, puissant, endurant",
  hare: "Démarrage foudroyant",
  fennec: "Ouïe fine, très agile",
  "golden-eagle": "Domine le ciel, pique fort",
  jerboa: "Bonds imprévisibles",
} as const satisfies Record<AnimalSpeciesId, string>;

function renderAnimalRating(element: HTMLElement, value: number): void {
  const score = Math.min(5, Math.max(1, Math.round(value)));
  element.textContent = `${"■".repeat(score)}${"□".repeat(5 - score)}`;
  element.dataset.rating = String(score);
  element.setAttribute("aria-label", `${score}/5`);
}

function renderAnimalStats(
  speciesId: AnimalSpeciesId,
  elements: {
    speed: HTMLElement;
    stamina: HTMLElement;
    perception: HTMLElement;
    stealth: HTMLElement;
  },
): void {
  const animal = animalCatalog[speciesId];
  renderAnimalRating(elements.speed, animal.sprintSpeed / 4.2);
  renderAnimalRating(elements.stamina, 40 / animal.staminaDrain);
  renderAnimalRating(elements.perception, animal.visionRange / 18);
  renderAnimalRating(elements.stealth, getAnimalStealthRating(speciesId));
}

function renderBiomeChoices(): void {
  const biomeLabels: ReadonlyArray<readonly [PilotBiome, string, string]> = [
    ["savanna", "🌾", "Savane"],
    ["prairie", "🌿", "Prairie"],
    ["forest", "🌲", "Forêt"],
    ["desert", "🏜️", "Désert"],
  ];
  biomeChoices.replaceChildren(...biomeLabels.map(([biome, icon, label]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.biome = biome;
    button.textContent = `${icon} ${translateText(label, language)}`;
    button.setAttribute("aria-pressed", String(currentBiome === biome));
    button.dataset.test = `biome-choice-${biome}`;
    return button;
  }));
}

function renderAnimalChoices(
  container: HTMLElement,
  select: HTMLSelectElement,
  owner: "player" | "ai",
): void {
  const choices = Array.from(select.options).map((option) => option.value as AnimalSpeciesId);
  container.replaceChildren(...choices.map((speciesId) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "animal-choice";
    button.dataset.species = speciesId;
    button.dataset.test = `${owner}-animal-choice-${speciesId}`;
    button.setAttribute("aria-pressed", String(select.value === speciesId));
    button.textContent = speciesName(speciesId);
    return button;
  }));
}

function renderMenuAnimalCards(): void {
  const playerSpeciesId = playerSpeciesSelect.value as AnimalSpeciesId;
  const aiSpeciesId = aiSpeciesSelect.value as AnimalSpeciesId;
  const aiRole: AnimalRole = playerRole === "prey" ? "predator" : "prey";
  const playerRoleText = playerRole === "prey" ? "proie" : "prédateur";
  const aiRoleText = aiRole === "prey" ? "proie" : "prédateur";

  selectedAnimalCard.dataset.species = playerSpeciesId;
  selectedAnimalName.textContent = speciesName(playerSpeciesId);
  selectedAnimalDescription.textContent = translateText(speciesDescriptions[playerSpeciesId], language);
  renderAnimalStats(playerSpeciesId, {
    speed: selectedAnimalSpeed,
    stamina: selectedAnimalStamina,
    perception: selectedAnimalPerception,
    stealth: selectedAnimalStealth,
  });
  playerCardRole.textContent = translateText(playerRoleText, language).toLocaleUpperCase(language);

  aiAnimalCard.dataset.species = aiSpeciesId;
  aiAnimalName.textContent = speciesName(aiSpeciesId);
  aiAnimalDescription.textContent = translateText(speciesDescriptions[aiSpeciesId], language);
  renderAnimalStats(aiSpeciesId, {
    speed: aiAnimalSpeed,
    stamina: aiAnimalStamina,
    perception: aiAnimalPerception,
    stealth: aiAnimalStealth,
  });
  aiCardRole.textContent = translateText(aiRoleText, language).toLocaleUpperCase(language);
  aiRoleIndicator.textContent = `${aiRole === "prey" ? "🐾" : "🦁"} ${translateText(aiRole === "prey" ? "Proie contrôlée par l'IA" : "Prédateur contrôlé par l'IA", language)}`;

  renderAnimalChoices(playerAnimalChoices, playerSpeciesSelect, "player");
  renderAnimalChoices(aiAnimalChoices, aiSpeciesSelect, "ai");
  renderBiomeChoices();
  matchSummary.replaceChildren(
    document.createTextNode(`${speciesName(playerSpeciesId)} · ${translateText(playerRoleText, language)} `),
    Object.assign(document.createElement("span"), { textContent: translateText("contre", language) }),
    document.createTextNode(` ${speciesName(aiSpeciesId)} · ${translateText(aiRoleText, language)}`),
  );
}

function updateSelectionLabels(): void {
  const aiRole: AnimalRole = playerRole === "prey" ? "predator" : "prey";
  const playerRoleText = playerRole === "prey" ? "proie" : "prédateur";
  const aiRoleText = aiRole === "prey" ? "proie" : "prédateur";
  playerSideTitle.textContent = translateText(playerRole === "prey" ? "Proies" : "Prédateurs", language).toLocaleUpperCase(language);
  aiSideTitle.textContent = translateText(aiRole === "prey" ? "Proies" : "Prédateurs", language).toLocaleUpperCase(language);

  playerSpeciesFieldLabel.textContent = translateText(
    playerRole === "prey" ? "Votre proie" : "Votre prédateur",
    language,
  );
  aiSpeciesFieldLabel.textContent = translateText(
    aiRole === "prey" ? "Proie contrôlée par l'IA" : "Prédateur contrôlé par l'IA",
    language,
  );
  const preyRoleButton = requiredElement<HTMLButtonElement>("role-choice-prey");
  const predatorRoleButton = requiredElement<HTMLButtonElement>("role-choice-predator");
  preyRoleButton.textContent = `🐾 ${translateText("Proie", language)}`;
  predatorRoleButton.textContent = `🦁 ${translateText("Prédateur", language)}`;
  preyRoleButton.setAttribute("aria-pressed", String(playerRole === "prey"));
  predatorRoleButton.setAttribute("aria-pressed", String(playerRole === "predator"));
  requiredElement<HTMLElement>("role-switch").setAttribute("aria-label", translateText("Choisir votre camp", language));
  switchCampButton.textContent = `⇄ ${translateText("Changer de camp", language)}`;
  playerSpeciesLabel.textContent =
    `${speciesName(playerSpeciesSelect.value as AnimalSpeciesId)} — ${translateText(playerRoleText, language)}`;
  aiSpeciesLabel.textContent =
    `${speciesName(aiSpeciesSelect.value as AnimalSpeciesId)} — ${translateText(aiRoleText, language)}`;
  renderMenuAnimalCards();
  updateMenuPreview();
}

biomeSelect.value = currentBiome;
playerRoleSelect.value = playerRole;
updateSpeciesOptionsForBiome(
  storedPilotSelection.playerSpecies,
  storedPilotSelection.aiSpecies,
);
updateSelectionLabels();

let currentMessageText = "";
let messageRemainingSeconds = 0;

function renderCurrentMessage(): void {
  message.textContent = translateText(currentMessageText, language);
}

function showMessage(text: string): void {
  currentMessageText = text;
  messageRemainingSeconds = text === "" ? 0 : 3;
  renderCurrentMessage();
  if (text !== "") recordJournalEntry(text);
}

function updatePanels(): void {
  const introActive = clashIntro !== null;
  pauseMenuView.hidden = pauseView !== "menu";
  pauseOptionsView.hidden = pauseView !== "options";
  pauseTitle.textContent = translateText("Pause", language);
  pauseDescription.textContent = translateText("La simulation est suspendue.", language);
  pauseOptionsButton.textContent = translateText("Options", language);
  pauseOptionsTitle.textContent = translateText("Options", language);
  pauseOptionsBackButton.textContent = translateText("Retour à la pause", language);
  requiredElement<HTMLButtonElement>("resume-button").textContent = translateText("Reprendre", language);
  menu.hidden = applicationState.status !== "menu" || introActive;
  menuOptionsPanel.hidden = applicationState.status !== "menu" || !menuOptionsOpen;
  hud.hidden = applicationState.status === "menu" || introActive;
  pauseButton.hidden = applicationState.status !== "playing";
  help.hidden = applicationState.status === "menu" || introActive;
  pausePanel.hidden = applicationState.status !== "paused";
  resultPanel.hidden = applicationState.status !== "finished";
  touchControls.hidden = applicationState.status !== "playing";
  if (applicationState.status !== "playing") releaseTouchHeldControls();

  const match = currentMatch();
  if (match === null) updateDangerVignette(null);
  if (match !== null) {
    const playerRoleLabel = match.playerDefinition.role === "prey" ? "proie" : "prédateur";
    const aiRoleLabel = match.aiDefinition.role === "prey" ? "proie" : "prédateur";
    playerSpeciesLabel.textContent =
      `${speciesName(match.playerDefinition.id)} — ${translateText(playerRoleLabel, language)}`;
    aiSpeciesLabel.textContent =
      `${speciesName(match.aiDefinition.id)} — ${translateText(aiRoleLabel, language)}`;
  }

  if (applicationState.status === "finished") {
    const victory = applicationState.match.victory;
    const match = applicationState.match;
    const playerName = speciesName(match.playerDefinition.id);
    const aiName = speciesName(match.aiDefinition.id);
    const predatorName = match.playerDefinition.role === "predator" ? playerName : aiName;
    const preyName = match.playerDefinition.role === "prey" ? playerName : aiName;
    resultTitle.textContent =
      translateText(victory.winner === "prey" ? "La proie a gagné" : "Le prédateur a gagné", language);
    const description = {
      "prey-captured": `${predatorName} a capturé ${preyName}.`,
      "prey-reached-refuge": `${preyName} a rejoint le refuge.`,
      "time-expired": `${preyName} a survécu jusqu'à la fin du temps.`,
      "predator-starved": `${predatorName} a abandonné, à bout de forces.`,
    }[victory.reason];
    resultDescription.textContent = translateText(description, language);
    const elapsedSeconds = Math.round(90 - match.remainingTime);
    const predatorHunger = Math.round(Math.min(100, match.predatorHunger));
    const closestDistance = Number.isFinite(minimumAnimalDistance)
      ? minimumAnimalDistance
      : Math.hypot(match.player.x - match.ai.x, match.player.z - match.ai.z);
    resultStats.textContent =
      `${translateText("Durée : ", language)}${elapsedSeconds} s · ` +
      `${translateText("Faim du prédateur : ", language)}${predatorHunger} % · ` +
      `${translateText("Distance minimale : ", language)}${closestDistance.toFixed(1)} m`;
  }
}

function setRefugeMarkerX(x: number): void {
  scene.traverse((object) => {
    if (
      object.name.endsWith("-refuge-ring") ||
      object.name.endsWith("-refuge-beacon")
    ) {
      object.position.x = x;
    }
  });
  renderer.domElement.dataset.refugeX = String(x);
}

function startPilot(): void {
  if (applicationState.status !== "menu" || clashIntro !== null) return;
  renderer.domElement.dataset.previewActive = "false";
  keyboard.releaseAllHeldKeys();
  touch.reset();
  keyboard.consumeOneShot();
  keyboard.consumeViewToggleRequest();
  const setup = selectedSetup();
  const scenario = randomizePilotScenario(currentScenario);

  // Validate and build the lightweight gameplay state before rebuilding the
  // biome scene or touching the current menu preview.
  const match = createPilotMatch(
    { ...setup, difficulty: difficultySelect.value as PilotDifficulty },
    scenario,
  );
  matchAudio.resume();
  const previousScene = scene;

  if (flairTrail !== null) {
    scene.remove(flairTrail);
    disposeFlairTrail(flairTrail);
    flairTrail = null;
  }
  // Animal models are independent of their parent scene. Detach them here and
  // reuse them for the match instead of disposing and rebuilding the preview.
  playerModel && scene.remove(playerModel.group);
  aiModel && scene.remove(aiModel.group);

  scene = createBiomeScene(currentBiome, scenario);
  renderer.domElement.dataset.biome = currentBiome;
  renderer.domElement.dataset.atmosphereParticles = String(atmosphereParticleCount);
  renderer.domElement.dataset.refugeX = String(currentScenario.refuge.x);
  applyRenderQualityMode(renderQualityMode);
  if (currentBiome === "savanna") applyAmbience(ambienceSelect.value);
  disposeScene(previousScene);
  setRefugeMarkerX(scenario.refuge.x);

  flairTrail = createFlairTrail(match.playerDefinition.role);
  scene.add(flairTrail);
  if (
    playerModel === null ||
    playerModel.group.name !== `animal-model-${match.playerDefinition.id}`
  ) {
    playerModel?.dispose();
    playerModel = createAnimalModel(match.playerDefinition.id);
  }
  if (
    aiModel === null ||
    aiModel.group.name !== `animal-model-${match.aiDefinition.id}`
  ) {
    aiModel?.dispose();
    aiModel = createAnimalModel(match.aiDefinition.id);
  }
  scene.add(playerModel.group, aiModel.group);
  renderer.domElement.dataset.matchPlayerModelId = playerModel.group.uuid;
  renderer.domElement.dataset.matchAiModelId = aiModel.group.uuid;
  pendingMatch = match;
  clashPlayerName.textContent = speciesName(match.playerDefinition.id);
  clashAiName.textContent = speciesName(match.aiDefinition.id);
  clashPlayerRole.textContent = translateText(
    match.playerDefinition.role === "prey" ? "Proie" : "Prédateur",
    language,
  ).toLocaleUpperCase(language);
  clashAiRole.textContent = translateText(
    match.aiDefinition.role === "prey" ? "Proie" : "Prédateur",
    language,
  ).toLocaleUpperCase(language);
  clashImpactPlayed = false;
  clashIntro = createClashIntro(
    performance.now(),
    playerModel,
    aiModel,
    match.playerDefinition.canFly,
    match.aiDefinition.canFly,
  );
  clashIntroElement.hidden = false;
  accumulatorSeconds = 0;
  lastFrameTimestamp = null;
  cameraYaw = 0;
  cameraPitch = -0.12;
  firstPersonView = false;
  playerAnimationPhase = 0;
  cameraShakeIntensity = 0;
  showMessage("");
  updatePanels();
}
function pausePilot(): void {
  if (applicationState.status !== "playing") return;
  pauseView = "menu";
  applicationState = pauseMatch(applicationState);
  matchAudio.suspend();
  keyboard.releaseAllHeldKeys();
  releaseTouchHeldControls();
  lastFrameTimestamp = null;
  if (document.pointerLockElement === renderer.domElement) {
    document.exitPointerLock();
  }
  updatePanels();
}

function openPauseOptions(): void {
  if (applicationState.status !== "paused" || pauseView === "options") return;
  pauseView = "options";
  pendingKeyboardAction = null;
  renderKeyboardBindings();
  pauseOptionsContent.append(settingsControls);
  updatePanels();
}

function closePauseOptions(): void {
  if (applicationState.status !== "paused" || pauseView !== "options") return;
  pauseView = "menu";
  pendingKeyboardAction = null;
  renderKeyboardBindings();
  settingsControlsAnchor.before(settingsControls);
  updatePanels();
}

function resumePilot(): void {
  if (applicationState.status !== "paused") return;
  if (pauseView === "options") {
    closePauseOptions();
    return;
  }
  applicationState = resumeMatch(applicationState);
  matchAudio.resume();
  lastFrameTimestamp = null;
  updatePanels();
}

function returnToMenuScreen(): void {
  if (applicationState.status !== "finished") return;
  lastResultSummary.textContent = `${resultTitle.textContent} · ${resultDescription.textContent} · ${resultStats.textContent}`;
  lastResultSummary.hidden = false;
  applicationState = returnToMenu(applicationState);
  keyboard.releaseAllHeldKeys();
  keyboard.consumeOneShot();
  keyboard.consumeViewToggleRequest();
  touch.reset();
  accumulatorSeconds = 0;
  lastFrameTimestamp = null;
  showMessage("");

  const previousScene = scene;
  if (flairTrail !== null) {
    scene.remove(flairTrail);
    disposeFlairTrail(flairTrail);
    flairTrail = null;
  }
  // Keep the match models alive: the menu preview uses the same selected
  // species, so it can reuse these objects after the biome scene is replaced.
  playerModel && scene.remove(playerModel.group);
  aiModel && scene.remove(aiModel.group);

  scene = createBiomeScene(currentBiome);
  renderer.domElement.dataset.biome = currentBiome;
  renderer.domElement.dataset.atmosphereParticles = String(atmosphereParticleCount);
  renderer.domElement.dataset.refugeX = String(currentScenario.refuge.x);
  applyRenderQualityMode(renderQualityMode);
  if (currentBiome === "savanna") applyAmbience(ambienceSelect.value);
  disposeScene(previousScene);
  if (playerModel !== null) scene.add(playerModel.group);
  if (aiModel !== null) scene.add(aiModel.group);

  updatePanels();
  playerAnimationPhase = 0;
  cameraShakeIntensity = 0;
  camera.position.set(0, 4.2, -11);
  camera.fov = 68;
  camera.updateProjectionMatrix();
  renderer.domElement.dataset.cameraFov = camera.fov.toFixed(2);
  camera.lookAt(0, 1, 0);
  updateMenuPreview();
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
  const detected = canDetect(
    {
      x: match.ai.x,
      z: match.ai.z,
      visionRange: match.aiDefinition.visionRange,
    },
    {
      x: player.x,
      z: player.z,
      speed: player.speed,
      canFly: match.playerDefinition.canFly,
    },
    match.windAngle,
    match.concealmentZones,
  );
  const exactRefugeDistance = Math.hypot(
    player.x - match.refuge.x,
    player.z - match.refuge.z,
  );
  const displayedRefugeDistance = Math.round(exactRefugeDistance);
  const opponentDistance = Math.hypot(
    player.x - match.ai.x,
    player.z - match.ai.z,
  );
  updateDangerVignette(opponentDistance, match.playerDefinition.role);
  const danger = match.playerDefinition.role === "prey" &&
    (opponentDistance < 40 ||
      (match.ai.dashRemainingSeconds > 0 && opponentDistance < 60));
  const scentActive = match.flairSeconds > 0;
  const indicatorActive =
    applicationState.status === "playing" && (danger || scentActive);

  instinctIndicator.hidden = !indicatorActive;
  instinctArrow.hidden = !indicatorActive;
  instinctIndicator.dataset.active = String(indicatorActive);
  instinctIndicator.dataset.alert = String(danger);

  if (indicatorActive) {
    const windConfidence = (
      (player.x - match.ai.x) * Math.cos(match.windAngle) +
      (match.ai.z - player.z) * -Math.sin(match.windAngle)
    ) / (opponentDistance || 1);
    const directionCertain = danger || windConfidence > 0.3;
    const uncertainty = directionCertain
      ? 0
      : Math.sin(Math.floor(performance.now() / 3000) * 7) * 0.7;
    const targetBearing = Math.atan2(
      match.ai.x - player.x,
      match.ai.z - player.z,
    );
    instinctArrow.style.transform =
      `rotate(${cameraYaw - targetBearing + uncertainty}rad)`;
    instinctArrow.style.color = danger ? "#ff3b24" : "#66ffee";
    instinctArrow.style.opacity = directionCertain ? "1" : "0.45";
    instinctArrow.dataset.confidence = directionCertain ? "clear" : "uncertain";

    const indicatorText = danger
      ? "Instinct : danger"
      : directionCertain
        ? "Flair : odeur nette"
        : "Flair : odeur faible, direction incertaine";
    const proximity = opponentDistance < 15
      ? ", tout près"
      : opponentDistance < 40
        ? ", proche"
        : ", loin";
    instinctIndicator.textContent =
      translateText(indicatorText, language) +
      translateText(proximity, language);
  }

  staminaBar.style.width = `${player.stamina}%`;
  hungerBar.style.width = `${Math.min(100, match.predatorHunger)}%`;
  statusText.dataset.refugeDistance = exactRefugeDistance.toString();
  statusText.dataset.flairActive = String(match.flairSeconds > 0);
  statusText.dataset.detected = String(detected);
  statusText.textContent =
    `${Math.ceil(match.remainingTime)} s · ${translateText("refuge : ", language)}${displayedRefugeDistance} m` +
    (hidden ? ` · ${translateText("cachée dans les herbes", language)}` : "") +
    (detected ? translateText(", vous êtes repéré", language) : "");
}

function renderMatch(deltaSeconds: number, timestampMilliseconds: number): void {
  const match = currentMatch();
  if (match === null || playerModel === null || aiModel === null || flairTrail === null) {
    if (flairTrail !== null) flairTrail.visible = false;
    return;
  }

  playerModel.group.position.set(match.player.x, match.player.y, match.player.z);
  renderer.domElement.dataset.playerAltitude = match.player.y.toFixed(2);
  renderer.domElement.dataset.playerAngle = match.player.angle.toFixed(4);
  playerModel.group.rotation.y = match.player.angle;
  playerModel.group.visible = !firstPersonView;
  renderer.domElement.dataset.cameraView = firstPersonView ? "first-person" : "third-person";
  renderer.domElement.dataset.playerModelVisible = String(playerModel.group.visible);
  const playerEyeHeight = animalPresentation[match.playerDefinition.id].eyeHeight;
  renderer.domElement.dataset.cameraEyeHeight = String(playerEyeHeight);
  renderer.domElement.dataset.playerSpeed = match.player.speed.toFixed(4);
  if (applicationState.status === "playing") {
    playerModel.updateAnimation(
      match.player.speed,
      deltaSeconds,
      match.player.dashRemainingSeconds > 0,
      match.player.y,
    );
  }
  aiModel.group.position.set(match.ai.x, match.ai.y, match.ai.z);
  renderer.domElement.dataset.aiAltitude = match.ai.y.toFixed(2);
  renderer.domElement.dataset.aiAngle = match.ai.angle.toFixed(4);
  aiModel.group.rotation.y = match.ai.angle;
  if (applicationState.status === "playing") {
    aiModel.updateAnimation(
      match.ai.speed,
      deltaSeconds,
      match.ai.dashRemainingSeconds > 0,
      match.ai.y,
    );
  }

  updateFlairTrail(
    flairTrail,
    timestampMilliseconds,
    match.player,
    match.ai,
    match.flairSeconds > 0,
  );

  const targetFieldOfView = match.player.speed > 12 ? 92 : 72;
  camera.fov += (targetFieldOfView - camera.fov) * deltaSeconds * 4;
  camera.updateProjectionMatrix();
  renderer.domElement.dataset.cameraFov = camera.fov.toFixed(2);
  renderer.domElement.dataset.cameraPitch = cameraPitch.toFixed(4);

  let cameraShake = 0;
  if (applicationState.status === "playing") {
    const phaseMultiplier = match.playerDefinition.id === "rabbit" ? 2.5 : 1.4;
    playerAnimationPhase += match.player.speed * deltaSeconds * phaseMultiplier;
    const canTriggerCameraShake =
      !match.playerDefinition.canFly && match.player.speed > 7;
    const shake = advanceCameraShake({
      intensity: cameraShakeIntensity,
      deltaSeconds,
      speed: match.player.speed,
      isFlying: match.playerDefinition.canFly,
      triggerRandom: canTriggerCameraShake ? Math.random() : 1,
      offsetRandom: Math.random(),
    });
    cameraShakeIntensity = shake.intensity;
    cameraShake = shake.offset;
  }
  const cameraBob = match.playerDefinition.canFly
    ? 0
    : Math.sin(playerAnimationPhase * 4) * Math.min(0.09, match.player.speed / 150);
  const cameraVerticalOffset = cameraBob + cameraShake;
  renderer.domElement.dataset.cameraBob = cameraBob.toFixed(4);
  renderer.domElement.dataset.cameraShake = cameraShake.toFixed(4);
  renderer.domElement.dataset.cameraShakeIntensity =
    cameraShakeIntensity.toFixed(4);

  const forwardX = Math.sin(cameraYaw);
  const forwardZ = Math.cos(cameraYaw);
  const cameraPose = calculateCameraPose({
    player: match.player,
    eyeHeight: playerEyeHeight,
    forwardX,
    forwardZ,
    pitch: cameraPitch,
    firstPerson: firstPersonView,
    firstPersonForwardOffset:
      match.playerDefinition.id === "rabbit" ? 0.4 : 1.1,
    isFlying: match.playerDefinition.canFly,
    verticalOffset: cameraVerticalOffset,
  });
  camera.position.set(
    cameraPose.position.x,
    cameraPose.position.y,
    cameraPose.position.z,
  );
  camera.lookAt(
    cameraPose.target.x,
    cameraPose.target.y,
    cameraPose.target.z,
  );
  updateHud();
}

function handleFrameEvents(
  frames: readonly AdvanceMatchFrameResult<
    AiControlledAnimal,
    AiControlledAnimal
  >[],
): void {
  const match = currentMatch();
  for (const frame of frames) {
    matchAudio.playAction(frame.playerAction);
    matchAudio.playAction(frame.aiAction);

    if (frame.cryEmitted) {
      showMessage("Votre cri révèle votre position à votre adversaire.");
      if (match !== null) matchAudio.playCry(match.playerDefinition.role);
    }

    if (frame.manualFlairActivated) {
      showMessage("Votre flair est activé.");
      matchAudio.playManualFlair();
    }

    if (frame.playerPredatorDashPenaltyApplied || frame.aiPredatorDashPenaltyApplied) {
      showMessage("Attaque manquée : le prédateur perd de l'énergie.");
    }

    if (frame.victory !== null && match !== null) {
      matchAudio.playVictory(frame.victory.winner === match.playerDefinition.role);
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

let diagnosticWindowStartedAt: number | null = null;
let previousDiagnosticFrameAt: number | null = null;
let diagnosticFrameCount = 0;
let diagnosticWorstFrameMilliseconds = 0;

function updateDeveloperOverlay(timestamp: number): void {
  developerJournalTitle.textContent = translateText("Journal", language);
  if (!developerMode) {
    diagnosticWindowStartedAt = null;
    previousDiagnosticFrameAt = null;
    diagnosticFrameCount = 0;
    diagnosticWorstFrameMilliseconds = 0;
    return;
  }

  if (previousDiagnosticFrameAt !== null) {
    const frameMilliseconds = timestamp - previousDiagnosticFrameAt;
    diagnosticFrameCount += 1;
    diagnosticWorstFrameMilliseconds = Math.max(diagnosticWorstFrameMilliseconds, frameMilliseconds);
  }
  previousDiagnosticFrameAt = timestamp;
  if (diagnosticWindowStartedAt === null) diagnosticWindowStartedAt = timestamp;
  const elapsedMilliseconds = timestamp - diagnosticWindowStartedAt;
  if (elapsedMilliseconds < 500) return;

  const averageFrameMilliseconds = diagnosticFrameCount > 0 ? elapsedMilliseconds / diagnosticFrameCount : 0;
  const framesPerSecond = diagnosticFrameCount * 1000 / Math.max(1, elapsedMilliseconds);
  const info = renderer.info;
  let animalMeshCount = 0;
  let animalVertexCount = 0;
  for (const model of [playerModel, aiModel]) {
    if (model === null) continue;
    model.group.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      animalMeshCount += 1;
      animalVertexCount += object.geometry.getAttribute("position")?.count ?? 0;
    });
  }
  const lines = [
    `${translateText("FPS", language)} ${Math.round(framesPerSecond)} · ${translateText("image", language)} ${averageFrameMilliseconds.toFixed(1)} ms · ${translateText("pire", language)} ${Math.round(diagnosticWorstFrameMilliseconds)} ms`,
    `${translateText("rendus", language)} ${info.render.calls} · ${translateText("triangles", language)} ${info.render.triangles}`,
    `${translateText("maillages", language)} ${animalMeshCount} · ${translateText("sommets", language)} ${animalVertexCount}`,
    `${translateText("géométries", language)} ${info.memory.geometries} · ${translateText("textures", language)} ${info.memory.textures} · ${translateText("shaders", language)} ${info.programs?.length ?? 0}`,
    `${translateText("résolution", language)} x${renderer.getPixelRatio().toFixed(2)}`,
  ];
  const memory = (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory;
  if (memory !== undefined) lines.push(`${translateText("mémoire JS", language)} ${Math.round(memory.usedJSHeapSize / 1_048_576)} Mo`);

  const match = currentMatch();
  if (match !== null) {
    const distance = Math.hypot(match.player.x - match.ai.x, match.player.z - match.ai.z);
    lines.push(`${translateText("distance", language)} ${distance.toFixed(1)} m · ${translateText(match.ai.knownTarget !== null ? "IA : vous piste" : "IA : cherche", language)} · ${translateText("endurance IA", language)} ${Math.round(match.ai.stamina)}`);
  }
  developerMetrics.textContent = lines.join("\n");
  diagnosticWindowStartedAt = timestamp;
  diagnosticFrameCount = 0;
  diagnosticWorstFrameMilliseconds = 0;
}

function animate(timestamp: number): void {
  biomeWindTime.value = timestamp / 600;
  if (document.visibilityState === "hidden") {
    lastQualityFrameTimestamp = null;
    diagnosticWindowStartedAt = null;
    previousDiagnosticFrameAt = null;
    diagnosticFrameCount = 0;
    diagnosticWorstFrameMilliseconds = 0;
    return;
  }

  updateDeveloperOverlay(timestamp);

  if (renderQualityMode === "auto" && lastQualityFrameTimestamp !== null) {
    const nextScale = adaptiveRenderQuality.recordFrame(
      timestamp - lastQualityFrameTimestamp,
    );
    if (nextScale !== appliedRenderQualityScale) {
      appliedRenderQualityScale = nextScale;
      renderer.setPixelRatio(maximumDevicePixelRatio * appliedRenderQualityScale);
      renderQualityOutput.dataset.renderScale = String(appliedRenderQualityScale);
      renderQualityOutput.textContent =
        `${translateText("Échelle de rendu : ", language)}${Math.round(appliedRenderQualityScale * 100)} %`;
    }
  }
  lastQualityFrameTimestamp = timestamp;

  const atmosphereDelta =
    lastAtmosphereTimestamp === null
      ? 0
      : Math.min(0.05, Math.max(0, (timestamp - lastAtmosphereTimestamp) / 1000));
  lastAtmosphereTimestamp = timestamp;
  const match = currentMatch();
  if (biomeAtmosphere !== null && biomeAtmosphereConfig !== null) {
    updateBiomeAtmosphere(
      biomeAtmosphere,
      biomeAtmosphereConfig,
      atmosphereDelta,
      timestamp,
      { x: match?.player.x ?? 0, z: match?.player.z ?? 0 },
    );
  }

  if (
    applicationState.status === "menu" &&
    clashIntro === null
  ) {
    const playerCanFly =
      animalCatalog[playerSpeciesSelect.value as AnimalSpeciesId].canFly;
    const aiCanFly =
      animalCatalog[aiSpeciesSelect.value as AnimalSpeciesId].canFly;
    playerModel?.updateAnimation(
      0,
      atmosphereDelta * 0.75,
      false,
      playerCanFly ? 1.8 : 0,
      0.4,
    );
    aiModel?.updateAnimation(
      0,
      atmosphereDelta * 0.75,
      false,
      aiCanFly ? 1.8 : 0,
      0.4,
    );
    updateMenuPreviewCamera(timestamp);
  }

  if (clashIntro !== null) {
    if (!clashImpactPlayed && timestamp - clashIntro.startedAtMilliseconds > 1800) {
      matchAudio.playClashImpact();
      clashImpactPlayed = true;
    }
    const completed = updateClashIntro(
      clashIntro,
      timestamp,
      camera,
      window.innerWidth / window.innerHeight,
    );
    if (completed) {
      if (pendingMatch === null) {
        throw new Error("The pre-match introduction completed without a pending match.");
      }
      applicationState = startMatch({ status: "menu" }, pendingMatch);
      const startedMatch = currentMatch();
      if (startedMatch !== null) {
        const predator = startedMatch.playerDefinition.role === "predator"
          ? startedMatch.playerDefinition.id
          : startedMatch.aiDefinition.id;
        const prey = startedMatch.playerDefinition.role === "prey"
          ? startedMatch.playerDefinition.id
          : startedMatch.aiDefinition.id;
        recordJournalEntry(`Combat ${speciesName(predator)} / ${speciesName(prey)}`);
      }
      minimumAnimalDistance = startedMatch === null
        ? Number.POSITIVE_INFINITY
        : Math.hypot(
            startedMatch.player.x - startedMatch.ai.x,
            startedMatch.player.z - startedMatch.ai.z,
          );
      pendingMatch = null;
      clashIntro = null;
      clashImpactPlayed = false;
      clashIntroElement.hidden = true;
      lastFrameTimestamp = null;
      cameraPitch = currentMatch()?.playerDefinition.canFly ? -0.45 : 0;
      showMessage(
        currentMatch()?.playerDefinition.role === "predator"
          ? "Traquez la proie et empêchez-la d'atteindre le refuge."
          : "Échappez au prédateur et rejoignez le refuge lumineux.",
      );
      updatePanels();
    }
    renderer.render(scene, camera);
    return;
  }

  if (applicationState.status === "playing") {
    const elapsedSeconds =
      lastFrameTimestamp === null
        ? 0
        : Math.max(0, (timestamp - lastFrameTimestamp) / 1000);
    lastFrameTimestamp = timestamp;

    if (messageRemainingSeconds > 0) {
      // Message lifetime follows active elapsed time, not the fixed-step
      // simulation cap; lastFrameTimestamp is reset while paused.
      messageRemainingSeconds = Math.max(
        0,
        messageRemainingSeconds - elapsedSeconds,
      );
      if (messageRemainingSeconds === 0) {
        currentMessageText = "";
        renderCurrentMessage();
      }
    }

    const keyboardViewToggle = keyboard.consumeViewToggleRequest();
    const touchViewToggle = touch.consumeViewToggleRequest();
    if (keyboardViewToggle || touchViewToggle) {
      firstPersonView = !firstPersonView;
    }

    const result = advanceClientMatchFrame({
      state: applicationState,
      accumulatorSeconds,
      elapsedSeconds,
      snapshot: createInputSnapshot(),
      random: Math.random,
    });

    const wasPlaying = applicationState.status === "playing";
    applicationState = result.state;
    const matchFinished = wasPlaying && applicationState.status === "finished";
    if (matchFinished && applicationState.status === "finished") {
      recordJournalEntry(
        `Fin : ${translateText(
          applicationState.match.victory.winner === "prey" ? "La proie a gagné" : "Le prédateur a gagné",
          language,
        )} (${applicationState.match.victory.reason})`,
      );
    }
    accumulatorSeconds = result.accumulatorSeconds;
    const trackedMatch = currentMatch();
    if (trackedMatch !== null) {
      minimumAnimalDistance = Math.min(
        minimumAnimalDistance,
        Math.hypot(
          trackedMatch.player.x - trackedMatch.ai.x,
          trackedMatch.player.z - trackedMatch.ai.z,
        ),
      );
    }

    const audioMatch = currentMatch();
    if (
      audioMatch !== null &&
      (applicationState.status === "playing" || result.frames.length > 0)
    ) {
      matchAudio.update(atmosphereDelta, {
        player: audioMatch.player,
        ai: audioMatch.ai,
        playerCanFly: audioMatch.playerDefinition.canFly,
      });
    }

    if (result.oneShotConsumed) {
      keyboard.consumeOneShot();
      touch.consumeOneShot();
    }

    handleFrameEvents(result.frames);
    if (matchFinished) {
      updatePanels();
      returnToMenuScreen();
    } else {
      updatePanels();
    }
  } else {
    lastFrameTimestamp = null;
    keyboard.consumeViewToggleRequest();
    touch.consumeViewToggleRequest();
  }

  renderMatch(atmosphereDelta, timestamp);
  renderer.render(scene, camera);
}

function resize(): void {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

languageSelect.addEventListener("change", () => {
  const value = languageSelect.value;
  if (value === "fr" || value === "en" || value === "es" || value === "ar") {
    language = value;
    saveLanguage();
    applyLanguage();
  }
});

keyboardBindingsList.addEventListener("click", (event: MouseEvent) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const button = target.closest<HTMLButtonElement>("button[data-key-action]");
  const actionId = button?.dataset.keyAction;
  if (actionId && KEYBOARD_ACTIONS.some((action) => action.id === actionId)) {
    beginKeyboardRebind(actionId as KeyboardActionId);
  }
});

resetPreferencesButton.addEventListener("click", () => {
  keyboardBindings = createDefaultKeyboardBindings();
  pendingKeyboardAction = null;
  saveKeyboardBindings();
  rebuildKeyboardInput();
  renderKeyboardBindings();
  updateKeyboardHelp();

  // Match the prototype reset scope without changing language or graphics modes.
  applyAudioVolume(1);
  applyCameraSensitivity(1);
  applyDifficulty("normal");
  applyExposure(1.15);
});

biomeChoices.addEventListener("click", (event: MouseEvent) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const button = target.closest<HTMLButtonElement>("button[data-biome]");
  if (!button) return;
  biomeSelect.value = button.dataset.biome ?? "savanna";
  biomeSelect.dispatchEvent(new Event("change", { bubbles: true }));
});

playerAnimalChoices.addEventListener("click", (event: MouseEvent) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const button = target.closest<HTMLButtonElement>("button[data-species]");
  if (!button) return;
  playerSpeciesSelect.value = button.dataset.species ?? "";
  playerSpeciesSelect.dispatchEvent(new Event("change", { bubbles: true }));
});

aiAnimalChoices.addEventListener("click", (event: MouseEvent) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const button = target.closest<HTMLButtonElement>("button[data-species]");
  if (!button) return;
  aiSpeciesSelect.value = button.dataset.species ?? "";
  aiSpeciesSelect.dispatchEvent(new Event("change", { bubbles: true }));
});

requiredElement<HTMLElement>("menu").addEventListener("click", (event: MouseEvent) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const roleButton = target.closest<HTMLButtonElement>("button[data-role]");
  if (!roleButton) return;
  playerRoleSelect.value = roleButton.dataset.role === "predator" ? "predator" : "prey";
  playerRoleSelect.dispatchEvent(new Event("change", { bubbles: true }));
});

switchCampButton.addEventListener("click", () => {
  playerRoleSelect.value = playerRole === "prey" ? "predator" : "prey";
  playerRoleSelect.dispatchEvent(new Event("change", { bubbles: true }));
});

function openMenuOptions(): void {
  if (applicationState.status !== "menu" || menuOptionsOpen) return;
  menuOptionsOpen = true;
  pendingKeyboardAction = null;
  renderKeyboardBindings();
  menuOptionsContent.append(settingsControls);
  updatePanels();
}

function closeMenuOptions(): void {
  if (!menuOptionsOpen) return;
  menuOptionsOpen = false;
  pendingKeyboardAction = null;
  renderKeyboardBindings();
  settingsControlsAnchor.before(settingsControls);
  updatePanels();
}

menuOptionsButton.addEventListener("click", openMenuOptions);
menuOptionsCloseButton.addEventListener("click", closeMenuOptions);
menuOptionsDoneButton.addEventListener("click", closeMenuOptions);

playerRoleSelect.addEventListener("change", () => {
  const nextRole: AnimalRole = playerRoleSelect.value === "predator" ? "predator" : "prey";
  if (nextRole === playerRole) return;

  const previousPlayerSpecies = playerSpeciesSelect.value as AnimalSpeciesId;
  const previousAiSpecies = aiSpeciesSelect.value as AnimalSpeciesId;
  playerRole = nextRole;
  updateSpeciesOptionsForBiome(previousAiSpecies, previousPlayerSpecies);
  updateSelectionLabels();
  savePilotSelection();
});
playerSpeciesSelect.addEventListener("change", () => {
  updateSelectionLabels();
  savePilotSelection();
});
aiSpeciesSelect.addEventListener("change", () => {
  updateSelectionLabels();
  savePilotSelection();
});
audioVolumeInput.addEventListener("input", () => {
  applyAudioVolume(Number(audioVolumeInput.value) / 100);
});
cameraSensitivityInput.addEventListener("input", () => {
  applyCameraSensitivity(Number(cameraSensitivityInput.value));
});
difficultySelect.addEventListener("change", () => {
  applyDifficulty(difficultySelect.value);
});
biomeSelect.addEventListener("change", () => {
  const value: PilotBiome = biomeSelect.value === "prairie"
    ? "prairie"
    : biomeSelect.value === "forest"
      ? "forest"
      : biomeSelect.value === "desert"
        ? "desert"
        : "savanna";
  selectBiome(value);
});
ambienceSelect.addEventListener("change", () => applyAmbience(ambienceSelect.value));
exposureInput.addEventListener("input", () => applyExposure(Number(exposureInput.value)));
shadowsSelect.addEventListener("change", () => applyShadows(shadowsSelect.value));
renderQualitySelect.addEventListener("change", () => applyRenderQualityMode(renderQualitySelect.value));
developerModeSelect.addEventListener("change", () => applyDeveloperMode(developerModeSelect.value === "on"));
requiredElement<HTMLButtonElement>("start-button").addEventListener("click", startPilot);
pauseButton.addEventListener("click", pausePilot);
pauseOptionsButton.addEventListener("click", openPauseOptions);
pauseOptionsBackButton.addEventListener("click", closePauseOptions);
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
    cameraYaw -= deltaX * 0.0025 * cameraSensitivity;
    cameraPitch = Math.max(-1.2, Math.min(0.6, cameraPitch - deltaY * 0.002 * cameraSensitivity));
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
  if (completeKeyboardRebind(event)) return;
  if (event.code === "F2" || event.code === "F3") {
    event.preventDefault();
    applyDeveloperMode(!developerMode);
    return;
  }
  if (event.code === "Escape") {
    event.preventDefault();
    if (applicationState.status === "playing") pausePilot();
    else if (applicationState.status === "paused" && pauseView === "options") closePauseOptions();
    else if (applicationState.status === "paused") resumePilot();
    return;
  }

  if (applicationState.status !== "playing") return;
  const inputCode = resolveKeyboardCode(event.code, keyboardBindings);
  if (event.code === "Space" || event.code.startsWith("Arrow") || inputCode === "Space") {
    event.preventDefault();
  }

  if (inputCode === "") return;
  const createAction =
    inputCode === "Space" ? createCurrentPlayerAction : undefined;

  keyboard.pressKey(inputCode, createAction);
});

window.addEventListener("keyup", (event: KeyboardEvent) => {
  const inputCode = resolveKeyboardCode(event.code, keyboardBindings);
  if (inputCode !== "") keyboard.releaseKey(inputCode);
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

  cameraYaw -= event.movementX * 0.0025 * cameraSensitivity;
  cameraPitch = Math.max(
    -1.2,
    Math.min(0.6, cameraPitch - event.movementY * 0.002 * cameraSensitivity),
  );
});

window.addEventListener("resize", resize);
window.addEventListener("pagehide", () => {
  renderer.setAnimationLoop(null);
  if (biomeAtmosphere !== null) {
    biomeAtmosphere.geometry.dispose();
    biomeAtmosphere.material.dispose();
  }
  if (flairTrail !== null) disposeFlairTrail(flairTrail);
  matchAudio.dispose();
  playerModel?.dispose();
  aiModel?.dispose();
  renderer.dispose();
});

renderer.setAnimationLoop(animate);
applyLanguage();
updatePanels();
