App({
  onLaunch() {
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力')
    } else {
      wx.cloud.init({
        env: 'heart-capsule-dev',
        traceUser: true
      })
    }

    this.globalData = {
      userInfo: null,
      partnerInfo: null,
      coupleId: null
    }

    this.checkLoginStatus()
  },

  checkLoginStatus() {
    const userInfo = wx.getStorageSync('userInfo')
    if (userInfo) {
      this.globalData.userInfo = userInfo
      if (userInfo.partnerId) {
        this.globalData.coupleId = this.generateCoupleId(userInfo._id, userInfo.partnerId)
      }
    }
  },

  generateCoupleId(id1, id2) {
    const sorted = [id1, id2].sort()
    return `${sorted[0]}_${sorted[1]}`
  },

  setUserInfo(userInfo) {
    this.globalData.userInfo = userInfo
    wx.setStorageSync('userInfo', userInfo)
    if (userInfo.partnerId) {
      this.globalData.coupleId = this.generateCoupleId(userInfo._id, userInfo.partnerId)
    }
  },

  setPartnerInfo(partnerInfo) {
    this.globalData.partnerInfo = partnerInfo
    wx.setStorageSync('partnerInfo', partnerInfo)
  }
})
