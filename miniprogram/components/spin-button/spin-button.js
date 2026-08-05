Component({
  properties: {
    loading: {
      type: Boolean,
      value: false
    }
  },

  methods: {
    /**
     * Emit the request to start a Spin operation.
     * @returns {void}
     */
    onTap() {
      if (this.data.loading) {
        return;
      }

      this.triggerEvent('start');
    }
  }
});
