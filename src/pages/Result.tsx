import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { stories } from '../data/stories'
import { Message } from '../types/types'

const Result: React.FC = () => {
  const { storyId } = useParams<{ storyId: string }>()
  const navigate = useNavigate()
  const [story, setStory] = useState(stories[0])
  const [chatHistory, setChatHistory] = useState<Message[]>([])
  const [isHistoryExpanded, setIsHistoryExpanded] = useState(false)
  const [displayBottom, setDisplayBottom] = useState('')
  const [isTyping, setIsTyping] = useState(true)

  // 初始化故事和聊天历史
  useEffect(() => {
    if (storyId) {
      const foundStory = stories.find(s => s.id === storyId)
      if (foundStory) {
        setStory(foundStory)
      }
    }

    // 从 localStorage 读取聊天历史
    const savedHistory = localStorage.getItem('chatHistory')
    if (savedHistory) {
      try {
        const parsedHistory = JSON.parse(savedHistory)
        setChatHistory(parsedHistory)
      } catch (error) {
        console.error('解析聊天历史失败:', error)
      }
    }
  }, [storyId])

  // 汤底打字机效果
  useEffect(() => {
    if (story.bottom) {
      let index = 0
      const typingInterval = setInterval(() => {
        if (index < story.bottom.length) {
          setDisplayBottom(prev => prev + story.bottom.charAt(index))
          index++
        } else {
          clearInterval(typingInterval)
          setIsTyping(false)
        }
      }, 50)

      return () => clearInterval(typingInterval)
    }
  }, [story.bottom])

  // 再来一局
  const handlePlayAgain = () => {
    navigate('/')
  }

  // 分享功能
  const handleShare = () => {
    const shareUrl = window.location.href
    navigator.clipboard.writeText(shareUrl)
      .then(() => {
        alert('链接已复制到剪贴板！')
      })
      .catch(err => {
        console.error('复制失败:', err)
      })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 to-blue-800 text-white p-4">
      <div className="container mx-auto max-w-4xl">
        {/* 顶部标题 */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gold mb-4 animate-bounce">
            🎉 真相揭晓
          </h1>
          <h2 className="text-2xl font-semibold text-blue-200">
            {story.title}
          </h2>
        </div>

        {/* 汤底区域 */}
        <div className="bg-blue-800 bg-opacity-50 rounded-xl p-6 mb-8 border-2 border-gold shadow-lg animate-fadeIn">
          <h3 className="text-xl font-semibold text-gold mb-4">汤底</h3>
          <div className="text-blue-100 leading-relaxed">
            {displayBottom}
            {isTyping && (
              <span className="inline-block ml-1 animate-pulse">
                <span className="inline-block w-1 h-1 bg-current rounded-full mx-[2px] animate-bounce [animation-delay:0ms]"></span>
                <span className="inline-block w-1 h-1 bg-current rounded-full mx-[2px] animate-bounce [animation-delay:100ms]"></span>
                <span className="inline-block w-1 h-1 bg-current rounded-full mx-[2px] animate-bounce [animation-delay:200ms]"></span>
              </span>
            )}
          </div>
        </div>

        {/* 聊天历史 */}
        {chatHistory.length > 0 && (
          <div className="bg-blue-800 bg-opacity-50 rounded-xl p-6 mb-8 border border-blue-700">
            <div 
              className="flex justify-between items-center cursor-pointer mb-4"
              onClick={() => setIsHistoryExpanded(!isHistoryExpanded)}
            >
              <h3 className="text-xl font-semibold text-gold">对话回顾</h3>
              <span className="text-blue-300">
                {isHistoryExpanded ? '▼' : '▶'}
              </span>
            </div>
            {isHistoryExpanded && (
              <div className="space-y-3">
                {chatHistory.map((message) => (
                  <div 
                    key={message.id}
                    className={`
                      p-3 rounded-lg
                      ${message.role === 'user' 
                        ? 'bg-blue-700 text-white' 
                        : 'bg-gray-800 text-gray-200'
                      }
                    `}
                  >
                    <div className="font-medium mb-1">
                      {message.role === 'user' ? '你' : 'AI'}
                    </div>
                    <div>{message.content}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 底部按钮 */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button 
            onClick={handlePlayAgain}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-500 rounded-lg transition-all duration-300 transform hover:scale-105 active:scale-95 text-center min-h-[48px]"
          >
            再来一局
          </button>
          <button 
            onClick={handleShare}
            className="px-6 py-3 bg-green-600 hover:bg-green-500 rounded-lg transition-all duration-300 transform hover:scale-105 active:scale-95 text-center min-h-[48px]"
          >
            分享
          </button>
        </div>
      </div>
    </div>
  )
}

export default Result