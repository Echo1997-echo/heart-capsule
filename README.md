# 💝 心声胶囊 · Heart Capsule

> 异地恋情侣深度对话小程序 —— 别只说今天干了什么，说说今天在想什么。

## ✨ 项目简介

心声胶囊是一款专为情侣设计的深度对话小程序。通过情绪匹配智能话题，让情侣从「报备式聊天」走向「心灵级对话」，让每一次聊天都更懂彼此。

### 核心特色

- 🎭 **情绪驱动**：选择今日心情，智能匹配话题，不知道聊什么？跟着情绪走
- 📊 **话题分级**：L1日常碎碎念 → L4深度关系，渐进式深入，有安全感
- ⏳ **延时胶囊**：明天/一周后解锁，制造期待感，让关系多一点心跳
- 🔒 **私密安全**：两人专属空间，对话只有彼此能看到
- 📅 **纪念日**：记录重要日子，倒计时提醒

## 🛠 技术栈

- **前端**：微信小程序原生开发（WXML + WXSS + JavaScript）
- **后端**：微信云开发（云函数 + 云数据库 + 云存储）
- **部署**：零运维，按量付费，两人使用月成本 < 1元

## 📁 项目结构

```
/workspace
├── miniprogram/                # 小程序前端
│   ├── pages/                  # 页面（7个）
│   │   ├── index/              # 首页 - 情绪选择 + 话题匹配
│   │   ├── topic/              # 话题对话页
│   │   ├── capsule/            # 胶囊列表页
│   │   ├── capsule-detail/     # 胶囊详情页
│   │   ├── anniversary/        # 纪念日页
│   │   ├── profile/            # 个人中心页
│   │   └── bind/               # 伴侣绑定页
│   ├── components/             # 公共组件
│   │   ├── emotion-picker/     # 情绪选择器
│   │   └── capsule-card/       # 胶囊卡片
│   ├── custom-tab-bar/         # 底部导航栏
│   ├── utils/                  # 工具函数
│   │   ├── api.js              # 云函数API封装
│   │   ├── util.js             # 通用工具
│   │   └── emotion.js          # 情绪匹配算法
│   ├── data/
│   │   └── topics.json         # 本地话题库（40个话题）
│   ├── app.js                  # 入口文件
│   ├── app.json                # 全局配置
│   └── app.wxss                # 全局样式
│
├── cloudfunctions/             # 云函数（5个）
│   ├── user/                   # 用户管理（登录/绑定/资料）
│   ├── topic/                  # 话题管理（匹配/获取）
│   ├── capsule/                # 胶囊管理（创建/回答/解锁）
│   ├── anniversary/            # 纪念日管理
│   └── initDB/                 # 数据库初始化脚本
│
├── project.config.json         # 项目配置
└── 部署说明.txt                 # 详细部署指南
```

## 🚀 快速开始

### 1. 环境准备

- 注册微信小程序账号：https://mp.weixin.qq.com
- 下载微信开发者工具：https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html

### 2. 导入项目

1. 打开微信开发者工具
2. 选择「小程序」→「导入项目」
3. 填写 AppID、项目名称，选择项目目录
4. 点击「导入」

### 3. 开通云开发

1. 点击顶部「云开发」按钮
2. 开通云开发，创建环境
3. 记录环境ID

### 4. 配置环境ID

修改 `miniprogram/app.js` 中的 `env` 为你的环境ID。

### 5. 上传云函数

1. 右键 `cloudfunctions` 文件夹
2. 选择「上传并部署：云端安装依赖」

### 6. 创建数据库集合

在云开发控制台创建以下集合：
- `users`
- `invite_codes`
- `topics`
- `capsules`
- `anniversaries`

### 7. 初始化数据

1. 右键 `cloudfunctions/initDB` → 上传并部署
2. 调用云函数，参数 `{ "action": "init" }`
3. 看到「数据库初始化成功」即完成

## 📱 功能说明

### 页面导航

| Tab | 页面 | 功能 |
|-----|------|------|
| 💕 | 心声 | 选情绪 → 匹配话题 → 创建胶囊 |
| 📦 | 胶囊 | 查看所有胶囊，分状态筛选 |
| 🎉 | 纪念日 | 管理纪念日，倒计时提醒 |
| 👤 | 我的 | 个人设置，绑定伴侣 |

### 情绪类型

6种基础情绪，匹配不同话题：
- 😊 开心
- 😤 烦躁
- 🤔 迷茫
- 😘 想念
- 😌 平静
- 😴 疲惫

### 话题分级

| 级别 | 名称 | 说明 |
|------|------|------|
| L1 | 即时心声 | 日常碎碎念，轻松开场 |
| L2 | 回忆碎片 | 连接过去，增进了解 |
| L3 | 内心地图 | 价值观探索，深度思考 |
| L4 | 关系密钥 | 关系专属，亲密升级 |

### 胶囊模式

- **即时胶囊**：双方回答后立即可见
- **明天解锁**：24小时后才能看到彼此答案
- **一周解锁**：7天后解锁，制造期待感

## 💾 数据表设计

### users - 用户表
| 字段 | 类型 | 说明 |
|------|------|------|
| _id | string | 用户ID |
| openid | string | 微信openid |
| nickName | string | 昵称 |
| avatarUrl | string | 头像 |
| partnerId | string | 伴侣用户ID |
| coupleId | string | 情侣对ID |
| createTime | date | 创建时间 |

### topics - 话题表
| 字段 | 类型 | 说明 |
|------|------|------|
| _id | string | 话题ID |
| content | string | 话题内容 |
| level | number | 话题等级（1-4） |
| category | string | 分类 |
| emotions | array | 适配情绪 |
| createTime | date | 创建时间 |

### capsules - 胶囊表
| 字段 | 类型 | 说明 |
|------|------|------|
| _id | string | 胶囊ID |
| coupleId | string | 情侣对ID |
| topicId | string | 话题ID |
| topicContent | string | 话题内容 |
| type | string | 胶囊类型（instant/delayed） |
| status | string | 状态（pending/unlocked） |
| answerA | object | A的回答 |
| answerB | object | B的回答 |
| unlockAt | date | 解锁时间 |
| createTime | date | 创建时间 |

### invite_codes - 邀请码表
| 字段 | 类型 | 说明 |
|------|------|------|
| _id | string | ID |
| code | string | 6位邀请码 |
| userId | string | 创建者用户ID |
| expireAt | date | 过期时间 |
| used | boolean | 是否已使用 |

### anniversaries - 纪念日表
| 字段 | 类型 | 说明 |
|------|------|------|
| _id | string | ID |
| coupleId | string | 情侣对ID |
| title | string | 纪念日名称 |
| date | string | 日期（YYYY-MM-DD） |
| type | string | 类型（annual/once） |
| createTime | date | 创建时间 |

## 🎨 设计风格

- **主色调**：粉色渐变（#FF6B9D → #FF85B3），浪漫温馨
- **圆角**：24rpx 大圆角，柔和舒适
- **图标**：全程使用 emoji，零图片资源依赖
- **阴影**：柔和粉色阴影，有质感

## 📝 部署说明

详细部署步骤请参考 [`部署说明.txt`](部署说明.txt) 文件。

## 💡 产品理念

> 很多关系不是没话题，而是没聊到彼此心里去。
>
> 比起分享今天干了什么，更有意思的是分享今天在想什么、期待什么、烦什么。
>
> 心声胶囊，让每对情侣都有说不完的话。

---

**Made with 💝 for couples in love**
