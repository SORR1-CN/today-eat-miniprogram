const defaultMenu = require('../data/defaultMenu');
const storage = require('./storage');
const { isValidCategory, validateFood } = require('./validator');

let userFoodSequence = 0;

function cloneFood(food) {
  return { ...food };
}

function flattenFoods(value) {
  if (Array.isArray(value)) {
    return value.map(cloneFood);
  }

  if (!value || typeof value !== 'object') {
    return [];
  }

  return Object.keys(value).reduce((foods, key) => {
    if (!Array.isArray(value[key])) {
      return foods;
    }

    return foods.concat(value[key].map(cloneFood));
  }, []);
}

/**
 * Read all system food items.
 * @returns {Array<Object>} Cloned system food items.
 */
function getSystemFoods() {
  return flattenFoods(defaultMenu.foods);
}

/**
 * Read all user food items from local Storage.
 * @returns {Array<Object>} Cloned user food items.
 */
function getUserFoods() {
  return flattenFoods(storage.getUserFoods());
}

/**
 * Generate a local user food ID without using the food randomizer.
 * @returns {string} A candidate user food ID.
 */
function createUserFoodId() {
  userFoodSequence += 1;

  return `user_${Date.now()}_${userFoodSequence}`;
}

/**
 * Build and validate one normalized user food item.
 * @param {Object} input User food fields.
 * @returns {Object} Normalized user food item.
 */
function createUserFood(input = {}) {
  const name = typeof input.name === 'string' ? input.name.trim() : '';
  const category = input.category;
  const food = {
    id: input.id || createUserFoodId(),
    name,
    category,
    enabled: typeof input.enabled === 'boolean' ? input.enabled : true,
    weight: typeof input.weight === 'number' && Number.isFinite(input.weight)
      ? input.weight
      : 1,
    source: 'user',
    createdAt: input.createdAt || new Date().toISOString()
  };
  const validation = validateFood(food);

  if (!validation.valid) {
    throw new Error(validation.errors.join('; '));
  }

  return food;
}

/**
 * Persist one new user food item.
 * @param {Object} input User food fields.
 * @returns {Object} The persisted user food item.
 */
function addUserFood(input = {}) {
  const food = createUserFood(input);
  const allFoods = [...getSystemFoods(), ...getUserFoods()];

  if (allFoods.some((item) => item.id === food.id)) {
    throw new Error(`duplicate food id: ${food.id}`);
  }

  storage.setUserFoods([...getUserFoods(), food]);

  return cloneFood(food);
}

/**
 * Update one persisted user food item without changing its stable ID.
 * @param {string} id User food ID.
 * @param {Object} changes Editable user food fields.
 * @returns {Object|null} Updated food, or null when the ID does not exist.
 */
function updateUserFood(id, changes = {}) {
  const userFoods = getUserFoods();
  const current = userFoods.find((food) => food.id === id);

  if (!current) {
    return null;
  }

  const updated = createUserFood({
    ...current,
    ...changes,
    id: current.id,
    source: 'user',
    createdAt: current.createdAt
  });
  const nextFoods = userFoods.map((food) => (food.id === id ? updated : food));

  storage.setUserFoods(nextFoods);

  return cloneFood(updated);
}

/**
 * Change whether one user food participates in random selection.
 * @param {string} id User food ID.
 * @param {boolean} enabled Participation flag.
 * @returns {Object|null} Updated food, or null when the ID does not exist.
 */
function setUserFoodEnabled(id, enabled) {
  return updateUserFood(id, { enabled: Boolean(enabled) });
}

/**
 * Remove one user food item from local Storage.
 * @param {string} id User food ID.
 * @returns {boolean} Whether an item was removed.
 */
function removeUserFood(id) {
  const userFoods = getUserFoods();
  const nextFoods = userFoods.filter((food) => food.id !== id);

  if (nextFoods.length === userFoods.length) {
    return false;
  }

  storage.setUserFoods(nextFoods);

  return true;
}

/**
 * Merge system and user foods for one category.
 * @param {string} category Food category.
 * @returns {Array<Object>} Merged food items before enabled filtering.
 */
function mergeFoods(category) {
  if (!isValidCategory(category)) {
    return [];
  }

  return [...getSystemFoods(), ...getUserFoods()]
    .filter((food) => food.category === category);
}

/**
 * Return all enabled foods available for one category.
 * @param {string} category Food category.
 * @returns {Array<Object>} Final available food items.
 */
function getFoods(category) {
  return mergeFoods(category)
    .filter((food) => food.enabled === true);
}

/**
 * Return enabled foods for backward-compatible callers.
 * @param {string} category Food category.
 * @returns {Array<Object>} Final available food items.
 */
function getAvailableFoods(category) {
  return getFoods(category);
}

module.exports = {
  getSystemFoods,
  getUserFoods,
  createUserFood,
  addUserFood,
  updateUserFood,
  setUserFoodEnabled,
  removeUserFood,
  mergeFoods,
  getFoods,
  getAvailableFoods
};
