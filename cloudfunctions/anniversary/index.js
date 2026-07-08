const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const _ = db.command
const anniversariesCollection = db.collection('anniversaries')

async function getCurrentUser(openid) {
  const res = await db.collection('users').where({ openid }).get()
  return res.data[0]
}

function generateCoupleId(id1, id2) {
  const sorted = [id1, id2].sort()
  return `${sorted[0]}_${sorted[1]}`
}

async function create(event, context) {
  const { OPENID } = cloud.getWXContext()
  const { date, title, type = 'custom', remindDays = 3 } = event

  try {
    const user = await getCurrentUser(OPENID)
    
    if (!user.partnerId) {
      return {
        success: false,
        message: '请先绑定伴侣'
      }
    }

    const coupleId = generateCoupleId(user._id, user.partnerId)

    const anniversaryData = {
      coupleId,
      date,
      title,
      type,
      remindDays,
      createdBy: user._id,
      createdAt: new Date(),
      updatedAt: new Date()
    }

    const res = await anniversariesCollection.add({
      data: anniversaryData
    })

    return {
      success: true,
      anniversaryId: res._id
    }
  } catch (err) {
    console.error('创建纪念日失败:', err)
    return {
      success: false,
      message: '创建纪念日失败'
    }
  }
}

async function getList(event, context) {
  const { OPENID } = cloud.getWXContext()

  try {
    const user = await getCurrentUser(OPENID)
    
    if (!user.partnerId) {
      return {
        success: true,
        list: []
      }
    }

    const coupleId = generateCoupleId(user._id, user.partnerId)

    const res = await anniversariesCollection
      .where({ coupleId })
      .orderBy('date', 'asc')
      .get()

    const now = new Date()
    const list = res.data.map(item => {
      const [month, day] = item.date.split('-').map(Number)
      let nextDate = new Date(now.getFullYear(), month - 1, day)
      
      if (nextDate < now) {
        nextDate = new Date(now.getFullYear() + 1, month - 1, day)
      }

      const diffDays = Math.ceil((nextDate - now) / (1000 * 60 * 60 * 24))

      return {
        ...item,
        nextDate: nextDate.toISOString(),
        daysUntil: diffDays
      }
    })

    list.sort((a, b) => a.daysUntil - b.daysUntil)

    return {
      success: true,
      list
    }
  } catch (err) {
    console.error('获取纪念日列表失败:', err)
    return {
      success: false,
      message: '获取纪念日列表失败'
    }
  }
}

async function remove(event, context) {
  const { OPENID } = cloud.getWXContext()
  const { id } = event

  try {
    const user = await getCurrentUser(OPENID)
    const coupleId = generateCoupleId(user._id, user.partnerId)

    const res = await anniversariesCollection.doc(id).get()
    
    if (!res.data || res.data.coupleId !== coupleId) {
      return {
        success: false,
        message: '无权限操作'
      }
    }

    await anniversariesCollection.doc(id).remove()

    return {
      success: true
    }
  } catch (err) {
    console.error('删除纪念日失败:', err)
    return {
      success: false,
      message: '删除纪念日失败'
    }
  }
}

async function checkUpcoming(event, context) {
  const { OPENID } = cloud.getWXContext()

  try {
    const user = await getCurrentUser(OPENID)
    
    if (!user.partnerId) {
      return {
        success: true,
        upcoming: []
      }
    }

    const coupleId = generateCoupleId(user._id, user.partnerId)

    const res = await anniversariesCollection
      .where({ coupleId })
      .get()

    const now = new Date()
    const upcoming = []

    res.data.forEach(item => {
      const [month, day] = item.date.split('-').map(Number)
      let nextDate = new Date(now.getFullYear(), month - 1, day)
      
      if (nextDate < now) {
        nextDate = new Date(now.getFullYear() + 1, month - 1, day)
      }

      const diffDays = Math.ceil((nextDate - now) / (1000 * 60 * 60 * 24))

      if (diffDays <= item.remindDays) {
        upcoming.push({
          ...item,
          nextDate: nextDate.toISOString(),
          daysUntil: diffDays
        })
      }
    })

    upcoming.sort((a, b) => a.daysUntil - b.daysUntil)

    return {
      success: true,
      upcoming
    }
  } catch (err) {
    console.error('检查纪念日失败:', err)
    return {
      success: false,
      message: '检查纪念日失败'
    }
  }
}

exports.main = async (event, context) => {
  const { action } = event

  switch (action) {
    case 'create':
      return create(event, context)
    case 'getList':
      return getList(event, context)
    case 'remove':
      return remove(event, context)
    case 'checkUpcoming':
      return checkUpcoming(event, context)
    default:
      return {
        success: false,
        message: '未知操作'
      }
  }
}
