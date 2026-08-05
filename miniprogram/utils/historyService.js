const storage = require('./storage');

const HISTORY_LIMIT = 50;
const HISTORY_TYPES = Object.freeze({
  SINGLE: 'single',
  COMBO: 'combo'
});
const SINGLE_CATEGORIES = ['meal', 'drink', 'snack'];

let historySequence = 0;

function createHistoryId(timestamp) {
  historySequence += 1;

  return `history_${timestamp}_${historySequence}`;
}

function getFoodName(food) {
  if (typeof food === 'string') {
    return food.trim();
  }

  return food && typeof food.name === 'string' ? food.name.trim() : '';
}

function normalizeSingleResult(result = {}) {
  const keyedCategory = SINGLE_CATEGORIES.find((candidate) => result[candidate]);
  const category = SINGLE_CATEGORIES.indexOf(result.category) !== -1
    ? result.category
    : (keyedCategory || 'meal');
  const name = getFoodName(result.name ? result : result[category] || result);

  if (!name) {
    throw new Error('History single result requires a food name.');
  }

  return { [category]: name };
}

function normalizeComboResult(result = {}) {
  const normalized = {};

  ['meal', 'drink', 'snack'].forEach((category) => {
    const name = getFoodName(result[category]);

    if (name) {
      normalized[category] = name;
    }
  });

  if (!normalized.meal || !normalized.drink || !normalized.snack) {
    throw new Error('History combo result requires meal, drink and snack.');
  }

  return normalized;
}

function normalizeResult(type, result) {
  if (type === HISTORY_TYPES.SINGLE) {
    return normalizeSingleResult(result);
  }

  if (type === HISTORY_TYPES.COMBO) {
    return normalizeComboResult(result);
  }

  throw new Error(`Unsupported History type: ${type}`);
}

function sortNewestFirst(history) {
  return history
    .filter((item) => item && typeof item === 'object')
    .slice()
    .sort((left, right) => right.timestamp - left.timestamp);
}

/**
 * Add one immutable result snapshot and retain the newest 50 items.
 * @param {Object} input History input.
 * @param {'single'|'combo'} input.type History type.
 * @param {Object} input.result Result object from the Spin page.
 * @returns {Object} Persisted History item.
 */
function addHistory(input = {}) {
  const type = input.type;
  const timestamp = Date.now();
  const item = {
    id: createHistoryId(timestamp),
    timestamp,
    type,
    result: normalizeResult(type, input.result)
  };
  const history = [item, ...getHistory()]
    .slice(0, HISTORY_LIMIT);

  storage.setHistory(history);

  return { ...item, result: { ...item.result } };
}

/**
 * Return History snapshots newest first.
 * @returns {Array<Object>} History items.
 */
function getHistory() {
  return sortNewestFirst(storage.getHistory());
}

/**
 * Clear every History snapshot.
 * @returns {void}
 */
function clearHistory() {
  storage.clearHistory();
}

/**
 * Delete one History snapshot by ID.
 * @param {string} id History item ID.
 * @returns {boolean} Whether an item was deleted.
 */
function deleteHistory(id) {
  const history = getHistory();
  const nextHistory = history.filter((item) => item.id !== id);

  if (nextHistory.length === history.length) {
    return false;
  }

  storage.setHistory(nextHistory);

  return true;
}

module.exports = {
  HISTORY_LIMIT,
  HISTORY_TYPES,
  addHistory,
  getHistory,
  clearHistory,
  deleteHistory
};
