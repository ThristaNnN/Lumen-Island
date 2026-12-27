export const ITEMS = Object.freeze({
  lueur: Object.freeze({ name: 'Lueur', symbol: '✦' }),
  braise: Object.freeze({ name: 'Braise', symbol: '❖' }),
  lanterne: Object.freeze({ name: 'Lanterne', symbol: '🏮' })
});

export const RECIPES = Object.freeze({
  lueur: 'braise',
  braise: 'lanterne'
});

const INITIAL_INVENTORY = Object.freeze([
  'lueur',
  'lueur',
  'lueur',
  'lueur',
  'lueur',
  'lueur'
]);

export function createInitialState() {
  return {
    inventory: [...INITIAL_INVENTORY],
    selectedIndex: null,
    restored: false,
    merges: 0,
    message: 'Sélectionne deux Lueur pour créer une Braise.',
    history: []
  };
}

function snapshot(state) {
  return {
    inventory: [...state.inventory],
    selectedIndex: state.selectedIndex,
    restored: state.restored,
    merges: state.merges,
    message: state.message
  };
}

function withHistory(state, next) {
  return {
    ...next,
    history: [...state.history, snapshot(state)]
  };
}

function isValidIndex(state, index) {
  return Number.isInteger(index) && index >= 0 && index < state.inventory.length;
}

function selectItem(state, index) {
  if (!isValidIndex(state, index)) {
    return state;
  }

  if (state.selectedIndex === null) {
    return {
      ...state,
      selectedIndex: index,
      message: `Tu as choisi : ${ITEMS[state.inventory[index]].name}. Sélectionne un objet identique.`
    };
  }

  if (state.selectedIndex === index) {
    return {
      ...state,
      selectedIndex: null,
      message: 'Sélection annulée. Prends ton temps.'
    };
  }

  const firstIndex = state.selectedIndex;
  const secondIndex = index;
  const firstItem = state.inventory[firstIndex];
  const secondItem = state.inventory[secondIndex];
  const result = firstItem === secondItem ? RECIPES[firstItem] : undefined;

  if (!result) {
    return {
      ...state,
      selectedIndex: secondIndex,
      message: 'Ces objets ne se combinent pas. Le nouvel objet est sélectionné.'
    };
  }

  const lowerIndex = Math.min(firstIndex, secondIndex);
  const upperIndex = Math.max(firstIndex, secondIndex);
  const inventory = [...state.inventory];
  inventory[lowerIndex] = result;
  inventory.splice(upperIndex, 1);

  return withHistory(state, {
    inventory,
    selectedIndex: null,
    restored: state.restored,
    merges: state.merges + 1,
    message: `${ITEMS[firstItem].name} + ${ITEMS[firstItem].name} = ${ITEMS[result].name}.`
  });
}

function restoreClearing(state) {
  if (state.restored) {
    return {
      ...state,
      message: 'La clairière est déjà restaurée. Tu peux continuer à ton rythme.'
    };
  }

  const lanternIndex = state.inventory.indexOf('lanterne');
  if (lanternIndex === -1) {
    return {
      ...state,
      message: 'Il te faut une Lanterne. Fusionne deux Braises pour la créer.'
    };
  }

  const inventory = [...state.inventory];
  inventory.splice(lanternIndex, 1);

  return withHistory(state, {
    inventory,
    selectedIndex: null,
    restored: true,
    merges: state.merges,
    message: 'La clairière s’illumine. Lumi a retrouvé un souvenir !'
  });
}

export function gameReducer(state, action) {
  switch (action.type) {
    case 'select':
      return selectItem(state, action.index);
    case 'restore':
      return restoreClearing(state);
    case 'undo': {
      if (state.history.length === 0) {
        return state;
      }
      const previous = state.history[state.history.length - 1];
      return {
        ...previous,
        inventory: [...previous.inventory],
        history: state.history.slice(0, -1),
        message: 'Dernière action annulée.'
      };
    }
    case 'reset': {
      const initial = createInitialState();
      return withHistory(state, {
        ...initial,
        message: 'Nouvelle partie prête. Prends ton temps.'
      });
    }
    default:
      return state;
  }
}

export function isValidSnapshot(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return false;
  }

  const { inventory, selectedIndex, restored, merges, message } = value;
  const hasValidInventory = Array.isArray(inventory)
    && inventory.length <= INITIAL_INVENTORY.length
    && inventory.every((item) => typeof item === 'string'
      && Object.prototype.hasOwnProperty.call(ITEMS, item));
  const hasValidSelection = selectedIndex === null
    || (Number.isInteger(selectedIndex)
      && selectedIndex >= 0
      && Array.isArray(inventory)
      && selectedIndex < inventory.length);

  return hasValidInventory
    && hasValidSelection
    && typeof restored === 'boolean'
    && Number.isInteger(merges)
    && merges >= 0
    && typeof message === 'string';
}
