import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState, gameReducer } from '../src/game.js';
import { loadState, saveState, STORAGE_KEY } from '../src/storage.js';

function createStorage(entries = {}) {
  const data = new Map(Object.entries(entries));
  return {
    data,
    getItem(key) {
      return data.has(key) ? data.get(key) : null;
    },
    setItem(key, value) {
      data.set(key, String(value));
    }
  };
}

test('sauvegarde et recharge la progression sans l’historique', () => {
  const storage = createStorage();
  let state = createInitialState();
  state = gameReducer(state, { type: 'select', index: 0 });
  state = gameReducer(state, { type: 'select', index: 1 });

  assert.equal(saveState(storage, state), true);
  const loaded = loadState(storage);
  assert.deepEqual(loaded.inventory, state.inventory);
  assert.equal(loaded.merges, 1);
  assert.equal(loaded.restored, false);
  assert.deepEqual(loaded.history, []);
});

test('retourne à l’état initial sans sauvegarde', () => {
  const storage = createStorage();
  assert.deepEqual(loadState(storage), createInitialState());
});

test('ignore un JSON corrompu', () => {
  const storage = createStorage({ [STORAGE_KEY]: '{invalid' });
  assert.deepEqual(loadState(storage), createInitialState());
});

test('ignore une sauvegarde invalide', () => {
  const invalid = { ...createInitialState(), inventory: ['unknown'] };
  const storage = createStorage({ [STORAGE_KEY]: JSON.stringify(invalid) });
  assert.deepEqual(loadState(storage), createInitialState());
});

test('tolère un stockage indisponible', () => {
  const storage = {
    getItem() {
      throw new Error('stockage désactivé');
    },
    setItem() {
      throw new Error('stockage désactivé');
    }
  };
  assert.deepEqual(loadState(storage), createInitialState());
  assert.equal(saveState(storage, createInitialState()), false);
});

test('tolère l’absence de stockage', () => {
  assert.deepEqual(loadState(null), createInitialState());
  assert.equal(saveState(null, createInitialState()), false);
});
