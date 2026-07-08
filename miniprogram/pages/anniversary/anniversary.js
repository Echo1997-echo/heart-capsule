const app = getApp()
const api = require('../../utils/api.js')
const util = require('../../utils/util.js')

const PRESET_ANNIVERSARIES = [
  { type: 'love', title: '恋爱纪念日', icon: '💕' },
  { type: 'birthday_me', title: '我的生日', icon: '🎂' },
  { type: 'birthday_ta', title: 'TA的生日', icon: '🎂' },
  { type: 'custom', title: '自定义', icon: '✨' }
]

Page({
  data: {
    userInfo: {},
    list: [],
    nearestAnniversary: null
  },

  onLoad() {
    this.loadData()
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({
        selected: 2
      })
    }
    this.loadData()
  },

  onPullDownRefresh() {
    this.loadList().then(() => {
      wx.stopPullDownRefresh()
    })
  },

  loadData() {
    const userInfo = app.globalData.userInfo || {}
    this.setData({ userInfo })
    this.loadList()
  },

  async loadList() {
    const userInfo = app.globalData.userInfo
    if (!userInfo || !userInfo.partnerId) {
      this.setData({
        list: [],
        nearestAnniversary: null
      })
      return
    }

    try {
      const res = await api.anniversary.getList()
      if (res.success && res.list) {
        const list = res.list
        const nearest = list.length > 0 ? list[0] : null

        this.setData({
          list,
          nearestAnniversary: nearest
        })
      }
    } catch (err) {
      console.error('加载纪念日列表失败:', err)
    }
  },

  getTypeIcon(type) {
    const iconMap = {
      love: '💕',
      birthday_me: '🎂',
      birthday_ta: '🎂',
      custom: '✨',
      wedding: '💒',
      meet: '🌟'
    }
    return iconMap[type] || '✨'
  },

  showAddModal() {
    const itemList = PRESET_ANNIVERSARIES.map(item => `${item.icon} ${item.title}`)
    
    wx.showActionSheet({
      itemList,
      success: (res) => {
        const selected = PRESET_ANNIVERSARIES[res.tapIndex]
        this.promptDate(selected)
      }
    })
  },

  promptDate(anniversaryType) {
    wx.showModal({
      title: '设置日期',
      editable: true,
      placeholderText: '请输入日期，格式：MM-DD',
      content: anniversaryType.type === 'custom' ? '' : '',
      success: (res) => {
        if (res.confirm) {
          if (anniversaryType.type === 'custom') {
            this.promptTitle(res.content || '')
          } else {
            this.addAnniversary(anniversaryType, res.content || '')
          }
        }
      }
    })
  },

  promptTitle(dateStr) {
    wx.showModal({
      title: '设置名称',
      editable: true,
      placeholderText: '给纪念日起个名字吧',
      content: '',
      success: (res) => {
        if (res.confirm && res.content) {
          this.addAnniversary({ type: 'custom', title: res.content }, dateStr)
        }
      }
    })
  },

  async addAnniversary(anniversaryType, dateStr) {
    if (!dateStr) {
      util.showToast('请输入日期')
      return
    }

    const datePattern = /^\d{2}-\d{2}$/
    if (!datePattern.test(dateStr)) {
      util.showToast('日期格式不正确')
      return
    }

    const [month, day] = dateStr.split('-').map(Number)
    if (month < 1 || month > 12 || day < 1 || day > 31) {
      util.showToast('日期不正确')
      return
    }

    const formattedDate = `2024-${dateStr}`

    try {
      util.showLoading('添加中...')
      const res = await api.anniversary.create({
        date: formattedDate,
        title: anniversaryType.title,
        type: anniversaryType.type,
        remindDays: 7
      })
      util.hideLoading()

      if (res.success) {
        util.showToast('添加成功', 'success')
        this.loadList()
      } else {
        util.showToast(res.message || '添加失败')
      }
    } catch (err) {
      util.hideLoading()
      console.error('添加纪念日失败:', err)
      util.showToast('添加失败，请重试')
    }
  },

  onLongPress(e) {
    const id = e.currentTarget.dataset.id
    const item = this.data.list.find(i => i._id === id)

    if (!item) return

    wx.showActionSheet({
      itemList: ['删除纪念日'],
      itemColor: '#F44336',
      success: async (res) => {
        if (res.tapIndex === 0) {
          const confirmed = await util.showModal(
            '确认删除',
            `确定要删除"${item.title}"吗？`,
            { confirmText: '删除', confirmColor: '#F44336' }
          )
          
          if (confirmed) {
            this.deleteAnniversary(id)
          }
        }
      }
    })
  },

  async deleteAnniversary(id) {
    try {
      util.showLoading('删除中...')
      const res = await api.anniversary.remove(id)
      util.hideLoading()

      if (res.success) {
        util.showToast('已删除', 'success')
        this.loadList()
      } else {
        util.showToast(res.message || '删除失败')
      }
    } catch (err) {
      util.hideLoading()
      console.error('删除纪念日失败:', err)
      util.showToast('删除失败，请重试')
    }
  },

  goToBind() {
    wx.navigateTo({
      url: '/pages/bind/bind'
    })
  }
})
