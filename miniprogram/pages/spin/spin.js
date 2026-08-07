const menuService = require('../../utils/menuService');
const historyService = require('../../utils/historyService');
const themeService = require('../../utils/themeService');
const navigationBar = require('../../utils/navigationBar');
const soundService = require('../../utils/soundService');
const { randomByCategory } = require('../../utils/random');
const MOTION_CONFIG = require('../../utils/motionConfig');
const motionDebug = require('../../utils/motionDebug');

const SPIN_CATEGORIES = ['meal', 'drink', 'snack', 'combo'];
const CATEGORY_LABELS = {
  meal: '正餐吃点啥',
  drink: '喝点什么',
  snack: '来点零嘴',
  combo: '今天吃啥'
};
const RESULT_EYEBROWS = {
  meal: '今天就吃',
  drink: '今晚喝点',
  snack: '今天来点',
  combo: '今晚安排'
};
const EMPTY_MESSAGE = '当前分类暂无可用食物，请先添加菜单。';
const COMBO_WHEEL_KEYS = ['meals', 'drinks', 'snacks'];

const SPIN_STATUS = Object.freeze({
  PREPARING: 'Preparing',
  IDLE: 'Idle',
  SPINNING: 'Spinning',
  RESULT: 'Result',
  EMPTY: 'Empty',
  ERROR: 'Error'
});

function isValidSpinCategory(category) {
  return SPIN_CATEGORIES.indexOf(category) !== -1;
}

/**
 * Calculate a future Wheel target angle without reading page or component state.
 * @param {number} candidateCount Number of candidate sectors.
 * @param {number} selectedIndex Selected candidate index.
 * @returns {number} Target angle in degrees, or 0 for invalid input.
 */
function calculateTargetAngle(candidateCount, selectedIndex) {
  if (!Number.isInteger(candidateCount) || candidateCount <= 0) {
    return 0;
  }

  if (!Number.isInteger(selectedIndex) || selectedIndex < 0 || selectedIndex >= candidateCount) {
    return 0;
  }

  return (360 / candidateCount) * selectedIndex;
}

Page({
  data: {
    theme: 'light',
    category: '',
    categoryLabel: '',
    resultEyebrow: '今天就吃',
    status: SPIN_STATUS.PREPARING,
    foods: [],
    wheelFoods: [],
    wheelSelectedIndex: -1,
    wheelTargetAngle: 0,
    wheelVisualState: SPIN_STATUS.PREPARING,
    wheelDuration: MOTION_CONFIG.wheel.duration,
    comboCandidatePools: null,
    comboSelectedIndices: {
      meals: -1,
      drinks: -1,
      snacks: -1
    },
    comboTargetAngles: {
      meals: 0,
      drinks: 0,
      snacks: 0
    },
    comboCompletedWheels: {
      meals: false,
      drinks: false,
      snacks: false
    },
    comboVisualStates: {
      meals: 'Idle',
      drinks: 'Idle',
      snacks: 'Idle'
    },
    result: null,
    livePreviewName: '—',
    comboLivePreviewNames: {
      meals: '—',
      drinks: '—',
      snacks: '—'
    },
    livePreviewLocked: false,
    confirmedResult: null,
    confirmed: false,
    isCombo: false,
    isBusy: true,
    errorMessage: '',
    emptyMessage: EMPTY_MESSAGE
  },

  /**
   * Prepare the Spin page from the incoming category query.
   * @param {Object} options Page query parameters.
   * @returns {void}
   */
  onLoad(options) {
    const category = options && options.category;

    if (!isValidSpinCategory(category)) {
      this.setError('当前随机分类无效，请返回首页重新选择。');
      return;
    }

    this.setData({
      category,
      categoryLabel: CATEGORY_LABELS[category],
      resultEyebrow: RESULT_EYEBROWS[category],
      isCombo: category === 'combo'
    });
    this.prepareFoods();
  },

  /**
   * Refresh the menu after returning to Spin from another page.
   * @returns {void}
   */
  onShow() {
    const theme = themeService.getCurrentTheme();

    navigationBar.applyNavigationBarTheme(theme);
    this.setData({ theme });

    if (!this._hasShownOnce) {
      this._hasShownOnce = true;
      return;
    }

    if (!this.data.category || this.data.status === SPIN_STATUS.SPINNING) {
      return;
    }

    this.prepareFoods();
  },

  /**
   * Cancel pending Combo stagger callbacks when the page leaves.
   * @returns {void}
   */
  onUnload() {
    motionDebug.log('page.unload', {
      visualState: this.data.wheelVisualState,
      comboVisualStates: this.data.comboVisualStates
    });
    this.clearComboStaggerTimers();
  },

  /**
   * Read and validate the final available foods for the current category.
   * @returns {void}
   */
  prepareFoods() {
    this.clearComboStaggerTimers();
    this.setData({
      status: SPIN_STATUS.PREPARING,
      wheelVisualState: SPIN_STATUS.PREPARING,
      isBusy: true,
      result: null,
      livePreviewName: '—',
      comboLivePreviewNames: {
        meals: '—',
        drinks: '—',
        snacks: '—'
      },
      livePreviewLocked: false,
      confirmedResult: null,
      confirmed: false,
      wheelSelectedIndex: -1,
      wheelTargetAngle: 0,
      comboCandidatePools: null,
      comboSelectedIndices: {
        meals: -1,
        drinks: -1,
        snacks: -1
      },
      comboTargetAngles: {
        meals: 0,
        drinks: 0,
        snacks: 0
      },
      comboCompletedWheels: {
        meals: false,
        drinks: false,
        snacks: false
      },
      comboVisualStates: {
        meals: 'Idle',
        drinks: 'Idle',
        snacks: 'Idle'
      },
      errorMessage: ''
    });

    try {
      if (this.data.isCombo) {
        this.prepareComboFoods();
        return;
      }

      const foods = menuService.getFoods(this.data.category);

      if (!foods.length) {
        this.setEmpty();
        return;
      }

      this.setData({
        foods,
        wheelFoods: this.buildCandidatePool(foods),
        wheelVisualState: 'Idle',
        wheelSelectedIndex: -1,
        wheelTargetAngle: 0,
        comboCandidatePools: null,
        comboSelectedIndices: {
          meals: -1,
          drinks: -1,
          snacks: -1
        },
        comboTargetAngles: {
          meals: 0,
          drinks: 0,
          snacks: 0
        },
        comboCompletedWheels: {
          meals: false,
          drinks: false,
          snacks: false
        },
        comboVisualStates: {
          meals: 'Idle',
          drinks: 'Idle',
          snacks: 'Idle'
        },
        status: SPIN_STATUS.IDLE,
        isBusy: false
      });
    } catch (error) {
      this.setError('菜单暂时无法读取，请稍后重试。');
    }
  },

  /**
   * Read the three category pools required by combo mode.
   * @returns {void}
   */
  prepareComboFoods() {
    const availableFoods = {
      meals: menuService.getFoods('meal'),
      drinks: menuService.getFoods('drink'),
      snacks: menuService.getFoods('snack')
    };

    if (!availableFoods.meals.length || !availableFoods.drinks.length || !availableFoods.snacks.length) {
      this.setEmpty();
      return;
    }

    const comboCandidatePools = {
      meals: this.buildCandidatePool(availableFoods.meals),
      drinks: this.buildCandidatePool(availableFoods.drinks),
      snacks: this.buildCandidatePool(availableFoods.snacks)
    };

    this.setData({
      foods: [],
      wheelFoods: [],
      wheelSelectedIndex: -1,
      wheelTargetAngle: 0,
      wheelVisualState: 'Idle',
      comboCandidatePools,
      comboSelectedIndices: {
        meals: -1,
        drinks: -1,
        snacks: -1
      },
      comboTargetAngles: {
        meals: 0,
        drinks: 0,
        snacks: 0
      },
      comboCompletedWheels: {
        meals: false,
        drinks: false,
        snacks: false
      },
      comboVisualStates: {
        meals: 'Idle',
        drinks: 'Idle',
        snacks: 'Idle'
      },
      status: SPIN_STATUS.IDLE,
      isBusy: false
    });
  },

  /**
   * Build the complete, de-duplicated Wheel input pool.
   * @param {Array<Object>} foods Available foods for visual display.
   * @returns {Array<Object>} Dynamic Wheel candidates for every available food.
   */
  buildCandidatePool(foods) {
    if (!Array.isArray(foods)) {
      return [];
    }

    const seenIds = new Set();
    const uniqueFoods = foods.filter((food) => {
      if (!food || typeof food !== 'object') {
        return false;
      }

      const identity = food.id || `${food.category || ''}:${food.name || ''}`;

      if (seenIds.has(identity)) {
        return false;
      }

      seenIds.add(identity);
      return true;
    });

    return uniqueFoods;
  },

  /**
   * Find a result inside the candidate pool used for the current Wheel.
   * @param {Array<Object>} candidatePool Current Wheel candidate pool.
   * @param {Object|null} result Random result to locate.
   * @returns {number} Result index, or -1 when it is not in the pool.
   */
  findCandidateIndex(candidatePool, result) {
    if (!Array.isArray(candidatePool) || !result) {
      return -1;
    }

    return candidatePool.findIndex((food) => {
      if (result.id && food.id) {
        return food.id === result.id;
      }

      return food === result;
    });
  },

  calculateTargetAngle,

  /**
   * Start one random result without starting wheel animation.
   * @returns {void}
   */
  onStartSpin() {
    if (this.data.status !== SPIN_STATUS.IDLE || this.data.isBusy) {
      return;
    }

    try {
      if (this.data.isCombo) {
        const candidatePools = this.data.comboCandidatePools;
        const result = {
          meal: randomByCategory(candidatePools.meals),
          drink: randomByCategory(candidatePools.drinks),
          snack: randomByCategory(candidatePools.snacks)
        };
        const selectedIndices = {
          meals: this.findCandidateIndex(candidatePools.meals, result.meal),
          drinks: this.findCandidateIndex(candidatePools.drinks, result.drink),
          snacks: this.findCandidateIndex(candidatePools.snacks, result.snack)
        };

        if (selectedIndices.meals < 0 || selectedIndices.drinks < 0 || selectedIndices.snacks < 0) {
          throw new Error('Combo result is not in its candidate pool.');
        }

        this.setData({
          result,
          comboSelectedIndices: selectedIndices,
          comboTargetAngles: {
            meals: calculateTargetAngle(candidatePools.meals.length, selectedIndices.meals),
            drinks: calculateTargetAngle(candidatePools.drinks.length, selectedIndices.drinks),
            snacks: calculateTargetAngle(candidatePools.snacks.length, selectedIndices.snacks)
          },
          comboCompletedWheels: {
            meals: false,
            drinks: false,
            snacks: false
          },
          comboVisualStates: {
            meals: 'Idle',
            drinks: 'Idle',
            snacks: 'Idle'
          },
          status: SPIN_STATUS.SPINNING,
          wheelVisualState: 'Spinning',
          isBusy: true,
          livePreviewName: '—',
          comboLivePreviewNames: {
            meals: '—',
            drinks: '—',
            snacks: '—'
          },
          livePreviewLocked: false,
          confirmedResult: null,
          confirmed: false,
          wheelTargetAngle: 0,
          wheelSelectedIndex: -1
        });
        this.startComboMotion();
        return;
      }

      const result = randomByCategory(this.data.wheelFoods);
      const selectedIndex = this.findCandidateIndex(this.data.wheelFoods, result);

      if (!result || selectedIndex < 0) {
        this.setEmpty();
        return;
      }

      this.setData({
        result,
        wheelSelectedIndex: selectedIndex,
        wheelTargetAngle: calculateTargetAngle(this.data.wheelFoods.length, selectedIndex),
        status: SPIN_STATUS.SPINNING,
        wheelVisualState: 'Spinning',
        isBusy: true,
        livePreviewName: '—',
        comboLivePreviewNames: {
          meals: '—',
          drinks: '—',
          snacks: '—'
        },
        livePreviewLocked: false,
        confirmedResult: null,
        confirmed: false,
        comboCompletedWheels: {
          meals: false,
          drinks: false,
          snacks: false
        }
      });
    } catch (error) {
      this.setError('随机结果生成失败，请重试。');
    }
  },

  /**
   * Complete the current spin after its Wheel animation has ended.
   * @returns {void}
   */
  finishSpin() {
    if (this.data.status !== SPIN_STATUS.SPINNING) {
      return;
    }

    const result = this.data.result;
    const comboLivePreviewNames = this.data.isCombo
      ? {
        meals: result.meal.name,
        drinks: result.drink.name,
        snacks: result.snack.name
      }
      : this.data.comboLivePreviewNames;

    this.setData({
      wheelVisualState: 'Result',
      comboVisualStates: {
        meals: 'Result',
        drinks: 'Result',
        snacks: 'Result'
      },
      status: SPIN_STATUS.RESULT,
      isBusy: false,
      livePreviewName: this.data.isCombo ? this.data.livePreviewName : result.name,
      comboLivePreviewNames,
      livePreviewLocked: true
    });
  },

  /**
   * Handle the single-category Wheel completion event.
   * @param {Object} event Wheel completion event.
   * @returns {void}
   */
  onWheelComplete(event) {
    if (this.data.isCombo || this.data.status !== SPIN_STATUS.SPINNING) {
      return;
    }

    const selectedIndex = event && event.detail && event.detail.selectedIndex;

    if (selectedIndex !== this.data.wheelSelectedIndex) {
      this.setError('转盘结果校验失败，请重试。');
      return;
    }

    this.finishSpin();
  },

  /**
   * Move the Wheel visual state into the existing stopping phase.
   * @returns {void}
   */
  onWheelStopping() {
    if (this.data.isCombo || this.data.status !== SPIN_STATUS.SPINNING || this.data.wheelVisualState === 'Stopping') {
      return;
    }

    this.setData({ wheelVisualState: 'Stopping' });
  },

  /**
   * Update the single-category live preview from the Wheel Pointer position.
   * @param {Object} event Wheel preview event.
   * @returns {void}
   */
  onWheelPreview(event) {
    if (this.data.isCombo || this.data.status !== SPIN_STATUS.SPINNING || this.data.livePreviewLocked) {
      return;
    }

    const index = event && event.detail && event.detail.index;
    const food = Number.isInteger(index) ? this.data.wheelFoods[index] : null;

    this.setData({ livePreviewName: food && food.name ? food.name : '—' });
  },

  /**
   * Play one tactile tick when the fixed Pointer enters a new sector.
   * @returns {void}
   */
  onWheelSectorChange() {
    if (!this.data.isCombo && this.data.status === SPIN_STATUS.SPINNING) {
      soundService.playTick();
    }
  },

  /**
   * Update a combo live preview from one Wheel Pointer position.
   * @param {string} wheelKey Combo Wheel key.
   * @param {Object} event Wheel preview event.
   * @returns {void}
   */
  onComboWheelPreview(wheelKey, event) {
    if (!this.data.isCombo || this.data.status !== SPIN_STATUS.SPINNING || this.data.livePreviewLocked) {
      return;
    }

    const candidatePools = this.data.comboCandidatePools || {};
    const index = event && event.detail && event.detail.index;
    const pool = candidatePools[wheelKey] || [];
    const food = Number.isInteger(index) ? pool[index] : null;

    this.setData({
      [`comboLivePreviewNames.${wheelKey}`]: food && food.name ? food.name : '—'
    });
  },

  /**
   * Handle meal Wheel live preview updates.
   * @param {Object} event Wheel preview event.
   * @returns {void}
   */
  onMealWheelPreview(event) {
    this.onComboWheelPreview('meals', event);
  },

  /**
   * Meal is the sole sound source for Combo Wheel motion.
   * @returns {void}
   */
  onMealWheelSectorChange() {
    if (this.data.isCombo && this.data.status === SPIN_STATUS.SPINNING) {
      soundService.playTick();
    }
  },

  /**
   * Handle drink Wheel live preview updates.
   * @param {Object} event Wheel preview event.
   * @returns {void}
   */
  onDrinkWheelPreview(event) {
    this.onComboWheelPreview('drinks', event);
  },

  /**
   * Handle snack Wheel live preview updates.
   * @param {Object} event Wheel preview event.
   * @returns {void}
   */
  onSnackWheelPreview(event) {
    this.onComboWheelPreview('snacks', event);
  },

  /**
   * Start Combo Wheels with the configured stagger interval.
   * @returns {void}
   */
  startComboMotion() {
    this.clearComboStaggerTimers();

    if (this.data.status !== SPIN_STATUS.SPINNING) {
      return;
    }

    this.setData({ 'comboVisualStates.meals': 'Spinning' });

    motionDebug.log('combo.stagger.schedule', {
      order: [
        { wheel: 'meals', delay: 0 },
        { wheel: 'drinks', delay: MOTION_CONFIG.combo.stagger },
        { wheel: 'snacks', delay: MOTION_CONFIG.combo.stagger * 2 }
      ],
      duration: this.data.wheelDuration
    });

    const startWheel = (wheelKey, delay) => {
      const timer = setTimeout(() => {
        if (this.data.status === SPIN_STATUS.SPINNING) {
          this.setData({ [`comboVisualStates.${wheelKey}`]: 'Spinning' });
        }
      }, delay);

      this._comboStaggerTimers.push(timer);
    };

    COMBO_WHEEL_KEYS.slice(1).forEach((wheelKey, index) => {
      startWheel(wheelKey, MOTION_CONFIG.combo.stagger * (index + 1));
    });
  },

  /**
   * Clear pending Combo stagger timers before starting or leaving a run.
   * @returns {void}
   */
  clearComboStaggerTimers() {
    if (!Array.isArray(this._comboStaggerTimers)) {
      this._comboStaggerTimers = [];
      return;
    }

    this._comboStaggerTimers.forEach((timer) => clearTimeout(timer));
    this._comboStaggerTimers = [];
  },

  /**
   * Move one Combo Wheel into the existing stopping visual state.
   * @param {string} wheelKey Combo Wheel key.
   * @returns {void}
   */
  onComboWheelStopping(wheelKey) {
    if (!this.data.isCombo || this.data.status !== SPIN_STATUS.SPINNING) {
      return;
    }

    this.setData({ [`comboVisualStates.${wheelKey}`]: 'Stopping' });
  },

  /**
   * Handle meal Wheel stopping.
   * @returns {void}
   */
  onMealWheelStopping() {
    this.onComboWheelStopping('meals');
  },

  /**
   * Handle drink Wheel stopping.
   * @returns {void}
   */
  onDrinkWheelStopping() {
    this.onComboWheelStopping('drinks');
  },

  /**
   * Handle snack Wheel stopping.
   * @returns {void}
   */
  onSnackWheelStopping() {
    this.onComboWheelStopping('snacks');
  },

  /**
   * Handle meal Wheel completion in combo mode.
   * @returns {void}
   */
  onMealWheelComplete(event) {
    this.onComboWheelComplete('meals', event);
  },

  /**
   * Handle drink Wheel completion in combo mode.
   * @returns {void}
   */
  onDrinkWheelComplete(event) {
    this.onComboWheelComplete('drinks', event);
  },

  /**
   * Handle snack Wheel completion in combo mode.
   * @returns {void}
   */
  onSnackWheelComplete(event) {
    this.onComboWheelComplete('snacks', event);
  },

  /**
   * Collect independent Wheel completions before revealing a combo result.
   * @param {string} wheelKey Completed combo Wheel key.
   * @param {Object} event Wheel completion event.
   * @returns {void}
   */
  onComboWheelComplete(wheelKey, event) {
    if (!this.data.isCombo || this.data.status !== SPIN_STATUS.SPINNING) {
      return;
    }

    const selectedIndex = event && event.detail && event.detail.selectedIndex;

    if (selectedIndex !== this.data.comboSelectedIndices[wheelKey]) {
      this.setError('转盘结果校验失败，请重试。');
      return;
    }

    const completedWheels = {
      ...this.data.comboCompletedWheels,
      [wheelKey]: true
    };

    if (completedWheels.meals && completedWheels.drinks && completedWheels.snacks) {
      this.finishSpin();
      return;
    }

    this.setData({ comboCompletedWheels: completedWheels });
  },

  /**
   * Prepare another random result without confirming the current result.
   * @returns {void}
   */
  onSpinAgain() {
    if (this.data.status !== SPIN_STATUS.RESULT) {
      return;
    }

    this.prepareFoods();
  },

  /**
   * Retry the current page preparation after an error.
   * @returns {void}
   */
  onRetry() {
    if (!isValidSpinCategory(this.data.category)) {
      this.setError('当前随机分类无效，请返回首页重新选择。');
      return;
    }

    this.prepareFoods();
  },

  /**
   * Confirm the current result and persist its immutable History snapshot.
   * @returns {void}
   */
  onConfirm() {
    if (this.data.status !== SPIN_STATUS.RESULT || !this.data.result || this.data.confirmedResult) {
      return;
    }

    try {
      historyService.addHistory({
        type: this.data.isCombo ? 'combo' : 'single',
        result: this.data.result
      });
      this.setData({
        confirmedResult: this.data.result,
        confirmed: true
      });
    } catch (error) {
      wx.showToast({ title: '历史记录保存失败', icon: 'none' });
    }
  },

  /**
   * Set the page to the empty state.
   * @returns {void}
   */
  setEmpty() {
    this.setData({
      status: SPIN_STATUS.EMPTY,
      wheelVisualState: 'Idle',
      isBusy: false,
      foods: [],
      wheelFoods: [],
      wheelSelectedIndex: -1,
      wheelTargetAngle: 0,
      comboCandidatePools: null,
      comboSelectedIndices: {
        meals: -1,
        drinks: -1,
        snacks: -1
      },
      comboTargetAngles: {
        meals: 0,
        drinks: 0,
        snacks: 0
      },
      comboCompletedWheels: {
        meals: false,
        drinks: false,
        snacks: false
      },
      comboVisualStates: {
        meals: 'Idle',
        drinks: 'Idle',
        snacks: 'Idle'
      },
      result: null,
      livePreviewName: '—',
      comboLivePreviewNames: {
        meals: '—',
        drinks: '—',
        snacks: '—'
      },
      livePreviewLocked: false,
      confirmedResult: null,
      confirmed: false
    });
  },

  /**
   * Set the page to the error state with a user-facing message.
   * @param {string} message Error message safe for display.
   * @returns {void}
   */
  setError(message) {
    this.setData({
      status: SPIN_STATUS.ERROR,
      wheelVisualState: 'Idle',
      isBusy: false,
      wheelFoods: [],
      wheelSelectedIndex: -1,
      wheelTargetAngle: 0,
      comboCandidatePools: null,
      comboSelectedIndices: {
        meals: -1,
        drinks: -1,
        snacks: -1
      },
      comboTargetAngles: {
        meals: 0,
        drinks: 0,
        snacks: 0
      },
      comboCompletedWheels: {
        meals: false,
        drinks: false,
        snacks: false
      },
      comboVisualStates: {
        meals: 'Idle',
        drinks: 'Idle',
        snacks: 'Idle'
      },
      errorMessage: message,
      result: null,
      livePreviewName: '—',
      comboLivePreviewNames: {
        meals: '—',
        drinks: '—',
        snacks: '—'
      },
      livePreviewLocked: false,
      confirmedResult: null,
      confirmed: false
    });
  }
});
