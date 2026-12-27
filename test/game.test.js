import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState, gameReducer, isValidSnapshot } from '../src/game.js';

function select(state, index) {
  return gameReducer(state, { type: 'select', index });
}

function merge(state, firstIndex, secondIndex) {
  return select(select(state, firstIndex), secondIndex);
}

function stateWith(inventory) {
  return {
    ...createInitialState(),
    inventory: [...inventory]
  };
}

function completeLoop() {
  let state = createInitialState();
  state = merge(state, 0, 1);
  state = merge(state, 1, 2);
  state = merge(state, 0, 1);
  return gameReducer(state, { type: 'restore' });
}

test('initialise six Lueur sans pression ni progression', () => {
  const state = createInitialState();
  assert.deepEqual(state.inventory, Array(6).fill('lueur'));
  assert.equal(state.selectedIndex, null);
  assert.equal(state.restored, false);
  assert.equal(state.merges, 0);
  assert.deepEqual(state.history, []);
});

test('sélectionne puis désélectionne un objet', () => {
  let state = select(createInitialState(), 2);
  assert.equal(state.selectedIndex, 2);
  state = select(state, 2);
  assert.equal(state.selectedIndex, null);
  assert.match(state.message, /annulée/);
});

test('fusionne deux Lueur en une Braise', () => {
  const state = merge(createInitialState(), 0, 1);
  assert.deepEqual(state.inventory, ['braise', 'lueur', 'lueur', 'lueur', 'lueur']);
  assert.equal(state.merges, 1);
  assert.equal(state.selectedIndex, null);
  assert.equal(state.history.length, 1);
});

test('refuse de fusionner deux objets différents', () => {
  let state = merge(createInitialState(), 0, 1);
  state = select(state, 0);
  state = select(state, 1);
  assert.equal(state.merges, 1);
  assert.equal(state.history.length, 1);
  assert.equal(state.selectedIndex, 1);
  assert.equal(state.inventory.length, 5);
  assert.match(state.message, /ne se combinent pas/);
});

test('refuse une fusion sans recette', () => {
  const state = merge(stateWith(['lanterne', 'lanterne']), 0, 1);
  assert.deepEqual(state.inventory, ['lanterne', 'lanterne']);
  assert.equal(state.merges, 0);
  assert.equal(state.history.length, 0);
});

test('complète la boucle jusqu’à la restauration', () => {
  const state = completeLoop();
  assert.deepEqual(state.inventory, ['lueur', 'lueur']);
  assert.equal(state.restored, true);
  assert.equal(state.merges, 3);
  assert.equal(state.history.length, 4);
  assert.match(state.message, /Lumi a retrouvé un souvenir/);
});

test('exige une Lanterne avant de restaurer', () => {
  const state = gameReducer(createInitialState(), { type: 'restore' });
  assert.equal(state.restored, false);
  assert.equal(state.inventory.length, 6);
  assert.equal(state.history.length, 0);
  assert.match(state.message, /Il te faut une Lanterne/);
});

test('annule toutes les actions jusqu’à l’état initial', () => {
  let state = completeLoop();
  for (let index = 0; index < 4; index += 1) {
    state = gameReducer(state, { type: 'undo' });
  }
  const initial = createInitialState();
  assert.deepEqual(state.inventory, initial.inventory);
  assert.equal(state.restored, false);
  assert.equal(state.merges, 0);
  assert.equal(state.history.length, 0);
});

test('permet d’annuler une réinitialisation', () => {
  const completed = completeLoop();
  const reset = gameReducer(completed, { type: 'reset' });
  assert.equal(reset.restored, false);
  assert.deepEqual(reset.inventory, Array(6).fill('lueur'));
  assert.equal(reset.history.length, 5);

  const undone = gameReducer(reset, { type: 'undo' });
  assert.equal(undone.restored, true);
  assert.equal(undone.merges, 3);
});

test('ignore les actions invalides sans muter l’état', () => {
  const state = createInitialState();
  const before = structuredClone(state);
  assert.equal(gameReducer(state, { type: 'select', index: -1 }), state);
  assert.equal(gameReducer(state, { type: 'select', index: 6 }), state);
  assert.equal(gameReducer(state, { type: 'select', index: 1.5 }), state);
  assert.equal(gameReducer(state, { type: 'unknown' }), state);
  assert.equal(gameReducer(state, { type: 'undo' }), state);
  assert.deepEqual(state, before);
});

test('ne mute pas l’état lors d’une fusion', () => {
  const state = createInitialState();
  const before = structuredClone(state);
  const next = merge(state, 0, 1);
  assert.deepEqual(state, before);
  assert.notEqual(next.inventory, state.inventory);
  assert.notEqual(next.history, state.history);
});

test('valide les instantanés de sauvegarde', () => {
  const initial = createInitialState();
  assert.equal(isValidSnapshot(initial), true);
  assert.equal(isValidSnapshot({ ...initial, inventory: ['inconnu'] }), false);
  assert.equal(isValidSnapshot({ ...initial, selectedIndex: 99 }), false);
  assert.equal(isValidSnapshot({ ...initial, merges: -1 }), false);
  assert.equal(isValidSnapshot(null), false);
});
