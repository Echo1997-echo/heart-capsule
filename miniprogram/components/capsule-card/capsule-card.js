const { getLevelText, formatRelativeTime } = require('../../utils/util.js')

Component({
  properties: {
    id: {
      type: String,
      value: ''
    },
    topic: {
      type: String,
      value: ''
    },
    level: {
      type: Number,
      value: 1
    },
    status: {
      type: String,
      value: 'waiting'
    },
    capsuleType: {
      type: String,
      value: 'instant'
    },
    time: {
      type: String,
      value: ''
    },
    statusText: {
      type: String,
      value: ''
    }
  },

  data: {
    levelText: '',
    typeText: '',
    timeText: '',
    statusIcon: ''
  },

  observers: {
    'level, capsuleType, time, status': function(level, capsuleType, time, status) {
      this.setData({
        levelText: getLevelText(level),
        typeText: capsuleType === 'delayed' ? '延时胶囊' : '即时胶囊',
        timeText: time ? formatRelativeTime(time) : '',
        statusIcon: this.getStatusIcon(status)
      })
    }
  },

  methods: {
    getStatusIcon(status) {
      const icons = {
        waiting: '📦',
        answered: '⏰',
        unlocked: '💝'
      }
      return icons[status] || '📦'
    },

    onTap() {
      this.triggerEvent('tap', { id: this.data.id })
    }
  }
})
