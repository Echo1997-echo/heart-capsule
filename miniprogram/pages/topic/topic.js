const app = getApp()
const api = require('../../utils/api.js')
const util = require('../../utils/util.js')
const { getEmotions } = require('../../utils/emotion.js')

Page({
  data: {
    capsuleId: '',
    capsule: {},
    myAnswer: '',
    answerLength: 0,
    myAnswered: false,
    partnerAnswered: false,
    partnerAnswer: '',
    partnerAnswerTime: '',
    canSeePartnerAnswer: false,
    lockReason: '',
    selectedEmotion: '',
    emotions: [],
    topicLevelClass: '',
    topicLevelText: '',
    capsuleTypeText: '',
    unlockTimeText: '',
    partnerInfo: null
  },

  onLoad(options) {
    const { capsuleId } = options
    this.setData({
      capsuleId,
      emotions: getEmotions(),
      partnerInfo: app.globalData.partnerInfo
    })
    this.loadCapsuleDetail()
  },

  onShow() {
    if (this.data.capsuleId) {
      this.loadCapsuleDetail()
    }
  },

  async loadCapsuleDetail() {
    try {
      const res = await api.capsule.getDetail(this.data.capsuleId)
      if (res.success && res.capsule) {
        this.processCapsuleData(res.capsule)
      }
    } catch (err) {
      console.error('加载胶囊详情失败:', err)
      util.showToast('加载失败，请重试')
    }
  },

  processCapsuleData(capsule) {
    const userInfo = app.globalData.userInfo
    const isUser1 = capsule.user1Answer.userId === userInfo._id
    const myAnswerData = isUser1 ? capsule.user1Answer : capsule.user2Answer
    const partnerAnswerData = isUser1 ? capsule.user2Answer : capsule.user1Answer

    const myAnswered = !!myAnswerData.answer
    const partnerAnswered = !!partnerAnswerData.answer

    let canSeePartnerAnswer = false
    let lockReason = ''

    if (capsule.status === 'unlocked') {
      canSeePartnerAnswer = true
    } else if (capsule.capsuleType === 'instant' && myAnswered && partnerAnswered) {
      canSeePartnerAnswer = true
    } else if (capsule.capsuleType === 'delayed') {
      if (myAnswered && partnerAnswered && capsule.unlockAt && new Date(capsule.unlockAt) <= new Date()) {
        canSeePartnerAnswer = true
      } else if (!myAnswered) {
        lockReason = '回答后即可查看'
      } else if (!partnerAnswered) {
        lockReason = '等TA回答后才能看到'
      } else {
        lockReason = `要到${util.formatTime(capsule.unlockAt)}才能解锁`
      }
    } else {
      lockReason = '回答后即可查看'
    }

    this.setData({
      capsule,
      myAnswer: myAnswerData.answer,
      answerLength: myAnswerData.answer ? myAnswerData.answer.length : 0,
      myAnswered,
      partnerAnswered,
      partnerAnswer: partnerAnswerData.answer,
      partnerAnswerTime: partnerAnswerData.answeredAt ? util.formatRelativeTime(partnerAnswerData.answeredAt) : '',
      canSeePartnerAnswer,
      lockReason,
      topicLevelClass: util.getLevelClass(capsule.topicLevel),
      topicLevelText: util.getLevelText(capsule.topicLevel),
      capsuleTypeText: capsule.capsuleType === 'delayed' ? '延时胶囊' : '即时胶囊',
      unlockTimeText: capsule.unlockAt ? util.formatTime(capsule.unlockAt) : ''
    })

    if (myAnswered && !this.data.selectedEmotion && myAnswerData.emotion) {
      this.setData({
        selectedEmotion: myAnswerData.emotion
      })
    }
  },

  onInputAnswer(e) {
    const value = e.detail.value
    this.setData({
      myAnswer: value,
      answerLength: value.length
    })
  },

  onSelectEmotion(e) {
    const key = e.currentTarget.dataset.key
    this.setData({
      selectedEmotion: key
    })
  },

  async onSubmit() {
    if (!this.data.myAnswer.trim()) {
      util.showToast('请先写下你的回答')
      return
    }

    if (!this.data.selectedEmotion) {
      util.showToast('选择一下现在的心情吧')
      return
    }

    try {
      util.showLoading('提交中...')
      const res = await api.capsule.answer({
        capsuleId: this.data.capsuleId,
        answer: this.data.myAnswer,
        emotion: this.data.selectedEmotion
      })
      util.hideLoading()

      if (res.success) {
        util.showToast('回答成功', 'success')
        this.processCapsuleData(res.capsule)
      } else {
        util.showToast(res.message || '提交失败')
      }
    } catch (err) {
      util.hideLoading()
      console.error('提交回答失败:', err)
      util.showToast('提交失败，请重试')
    }
  },

  onShareAppMessage() {
    return {
      title: '来心声胶囊聊聊心里话吧~',
      path: '/pages/index/index'
    }
  }
})
