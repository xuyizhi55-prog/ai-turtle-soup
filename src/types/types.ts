// 海龟汤故事类型
export interface Story {
  id: string
  title: string
  difficulty: 'easy' | 'medium' | 'hard'
  surface: string  // 汤面
  bottom: string   // 汤底
  quickQuestions?: string[]  // 快捷问题
}

// 对话消息类型
export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: number
}