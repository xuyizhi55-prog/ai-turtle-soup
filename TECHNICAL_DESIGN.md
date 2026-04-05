# AI海龟汤游戏技术设计

## 技术栈
- 前端：React + TypeScript + Vite
- 样式：Tailwind CSS
- 状态管理：React Hooks（useState, useContext）
- 路由：React Router
- AI API：DeepSeek

## 项目结构
src/ 
  components/       # 组件
    GameCard.tsx     # 游戏卡片
    ChatBox.tsx      # 聊天框
    Message.tsx      # 单条消息
    StoryReveal.tsx  # 汤底揭晓
  pages/            # 页面
    Home.tsx         # 首页
    Game.tsx         # 游戏页面
    Result.tsx       # 结果页面
  data/
    stories.ts       # 海龟汤故事数据
  services/
    aiService.ts     # AI接口调用
  App.tsx
  main.tsx

## 数据模型

### Story（海龟汤故事）
- id: string
- title: string
- difficulty: 'easy' | 'medium' | 'hard'
- surface: string（汤面）
- bottom: string（汤底）

### Message（对话消息）
- id: string
- role: 'user' | 'assistant'
- content: string
- timestamp: number

## 核心流程
1. 玩家选择故事 → 显示汤面
2. 玩家输入问题 → 发送给AI
3. AI根据汤底判断 → 返回"是/否/无关"
4. 重复2-3步 → 直到玩家猜出真相或放弃
5. 显示汤底 → 可以选择再来一局

## AI API选择：DeepSeek
- 原因：便宜、中文好、API格式通用