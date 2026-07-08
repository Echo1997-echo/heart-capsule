const app = getApp()
const api = require('../../utils/api.js')
const util = require('../../utils/util.js')

Page({
  data: {
    activeTab: 'all',
    list: [],
    page: 1,
    pageSize: 20,
    total: 0,
    hasMore: false,
    waitingCount: 0
  },

  onLoad() {
    this.loadList()
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({
        selected: 1
      })
    }
    this.loadList()
  },

  onPullDownRefresh() {
    this.loadList().then(() => {
      wx.stopPullDownRefresh()
    })
  },

  onReachBottom() {
    if (this.data.hasMore) {
      this.loadMore()
    }
  },

  switchTab(e) {
    const tab = e.currentTarget.dataset.tab
    this.setData({
      activeTab: tab,
      page: 1,
      list: []
    })
    this.loadList()
  },

  async loadList() {
    const userInfo = app.globalData.userInfo
    if (!userInfo || !userInfo.partnerId) {
      this.setData({
        list: [],
        total: 0,
        hasMore: false,
        waitingCount: 0
      })
      return
    }

    try {
      let status = this.data.activeTab === 'all' ? '' : this.data.activeTab
      
      const res = await api.capsule.getList({
        status,
        page: this.data.page,
        pageSize: this.data.pageSize
      })

      if (res.success) {
        const list = this.processList(res.list)
        const total = res.total || list.length
        const hasMore = this.data.page * this.data.pageSize < total

        this.setData({
          list: this.data.page === 1 ? list : [...this.data.list, ...list],
          total,
          hasMore
        })

        if (this.data.activeTab !== 'waiting') {
          this.loadWaitingCount()
        } else {
          this.setData({
            waitingCount: total
          })
        }
      }
    } catch (err) {
      console.error('加载胶囊列表失败:', err)
    }
  },

  async loadWaitingCount() {
    try {
      const res = await api.capsule.getList({
        status: 'waiting',
        pageSize: 100
      })
      if (res.success) {
        this.setData({
          waitingCount: res.total || res.list.length
        })
      }
    } catch (err) {
      console.error('加载待回答数量失败:', err)
    }
  },

  processList(list) {
    const userInfo = app.globalData.userInfo
    if (!userInfo || !userInfo._id) return list

    return list.map(item => {
      const isUser1 = item.user1Answer.userId === userInfo._id
      const myAnswer = isUser1 ? item.user1Answer : item.user2Answer
      const partnerAnswer = isUser1 ? item.user2Answer : item.user1Answer

      let statusText = ''
      
      if (item.status === 'unlocked') {
        statusText = '已解锁'
      } else if (myAnswer.answer && partnerAnswer.answer) {
        statusText = '等待解锁'
      } else if (myAnswer.answer) {
        statusText = '等TA回答'
      } else {
        statusText = '待回答'
      }

      return {
        ...item,
        statusText,
        levelText: util.getLevelText(item.topicLevel),
        capsuleTypeText: item.capsuleType === 'delayed' ? '延时胶囊' : '即时胶囊',
        createdAtText: util.formatRelativeTime(item.createdAt)
      }
    })
  },

  loadMore() {
    if (this.data.hasMore) {
      this.setData({
        page: this.data.page + 1
      })
      this.loadList()
    }
  },

  goToDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/capsule-detail/capsule-detail?capsuleId=${id}`
    })
  },

  goToHome() {
    wx.switchTab({
      url: '/pages/index/index'
    })
  }
})
