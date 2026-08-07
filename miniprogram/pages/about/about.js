const themeService = require('../../utils/themeService');
const navigationBar = require('../../utils/navigationBar');

const EMAIL = '2429231431@qq.com';

Page({
  data: {
    theme: 'light',
    email: EMAIL,
    featureItems: [
      '转一下，快速决定今天吃什么',
      '支持正餐、饮品、零食分类随机',
      '支持组合模式，一次决定完整搭配',
      '可以管理自己的菜单',
      '自动记录历史决定结果',
      '支持深色 / 浅色主题切换'
    ]
  },

  onShow() {
    const theme = themeService.getCurrentTheme();

    navigationBar.applyNavigationBarTheme(theme);
    this.setData({ theme });
  },

  onBackTap() {
    wx.navigateBack({
      delta: 1,
      fail: () => wx.reLaunch({ url: '/pages/more/more' })
    });
  },

  onHomeTap() {
    wx.reLaunch({ url: '/pages/home/home' });
  },

  onEmailTap() {
    // WeChat has no universal mail-client API; keep the address visible and offer a reliable fallback.
    wx.setClipboardData({
      data: EMAIL,
      success: () => {
        wx.showToast({ title: '邮箱已复制', icon: 'none' });
      },
      fail: () => {
        wx.showToast({ title: EMAIL, icon: 'none', duration: 2400 });
      }
    });
  }
});
