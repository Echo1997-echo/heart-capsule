const { getEmotions } = require('../../utils/emotion.js')

Component({
  properties: {
    selected: {
      type: String,
      value: ''
    },
    size: {
      type: String,
      value: 'normal'
    }
  },

  data: {
    emotions: []
  },

  lifetimes: {
    attached() {
      this.setData({
        emotions: getEmotions()
      })
    }
  },

  methods: {
    onSelect(e) {
      const key = e.currentTarget.dataset.key
      this.triggerEvent('select', { key })
      wx.vibrateShort && wx.vibrateShort({ type: 'light' })
    }
  }
})
