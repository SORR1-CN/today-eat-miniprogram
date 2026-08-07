const menuService = require('../../utils/menuService');
const themeService = require('../../utils/themeService');
const navigationBar = require('../../utils/navigationBar');

const CATEGORIES = [
  { key: 'meal', label: '正餐' },
  { key: 'drink', label: '饮品' },
  { key: 'snack', label: '零食' }
];

const CATEGORY_LABELS = {
  meal: '正餐',
  drink: '饮品',
  snack: '零食'
};

/**
 * Return a category label for the management list.
 * @param {string} category Food category.
 * @returns {string} Display category label.
 */
function getCategoryLabel(category) {
  return CATEGORY_LABELS[category] || category;
}

Page({
  data: {
    theme: 'light',
    categories: CATEGORIES,
    category: 'meal',
    foods: [],
    showForm: false,
    editingId: '',
    formTitle: '添加食物',
    formName: '',
    formCategory: 'meal',
    formEnabled: true
  },

  /**
   * Prepare the initial management category.
   * @returns {void}
   */
  onLoad() {
    this.loadFoods();
  },

  /**
   * Refresh the list when returning to the page.
   * @returns {void}
   */
  onShow() {
    const theme = themeService.getCurrentTheme();

    navigationBar.applyNavigationBarTheme(theme);
    this.setData({ theme });
    this.loadFoods();
  },

  /**
   * Read system and user foods for the selected management category.
   * @returns {void}
   */
  loadFoods() {
    try {
      const foods = menuService.mergeFoods(this.data.category).map((food) => ({
        ...food,
        categoryLabel: getCategoryLabel(food.category),
        sourceLabel: food.source
      }));

      this.setData({ foods });
    } catch (error) {
      wx.showToast({ title: '菜单读取失败', icon: 'none' });
    }
  },

  /**
   * Switch the visible food category.
   * @param {Object} event Category tab event.
   * @returns {void}
   */
  onCategoryTap(event) {
    const category = event.currentTarget.dataset.category;

    if (!CATEGORY_LABELS[category] || category === this.data.category) {
      return;
    }

    this.setData({ category }, () => this.loadFoods());
  },

  /**
   * Open an empty form for adding a user food.
   * @returns {void}
   */
  onAddTap() {
    this.setData({
      showForm: true,
      editingId: '',
      formTitle: '添加食物',
      formName: '',
      formCategory: this.data.category,
      formEnabled: true
    });
  },

  /**
   * Open the edit form for a user-owned food.
   * @param {Object} event Food edit event.
   * @returns {void}
   */
  onEditTap(event) {
    const food = event.currentTarget.dataset.food;

    if (!food || food.source !== 'user') {
      return;
    }

    this.setData({
      showForm: true,
      editingId: food.id,
      formTitle: '编辑食物',
      formName: food.name,
      formCategory: food.category,
      formEnabled: food.enabled === true
    });
  },

  /**
   * Update the form name.
   * @param {Object} event Input event.
   * @returns {void}
   */
  onNameInput(event) {
    this.setData({ formName: event.detail.value });
  },

  /**
   * Update the form category.
   * @param {Object} event Category event.
   * @returns {void}
   */
  onFormCategoryTap(event) {
    const category = event.currentTarget.dataset.category;

    if (CATEGORY_LABELS[category]) {
      this.setData({ formCategory: category });
    }
  },

  /**
   * Update the form enabled state.
   * @param {Object} event Switch event.
   * @returns {void}
   */
  onEnabledChange(event) {
    this.setData({ formEnabled: event.detail.value === true });
  },

  /**
   * Persist the current add or edit form through menuService.
   * @returns {void}
   */
  onSaveTap() {
    const name = typeof this.data.formName === 'string' ? this.data.formName.trim() : '';

    if (!name) {
      wx.showToast({ title: '请输入食物名称', icon: 'none' });
      return;
    }

    try {
      if (this.data.editingId) {
        menuService.updateUserFood(this.data.editingId, {
          name,
          category: this.data.formCategory,
          enabled: this.data.formEnabled
        });
      } else {
        menuService.addUserFood({
          name,
          category: this.data.formCategory,
          enabled: this.data.formEnabled
        });
      }

      this.closeForm();
      this.loadFoods();
      wx.showToast({ title: '已保存', icon: 'success' });
    } catch (error) {
      wx.showToast({ title: '保存失败，请检查内容', icon: 'none' });
    }
  },

  /**
   * Close the add or edit form without changing menu data.
   * @returns {void}
   */
  closeForm() {
    this.setData({
      showForm: false,
      editingId: '',
      formName: '',
      formCategory: this.data.category,
      formEnabled: true
    });
  },

  /**
   * Delete a user-owned food after confirmation.
   * @param {Object} event Food delete event.
   * @returns {void}
   */
  onDeleteTap(event) {
    const food = event.currentTarget.dataset.food;

    if (!food || food.source !== 'user') {
      return;
    }

    wx.showModal({
      title: '删除食物',
      content: `确定删除“${food.name}”吗？`,
      success: (result) => {
        if (!result.confirm) {
          return;
        }

        menuService.removeUserFood(food.id);
        this.loadFoods();
        wx.showToast({ title: '已删除', icon: 'success' });
      }
    });
  }
});
