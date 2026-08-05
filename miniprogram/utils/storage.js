const STORAGE_KEYS = Object.freeze({
  HISTORY: 'history',
  USER_FOODS: 'userFoods',
  THEME_PREFERENCE: 'themePreference',
  SETTINGS: 'settings',
  VERSION: 'version'
});

/**
 * Read a value from the specified Storage Key.
 * @param {string} key Storage Key.
 * @param {*} defaultValue Value returned when the key does not exist.
 * @returns {*} Stored value or the default value.
 */
function get(key, defaultValue = null) {
  const value = wx.getStorageSync(key);
  return value === '' || typeof value === 'undefined' ? defaultValue : value;
}

/**
 * Read the persisted user food collection.
 * @returns {Array<Object>} Stored user food items, or an empty array.
 */
function getUserFoods() {
  const foods = get(STORAGE_KEYS.USER_FOODS, []);

  return Array.isArray(foods) ? foods : [];
}

/**
 * Read persisted History items.
 * @returns {Array<Object>} Stored History items, or an empty array.
 */
function getHistory() {
  const history = get(STORAGE_KEYS.HISTORY, []);

  return Array.isArray(history) ? history : [];
}

/**
 * Write a value to the specified Storage Key.
 * @param {string} key Storage Key.
 * @param {*} value Value to store.
 * @returns {*} The stored value.
 */
function set(key, value) {
  wx.setStorageSync(key, value);
  return value;
}

/**
 * Replace the persisted user food collection.
 * @param {Array<Object>} foods User food items to persist.
 * @returns {Array<Object>} The persisted user food items.
 */
function setUserFoods(foods) {
  const safeFoods = Array.isArray(foods) ? foods : [];

  return set(STORAGE_KEYS.USER_FOODS, safeFoods);
}

/**
 * Replace the persisted History collection.
 * @param {Array<Object>} history History items to persist.
 * @returns {Array<Object>} The persisted History items.
 */
function setHistory(history) {
  const safeHistory = Array.isArray(history) ? history : [];

  return set(STORAGE_KEYS.HISTORY, safeHistory);
}

/**
 * Remove one value from the specified Storage Key.
 * @param {string} key Storage Key.
 * @returns {void}
 */
function remove(key) {
  wx.removeStorageSync(key);
}

/**
 * Remove local history records only.
 * @returns {void}
 */
function clearHistory() {
  remove(STORAGE_KEYS.HISTORY);
}

/**
 * Remove user food records only.
 * @returns {void}
 */
function clearUserFoods() {
  remove(STORAGE_KEYS.USER_FOODS);
}

/**
 * Remove local settings only.
 * @returns {void}
 */
function clearSettings() {
  remove(STORAGE_KEYS.SETTINGS);
}

module.exports = {
  STORAGE_KEYS,
  get,
  getHistory,
  getUserFoods,
  set,
  setHistory,
  setUserFoods,
  remove,
  clearHistory,
  clearUserFoods,
  clearSettings
};
