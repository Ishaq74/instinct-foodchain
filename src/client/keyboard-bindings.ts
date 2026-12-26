export type KeyboardActionId =
  | "forward" | "backward" | "left" | "right" | "run"
  | "action" | "flair" | "cry" | "view";

export interface KeyboardBinding { code: string; label: string }
export type KeyboardBindings = Record<KeyboardActionId, KeyboardBinding>;

export interface KeyboardMovementKeys {
  forward: readonly string[];
  backward: readonly string[];
  left: readonly string[];
  right: readonly string[];
  run: readonly string[];
}

export const KEYBOARD_ACTIONS: readonly {
  id: KeyboardActionId;
  inputCode: string;
  label: string;
  defaultBinding: KeyboardBinding;
}[] = [
  { id: "forward", inputCode: "KeyW", label: "Avancer", defaultBinding: { code: "KeyW", label: "Z" } },
  { id: "backward", inputCode: "KeyS", label: "Reculer", defaultBinding: { code: "KeyS", label: "S" } },
  { id: "left", inputCode: "KeyA", label: "Gauche", defaultBinding: { code: "KeyA", label: "Q" } },
  { id: "right", inputCode: "KeyD", label: "Droite", defaultBinding: { code: "KeyD", label: "D" } },
  { id: "run", inputCode: "ShiftLeft", label: "Sprint", defaultBinding: { code: "ShiftLeft", label: "Maj" } },
  { id: "action", inputCode: "Space", label: "Attaque / esquive", defaultBinding: { code: "Space", label: "Espace" } },
  { id: "flair", inputCode: "KeyF", label: "Flair", defaultBinding: { code: "KeyF", label: "F" } },
  { id: "cry", inputCode: "KeyE", label: "Cri", defaultBinding: { code: "KeyE", label: "E" } },
  { id: "view", inputCode: "KeyV", label: "Vue", defaultBinding: { code: "KeyV", label: "V" } },
];

export function createDefaultKeyboardBindings(): KeyboardBindings {
  return Object.fromEntries(KEYBOARD_ACTIONS.map(({id,defaultBinding})=>[id,{...defaultBinding}])) as KeyboardBindings;
}

export function normalizeKeyboardBindings(value: unknown): KeyboardBindings {
  const defaults=createDefaultKeyboardBindings();
  if(value===null||typeof value!=="object") return defaults;
  const source=value as Record<string,unknown>;
  const usedCodes = new Set<string>();
  for(const action of KEYBOARD_ACTIONS){
    const candidate=source[action.id];
    if(candidate===null||typeof candidate!=="object") continue;
    const binding=candidate as Record<string,unknown>;
    if(typeof binding.code==="string"&&binding.code.length>0&&typeof binding.label==="string"&&binding.label.length>0&&!usedCodes.has(binding.code)){
      defaults[action.id]={code:binding.code,label:binding.label};
      usedCodes.add(binding.code);
    }
  }
  return defaults;
}

/** Reassigns a key and swaps the previous binding when another action used it. */
export function rebindKeyboardAction(bindings: KeyboardBindings, actionId: KeyboardActionId, code: string, label: string): KeyboardBindings {
  if(!code.trim()||!label.trim()) return bindings;
  const next=Object.fromEntries(KEYBOARD_ACTIONS.map(({id})=>[id,{...bindings[id]}])) as KeyboardBindings;
  const previous=next[actionId];
  const conflict=KEYBOARD_ACTIONS.find(({id})=>id!==actionId&&next[id].code===code);
  if(conflict) next[conflict.id]=previous;
  next[actionId]={code,label};
  return next;
}

/** Converts a physical event.code into the stable logical code expected by Client input. */
export function resolveKeyboardCode(physicalCode: string, bindings: KeyboardBindings): string {
  const assignedAction = KEYBOARD_ACTIONS.find(({id}) => bindings[id].code === physicalCode);
  if (assignedAction) return assignedAction.inputCode;
  const isFormerDefaultBinding = KEYBOARD_ACTIONS.some(({inputCode}) => inputCode === physicalCode);
  return isFormerDefaultBinding ? "" : physicalCode;
}

export function createKeyboardMovementKeys(_bindings: KeyboardBindings): KeyboardMovementKeys {
  const inputCode=(id:KeyboardActionId)=>KEYBOARD_ACTIONS.find((action)=>action.id===id)!.inputCode;
  return {
    forward:[inputCode("forward"), "ArrowUp"], backward:[inputCode("backward"), "ArrowDown"],
    left:[inputCode("left"), "ArrowLeft"], right:[inputCode("right"), "ArrowRight"],
    run:[inputCode("run"), "ShiftRight"],
  };
}

/** Imports the prototype's { bind, lab } object without coupling it to new storage. */
export function readLegacyKeyboardBindings(value: unknown): KeyboardBindings {
  if(value===null||typeof value!=="object") return createDefaultKeyboardBindings();
  const legacy=value as Record<string,unknown>;
  const oldBindings=legacy.bind;
  const oldLabels=legacy.lab;
  if(oldBindings===null||typeof oldBindings!=="object") return createDefaultKeyboardBindings();
  const merged:Record<string,unknown>={};
  for(const action of KEYBOARD_ACTIONS){
    const code=(oldBindings as Record<string,unknown>)[action.inputCode];
    if(typeof code==="string"&&code.length>0){
      const label=oldLabels!==null&&typeof oldLabels==="object"?(oldLabels as Record<string,unknown>)[action.inputCode]:undefined;
      merged[action.id]={code,label:typeof label==="string"&&label.length>0?label:code};
    }
  }
  return normalizeKeyboardBindings(merged);
}
