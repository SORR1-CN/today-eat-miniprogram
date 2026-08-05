const MOTION_CONFIG = require('../../utils/motionConfig');

Component({
  properties: {
    result: {
      type: Object,
      value: null
    },
    isCombo: {
      type: Boolean,
      value: false
    },
    eyebrow: {
      type: String,
      value: '今天就吃'
    },
    confirmed: {
      type: Boolean,
      value: false
    }
  },

  data: {
    revealDuration: MOTION_CONFIG.resultReveal.duration,
    revealTiming: MOTION_CONFIG.resultReveal.easing,
    revealOffset: MOTION_CONFIG.resultReveal.offset
  },

  methods: {
    /**
     * Emit the request to randomize again.
     * @returns {void}
     */
    onRetryTap() {
      this.triggerEvent('retry');
    },

    /**
     * Emit the request to confirm the displayed result.
     * @returns {void}
     */
    onConfirmTap() {
      if (this.data.confirmed) {
        return;
      }

      this.triggerEvent('confirm');
    }
  }
});
