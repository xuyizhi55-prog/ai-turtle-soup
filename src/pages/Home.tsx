import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { stories } from '../data/stories'

const Home: React.FC = () => {
  const navigate = useNavigate()
  const [visibleCards, setVisibleCards] = useState<number[]>([])

  // 卡片渐入动画
  useEffect(() => {
    const timer = setTimeout(() => {
      setVisibleCards(Array.from({ length: stories.length }, (_, i) => i))
    }, 100)

    return () => clearTimeout(timer)
  }, [])

  const handleCardClick = (storyId: string) => {
    navigate(`/game/${storyId}`)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 to-blue-800 text-white p-4">
      <div className="container mx-auto max-w-4xl">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gold mb-4 animate-fadeIn">
            AI 海龟汤游戏
          </h1>
          <p className="text-xl text-blue-200">
            挑战你的推理能力，揭开隐藏的真相
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {stories.map((story, index) => (
            <div
              key={story.id}
              className={`
                bg-blue-800 bg-opacity-50 rounded-xl p-6 border border-blue-700
                cursor-pointer transition-all duration-500 transform
                hover:scale-105 hover:shadow-lg hover:border-blue-500
                ${visibleCards.includes(index) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}
                shadow-md
              `}
              onClick={() => handleCardClick(story.id)}
              style={{
                transitionDelay: `${index * 100}ms`
              }}
            >
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-gold">
                  {story.title}
                </h2>
                <span className={`
                  px-3 py-1 rounded-full text-sm font-medium
                  ${story.difficulty === 'easy' ? 'bg-green-600' : 
                    story.difficulty === 'medium' ? 'bg-yellow-600' : 'bg-red-600'}
                `}>
                  {story.difficulty === 'easy' ? '简单' : 
                    story.difficulty === 'medium' ? '中等' : '困难'}
                </span>
              </div>
              <p className="text-blue-100 mb-4 line-clamp-3">
                {story.surface}
              </p>
              <div className="flex justify-between items-center">
                <span className="text-blue-300 text-sm">
                  预计时长: {story.difficulty === 'easy' ? '5-10分钟' : 
                    story.difficulty === 'medium' ? '10-15分钟' : '15-20分钟'}
                </span>
                <button
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg transition-all duration-300 transform hover:scale-105"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleCardClick(story.id)
                  }}
                >
                  开始游戏
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Home