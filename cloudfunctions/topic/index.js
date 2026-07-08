const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const _ = db.command
const topicsCollection = db.collection('topics')

const EMOTION_TAGS = {
  happy: ['开心', '甜蜜', '期待', '日常'],
  sad: ['烦躁', '倾诉', '压力', '日常'],
  confused: ['迷茫', '探索', '深度'],
  missing: ['想念', '甜蜜', '关系'],
  calm: ['平静', '日常', '回忆', '感恩'],
  tired: ['烦躁', '倾诉', '日常']
}

const LEVEL_WEIGHTS = [1, 1, 1, 1, 2, 2, 2, 3, 3, 4]

async function getTopics(event, context) {
  const { level, type, limit = 20 } = event

  try {
    let query = {}

    if (level) {
      query.level = level
    }
    if (type) {
      query.type = type
    }

    query.isActive = _.neq(false)

    const res = await topicsCollection.where(query)
      .limit(limit)
      .get()

    return {
      success: true,
      topics: res.data
    }
  } catch (err) {
    console.error('获取话题失败:', err)
    return {
      success: false,
      message: '获取话题失败'
    }
  }
}

async function matchTopic(event, context) {
  const { OPENID } = cloud.getWXContext()
  const { emotion } = event

  try {
    const allTopics = await topicsCollection
      .where({ isActive: _.neq(false) })
      .get()

    const coupleId = await getCoupleId(OPENID)
    let answeredTopicIds = []
    
    if (coupleId) {
      const capsulesRes = await db.collection('capsules')
        .where({ coupleId })
        .field({ topicId: true })
        .get()
      
      answeredTopicIds = capsulesRes.data.map(c => c.topicId)
    }

    const emotionTags = EMOTION_TAGS[emotion] || EMOTION_TAGS.calm

    let candidates = allTopics.data.filter(topic => {
      if (answeredTopicIds.includes(topic._id)) return false
      const hasMatchingTag = topic.tags.some(tag => emotionTags.includes(tag))
      return hasMatchingTag
    })

    if (candidates.length === 0) {
      candidates = allTopics.data.filter(topic => 
        !answeredTopicIds.includes(topic._id)
      )
    }

    if (candidates.length === 0) {
      candidates = allTopics.data
    }

    const targetLevel = LEVEL_WEIGHTS[Math.floor(Math.random() * LEVEL_WEIGHTS.length)]
    
    const levelCandidates = candidates.filter(t => t.level === targetLevel)
    
    let selectedTopic
    if (levelCandidates.length > 0) {
      selectedTopic = levelCandidates[Math.floor(Math.random() * levelCandidates.length)]
    } else {
      selectedTopic = candidates[Math.floor(Math.random() * candidates.length)]
    }

    return {
      success: true,
      topic: selectedTopic
    }
  } catch (err) {
    console.error('匹配话题失败:', err)
    return {
      success: false,
      message: '匹配话题失败'
    }
  }
}

async function getCoupleId(openid) {
  const userRes = await db.collection('users').where({
    openid
  }).get()

  if (userRes.data.length === 0 || !userRes.data[0].partnerId) {
    return null
  }

  const user = userRes.data[0]
  const sorted = [user._id, user.partnerId].sort()
  return `${sorted[0]}_${sorted[1]}`
}

exports.main = async (event, context) => {
  const { action } = event

  switch (action) {
    case 'getTopics':
      return getTopics(event, context)
    case 'matchTopic':
      return matchTopic(event, context)
    default:
      return {
        success: false,
        message: '未知操作'
      }
  }
}
