const historyService = require('../../utils/historyService');
const themeService = require('../../utils/themeService');
const navigationBar = require('../../utils/navigationBar');

const RESULT_META = {
  meal: { label: '正餐', icon: '🍚' },
  drink: { label: '饮品', icon: '🥤' },
  snack: { label: '零食', icon: '🍪' }
};

function padNumber(value) {
  return value < 10 ? `0${value}` : String(value);
}

function formatTimestamp(timestamp) {
  const date = new Date(timestamp);

  if (Number.isNaN(date.getTime())) {
    return '时间未知';
  }

  return `${date.getFullYear()}-${padNumber(date.getMonth() + 1)}-${padNumber(date.getDate())} `
    + `${padNumber(date.getHours())}:${padNumber(date.getMinutes())}`;
}

function buildDisplayResults(item) {
  return ['meal', 'drink', 'snack']
    .filter((category) => item.result && item.result[category])
    .map((category) => ({
      key: category,
      name: item.result[category],
      ...RESULT_META[category]
    }));
}

Page({
  data: {
    theme: 'light',
    items: []
  },

  onShow() {
    const theme = themeService.getCurrentTheme();

    navigationBar.applyNavigationBarTheme(theme);
    this.setData({ theme });
    this.loadHistory();
  },

  loadHistory() {
    const items = historyService.getHistory().map((item) => ({
      ...item,
      typeLabel: item.type === 'combo' ? '套餐决定' : '单轮决定',
      timeLabel: formatTimestamp(item.timestamp),
      displayResults: buildDisplayResults(item)
    }));

    this.setData({ items });
  },

  onBackTap() {
    wx.navigateBack({
      delta: 1,
      fail: () => wx.reLaunch({ url: '/pages/home/home' })
    });
  },

  onHomeTap() {
    wx.reLaunch({ url: '/pages/home/home' });
  },

  onSpinTap() {
    wx.reLaunch({ url: '/pages/home/home' });
  },

  onDeleteTap(event) {
    const id = event.currentTarget.dataset.id;

    historyService.deleteHistory(id);
    this.loadHistory();
  },

  onClearTap() {
    wx.showModal({
      title: '清空历史记录',
      content: '确定清空全部历史记录吗？',
      success: (result) => {
        if (!result.confirm) {
          return;
        }

        historyService.clearHistory();
        this.loadHistory();
      }
    });
  }
});
