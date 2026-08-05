const themeService = require('../../utils/themeService');
const soundService = require('../../utils/soundService');

const THEME_LABELS = {
  system: '跟随系统',
  light: '浅色模式',
  dark: '深色模式'
};
const THEME_OPTIONS = [
  { value: 'system', label: THEME_LABELS.system },
  { value: 'light', label: THEME_LABELS.light },
  { value: 'dark', label: THEME_LABELS.dark }
];

Page({
  data: {
    theme: 'light',
    themePreference: 'system',
    themePreferenceLabel: THEME_LABELS.system,
    themeOptions: THEME_OPTIONS,
    showThemeSelector: false,
    soundEnabled: true
  },

  onShow() {
    this.refreshTheme();
  },

  refreshTheme() {
    const themePreference = themeService.getThemePreference();

    this.setData({
      theme: themeService.getCurrentTheme(),
      themePreference,
      themePreferenceLabel: THEME_LABELS[themePreference],
      soundEnabled: soundService.getSoundEnabled()
    });
  },

  /**
   * Return to the Home entry page.
   * @returns {void}
   */
  onHomeTap() {
    wx.reLaunch({
      url: '/pages/home/home'
    });
  },

  onMoreItemTap(event) {
    const { route } = event.currentTarget.dataset;

    wx.vibrateShort({
      type: 'light'
    });
    wx.navigateTo({
      url: route
    });
  },

  onThemeTap() {
    this.setData({ showThemeSelector: !this.data.showThemeSelector });
  },

  onThemeOptionTap(event) {
    const preference = event.currentTarget.dataset.preference;

    if (!THEME_LABELS[preference]) {
      return;
    }

    themeService.setThemePreference(preference);
    this.setData({
      theme: themeService.getCurrentTheme(),
      themePreference: preference,
      themePreferenceLabel: THEME_LABELS[preference],
      showThemeSelector: false
    });
  },

  onSoundChange(event) {
    const soundEnabled = soundService.setSoundEnabled(Boolean(event.detail && event.detail.value));

    this.setData({ soundEnabled });
  }
});
