const app = getApp()
const api = require('../../utils/api.js')
const util = require('../../utils/util.js')
const { getEmotions, getEmotionByKey, matchTopicByEmotion } = require('../../utils/emotion.js')
const topicsData = require('../../data/topics.json')

Page({
  data: {
    greetingText: '',
    partnerInfo: null,
    emotions: [],
    selectedEmotion: '',
    currentTopic: null,
    topicLevelClass: '',
    topicLevelText: '',
    topicTypeText: '',
    capsuleCount: 0,
    pendingCapsule: null
  },

  onLoad() {
    this.initData()
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({
        selected: 0
      })
    }
    this.checkLogin()
    this.loadPendingCapsule()
    this.loadCapsuleCount()
  },

  initData() {
    const emotions = getEmotions()
    this.setData({
      emotions,
      greetingText: this.getGreetingText()
    })
  },

  getGreetingText() {
    const hour = new Date().getHours()
    if (hour < 6) return '夜深了'
    if (hour < 12) return '早上好'
    if (hour < 14) return '中午好'
    if (hour < 18) return '下午好'
    return '晚上好'
  },

  checkLogin() {
    const userInfo = app.globalData.userInfo
    if (userInfo) {
      this.setData({
        partnerInfo: app.globalData.partnerInfo
      })
      this.loadPartnerInfo()
    } else {
      this.login()
    }
  },

  async login() {
    try {
      const res = await api.user.login()
      if (res.success && res.user) {
        app.setUserInfo(res.user)
        if (res.user.partnerId) {
          this.loadPartnerInfo()
        }
      }
    } catch (err) {
      console.error('登录失败:', err)
      util.showToast('登录失败，请重试')
    }
  },

  async loadPartnerInfo() {
    try {
      const res = await api.user.getPartnerInfo()
      if (res.success && res.partner) {
        app.setPartnerInfo(res.partner)
        this.setData({
          partnerInfo: res.partner
        })
      }
    } catch (err) {
      console.error('获取伴侣信息失败:', err)
    }
  },

  onSelectEmotion(e) {
    const key = e.currentTarget.dataset.key
    this.setData({
      selectedEmotion: key,
      currentTopic: null
    })
    this.matchTopic(key)
  },

  async matchTopic(emotion) {
    wx.vibrateShort && wx.vibrateShort({ type: 'light' })

    try {
      const res = await api.topic.matchTopic(emotion)
      if (res.success && res.topic) {
        const topic = res.topic
        this.setData({
          currentTopic: topic,
          topicLevelClass: util.getLevelClass(topic.level),
          topicLevelText: util.getLevelText(topic.level),
          topicTypeText: this.getTypeText(topic.type)
        })
      } else {
        this.matchTopicLocal(emotion)
      }
    } catch (err) {
      console.error('云端匹配失败，使用本地匹配:', err)
      this.matchTopicLocal(emotion)
    }
  },

  matchTopicLocal(emotion) {
    const topic = matchTopicByEmotion(topicsData, emotion)
    this.setData({
      currentTopic: topic,
      topicLevelClass: util.getLevelClass(topic.level),
      topicLevelText: util.getLevelText(topic.level),
      topicTypeText: this.getTypeText(topic.type)
    })
  },

  getTypeText(type) {
    const map = {
      daily: '日常',
      memory: '回忆',
      deep: '深度',
      relationship: '关系'
    }
    return map[type] || '日常'
  },

  onRefreshTopic() {
    if (this.data.selectedEmotion) {
      this.matchTopic(this.data.selectedEmotion)
    }
  },

  async onStartCapsule() {
    const userInfo = app.globalData.userInfo
    if (!userInfo || !userInfo.partnerId) {
      util.showToast('请先绑定伴侣')
      wx.navigateTo({
        url: '/pages/bind/bind'
      })
      return
    }

    if (!this.data.currentTopic) return

    const topic = this.data.currentTopic
    
    wx.showActionSheet({
      itemList: ['即时胶囊（回答后立即可见）', '延时胶囊（明天同一时间解锁）', '延时胶囊（一周后解锁）'],
      success: (res) => {
        let capsuleType = 'instant'
        let unlockAt = null

        if (res.tapIndex === 1) {
          capsuleType = 'delayed'
          const tomorrow = new Date()
          tomorrow.setDate(tomorrow.getDate() + 1)
          unlockAt = tomorrow.toISOString()
        } else if (res.tapIndex === 2) {
          capsuleType = 'delayed'
          const nextWeek = new Date()
          nextWeek.setDate(nextWeek.getDate() + 7)
          unlockAt = nextWeek.toISOString()
        }

        this.createCapsule(topic, capsuleType, unlockAt)
      }
    })
  },

  async createCapsule(topic, capsuleType, unlockAt) {
    try {
      util.showLoading('创建中...')
      const res = await api.capsule.create({
        topicId: topic._id || topic.id,
        topicContent: topic.content,
        topicLevel: topic.level,
        capsuleType,
        unlockAt
      })
      util.hideLoading()

      if (res.success) {
        wx.navigateTo({
          url: `/pages/topic/topic?capsuleId=${res.capsuleId}`
        })
      } else {
        util.showToast(res.message || '创建失败')
      }
    } catch (err) {
      util.hideLoading()
      console.error('创建胶囊失败:', err)
      util.showToast('创建失败，请重试')
    }
  },

  async loadPendingCapsule() {
    const userInfo = app.globalData.userInfo
    if (!userInfo || !userInfo.partnerId || !userInfo._id) return

    try {
      const res = await api.capsule.getList({ status: 'waiting' })
      if (res.success && res.list && res.list.length > 0) {
        const pending = res.list.find(c => {
          const myAnswer = c.user1Answer.userId === userInfo._id ? c.user1Answer : c.user2Answer
          return !myAnswer.answer
        })
        
        if (pending) {
          this.setData({
            pendingCapsule: pending
          })
        }
      }
    } catch (err) {
      console.error('加载待回答胶囊失败:', err)
    }
  },

  async loadCapsuleCount() {
    const userInfo = app.globalData.userInfo
    if (!userInfo || !userInfo.partnerId) return

    try {
      const res = await api.capsule.getList({ pageSize: 100 })
      if (res.success) {
        this.setData({
          capsuleCount: res.total || res.list.length
        })
      }
    } catch (err) {
      console.error('加载胶囊数量失败:', err)
    }
  },

  goToCapsule() {
    wx.switchTab({
      url: '/pages/capsule/capsule'
    })
  },

  goToAnniversary() {
    wx.switchTab({
      url: '/pages/anniversary/anniversary'
    })
  },

  goToPendingCapsule() {
    if (this.data.pendingCapsule) {
      wx.navigateTo({
        url: `/pages/topic/topic?capsuleId=${this.data.pendingCapsule._id}`
      })
    }
  }
})
