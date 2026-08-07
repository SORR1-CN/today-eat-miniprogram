const NAVIGATION_BAR_THEMES = Object.freeze({
  light: Object.freeze({
    frontColor: '#000000',
    backgroundColor: '#F2F4F3'
  }),
  dark: Object.freeze({
    frontColor: '#ffffff',
    backgroundColor: '#1C1C1E'
  })
});

function applyNavigationBarTheme(theme) {
  if (typeof wx === 'undefined' || typeof wx.setNavigationBarColor !== 'function') {
    return;
  }

  const colors = NAVIGATION_BAR_THEMES[theme] || NAVIGATION_BAR_THEMES.light;

  try {
    wx.setNavigationBarColor({
      frontColor: colors.frontColor,
      backgroundColor: colors.backgroundColor,
      animation: {
        duration: 180,
        timingFunc: 'easeIn'
      }
    });
  } catch (error) {
    // The static app.json color remains a safe fallback during AppService startup.
  }
}

module.exports = {
  applyNavigationBarTheme
};
