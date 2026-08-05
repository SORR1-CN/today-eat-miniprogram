const themeService = require('./utils/themeService');

App({
  data: {
    theme: 'light'
  },

  onLaunch() {
    this.data.theme = themeService.getCurrentTheme();
    themeService.watchSystemTheme();
    themeService.subscribe((theme) => {
      this.data.theme = theme;
      const pages = typeof getCurrentPages === 'function' ? getCurrentPages() : [];
      const currentPage = pages[pages.length - 1];

      if (currentPage && typeof currentPage.setData === 'function') {
        currentPage.setData({ theme });
      }
    });
  }
});
