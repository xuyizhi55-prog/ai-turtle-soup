import React, { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { stories } from '../data/stories'
import { getAIAnswer } from '../services/aiService'
import ChatBox from '../components/ChatBox'
import { Message } from '../types/types'

const Game: React.FC = () => {
  const { storyId } = useParams<{ storyId: string }>()
  const navigate = useNavigate()
  const hasWelcomeMessageRef = useRef(false)
  
  const [story, setStory] = useState(stories[0])
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isSurfaceExpanded, setIsSurfaceExpanded] = useState(true)

  // 快捷问题
  const [quickQuestions, setQuickQuestions] = useState<string[]>([])
  // 已问过的问题
  const [askedQuestions, setAskedQuestions] = useState<string[]>([])

  // 初始化故事和欢迎语
  useEffect(() => {
    if (storyId) {
      const foundStory = stories.find(s => s.id === storyId)
      if (foundStory) {
        setStory(foundStory)
        // 优先使用故事数据中的 quickQuestions
        if (foundStory.quickQuestions && foundStory.quickQuestions.length > 0) {
          setQuickQuestions(foundStory.quickQuestions)
        } else {
          // 否则使用映射表
          setQuickQuestions(getQuickQuestionsForStory(foundStory.id))
        }
      }
    }

    // 首次进入时显示欢迎语
    if (!hasWelcomeMessageRef.current) {
      const welcomeMessage: Message = {
        id: Date.now().toString(),
        role: 'assistant',
        content: '欢迎来到海龟汤推理游戏！请根据汤面提问，我只能回答「是」「否」或「无关」哦~',
        timestamp: Date.now()
      }
      setMessages([welcomeMessage])
      hasWelcomeMessageRef.current = true
    }
  }, [storyId])

  // 根据故事ID获取快捷问题
  const getQuickQuestionsForStory = (id: string): string[] => {
    // 提取数字部分（如果是新格式 soup_006）
    const numericId = id.replace(/[^0-9]/g, '')
    
    const questionsMap: Record<string, string[]> = {
      '1': [
        '他是一个人吗？',
        '他是自杀的吗？',
        '他的职业重要吗？',
        '故事发生在现代吗？'
      ],
      '2': [
        '敲门的是人吗？',
        '她认识敲门的人吗？',
        '她是一个人住吗？',
        '故事有恐怖元素吗？'
      ],
      '3': [
        '鞋子的主人死了吗？',
        '这是一起谋杀案吗？',
        '鞋子是红色的重要吗？',
        '故事发生在晚上吗？'
      ],
      '4': [
        '声音是人的声音吗？',
        '他是在自己家里吗？',
        '声音是真实的吗？',
        '他后来死了吗？'
      ],
      '5': [
        '照片中的人是她认识的吗？',
        '照片是近期拍的吗？',
        '她是一个人住吗？',
        '照片有什么异常吗？'
      ],
      '6': [
        '他很渴吗？',
        '杯子里是普通的水吗？',
        '他在自己家里吗？',
        '他之前经历了危险吗？'
      ],
      '7': [
        '有乐器吗？',
        '观众能听到声音吗？',
        '表演者在唱歌吗？',
        '跟残障有关吗？'
      ],
      '8': [
        '真的有14层吗？',
        '13楼存在吗？',
        '跟迷信有关吗？',
        '是编号的问题吗？'
      ],
      '9': [
        '所有东西都免费吗？',
        '顾客变多了吗？',
        '跟饮料有关吗？',
        '餐厅在亏钱吗？'
      ],
      '10': [
        '只能进去一次吗？',
        '可以同时开两个开关吗？',
        '跟温度有关吗？',
        '需要等待吗？'
      ],
      '11': [
        '有其他人帮忙吗？',
        '用了定时器吗？',
        '照片里有镜子吗？',
        '他的身体状况正常吗？'
      ],
      '12': [
        '他是人类吗？',
        '他真的救过人吗？',
        '他能下水吗？',
        '跟动物有关吗？'
      ],
      '13': [
        '跟日期有关吗？',
        '他中途离开过吗？',
        '跟跨年有关吗？',
        '计费方式重要吗？'
      ]
    }
    
    // 尝试使用原始ID或数字ID
    return questionsMap[id] || questionsMap[numericId] || [
      '他是一个人吗？',
      '这是一起谋杀案吗？',
      '故事发生在现代吗？',
      '他认识受害者吗？'
    ]
  }

  // 发送消息
  const handleSend = async (question: string) => {
    if (!question.trim()) return

    // 添加到已问过的问题
    setAskedQuestions(prev => [...prev, question])

    // 添加用户消息
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: question,
      timestamp: Date.now()
    }
    setMessages(prev => [...prev, userMessage])

    // 调用AI服务
    setIsLoading(true)
    try {
      const answer = await getAIAnswer(question, story)
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: answer,
        timestamp: Date.now()
      }
      setMessages(prev => [...prev, aiMessage])
    } catch (error) {
      console.error('发送消息失败:', error)
    } finally {
      setIsLoading(false)
    }
  }

  // 揭晓答案
  const handleReveal = () => {
    // 保存对话历史到 localStorage
    localStorage.setItem('chatHistory', JSON.stringify(messages))
    // 跳转到结果页面
    navigate(`/result/${story.id}`)
  }

  // 返回大厅
  const handleBack = () => {
    navigate('/')
  }

  // 提示
  const handleHint = async () => {
    setIsLoading(true)
    try {
      // 这里可以实现提示逻辑，比如生成一个提示问题
      const hintMessage: Message = {
        id: Date.now().toString(),
        role: 'assistant',
        content: '试着从故事的细节入手，想想可能的隐藏信息。',
        timestamp: Date.now()
      }
      setMessages(prev => [...prev, hintMessage])
    } catch (error) {
      console.error('获取提示失败:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 to-blue-800 text-white p-4">
      {/* 顶部导航 */}
      <div className="flex justify-between items-center mb-6">
        <button 
          onClick={handleBack}
          className="px-4 py-2 bg-blue-700 hover:bg-blue-600 rounded-lg transition-all duration-300 transform hover:scale-105 active:scale-95"
        >
          返回大厅
        </button>
        <h1 className="text-2xl font-bold text-gold">{story.title}</h1>
        <button 
          onClick={handleReveal}
          className="px-4 py-2 bg-red-600 hover:bg-red-500 rounded-lg transition-all duration-300 transform hover:scale-105 active:scale-95"
        >
          揭晓答案
        </button>
      </div>

      {/* 汤面区域 */}
      <div className="bg-blue-800 bg-opacity-50 rounded-xl p-4 mb-6 border border-blue-700">
        <div 
          className="flex justify-between items-center cursor-pointer"
          onClick={() => setIsSurfaceExpanded(!isSurfaceExpanded)}
        >
          <h2 className="text-xl font-semibold text-gold">汤面</h2>
          <span className="text-blue-300">
            {isSurfaceExpanded ? '▼' : '▶'}
          </span>
        </div>
        {isSurfaceExpanded && (
          <p className="mt-4 text-blue-100 leading-relaxed">
            {story.surface}
          </p>
        )}
      </div>

      {/* 快捷问题 */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gold mb-3">快捷问题</h3>
        <div className="flex flex-wrap gap-2">
          {quickQuestions.map((question, index) => (
            <button
              key={index}
              onClick={() => handleSend(question)}
              className={`
                px-4 py-2 rounded-lg transition-all duration-300 transform hover:scale-105 active:scale-95 text-sm
                ${askedQuestions.includes(question) 
                  ? 'bg-gray-600 text-gray-300 cursor-not-allowed' 
                  : 'bg-blue-700 hover:bg-blue-600'
                }
              `}
              disabled={askedQuestions.includes(question)}
            >
              {question}
            </button>
          ))}
        </div>
      </div>

      {/* 聊天区域 */}
      <div className="flex-1 mb-6">
        <ChatBox 
          messages={messages} 
          onSend={handleSend} 
          isLoading={isLoading}
        />
      </div>

      {/* 底部按钮 */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <button 
          onClick={handleHint}
          className="px-6 py-3 bg-blue-700 hover:bg-blue-600 rounded-lg transition-all duration-300 transform hover:scale-105 active:scale-95 text-center min-h-[48px]"
        >
          提示
        </button>
        <button 
          onClick={handleReveal}
          className="px-6 py-3 bg-red-600 hover:bg-red-500 rounded-lg transition-all duration-300 transform hover:scale-105 active:scale-95 text-center min-h-[48px]"
        >
          揭晓答案
        </button>
      </div>
    </div>
  )
}

export default Game