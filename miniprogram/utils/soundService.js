const storage = require('./storage');

const SOUND_SETTING_KEY = 'soundEnabled';
const TICK_SOURCE = '/assets/audio/wheel-tick.wav';
const MIN_TICK_INTERVAL = 20;
const REALTIME_TICK_ENABLED = false;

let soundEnabled = null;
let tickAudio = null;
let lastTickAt = 0;

function readSettings() {
  const settings = storage.get(storage.STORAGE_KEYS.SETTINGS, {});

  return settings && typeof settings === 'object' && !Array.isArray(settings)
    ? settings
    : {};
}

function getSoundEnabled() {
  if (soundEnabled === null) {
    const settings = readSettings();
    soundEnabled = settings[SOUND_SETTING_KEY] !== false;
  }

  return soundEnabled;
}

function setSoundEnabled(enabled) {
  const nextValue = enabled !== false;
  const settings = readSettings();

  settings[SOUND_SETTING_KEY] = nextValue;
  storage.set(storage.STORAGE_KEYS.SETTINGS, settings);
  soundEnabled = nextValue;

  if (!nextValue && tickAudio) {
    tickAudio.stop();
  }

  return nextValue;
}

function isRealtimeTickEnabled() {
  return REALTIME_TICK_ENABLED;
}

function createTickAudio() {
  if (tickAudio || typeof wx.createInnerAudioContext !== 'function') {
    return tickAudio;
  }

  const audio = wx.createInnerAudioContext();
  audio.src = TICK_SOURCE;
  audio.volume = 0.34;
  audio.obeyMuteSwitch = true;
  audio.onError(() => {
    tickAudio = null;
  });
  tickAudio = audio;

  return tickAudio;
}

function playTick() {
  if (!REALTIME_TICK_ENABLED || !getSoundEnabled()) {
    return false;
  }

  const now = Date.now();

  if (now - lastTickAt < MIN_TICK_INTERVAL) {
    return false;
  }

  const audio = createTickAudio();

  if (!audio) {
    return false;
  }

  lastTickAt = now;

  try {
    audio.stop();
    audio.seek(0);
    audio.play();
    return true;
  } catch (error) {
    return false;
  }
}

module.exports = {
  isRealtimeTickEnabled,
  getSoundEnabled,
  setSoundEnabled,
  playTick
};
