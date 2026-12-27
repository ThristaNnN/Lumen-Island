import { createInitialState, isValidSnapshot } from './game.js';

export const STORAGE_KEY = 'lumen-island-state-v1';

export function loadState(storage) {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) {
      return createInitialState();
    }

    const parsed = JSON.parse(raw);
    if (!isValidSnapshot(parsed)) {
      return createInitialState();
    }

    return {
      inventory: [...parsed.inventory],
      selectedIndex: parsed.selectedIndex,
      restored: parsed.restored,
      merges: parsed.merges,
      message: parsed.message,
      history: []
    };
  } catch {
    return createInitialState();
  }
}

export function saveState(storage, state) {
  try {
    const snapshot = {
      inventory: state.inventory,
      selectedIndex: state.selectedIndex,
      restored: state.restored,
      merges: state.merges,
      message: state.message
    };
    storage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    return true;
  } catch {
    return false;
  }
}
