const storage = require('./storage');

const THEME_PREFERENCES = Object.freeze({
  SYSTEM: 'system',
  LIGHT: 'light',
  DARK: 'dark'
});

const VALID_PREFERENCES = Object.freeze([
  THEME_PREFERENCES.SYSTEM,
  THEME_PREFERENCES.LIGHT,
  THEME_PREFERENCES.DARK
]);

let systemTheme = THEME_PREFERENCES.LIGHT;
let systemWatcherBound = false;
const listeners = [];

function isTheme(value) {
  return value === THEME_PREFERENCES.LIGHT || value === THEME_PREFERENCES.DARK;
}

function readSystemTheme() {
  try {
    const systemInfo = wx.getSystemInfoSync();

    if (isTheme(systemInfo && systemInfo.theme)) {
      return systemInfo.theme;
    }
  } catch (error) {
    // Older base libraries may not expose system theme information.
  }

  return systemTheme;
}

function notifyThemeChange() {
  const theme = getCurrentTheme();

  listeners.slice().forEach((listener) => listener(theme));
}

/**
 * Read the user's theme preference.
 * @returns {'system'|'light'|'dark'} Stored preference, defaulting to system.
 */
function getThemePreference() {
  const preference = storage.get(storage.STORAGE_KEYS.THEME_PREFERENCE, THEME_PREFERENCES.SYSTEM);

  return VALID_PREFERENCES.indexOf(preference) !== -1
    ? preference
    : THEME_PREFERENCES.SYSTEM;
}

/**
 * Persist and apply the user's theme preference.
 * @param {'system'|'light'|'dark'} preference Theme preference.
 * @returns {'system'|'light'|'dark'} Applied preference.
 */
function setThemePreference(preference) {
  if (VALID_PREFERENCES.indexOf(preference) === -1) {
    throw new Error(`Unsupported theme preference: ${preference}`);
  }

  storage.set(storage.STORAGE_KEYS.THEME_PREFERENCE, preference);
  notifyThemeChange();

  return preference;
}

/**
 * Resolve the effective theme after applying system or manual preference.
 * @returns {'light'|'dark'} Effective theme.
 */
function getCurrentTheme() {
  const preference = getThemePreference();

  if (preference === THEME_PREFERENCES.SYSTEM) {
    systemTheme = readSystemTheme();
    return systemTheme;
  }

  return preference;
}

/**
 * Subscribe to effective theme changes.
 * @param {Function} listener Theme change listener.
 * @returns {Function} Unsubscribe function.
 */
function subscribe(listener) {
  if (typeof listener !== 'function') {
    return () => {};
  }

  listeners.push(listener);

  return () => {
    const index = listeners.indexOf(listener);

    if (index !== -1) {
      listeners.splice(index, 1);
    }
  };
}

/**
 * Listen for WeChat system theme changes.
 * @returns {void}
 */
function watchSystemTheme() {
  systemTheme = readSystemTheme();

  if (systemWatcherBound || typeof wx.onThemeChange !== 'function') {
    return;
  }

  wx.onThemeChange((event) => {
    if (!isTheme(event && event.theme)) {
      return;
    }

    systemTheme = event.theme;

    if (getThemePreference() === THEME_PREFERENCES.SYSTEM) {
      notifyThemeChange();
    }
  });
  systemWatcherBound = true;
}

module.exports = {
  THEME_PREFERENCES,
  getThemePreference,
  setThemePreference,
  getCurrentTheme,
  watchSystemTheme,
  subscribe
};
