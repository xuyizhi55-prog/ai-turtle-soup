import { Story } from '../types/types'

/**
 * 处理AI回答，确保符合要求
 * @param answer AI原始回答
 * @param story 海龟汤故事
 * @returns 处理后的回答
 */
const processAIAnswer = (answer: string, story: Story): string => {
  try {
    // 检查回答长度
    if (answer.length > 20) {
      // 截取前面的核心回答
      return answer.substring(0, 20).trim() + '...'
    }

    // 检查是否包含汤底关键词
    const bottomLower = story.bottom.toLowerCase()
    const answerLower = answer.toLowerCase()
    
    // 简单的关键词检查
    const keywords = bottomLower.split(/\s+/).filter(word => word.length > 2)
    for (const keyword of keywords) {
      if (answerLower.includes(keyword)) {
        return '这个问题很关键，再想想~'
      }
    }

    // 检查是否是有效的回答
    const validAnswers = ['是的呢', '不是哦', '跟答案无关哦~', '请用是非问句提问哦~', '恭喜你，答对了！🎉']
    if (!validAnswers.some(valid => answer.includes(valid))) {
      return 'AI走神了，再问一次吧~'
    }

    return answer
  } catch (error) {
    console.error('处理AI回答失败:', error)
    return 'AI走神了，再问一次吧~'
  }
}

/**
 * AI服务：获取AI回答
 * @param question 用户问题
 * @param story 海龟汤故事
 * @returns AI回答（是/否/无关）
 */
export const getAIAnswer = async (
  question: string,
  story: Story
): Promise<string> => {
  try {
    // 从环境变量读取API地址，默认使用本地地址
    const API_URL = import.meta.env.VITE_AI_API_URL || 'http://localhost:8080/api/chat'
    
    // 调用后端API
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        question,
        surface: story.surface,
        bottom: story.bottom
      })
    })

    if (!response.ok) {
      throw new Error(`API请求失败: ${response.status}`)
    }

    const data = await response.json()
    return processAIAnswer(data.answer, story)
  } catch (error) {
    console.error('AI API调用失败:', error)
    // 失败时使用模拟回答
    const mockAnswer = mockAIAnswer()
    return processAIAnswer(mockAnswer, story)
  }
}

/**
 * 模拟AI回答（用于测试或API不可用时）
 * @returns 随机的"是"、"否"或"无关"
 */
const mockAIAnswer = (): string => {
  const answers = ['是的呢', '不是哦', '跟答案无关哦~', '请用是非问句提问哦~', '恭喜你，答对了！🎉']
  const randomIndex = Math.floor(Math.random() * answers.length)
  return answers[randomIndex]
}