const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const _ = db.command
const capsulesCollection = db.collection('capsules')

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
  const { topicId, capsuleType = 'instant', unlockAt, topicContent, topicLevel } = event

  try {
    const user = await getCurrentUser(OPENID)
    
    if (!user.partnerId) {
      return {
        success: false,
        message: '请先绑定伴侣'
      }
    }

    const coupleId = generateCoupleId(user._id, user.partnerId)

    const capsuleData = {
      topicId,
      topicContent: topicContent || '',
      topicLevel: topicLevel || 1,
      coupleId,
      creatorId: user._id,
      user1Answer: {
        userId: user._id,
        answer: '',
        answeredAt: null,
        emotion: ''
      },
      user2Answer: {
        userId: user.partnerId,
        answer: '',
        answeredAt: null,
        emotion: ''
      },
      capsuleType,
      unlockAt: unlockAt ? new Date(unlockAt) : null,
      status: 'waiting',
      createdAt: new Date(),
      updatedAt: new Date()
    }

    const res = await capsulesCollection.add({
      data: capsuleData
    })

    return {
      success: true,
      capsuleId: res._id
    }
  } catch (err) {
    console.error('创建胶囊失败:', err)
    return {
      success: false,
      message: '创建胶囊失败'
    }
  }
}

async function answer(event, context) {
  const { OPENID } = cloud.getWXContext()
  const { capsuleId, answer, emotion } = event

  try {
    const user = await getCurrentUser(OPENID)
    const capsuleRes = await capsulesCollection.doc(capsuleId).get()
    const capsule = capsuleRes.data

    if (!capsule) {
      return {
        success: false,
        message: '胶囊不存在'
      }
    }

    const coupleId = generateCoupleId(user._id, user.partnerId)
    if (capsule.coupleId !== coupleId) {
      return {
        success: false,
        message: '无权限操作'
      }
    }

    const isUser1 = capsule.user1Answer.userId === user._id
    const answerKey = isUser1 ? 'user1Answer' : 'user2Answer'
    const otherKey = isUser1 ? 'user2Answer' : 'user1Answer'

    const updateData = {
      [`${answerKey}.answer`]: answer,
      [`${answerKey}.answeredAt`]: new Date(),
      [`${answerKey}.emotion`]: emotion || '',
      updatedAt: new Date()
    }

    const otherAnswered = capsule[otherKey] && capsule[otherKey].answer

    let newStatus = capsule.status
    if (capsule.status === 'waiting' && otherAnswered) {
      newStatus = 'answered'
    } else if (capsule.status === 'waiting' && !otherAnswered) {
      newStatus = 'waiting'
    }

    if (capsule.capsuleType === 'instant' && otherAnswered) {
      newStatus = 'unlocked'
    }

    updateData.status = newStatus

    await capsulesCollection.doc(capsuleId).update({
      data: updateData
    })

    const updatedRes = await capsulesCollection.doc(capsuleId).get()

    return {
      success: true,
      capsule: updatedRes.data
    }
  } catch (err) {
    console.error('回答胶囊失败:', err)
    return {
      success: false,
      message: '回答胶囊失败'
    }
  }
}

async function getList(event, context) {
  const { OPENID } = cloud.getWXContext()
  const { status, page = 1, pageSize = 20 } = event

  try {
    const user = await getCurrentUser(OPENID)
    
    if (!user.partnerId) {
      return {
        success: true,
        list: [],
        total: 0
      }
    }

    const coupleId = generateCoupleId(user._id, user.partnerId)

    let query = { coupleId }
    if (status) {
      query.status = status
    }

    const countRes = await capsulesCollection.where(query).count()
    const total = countRes.total

    const listRes = await capsulesCollection.where(query)
      .orderBy('createdAt', 'desc')
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .get()

    return {
      success: true,
      list: listRes.data,
      total,
      page,
      pageSize
    }
  } catch (err) {
    console.error('获取胶囊列表失败:', err)
    return {
      success: false,
      message: '获取胶囊列表失败'
    }
  }
}

async function getDetail(event, context) {
  const { OPENID } = cloud.getWXContext()
  const { capsuleId } = event

  try {
    const user = await getCurrentUser(OPENID)
    const coupleId = generateCoupleId(user._id, user.partnerId)

    const res = await capsulesCollection.doc(capsuleId).get()
    const capsule = res.data

    if (!capsule) {
      return {
        success: false,
        message: '胶囊不存在'
      }
    }

    if (capsule.coupleId !== coupleId) {
      return {
        success: false,
        message: '无权限查看'
      }
    }

    return {
      success: true,
      capsule
    }
  } catch (err) {
    console.error('获取胶囊详情失败:', err)
    return {
      success: false,
      message: '获取胶囊详情失败'
    }
  }
}

async function unlock(event, context) {
  const { OPENID } = cloud.getWXContext()
  const { capsuleId } = event

  try {
    const user = await getCurrentUser(OPENID)
    const coupleId = generateCoupleId(user._id, user.partnerId)

    const capsuleRes = await capsulesCollection.doc(capsuleId).get()
    const capsule = capsuleRes.data

    if (!capsule) {
      return {
        success: false,
        message: '胶囊不存在'
      }
    }

    if (capsule.coupleId !== coupleId) {
      return {
        success: false,
        message: '无权限操作'
      }
    }

    if (capsule.status === 'unlocked') {
      return {
        success: true,
        capsule
      }
    }

    if (capsule.capsuleType === 'delayed' && capsule.unlockAt && new Date(capsule.unlockAt) <= new Date()) {
      await capsulesCollection.doc(capsuleId).update({
        data: {
          status: 'unlocked',
          updatedAt: new Date()
        }
      })

      const updatedRes = await capsulesCollection.doc(capsuleId).get()
      return {
        success: true,
        capsule: updatedRes.data
      }
    }

    return {
      success: false,
      message: '胶囊还不能解锁哦'
    }
  } catch (err) {
    console.error('解锁胶囊失败:', err)
    return {
      success: false,
      message: '解锁胶囊失败'
    }
  }
}

exports.main = async (event, context) => {
  const { action } = event

  switch (action) {
    case 'create':
      return create(event, context)
    case 'answer':
      return answer(event, context)
    case 'getList':
      return getList(event, context)
    case 'getDetail':
      return getDetail(event, context)
    case 'unlock':
      return unlock(event, context)
    default:
      return {
        success: false,
        message: '未知操作'
      }
  }
}
