const EMOTIONS = [
  {
    key: 'happy',
    name: '开心',
    emoji: '😊',
    color: '#FFD93D',
    tags: ['开心', '甜蜜', '期待']
  },
  {
    key: 'sad',
    name: '烦躁',
    emoji: '😔',
    color: '#9B59B6',
    tags: ['烦躁', '倾诉', '压力']
  },
  {
    key: 'confused',
    name: '迷茫',
    emoji: '🤔',
    color: '#3498DB',
    tags: ['迷茫', '探索', '深度']
  },
  {
    key: 'missing',
    name: '想念',
    emoji: '💭',
    color: '#FF6B9D',
    tags: ['想念', '甜蜜', '关系']
  },
  {
    key: 'calm',
    name: '平静',
    emoji: '😌',
    color: '#2ECC71',
    tags: ['平静', '日常', '回忆']
  },
  {
    key: 'tired',
    name: '疲惫',
    emoji: '😩',
    color: '#95A5A6',
    tags: ['烦躁', '倾诉', '日常']
  }
]

function getEmotions() {
  return EMOTIONS
}

function getEmotionByKey(key) {
  return EMOTIONS.find(e => e.key === key) || EMOTIONS[0]
}

function matchTopicByEmotion(topics, emotionKey, answeredTopicIds = []) {
  const emotion = getEmotionByKey(emotionKey)
  if (!emotion) return topics[Math.floor(Math.random() * topics.length)]

  let candidates = topics.filter(topic => {
    if (answeredTopicIds.includes(topic.id)) return false
    const hasMatchingTag = topic.tags.some(tag => emotion.tags.includes(tag))
    return hasMatchingTag
  })

  if (candidates.length === 0) {
    candidates = topics.filter(topic => !answeredTopicIds.includes(topic.id))
  }

  if (candidates.length === 0) {
    candidates = topics
  }

  const levels = [1, 1, 1, 1, 2, 2, 2, 3, 3, 4]
  const targetLevel = levels[Math.floor(Math.random() * levels.length)]
  
  const levelCandidates = candidates.filter(t => t.level === targetLevel)
  
  if (levelCandidates.length > 0) {
    return levelCandidates[Math.floor(Math.random() * levelCandidates.length)]
  }

  return candidates[Math.floor(Math.random() * candidates.length)]
}

module.exports = {
  getEmotions,
  getEmotionByKey,
  matchTopicByEmotion
}
