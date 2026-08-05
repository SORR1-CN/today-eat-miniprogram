const themeService = require('../../utils/themeService');

Page({
  data: {
    theme: 'light'
  },

  onShow() {
    this.setData({ theme: themeService.getCurrentTheme() });
  },

  onCategoryTap(event) {
    const { category } = event.currentTarget.dataset;

    this.triggerHapticFeedback();
    wx.navigateTo({
      url: `/pages/spin/spin?category=${category}`
    });
  },

  onMoreTap() {
    this.triggerHapticFeedback();
    wx.navigateTo({
      url: '/pages/more/more'
    });
  },

  triggerHapticFeedback() {
    wx.vibrateShort({
      type: 'light'
    });
  }
});
