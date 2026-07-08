Component({
  data: {
    selected: 0,
    list: [
      {
        pagePath: "/pages/index/index",
        text: "心声",
        emoji: "💭"
      },
      {
        pagePath: "/pages/capsule/capsule",
        text: "胶囊",
        emoji: "📦"
      },
      {
        pagePath: "/pages/anniversary/anniversary",
        text: "纪念日",
        emoji: "🎂"
      },
      {
        pagePath: "/pages/profile/profile",
        text: "我的",
        emoji: "👤"
      }
    ]
  },

  methods: {
    switchTab(e) {
      const data = e.currentTarget.dataset
      const url = data.path
      
      wx.switchTab({ url })
      
      this.setData({
        selected: data.index
      })
    }
  }
})
