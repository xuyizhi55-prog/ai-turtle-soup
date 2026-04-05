import React, { useState, useRef, useEffect } from 'react'
import { Message } from '../types/types'
import MessageComponent from './Message'

interface ChatBoxProps {
  messages: Message[]
  onSend: (question: string) => void
  isLoading: boolean
}

const ChatBox: React.FC<ChatBoxProps> = ({ messages, onSend, isLoading }) => {
  const [input, setInput] = useState('')
  const [error, setError] = useState('')
  const [isSending, setIsSending] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // 自动滚动到底部
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // 发送消息
  const handleSend = () => {
    if (!input.trim()) {
      setError('请输入问题')
      setTimeout(() => setError(''), 3000)
      return
    }

    setIsSending(true)
    onSend(input)
    setInput('')
    
    // 发送动画
    setTimeout(() => {
      setIsSending(false)
    }, 500)
  }

  // 按回车发送
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="flex flex-col h-[60vh] bg-blue-900 bg-opacity-30 rounded-xl overflow-hidden border border-blue-800">
      {/* 消息列表 */}
      <div className="flex-1 p-4 overflow-y-auto">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-blue-300">
            <p className="text-lg">试着提问吧，比如「他是一个人吗？」</p>
          </div>
        ) : (
          messages.map((message) => (
            <MessageComponent
              key={message.id}
              role={message.role}
              content={message.content}
            />
          ))
        )}
        {isLoading && (
          <div className="flex justify-start mb-4">
            <div className="flex items-start gap-2 max-w-[80%]">
              <div className="text-2xl">🤖</div>
              <div className="p-3 rounded-lg shadow-md bg-gray-800 text-gray-200">
                AI思考中...
                <span className="inline-block ml-1 animate-pulse">
                  <span className="inline-block w-1 h-1 bg-current rounded-full mx-[2px] animate-bounce [animation-delay:0ms]"></span>
                  <span className="inline-block w-1 h-1 bg-current rounded-full mx-[2px] animate-bounce [animation-delay:100ms]"></span>
                  <span className="inline-block w-1 h-1 bg-current rounded-full mx-[2px] animate-bounce [animation-delay:200ms]"></span>
                </span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* 错误提示 */}
      {error && (
        <div className="bg-red-600 text-white p-3 m-4 rounded-lg shadow-md animate-fadeIn">
          {error}
        </div>
      )}

      {/* 输入区域 */}
      <div className="p-4 border-t border-blue-800">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="输入你的问题，比如'他是一个人吗？'"
            className={`
              flex-1 p-3 rounded-lg bg-blue-800 text-white placeholder-blue-400
              border border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500
              transition-all duration-300 transform ${isSending ? 'scale-[0.98]' : ''}
              min-h-[48px] sm:min-h-[48px]
            `}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim()}
            className={`
              px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:bg-gray-600
              text-white font-medium transition-all duration-300 transform hover:scale-105 active:scale-95
              flex items-center justify-center min-h-[48px] min-w-[48px] sm:min-w-[80px]
            `}
          >
            发送
          </button>
        </div>
      </div>
    </div>
  )
}

export default ChatBox