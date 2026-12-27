import { ITEMS, gameReducer } from './game.js';
import { loadState, saveState } from './storage.js';

const elements = {
  clearing: document.querySelector('#clearing'),
  clearingScene: document.querySelector('#clearing-scene'),
  clearingStatus: document.querySelector('#clearing-status'),
  inventory: document.querySelector('#inventory'),
  mergeCount: document.querySelector('#merge-count'),
  message: document.querySelector('#message'),
  questText: document.querySelector('#quest-text'),
  resetButton: document.querySelector('#reset-button'),
  restoreButton: document.querySelector('#restore-button'),
  undoButton: document.querySelector('#undo-button')
};

function getLocalStorage() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

const storage = getLocalStorage();
let state = loadState(storage);

function dispatch(action) {
  const next = gameReducer(state, action);
  if (next === state) {
    return;
  }
  state = next;
  saveState(storage, state);
  render();
}

function createItemButton(itemId, index) {
  const item = ITEMS[itemId];
  const selected = state.selectedIndex === index;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = `item item-${itemId}`;
  button.dataset.index = String(index);
  button.setAttribute('aria-pressed', String(selected));
  button.setAttribute('aria-label', `${item.name}, objet ${index + 1}${selected ? ', sélectionné' : ''}`);

  const symbol = document.createElement('span');
  symbol.className = 'item-symbol';
  symbol.setAttribute('aria-hidden', 'true');
  symbol.textContent = item.symbol;

  const name = document.createElement('span');
  name.className = 'item-name';
  name.textContent = item.name;

  button.append(symbol, name);
  return button;
}

function render() {
  const activeElement = document.activeElement;
  const focusedIndex = activeElement instanceof HTMLButtonElement
    && elements.inventory.contains(activeElement)
    ? Number(activeElement.dataset.index)
    : null;
  const fragment = document.createDocumentFragment();
  state.inventory.forEach((itemId, index) => {
    fragment.append(createItemButton(itemId, index));
  });
  elements.inventory.replaceChildren(fragment);

  if (Number.isInteger(focusedIndex) && state.inventory.length > 0) {
    const nextIndex = Math.min(focusedIndex, state.inventory.length - 1);
    elements.inventory.querySelector(`[data-index="${nextIndex}"]`)?.focus({ preventScroll: true });
  }

  const hasLantern = state.inventory.includes('lanterne');
  elements.message.textContent = state.message;
  elements.mergeCount.textContent = `${state.merges} fusion${state.merges > 1 ? 's' : ''}`;
  elements.undoButton.disabled = state.history.length === 0;
  elements.restoreButton.disabled = state.restored || !hasLantern;
  elements.restoreButton.textContent = state.restored
    ? 'Clairière restaurée'
    : 'Restaurer avec une Lanterne';
  elements.clearing.classList.toggle('is-restored', state.restored);
  elements.clearingStatus.textContent = state.restored
    ? 'Clairière illuminée'
    : 'Clairière endormie';
  elements.questText.textContent = state.restored
    ? '« Merci. La magie de l’île se souvient de toi. »'
    : '« Apporte-moi une lanterne pour réveiller la clairière. »';
  elements.clearingScene.setAttribute(
    'aria-label',
    state.restored
      ? 'Une clairière restaurée, illuminée par des lucioles et des fleurs magiques'
      : 'Une clairière endormie sous un ciel étoilé'
  );
}

elements.inventory.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) {
    return;
  }
  const button = event.target.closest('button[data-index]');
  if (!button || !elements.inventory.contains(button)) {
    return;
  }
  dispatch({ type: 'select', index: Number(button.dataset.index) });
});

elements.restoreButton.addEventListener('click', () => {
  dispatch({ type: 'restore' });
});

elements.undoButton.addEventListener('click', () => {
  dispatch({ type: 'undo' });
});

elements.resetButton.addEventListener('click', () => {
  dispatch({ type: 'reset' });
});

render();

if ('serviceWorker' in navigator && /^https?:$/.test(window.location.protocol)) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
