import React, { useState, useEffect } from 'react'

interface MessageProps {
  role: 'user' | 'assistant'
  content: string
}

const Message: React.FC<MessageProps> = ({ role, content }) => {
  const [displayContent, setDisplayContent] = useState('')
  const [isTyping, setIsTyping] = useState(true)

  useEffect(() => {
    if (role === 'assistant') {
      let index = 0
      const typingInterval = setInterval(() => {
        if (index < content.length) {
          setDisplayContent(prev => prev + content.charAt(index))
          index++
        } else {
          clearInterval(typingInterval)
          setIsTyping(false)
        }
      }, 30)

      return () => clearInterval(typingInterval)
    } else {
      setDisplayContent(content)
      setIsTyping(false)
    }
  }, [role, content])

  return (
    <div className={`flex mb-4 ${role === 'user' ? 'justify-end' : 'justify-start'}`}>
      <div 
        className={`flex items-start gap-2 max-w-[80%] ${role === 'user' ? 'flex-row-reverse' : ''}`}
      >
        <div className={`text-2xl ${role === 'user' ? 'order-1' : 'order-0'}`}>
          {role === 'user' ? '🧑' : '🤖'}
        </div>
        <div 
          className={`
            p-3 rounded-lg shadow-md
            ${role === 'user' 
              ? 'bg-blue-600 text-white' 
              : 'bg-gray-800 text-gray-200'
            }
            transition-all duration-300 transform hover:scale-[1.01]
          `}
        >
          {displayContent}
          {isTyping && (
            <span className="inline-block ml-1 animate-pulse">
              <span className="inline-block w-1 h-1 bg-current rounded-full mx-[2px] animate-bounce [animation-delay:0ms]"></span>
              <span className="inline-block w-1 h-1 bg-current rounded-full mx-[2px] animate-bounce [animation-delay:100ms]"></span>
              <span className="inline-block w-1 h-1 bg-current rounded-full mx-[2px] animate-bounce [animation-delay:200ms]"></span>
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

export default Message