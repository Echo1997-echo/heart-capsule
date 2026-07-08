const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

const TOPICS = [
  {
    content: '今天最让你开心的一件事是什么？',
    level: 1,
    tags: ['开心', '日常'],
    type: 'daily',
    isActive: true
  },
  {
    content: '最近有什么事让你感到烦躁或压力？',
    level: 1,
    tags: ['烦躁', '倾诉'],
    type: 'daily',
    isActive: true
  },
  {
    content: '今天有什么让你期待的事情吗？',
    level: 1,
    tags: ['期待', '日常'],
    type: 'daily',
    isActive: true
  },
  {
    content: '今天最想吐槽的一件事是什么？',
    level: 1,
    tags: ['烦躁', '日常'],
    type: 'daily',
    isActive: true
  },
  {
    content: '最近有什么小确幸让你觉得生活很美好？',
    level: 1,
    tags: ['开心', '日常'],
    type: 'daily',
    isActive: true
  },
  {
    content: '今天有没有想念我呀？什么时候最想？',
    level: 1,
    tags: ['想念', '甜蜜'],
    type: 'daily',
    isActive: true
  },
  {
    content: '最近有没有什么让你迷茫或困惑的事？',
    level: 1,
    tags: ['迷茫', '倾诉'],
    type: 'daily',
    isActive: true
  },
  {
    content: '今天最让你感动的瞬间是什么？',
    level: 1,
    tags: ['开心', '日常'],
    type: 'daily',
    isActive: true
  },
  {
    content: '最近最想做但一直没做的事是什么？',
    level: 1,
    tags: ['期待', '迷茫'],
    type: 'daily',
    isActive: true
  },
  {
    content: '今天最让你放松的时刻是什么时候？',
    level: 1,
    tags: ['平静', '日常'],
    type: 'daily',
    isActive: true
  },
  {
    content: '童年最让你难忘的画面是什么？',
    level: 2,
    tags: ['回忆', '童年'],
    type: 'memory',
    isActive: true
  },
  {
    content: '上学时期印象最深的一件事是什么？',
    level: 2,
    tags: ['回忆', '校园'],
    type: 'memory',
    isActive: true
  },
  {
    content: '你最想回到人生的哪个阶段？为什么？',
    level: 2,
    tags: ['回忆', '探索'],
    type: 'memory',
    isActive: true
  },
  {
    content: '小时候的梦想是什么？现在还想实现吗？',
    level: 2,
    tags: ['回忆', '梦想'],
    type: 'memory',
    isActive: true
  },
  {
    content: '第一次心动是什么时候？是什么感觉？',
    level: 2,
    tags: ['回忆', '甜蜜'],
    type: 'memory',
    isActive: true
  },
  {
    content: '你最感激的一个人是谁？为什么？',
    level: 2,
    tags: ['回忆', '感恩'],
    type: 'memory',
    isActive: true
  },
  {
    content: '你做过最勇敢的一件事是什么？',
    level: 2,
    tags: ['回忆', '成长'],
    type: 'memory',
    isActive: true
  },
  {
    content: '有没有一件事你至今都觉得很遗憾？',
    level: 2,
    tags: ['回忆', '倾诉'],
    type: 'memory',
    isActive: true
  },
  {
    content: '你觉得什么是真正的自由？',
    level: 3,
    tags: ['迷茫', '探索'],
    type: 'deep',
    isActive: true
  },
  {
    content: '如果明天就是世界末日，你今天会做什么？',
    level: 3,
    tags: ['迷茫', '探索'],
    type: 'deep',
    isActive: true
  },
  {
    content: '你觉得人生的意义是什么？',
    level: 3,
    tags: ['迷茫', '深度'],
    type: 'deep',
    isActive: true
  },
  {
    content: '如果能改变一件社会现状，你会选择改变什么？',
    level: 3,
    tags: ['迷茫', '深度'],
    type: 'deep',
    isActive: true
  },
  {
    content: '你理想中的生活是什么样子的？',
    level: 3,
    tags: ['期待', '探索'],
    type: 'deep',
    isActive: true
  },
  {
    content: '你觉得成功的定义是什么？',
    level: 3,
    tags: ['迷茫', '深度'],
    type: 'deep',
    isActive: true
  },
  {
    content: '如果可以拥有一种超能力，你想要什么？',
    level: 3,
    tags: ['期待', '探索'],
    type: 'deep',
    isActive: true
  },
  {
    content: '你觉得我们之间最大的默契是什么？',
    level: 4,
    tags: ['甜蜜', '关系'],
    type: 'relationship',
    isActive: true
  },
  {
    content: '你最喜欢我身上的哪个特质？',
    level: 4,
    tags: ['甜蜜', '关系'],
    type: 'relationship',
    isActive: true
  },
  {
    content: '你觉得我们的关系中，最需要改进的是什么？',
    level: 4,
    tags: ['关系', '深度'],
    type: 'relationship',
    isActive: true
  },
  {
    content: '如果让你用三个词形容我们的关系，你会选哪三个？',
    level: 4,
    tags: ['甜蜜', '关系'],
    type: 'relationship',
    isActive: true
  },
  {
    content: '你最想和我一起完成的一件事是什么？',
    level: 4,
    tags: ['期待', '甜蜜'],
    type: 'relationship',
    isActive: true
  },
  {
    content: '你觉得我最近有什么变化吗？',
    level: 4,
    tags: ['关系', '探索'],
    type: 'relationship',
    isActive: true
  },
  {
    content: '和我在一起后，你有什么改变吗？',
    level: 4,
    tags: ['甜蜜', '关系'],
    type: 'relationship',
    isActive: true
  },
  {
    content: '你理想中我们的未来是什么样子的？',
    level: 4,
    tags: ['期待', '甜蜜'],
    type: 'relationship',
    isActive: true
  },
  {
    content: '最想和我一起去的三个地方是哪里？',
    level: 3,
    tags: ['期待', '甜蜜'],
    type: 'deep',
    isActive: true
  },
  {
    content: '你觉得两个人在一起最重要的是什么？',
    level: 3,
    tags: ['关系', '深度'],
    type: 'deep',
    isActive: true
  },
  {
    content: '有没有什么事情你一直想告诉我但没说出口？',
    level: 4,
    tags: ['倾诉', '关系'],
    type: 'relationship',
    isActive: true
  },
  {
    content: '你觉得我最需要什么？',
    level: 4,
    tags: ['关系', '探索'],
    type: 'relationship',
    isActive: true
  },
  {
    content: '最近一次感到很幸福是什么时候？',
    level: 1,
    tags: ['开心', '甜蜜'],
    type: 'daily',
    isActive: true
  },
  {
    content: '如果给我们的关系打个分，你会打几分？为什么？',
    level: 4,
    tags: ['关系', '深度'],
    type: 'relationship',
    isActive: true
  },
  {
    content: '你最欣赏自己的哪个方面？',
    level: 2,
    tags: ['探索', '自我'],
    type: 'memory',
    isActive: true
  }
]

exports.main = async (event, context) => {
  const { action = 'init' } = event

  if (action === 'check') {
    try {
      const count = await db.collection('topics').count()
      return {
        success: true,
        topicsCount: count.total
      }
    } catch (err) {
      return {
        success: false,
        message: err.message
      }
    }
  }

  if (action === 'init') {
    try {
      const count = await db.collection('topics').count()
      
      if (count.total > 0) {
        return {
          success: true,
          message: '话题库已存在，跳过初始化',
          topicsCount: count.total
        }
      }

      const tasks = TOPICS.map(topic => 
        db.collection('topics').add({ data: topic })
      )

      await Promise.all(tasks)

      return {
        success: true,
        message: '数据库初始化成功',
        topicsCount: TOPICS.length
      }
    } catch (err) {
      console.error('初始化失败:', err)
      return {
        success: false,
        message: err.message
      }
    }
  }

  if (action === 'reset') {
    try {
      const oldTopics = await db.collection('topics').get()
      const deleteTasks = oldTopics.data.map(t => 
        db.collection('topics').doc(t._id).remove()
      )
      await Promise.all(deleteTasks)

      const tasks = TOPICS.map(topic => 
        db.collection('topics').add({ data: topic })
      )
      await Promise.all(tasks)

      return {
        success: true,
        message: '话题库重置成功',
        topicsCount: TOPICS.length
      }
    } catch (err) {
      console.error('重置失败:', err)
      return {
        success: false,
        message: err.message
      }
    }
  }

  return {
    success: false,
    message: '未知操作'
  }
}
