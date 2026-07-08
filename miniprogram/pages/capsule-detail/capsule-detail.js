const app = getApp()
const api = require('../../utils/api.js')
const util = require('../../utils/util.js')
const { getEmotionByKey } = require('../../utils/emotion.js')

Page({
  data: {
    capsuleId: '',
    capsule: {},
    myAnswer: {},
    partnerAnswer: {},
    canSeePartnerAnswer: false,
    lockReason: '',
    canUnlock: false,
    levelText: '',
    capsuleTypeText: '',
    createTimeText: '',
    myAnswerTimeText: '',
    partnerAnswerTimeText: '',
    statusBannerText: '',
    partnerInfo: null,
    countdown: {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0
    },
    countdownTimer: null
  },

  onLoad(options) {
    const { capsuleId } = options
    this.setData({
      capsuleId,
      partnerInfo: app.globalData.partnerInfo
    })
    this.loadDetail()
  },

  onShow() {
    if (this.data.capsuleId) {
      this.loadDetail()
    }
  },

  onUnload() {
    if (this.data.countdownTimer) {
      clearInterval(this.data.countdownTimer)
    }
  },

  async loadDetail() {
    try {
      const res = await api.capsule.getDetail(this.data.capsuleId)
      if (res.success && res.capsule) {
        this.processData(res.capsule)
      }
    } catch (err) {
      console.error('加载胶囊详情失败:', err)
      util.showToast('加载失败，请重试')
    }
  },

  processData(capsule) {
    const userInfo = app.globalData.userInfo
    const isUser1 = capsule.user1Answer.userId === userInfo._id
    const myAnswer = isUser1 ? capsule.user1Answer : capsule.user2Answer
    const partnerAnswer = isUser1 ? capsule.user2Answer : capsule.user1Answer

    let canSeePartnerAnswer = false
    let lockReason = ''
    let canUnlock = false
    let statusBannerText = ''

    if (capsule.status === 'unlocked') {
      canSeePartnerAnswer = true
      statusBannerText = '胶囊已解锁'
    } else if (capsule.capsuleType === 'instant') {
      if (myAnswer.answer && partnerAnswer.answer) {
        canSeePartnerAnswer = true
        statusBannerText = '双方都回答了，来看看吧'
      } else if (myAnswer.answer) {
        lockReason = '等TA回答后就能看到了'
        statusBannerText = '等TA回答后即可互相查看'
      } else {
        lockReason = '回答后即可查看'
        statusBannerText = '回答后就能看到TA的答案了'
      }
    } else if (capsule.capsuleType === 'delayed') {
      if (myAnswer.answer && partnerAnswer.answer) {
        const now = new Date()
        const unlockTime = new Date(capsule.unlockAt)
        
        if (unlockTime <= now) {
          canUnlock = true
          lockReason = '可以解锁了'
          statusBannerText = '倒计时结束，点击解锁胶囊'
        } else {
          lockReason = `要到${util.formatTime(capsule.unlockAt)}才能解锁`
          statusBannerText = '双方都已回答，等待解锁时间'
          this.startCountdown(capsule.unlockAt)
        }
      } else if (myAnswer.answer) {
        lockReason = '等TA回答后开始倒计时'
        statusBannerText = '等TA回答后，倒计时才会开始哦'
      } else {
        lockReason = '回答后才能知道解锁时间'
        statusBannerText = '回答后，时间胶囊开始倒计时'
      }
    }

    this.setData({
      capsule,
      myAnswer,
      partnerAnswer,
      canSeePartnerAnswer,
      lockReason,
      canUnlock,
      levelText: util.getLevelText(capsule.topicLevel),
      capsuleTypeText: capsule.capsuleType === 'delayed' ? '延时胶囊' : '即时胶囊',
      createTimeText: util.formatTime(capsule.createdAt),
      myAnswerTimeText: myAnswer.answeredAt ? util.formatTime(myAnswer.answeredAt) : '',
      partnerAnswerTimeText: partnerAnswer.answeredAt ? util.formatTime(partnerAnswer.answeredAt) : '',
      statusBannerText
    })
  },

  startCountdown(targetDate) {
    if (this.data.countdownTimer) {
      clearInterval(this.data.countdownTimer)
    }

    this.updateCountdown(targetDate)

    const timer = setInterval(() => {
      this.updateCountdown(targetDate)
    }, 1000)

    this.setData({
      countdownTimer: timer
    })
  },

  updateCountdown(targetDate) {
    const countdown = util.getCountdown(targetDate)
    this.setData({ countdown })

    if (countdown.isExpired) {
      if (this.data.countdownTimer) {
        clearInterval(this.data.countdownTimer)
      }
      this.setData({
        canUnlock: true
      })
    }
  },

  getEmotionEmoji(emotionKey) {
    const emotion = getEmotionByKey(emotionKey)
    return emotion ? emotion.emoji : ''
  },

  async onUnlock() {
    try {
      util.showLoading('解锁中...')
      const res = await api.capsule.unlock(this.data.capsuleId)
      util.hideLoading()

      if (res.success) {
        util.showToast('解锁成功', 'success')
        this.processData(res.capsule)
      } else {
        util.showToast(res.message || '解锁失败')
      }
    } catch (err) {
      util.hideLoading()
      console.error('解锁失败:', err)
      util.showToast('解锁失败，请重试')
    }
  },

  goToAnswer() {
    wx.redirectTo({
      url: `/pages/topic/topic?capsuleId=${this.data.capsuleId}`
    })
  },

  onShareAppMessage() {
    return {
      title: '来心声胶囊聊聊心里话吧~',
      path: '/pages/index/index'
    }
  }
})
