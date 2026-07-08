const app = getApp()
const api = require('../../utils/api.js')
const util = require('../../utils/util.js')

Page({
  data: {
    userInfo: {},
    partnerInfo: null,
    capsuleCount: 0,
    daysTogether: 0
  },

  onLoad() {
    this.loadData()
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({
        selected: 3
      })
    }
    this.loadData()
  },

  loadData() {
    const userInfo = app.globalData.userInfo || {}
    const partnerInfo = app.globalData.partnerInfo

    this.setData({
      userInfo,
      partnerInfo
    })

    this.calculateDaysTogether()
    this.loadCapsuleCount()
    this.loadPartnerInfo()
  },

  async loadPartnerInfo() {
    const userInfo = app.globalData.userInfo
    if (!userInfo || !userInfo.partnerId) return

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

  calculateDaysTogether() {
    const userInfo = app.globalData.userInfo
    if (!userInfo || !userInfo.anniversaryDate) {
      this.setData({ daysTogether: 0 })
      return
    }

    const start = new Date(userInfo.anniversaryDate)
    const now = new Date()
    const diffTime = now - start
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))

    this.setData({
      daysTogether: diffDays > 0 ? diffDays : 0
    })
  },

  async loadCapsuleCount() {
    const userInfo = app.globalData.userInfo
    if (!userInfo || !userInfo.partnerId) {
      this.setData({ capsuleCount: 0 })
      return
    }

    try {
      const res = await api.capsule.getList({ pageSize: 1 })
      if (res.success) {
        this.setData({
          capsuleCount: res.total || 0
        })
      }
    } catch (err) {
      console.error('加载胶囊数量失败:', err)
    }
  },

  editNickname() {
    wx.showModal({
      title: '修改昵称',
      editable: true,
      placeholderText: '请输入昵称',
      content: this.data.userInfo.nickName || '',
      success: async (res) => {
        if (res.confirm && res.content) {
          try {
            const result = await api.user.updateInfo({
              nickName: res.content
            })
            if (result.success) {
              app.setUserInfo(result.user)
              this.setData({
                userInfo: result.user
              })
              util.showToast('修改成功', 'success')
            }
          } catch (err) {
            util.showToast('修改失败')
          }
        }
      }
    })
  },

  setAvatar() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success: async (res) => {
        const tempFilePath = res.tempFiles[0].tempFilePath
        
        try {
          util.showLoading('上传中...')
          
          const uploadRes = await wx.cloud.uploadFile({
            cloudPath: `avatars/${Date.now()}.png`,
            filePath: tempFilePath
          })

          const result = await api.user.updateInfo({
            avatarUrl: uploadRes.fileID
          })

          util.hideLoading()

          if (result.success) {
            app.setUserInfo(result.user)
            this.setData({
              userInfo: result.user
            })
            util.showToast('修改成功', 'success')
          }
        } catch (err) {
          util.hideLoading()
          console.error('上传头像失败:', err)
          util.showToast('上传失败')
        }
      }
    })
  },

  setAnniversary() {
    const currentDate = this.data.userInfo.anniversaryDate || new Date().toISOString().split('T')[0]
    
    wx.showActionSheet({
      itemList: ['设置纪念日', '清除纪念日'],
      success: (res) => {
        if (res.tapIndex === 0) {
          this.pickDate()
        } else if (res.tapIndex === 1) {
          this.clearAnniversary()
        }
      }
    })
  },

  pickDate() {
    const currentDate = this.data.userInfo.anniversaryDate || new Date().toISOString().split('T')[0]
    
    wx.navigateTo({
      url: `/pages/date-picker/date-picker?date=${currentDate}`
    })

    wx.showModal({
      title: '设置纪念日',
      content: '请选择你们在一起的日子',
      confirmText: '选择日期',
      success: (res) => {
        if (res.confirm) {
          this.showDatePicker()
        }
      }
    })
  },

  showDatePicker() {
    const currentDate = this.data.userInfo.anniversaryDate || new Date().toISOString().split('T')[0]
    
    const year = new Date(currentDate).getFullYear()
    const month = String(new Date(currentDate).getMonth() + 1).padStart(2, '0')
    const day = String(new Date(currentDate).getDate()).padStart(2, '0')
    const formattedDate = `${year}-${month}-${day}`

    wx.showModal({
      title: '日期格式',
      content: '请输入日期，格式：YYYY-MM-DD',
      editable: true,
      placeholderText: '如：2024-01-01',
      content: formattedDate,
      success: async (res) => {
        if (res.confirm && res.content) {
          const datePattern = /^\d{4}-\d{2}-\d{2}$/
          if (!datePattern.test(res.content)) {
            util.showToast('日期格式不正确')
            return
          }

          try {
            const result = await api.user.updateInfo({
              anniversaryDate: res.content
            })
            if (result.success) {
              app.setUserInfo(result.user)
              this.setData({
                userInfo: result.user
              })
              this.calculateDaysTogether()
              util.showToast('设置成功', 'success')
            }
          } catch (err) {
            util.showToast('设置失败')
          }
        }
      }
    })
  },

  async clearAnniversary() {
    try {
      const result = await api.user.updateInfo({
        anniversaryDate: ''
      })
      if (result.success) {
        app.setUserInfo(result.user)
        this.setData({
          userInfo: result.user,
          daysTogether: 0
        })
        util.showToast('已清除', 'success')
      }
    } catch (err) {
      util.showToast('操作失败')
    }
  },

  goToBind() {
    wx.navigateTo({
      url: '/pages/bind/bind'
    })
  },

  showPartnerInfo() {
    if (!this.data.partnerInfo) return

    wx.showModal({
      title: '伴侣信息',
      content: `昵称：${this.data.partnerInfo.nickName || '未设置'}`,
      showCancel: false
    })
  }
})
