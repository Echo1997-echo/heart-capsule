const app = getApp()
const api = require('../../utils/api.js')
const util = require('../../utils/util.js')

Page({
  data: {
    userInfo: {},
    partnerInfo: null,
    inviteCode: '',
    inputCode: ''
  },

  onLoad() {
    this.loadData()
  },

  onShow() {
    this.loadData()
  },

  loadData() {
    const userInfo = app.globalData.userInfo || {}
    const partnerInfo = app.globalData.partnerInfo

    this.setData({
      userInfo,
      partnerInfo
    })
  },

  async generateCode() {
    try {
      util.showLoading('生成中...')
      const res = await api.user.generateInviteCode()
      util.hideLoading()

      if (res.success) {
        this.setData({
          inviteCode: res.inviteCode
        })
        util.showToast('邀请码已生成', 'success')
      } else {
        util.showToast(res.message || '生成失败')
      }
    } catch (err) {
      util.hideLoading()
      console.error('生成邀请码失败:', err)
      util.showToast('生成失败，请重试')
    }
  },

  copyCode() {
    if (!this.data.inviteCode) return

    wx.setClipboardData({
      data: this.data.inviteCode,
      success: () => {
        util.showToast('已复制', 'success')
      }
    })
  },

  onInputCode(e) {
    this.setData({
      inputCode: e.detail.value.toUpperCase()
    })
  },

  async bindPartner() {
    const code = this.data.inputCode.trim()
    
    if (!code) {
      util.showToast('请输入邀请码')
      return
    }

    if (code.length !== 6) {
      util.showToast('邀请码格式不正确')
      return
    }

    try {
      util.showLoading('绑定中...')
      const res = await api.user.bindPartner(code)
      util.hideLoading()

      if (res.success) {
        app.setUserInfo(res.user)
        if (res.partner) {
          app.setPartnerInfo(res.partner)
        }
        
        this.setData({
          userInfo: res.user,
          partnerInfo: res.partner
        })

        util.showToast('绑定成功', 'success')
        
        setTimeout(() => {
          wx.navigateBack()
        }, 1500)
      } else {
        util.showToast(res.message || '绑定失败')
      }
    } catch (err) {
      util.hideLoading()
      console.error('绑定失败:', err)
      util.showToast('绑定失败，请重试')
    }
  }
})
