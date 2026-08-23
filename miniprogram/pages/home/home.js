const themeService = require('../../utils/themeService');

Page({
  data: {
    theme: 'light'
  },

  onShow() {
    this.setData({ theme: themeService.getCurrentTheme() });
  },

  onShareAppMessage() {
    return {
      title: '食盘由缘｜帮你快速决定今天吃什么',
      path: '/pages/home/home'
    };
  },

  onShareTimeline() {
    return {
      title: '食盘由缘｜帮你快速决定今天吃什么',
      query: ''
    };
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
