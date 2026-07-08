const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const _ = db.command
const usersCollection = db.collection('users')
const inviteCodesCollection = db.collection('invite_codes')

async function login(event, context) {
  const { OPENID } = cloud.getWXContext()
  
  try {
    const res = await usersCollection.where({
      openid: OPENID
    }).get()

    if (res.data.length > 0) {
      return {
        success: true,
        user: res.data[0]
      }
    }

    const newUser = {
      openid: OPENID,
      nickName: '',
      avatarUrl: '',
      partnerId: '',
      anniversaryDate: '',
      createdAt: new Date(),
      updatedAt: new Date()
    }

    const addRes = await usersCollection.add({
      data: newUser
    })

    return {
      success: true,
      user: {
        _id: addRes._id,
        ...newUser
      }
    }
  } catch (err) {
    console.error('登录失败:', err)
    return {
      success: false,
      message: '登录失败'
    }
  }
}

async function updateInfo(event, context) {
  const { OPENID } = cloud.getWXContext()
  const { nickName, avatarUrl, anniversaryDate } = event

  try {
    const updateData = {
      updatedAt: new Date()
    }

    if (nickName !== undefined) updateData.nickName = nickName
    if (avatarUrl !== undefined) updateData.avatarUrl = avatarUrl
    if (anniversaryDate !== undefined) updateData.anniversaryDate = anniversaryDate

    const res = await usersCollection.where({
      openid: OPENID
    }).update({
      data: updateData
    })

    if (res.stats.updated > 0) {
      const userRes = await usersCollection.where({
        openid: OPENID
      }).get()

      return {
        success: true,
        user: userRes.data[0]
      }
    }

    return {
      success: false,
      message: '更新失败'
    }
  } catch (err) {
    console.error('更新用户信息失败:', err)
    return {
      success: false,
      message: '更新失败'
    }
  }
}

async function generateInviteCode(event, context) {
  const { OPENID } = cloud.getWXContext()

  try {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
    let code = ''
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length))
    }

    await inviteCodesCollection.add({
      data: {
        code,
        inviterOpenid: OPENID,
        used: false,
        createdAt: new Date(),
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
      }
    })

    return {
      success: true,
      inviteCode: code
    }
  } catch (err) {
    console.error('生成邀请码失败:', err)
    return {
      success: false,
      message: '生成邀请码失败'
    }
  }
}

async function bindPartner(event, context) {
  const { OPENID } = cloud.getWXContext()
  const { inviteCode } = event

  try {
    const codeRes = await inviteCodesCollection.where({
      code: inviteCode.toUpperCase(),
      used: false
    }).get()

    if (codeRes.data.length === 0) {
      return {
        success: false,
        message: '邀请码无效或已使用'
      }
    }

    const invite = codeRes.data[0]
    
    if (invite.expiresAt < new Date()) {
      return {
        success: false,
        message: '邀请码已过期'
      }
    }

    if (invite.inviterOpenid === OPENID) {
      return {
        success: false,
        message: '不能绑定自己哦'
      }
    }

    const userRes = await usersCollection.where({
      openid: OPENID
    }).get()

    if (userRes.data[0].partnerId) {
      return {
        success: false,
        message: '你已经绑定过伴侣了'
      }
    }

    const inviterRes = await usersCollection.where({
      openid: invite.inviterOpenid
    }).get()

    if (inviterRes.data[0].partnerId) {
      return {
        success: false,
        message: '邀请者已绑定其他用户'
      }
    }

    const inviterId = inviterRes.data[0]._id
    const userId = userRes.data[0]._id

    await db.runTransaction(async transaction => {
      await transaction.collection('users').doc(userId).update({
        data: {
          partnerId: inviterId,
          updatedAt: new Date()
        }
      })

      await transaction.collection('users').doc(inviterId).update({
        data: {
          partnerId: userId,
          updatedAt: new Date()
        }
      })

      await transaction.collection('invite_codes').doc(invite._id).update({
        data: {
          used: true,
          usedBy: OPENID,
          usedAt: new Date()
        }
      })
    })

    const updatedUserRes = await usersCollection.where({
      openid: OPENID
    }).get()

    return {
      success: true,
      user: updatedUserRes.data[0],
      partner: inviterRes.data[0]
    }
  } catch (err) {
    console.error('绑定失败:', err)
    return {
      success: false,
      message: '绑定失败'
    }
  }
}

async function getPartnerInfo(event, context) {
  const { OPENID } = cloud.getWXContext()

  try {
    const userRes = await usersCollection.where({
      openid: OPENID
    }).get()

    if (!userRes.data[0].partnerId) {
      return {
        success: false,
        message: '尚未绑定伴侣'
      }
    }

    const partnerRes = await usersCollection.doc(userRes.data[0].partnerId).get()

    return {
      success: true,
      partner: partnerRes.data
    }
  } catch (err) {
    console.error('获取伴侣信息失败:', err)
    return {
      success: false,
      message: '获取伴侣信息失败'
    }
  }
}

exports.main = async (event, context) => {
  const { action } = event

  switch (action) {
    case 'login':
      return login(event, context)
    case 'updateInfo':
      return updateInfo(event, context)
    case 'generateInviteCode':
      return generateInviteCode(event, context)
    case 'bindPartner':
      return bindPartner(event, context)
    case 'getPartnerInfo':
      return getPartnerInfo(event, context)
    default:
      return {
        success: false,
        message: '未知操作'
      }
  }
}
