const MOTION_DEBUG = Object.freeze({
  enabled: false,
  allowRelease: false
});

/**
 * Check whether Motion debug output is allowed in the current environment.
 * @returns {boolean} Whether debug output may be emitted.
 */
function isDebugEnabled() {
  if (!MOTION_DEBUG.enabled) {
    return false;
  }

  if (typeof wx === 'undefined' || typeof wx.getAccountInfoSync !== 'function') {
    return false;
  }

  try {
    const accountInfo = wx.getAccountInfoSync();
    const envVersion = accountInfo
      && accountInfo.miniProgram
      && accountInfo.miniProgram.envVersion;

    return MOTION_DEBUG.allowRelease || envVersion !== 'release';
  } catch (error) {
    return false;
  }
}

/**
 * Emit one centralized Motion debug record when development debug is enabled.
 * @param {string} event Motion debug event name.
 * @param {Object} details Structured Motion details.
 * @returns {void}
 */
function log(event, details = {}) {
  if (!isDebugEnabled()) {
    return;
  }

  console.info('[MotionDebug]', event, details);
}

module.exports = {
  config: MOTION_DEBUG,
  log
};
