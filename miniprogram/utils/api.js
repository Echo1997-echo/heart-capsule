const app = getApp()

function callCloud(name, data = {}) {
  return new Promise((resolve, reject) => {
    wx.cloud.callFunction({
      name,
      data,
      success: res => {
        if (res.result && res.result.success === false) {
          reject(new Error(res.result.message || '请求失败'))
        } else {
          resolve(res.result)
        }
      },
      fail: err => {
        console.error(`云函数 ${name} 调用失败:`, err)
        reject(err)
      }
    })
  })
}

const api = {
  user: {
    login() {
      return callCloud('user', { action: 'login' })
    },
    updateInfo(data) {
      return callCloud('user', { action: 'updateInfo', ...data })
    },
    generateInviteCode() {
      return callCloud('user', { action: 'generateInviteCode' })
    },
    bindPartner(inviteCode) {
      return callCloud('user', { action: 'bindPartner', inviteCode })
    },
    getPartnerInfo() {
      return callCloud('user', { action: 'getPartnerInfo' })
    }
  },

  topic: {
    getTopics(params = {}) {
      return callCloud('topic', { action: 'getTopics', ...params })
    },
    matchTopic(emotion) {
      return callCloud('topic', { action: 'matchTopic', emotion })
    }
  },

  capsule: {
    create(data) {
      return callCloud('capsule', { action: 'create', ...data })
    },
    answer(data) {
      return callCloud('capsule', { action: 'answer', ...data })
    },
    getList(params = {}) {
      return callCloud('capsule', { action: 'getList', ...params })
    },
    getDetail(capsuleId) {
      return callCloud('capsule', { action: 'getDetail', capsuleId })
    },
    unlock(capsuleId) {
      return callCloud('capsule', { action: 'unlock', capsuleId })
    }
  },

  anniversary: {
    create(data) {
      return callCloud('anniversary', { action: 'create', ...data })
    },
    getList() {
      return callCloud('anniversary', { action: 'getList' })
    },
    remove(id) {
      return callCloud('anniversary', { action: 'remove', id })
    },
    checkUpcoming() {
      return callCloud('anniversary', { action: 'checkUpcoming' })
    }
  }
}

module.exports = api
