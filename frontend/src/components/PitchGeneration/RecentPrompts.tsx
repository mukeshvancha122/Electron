import React from 'react'
import './RecentPrompts.css'

export interface RecentPrompt {
  id: string
  title: string
  preview: string
  date: string
  conversationId?: string
}

interface RecentPromptsProps {
  onPromptClick?: (promptId: string) => void
}

const dummyPrompts: RecentPrompt[] = [
  {
    id: '1',
    title: 'Sustainable Fashion Trends',
    preview: 'Hi, I\'m a contributing editor at Green News, and we\'re looking for interviews with industry experts...',
    date: '2 days ago',
    conversationId: 'conv_1'
  },
  {
    id: '2',
    title: 'Tech Innovation Discussion',
    preview: 'We\'re seeking thought leaders in AI and machine learning to discuss the future of technology...',
    date: '5 days ago',
    conversationId: 'conv_2'
  },
  {
    id: '3',
    title: 'Lifestyle & Organization',
    preview: 'Looking for experts in home organization and minimalist living to feature in our upcoming issue...',
    date: '1 week ago',
    conversationId: 'conv_3'
  }
]

export const RecentPrompts: React.FC<RecentPromptsProps> = ({ onPromptClick }) => {
  const handlePromptClick = (prompt: RecentPrompt) => {
    if (onPromptClick && prompt.conversationId) {
      onPromptClick(prompt.conversationId)
    }
  }

  return (
    <div className="recent-prompts">
      <div className="recent-prompts-header">
        <h3 className="recent-prompts-title">RECENT PROMPTS</h3>
        <div className="recent-prompts-line"></div>
      </div>
      <div className="recent-prompts-list">
        {dummyPrompts.map((prompt) => (
          <div 
            key={prompt.id} 
            className="recent-prompts-item"
            onClick={() => handlePromptClick(prompt)}
          >
            <div className="recent-prompts-item-header">
              <span className="recent-prompts-item-title">{prompt.title}</span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M6 9L12 15L18 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </svg>
            </div>
            <p className="recent-prompts-item-preview">{prompt.preview}</p>
            <span className="recent-prompts-item-date">{prompt.date}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

