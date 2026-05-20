import React, { useState, useRef, useEffect } from 'react'
import { runModel, getDraftById, saveMediaOpportunity, aiChat, getErrorMessage } from '../../services/api/pitch'
import { Modal } from '../ui/Modal'
import './MediaOpportunity.css'

interface MediaOpportunityProps {
  selectedClientId?: string
  conversationToLoad?: string | null
  onConversationLoaded?: () => void
}

interface Message {
  id: string
  text: string
  timestamp: Date
  type: 'user' | 'ai'
  hasFile?: boolean
  fileName?: string
}

// Conversation history data - maps conversation IDs to full message arrays
const conversationHistory: Record<string, Message[]> = {
  'conv_1': [
    {
      id: '1',
      text: "Hi, I'm a contributing editor at Green News, and we're looking for interviews with industry experts to discuss the latest trends in sustainable fashion. Do you have any clients who would be a good fit?",
      timestamp: new Date('2024-01-15T10:30:00Z'),
      type: 'user',
      hasFile: false
    },
    {
      id: '2',
      text: "Thank you for reaching out! I'd be happy to help you find the perfect expert for your sustainable fashion feature.\n\nI have a client who would be an excellent fit: **Becca Bloom**, a Los Angeles lifestyle influencer and former fashion magazine editor. She has extensive experience in sustainable fashion and has been featured in major publications including Vogue.\n\nBecca can speak to:\n• Sustainable organization practices\n• Minimalist lifestyle approaches\n• The intersection of fashion and functionality\n• Her journey from fashion editor to organization expert\n\nWould you like me to draft a pitch for Becca?",
      timestamp: new Date('2024-01-15T10:31:00Z'),
      type: 'ai',
      hasFile: false
    }
  ],
  'conv_2': [
    {
      id: '3',
      text: "We're seeking thought leaders in AI and machine learning to discuss the future of technology and its impact on society. Looking for experts who can provide insights on emerging trends.",
      timestamp: new Date('2024-01-16T14:20:00Z'),
      type: 'user',
      hasFile: true,
      fileName: 'tech_interview_requirements.pdf'
    },
    {
      id: '4',
      text: "I've reviewed your requirements document. I have **Alex Chen**, a tech entrepreneur and startup founder with deep expertise in AI and machine learning. Alex was featured in TechCrunch and Forbes 30 Under 30 (2023).\n\nAlex can discuss:\n• Future of AI startups\n• Machine learning trends\n• Technology's impact on society\n• Emerging AI applications\n\nI can prepare a tailored pitch highlighting Alex's unique perspective. Should I proceed?",
      timestamp: new Date('2024-01-16T14:22:00Z'),
      type: 'ai',
      hasFile: false
    }
  ],
  'conv_3': [
    {
      id: '5',
      text: "Looking for experts in home organization and minimalist living to feature in our upcoming issue. We're particularly interested in professionals who can share practical tips and sustainable solutions.",
      timestamp: new Date('2024-01-17T09:15:00Z'),
      type: 'user',
      hasFile: false
    },
    {
      id: '6',
      text: "Perfect! **Becca Bloom** would be ideal for this feature as well. Her expertise in home organization and minimalist living, combined with her sustainable approach, makes her a standout candidate.\n\nBecca has been recognized as:\n• Refinery Trendsetter of the Year (2023)\n• Featured in Vogue for innovative storage solutions\n\nShe can provide:\n• Practical organization tips\n• Sustainable living strategies\n• Minimalist lifestyle guidance\n• Real-world examples from her own home\n\nWould you like me to create a pitch specifically tailored to your home organization feature?",
      timestamp: new Date('2024-01-17T09:16:00Z'),
      type: 'ai',
      hasFile: false
    }
  ]
}

// Default messages for initial load
const dummyMessages: Message[] = [
  ...conversationHistory['conv_1'],
  ...conversationHistory['conv_2'],
  ...conversationHistory['conv_3']
]

export const MediaOpportunity: React.FC<MediaOpportunityProps> = ({ 
  selectedClientId = '1',
  conversationToLoad,
  onConversationLoaded
}) => {
  const [messages, setMessages] = useState<Message[]>(dummyMessages)
  const [mediaText, setMediaText] = useState<string>('')
  const [attachedFile, setAttachedFile] = useState<File | null>(null)
  const [attachedFileName, setAttachedFileName] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null)
  const [editingText, setEditingText] = useState<string>('')
  const [editingFile, setEditingFile] = useState<File | null>(null)
  const [editingFileName, setEditingFileName] = useState<string | null>(null)
  const [selectedText, setSelectedText] = useState<string>('')
  const [selectionPopup, setSelectionPopup] = useState<{ visible: boolean; x: number; y: number }>({ visible: false, x: 0, y: 0 })
  const [isAIChatModalOpen, setIsAIChatModalOpen] = useState<boolean>(false)
  const [aiChatContext, setAiChatContext] = useState<string>('')
  const [aiChatMessages, setAiChatMessages] = useState<Message[]>([])
  const [aiChatInput, setAiChatInput] = useState<string>('')
  const [isAiChatLoading, setIsAiChatLoading] = useState<boolean>(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const editInputRef = useRef<HTMLTextAreaElement>(null)
  const editFileInputRef = useRef<HTMLInputElement>(null)
  const selectionTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const aiChatMessagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    if (isAIChatModalOpen && aiChatMessagesEndRef.current) {
      aiChatMessagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [aiChatMessages, isAIChatModalOpen])

  // Handle text selection on AI messages
  useEffect(() => {
    const handleMouseUp = () => {
      const selection = window.getSelection()
      if (!selection || selection.rangeCount === 0) {
        if (selectionTimeoutRef.current) {
          clearTimeout(selectionTimeoutRef.current)
        }
        selectionTimeoutRef.current = setTimeout(() => {
          setSelectionPopup({ visible: false, x: 0, y: 0 })
          setSelectedText('')
        }, 100)
        return
      }

      const selectedText = selection.toString().trim()
      if (selectedText.length === 0) {
        if (selectionTimeoutRef.current) {
          clearTimeout(selectionTimeoutRef.current)
        }
        selectionTimeoutRef.current = setTimeout(() => {
          setSelectionPopup({ visible: false, x: 0, y: 0 })
          setSelectedText('')
        }, 100)
        return
      }

      // Check if selection is within an AI message bubble
      const range = selection.getRangeAt(0)
      const container = range.commonAncestorContainer
      const aiMessageBubble = container.nodeType === Node.TEXT_NODE
        ? container.parentElement?.closest('.media-opportunity-message-bubble--ai')
        : (container as Element).closest('.media-opportunity-message-bubble--ai')

      if (aiMessageBubble) {
        const rect = range.getBoundingClientRect()
        setSelectedText(selectedText)
        setSelectionPopup({
          visible: true,
          x: rect.left + rect.width / 2,
          y: rect.top - 10
        })
      } else {
        if (selectionTimeoutRef.current) {
          clearTimeout(selectionTimeoutRef.current)
        }
        selectionTimeoutRef.current = setTimeout(() => {
          setSelectionPopup({ visible: false, x: 0, y: 0 })
          setSelectedText('')
        }, 100)
      }
    }

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (!target.closest('.media-opportunity-selection-popup') && !target.closest('.media-opportunity-message-bubble--ai')) {
        setSelectionPopup({ visible: false, x: 0, y: 0 })
        setSelectedText('')
        window.getSelection()?.removeAllRanges()
      }
    }

    document.addEventListener('mouseup', handleMouseUp)
    document.addEventListener('click', handleClickOutside)

    return () => {
      document.removeEventListener('mouseup', handleMouseUp)
      document.removeEventListener('click', handleClickOutside)
      if (selectionTimeoutRef.current) {
        clearTimeout(selectionTimeoutRef.current)
      }
    }
  }, [])

  // Load conversation when conversationToLoad changes
  useEffect(() => {
    if (conversationToLoad && conversationHistory[conversationToLoad]) {
      setMessages(conversationHistory[conversationToLoad])
      if (onConversationLoaded) {
        onConversationLoaded()
      }
    }
  }, [conversationToLoad, onConversationLoaded])

  const handleFileAttach = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setAttachedFile(file)
      setAttachedFileName(file.name)
      setError(null)
    }
  }

  const handleRemoveFile = () => {
    setAttachedFile(null)
    setAttachedFileName(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const getLastUserMessage = () => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].type === 'user') {
        return messages[i]
      }
    }
    return null
  }

  const handleEditMessage = (messageId: string) => {
    const message = messages.find(m => m.id === messageId)
    if (message && message.type === 'user') {
      setEditingMessageId(messageId)
      setEditingText(message.text)
      // Note: We can't restore the original file from the message, but we can show the filename
      setEditingFileName(message.fileName || null)
      setEditingFile(null) // Reset file, user can re-upload if needed
    }
  }

  const handleCancelEdit = () => {
    setEditingMessageId(null)
    setEditingText('')
    setEditingFile(null)
    setEditingFileName(null)
    if (editFileInputRef.current) {
      editFileInputRef.current.value = ''
    }
  }

  const handleEditFileAttach = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setEditingFile(file)
      setEditingFileName(file.name)
      setError(null)
    }
  }

  const handleRemoveEditFile = () => {
    setEditingFile(null)
    setEditingFileName(null)
    if (editFileInputRef.current) {
      editFileInputRef.current.value = ''
    }
  }

  const handleCloseEditModal = () => {
    handleCancelEdit()
  }

  const handleResubmitEditedMessage = async () => {
    if (!editingText.trim() && !editingFile) return
    if (!editingMessageId) return

    setIsLoading(true)
    setError(null)

    try {
      // Update the message text and file info
      setMessages(prev => prev.map(msg => 
        msg.id === editingMessageId 
          ? { 
              ...msg, 
              text: editingText, 
              timestamp: new Date(),
              hasFile: !!editingFile || !!editingFileName,
              fileName: editingFileName || undefined
            }
          : msg
      ))

      // Remove any AI responses that came after this message
      const messageIndex = messages.findIndex(m => m.id === editingMessageId)
      if (messageIndex !== -1) {
        setMessages(prev => prev.slice(0, messageIndex + 1))
      }

      // Save media opportunity
      await saveMediaOpportunity(editingText, editingFile || undefined)

      // Simulate AI response delay
      await new Promise(resolve => setTimeout(resolve, 1500))

      // Run the AI model with edited text and file
      const response = await runModel({
        mediaText: editingText,
        clientId: selectedClientId,
        attachedFile: editingFile || undefined
      })

      if (response.success && response.draftId) {
        const draft = await getDraftById(response.draftId)
        const draftContent = draft?.content ?? "Pitch draft updated."
        const aiMessage: Message = {
          id: `ai_${Date.now()}`,
          text: draftContent,
          timestamp: new Date(),
          type: 'ai',
          hasFile: false
        }
        setMessages(prev => [...prev, aiMessage])
      } else {
        setError(response.message || 'Failed to generate pitch')
      }

      setEditingMessageId(null)
      setEditingText('')
      setEditingFile(null)
      setEditingFileName(null)
      if (editFileInputRef.current) {
        editFileInputRef.current.value = ''
      }
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setIsLoading(false)
    }
  }

  const handleAskAboutSelection = () => {
    if (!selectedText.trim()) return

    // Open the AI chat modal with the selected text as context
    setAiChatContext(selectedText)
    setIsAIChatModalOpen(true)
    setSelectionPopup({ visible: false, x: 0, y: 0 })
    
    // Clear selection
    window.getSelection()?.removeAllRanges()
    
    // Initialize modal with context message
    const initialUserMessage: Message = {
      id: `ai_chat_user_${Date.now()}`,
      text: `Tell me more about: "${selectedText}"`,
      timestamp: new Date(),
      type: 'user',
      hasFile: false
    }

    setAiChatMessages([initialUserMessage])
    setSelectedText('')
    
    // Generate initial AI response
    handleAiChatSend(initialUserMessage.text, true)
  }

  const handleAiChatSend = async (text?: string, isInitial = false) => {
    const messageText = text || aiChatInput.trim()
    if (!messageText) return

    setIsAiChatLoading(true)

    try {
      if (!isInitial) {
        const userMessage: Message = {
          id: `ai_chat_user_${Date.now()}`,
          text: messageText,
          timestamp: new Date(),
          type: 'user',
          hasFile: false
        }
        setAiChatMessages(prev => [...prev, userMessage])
        setAiChatInput('')
      }

      const res = await aiChat({
        message: messageText,
        context: aiChatContext || undefined,
        clientId: selectedClientId || undefined,
      })

      const aiMessage: Message = {
        id: `ai_chat_ai_${Date.now()}`,
        text: res.response || 'No response.',
        timestamp: new Date(),
        type: 'ai',
        hasFile: false
      }
      setAiChatMessages(prev => [...prev, aiMessage])
    } catch (err) {
      const aiMessage: Message = {
        id: `ai_chat_ai_${Date.now()}`,
        text: getErrorMessage(err),
        timestamp: new Date(),
        type: 'ai',
        hasFile: false
      }
      setAiChatMessages(prev => [...prev, aiMessage])
    } finally {
      setIsAiChatLoading(false)
    }
  }

  const handleCloseAiChatModal = () => {
    setIsAIChatModalOpen(false)
    setAiChatMessages([])
    setAiChatInput('')
    setAiChatContext('')
  }

  const generateContextualResponse = (text: string): string => {
    const lowerText = text.toLowerCase()
    
    // Generate contextual responses based on keywords
    if (lowerText.includes('becca bloom') || lowerText.includes('becca')) {
      return `**Becca Bloom** is a Los Angeles-based lifestyle influencer and former fashion magazine editor with over 10 years of experience in sustainable living and home organization.\n\n**Key Highlights:**\n• Featured in Vogue, Refinery29, and Architectural Digest\n• Refinery Trendsetter of the Year (2023)\n• Expert in minimalist living and sustainable organization\n• Author of "The Organized Home" (2022)\n• 500K+ Instagram followers\n\n**Her Expertise Includes:**\n• Sustainable organization practices that reduce waste\n• Minimalist lifestyle approaches for modern living\n• The intersection of fashion and functionality\n• Real-world examples from her own home transformation\n\nWould you like me to create a more detailed pitch highlighting specific aspects of Becca's expertise?`
    }
    
    if (lowerText.includes('sustainable') || lowerText.includes('sustainability')) {
      return `**Sustainable Living** refers to practices that reduce environmental impact while maintaining quality of life.\n\n**In the context of home organization:**\n• Using eco-friendly storage solutions (bamboo, recycled materials)\n• Repurposing items instead of buying new\n• Reducing waste through thoughtful organization\n• Choosing products with minimal environmental footprint\n\n**Why it matters for PR:**\nSustainable living is a growing trend, with consumers increasingly interested in eco-friendly solutions. Clients who can speak to sustainability have a competitive edge in media opportunities.\n\nWould you like me to find more clients who specialize in sustainable living?`
    }
    
    if (lowerText.includes('minimalist') || lowerText.includes('minimalism')) {
      return `**Minimalist Living** is a lifestyle philosophy focused on living with less, prioritizing quality over quantity, and finding freedom through simplicity.\n\n**Key Principles:**\n• Intentional ownership - keeping only what adds value\n• Decluttering regularly to maintain clarity\n• Focusing on experiences over possessions\n• Creating space for what truly matters\n\n**Media Appeal:**\nMinimalism resonates with audiences seeking simplicity and intentionality in their lives. It's a popular topic for lifestyle publications, home design magazines, and wellness platforms.\n\nWould you like me to identify other clients who can speak to minimalist living?`
    }
    
    if (lowerText.includes('vogue') || lowerText.includes('refinery')) {
      return `**Media Recognition** is crucial for establishing credibility in PR.\n\n**Vogue** - One of the world's most prestigious fashion and lifestyle magazines, reaching millions of readers globally.\n\n**Refinery29** - A leading digital media company focused on millennial and Gen Z audiences, known for trendsetting content.\n\n**Why Media Mentions Matter:**\n• Establishes authority and expertise\n• Increases visibility and reach\n• Validates client's position as a thought leader\n• Makes pitches more compelling to editors\n\n**Our clients have been featured in:**\n• Vogue, Refinery29, Architectural Digest\n• Forbes, TechCrunch, The New York Times\n• Various podcasts and TV appearances\n\nWould you like me to create a pitch highlighting a client's media recognition?`
    }
    
    if (lowerText.includes('organization') || lowerText.includes('organize')) {
      return `**Home Organization** involves creating systems and structures to manage belongings efficiently, reduce clutter, and create functional living spaces.\n\n**Key Benefits:**\n• Reduces stress and mental clutter\n• Saves time by making items easy to find\n• Creates a more peaceful living environment\n• Can be sustainable and eco-friendly\n\n**Popular Topics:**\n• Small space organization\n• Sustainable storage solutions\n• Decluttering methods\n• Organization for families\n• Digital organization\n\n**Media Opportunities:**\nHome organization is a perennial topic for lifestyle publications, home design shows, and DIY platforms.\n\nWould you like me to find clients who specialize in specific areas of home organization?`
    }
    
    // Default response for any other selection
    return `I'd be happy to provide more information about "${text}".\n\nThis topic relates to several areas where our clients have expertise. Let me break down the key points:\n\n**Relevance:**\nThis concept is important in the context of media opportunities and client positioning.\n\n**Key Considerations:**\n• How this relates to current media trends\n• Why editors and journalists find this valuable\n• How our clients can speak to this topic\n• Best practices for pitching this angle\n\nWould you like me to:\n1. Find clients who can speak to this topic?\n2. Create a pitch specifically about this?\n3. Provide more detailed information?`
  }

  const handleRunModel = async () => {
    if (!mediaText.trim() && !attachedFile) {
      setError('Please provide media text or attach a file')
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      // Save media opportunity first
      await saveMediaOpportunity(mediaText, attachedFile || undefined)

      // Add user message to the chat
      const userMessage: Message = {
        id: `msg_${Date.now()}`,
        text: mediaText,
        timestamp: new Date(),
        type: 'user',
        hasFile: !!attachedFile,
        fileName: attachedFileName || undefined
      }

      setMessages(prev => [...prev, userMessage])

      // Simulate AI response delay
      await new Promise(resolve => setTimeout(resolve, 1500))

      // Run the AI model
      const response = await runModel({
        mediaText,
        clientId: selectedClientId,
        attachedFile: attachedFile || undefined
      })

      if (response.success && response.draftId) {
        const draft = await getDraftById(response.draftId)
        const draftContent = draft?.content ?? "Pitch draft generated. View the draft in the panel or download it."
        const aiMessage: Message = {
          id: `ai_${Date.now()}`,
          text: draftContent,
          timestamp: new Date(),
          type: 'ai',
          hasFile: false
        }
        setMessages(prev => [...prev, aiMessage])
      } else {
        setError(response.message || 'Failed to generate pitch')
      }

      setMediaText('')
      setAttachedFile(null)
      setAttachedFileName(null)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setIsLoading(false)
    }
  }

  const formatTimestamp = (date: Date) => {
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    
    if (days === 0) {
      const hours = Math.floor(diff / (1000 * 60 * 60))
      if (hours === 0) {
        const minutes = Math.floor(diff / (1000 * 60))
        return minutes <= 1 ? 'Just now' : `${minutes} minutes ago`
      }
      return hours === 1 ? '1 hour ago' : `${hours} hours ago`
    } else if (days === 1) {
      return 'Yesterday'
    } else if (days < 7) {
      return `${days} days ago`
    } else {
      return date.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })
    }
  }

  return (
    <div className="media-opportunity">
      <div className="media-opportunity-header">
        <div className="media-opportunity-header-left">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="media-opportunity-header-icon">
            <path d="M3 9L12 2L21 9V20C21 20.5304 20.7893 21.0391 20.4142 21.4142C20.0391 21.7893 19.5304 22 19 22H5C4.46957 22 3.96086 21.7893 3.58579 21.4142C3.21071 21.0391 3 20.5304 3 20V9Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <path d="M9 22V12H15V22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </svg>
          <h2 className="media-opportunity-title">Media Opportunity</h2>
        </div>
      </div>
      
      <div className="media-opportunity-chat-container">
        <div className="media-opportunity-messages">
          {messages.map((message) => {
            const isEditing = editingMessageId === message.id

            return (
              <div key={message.id} className={`media-opportunity-message media-opportunity-message--${message.type}`}>
                <div className={`media-opportunity-message-bubble media-opportunity-message-bubble--${message.type}`}>
                  {message.hasFile && message.fileName && (
                    <div className="media-opportunity-message-file">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                        <path d="M14 2V8H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                      </svg>
                      <span>{message.fileName}</span>
                    </div>
                  )}
                  <>
                    <p className="media-opportunity-message-text">
                      {message.text}
                    </p>
                    <div className="media-opportunity-message-footer">
                      <div className="media-opportunity-message-time">
                        {formatTimestamp(message.timestamp)}
                      </div>
                      {message.type === 'user' && (
                        <button
                          className="media-opportunity-edit-button"
                          onClick={() => handleEditMessage(message.id)}
                          title="Edit prompt"
                          aria-label="Edit prompt"
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M11 4H4C3.46957 4 2.96086 4.21071 2.58579 4.58579C2.21071 4.96086 2 5.46957 2 6V20C2 20.5304 2.21071 21.0391 2.58579 21.4142C2.96086 21.7893 3.46957 22 4 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            <path d="M18.5 2.5C18.8978 2.10218 19.4374 1.87868 20 1.87868C20.5626 1.87868 21.1022 2.10218 21.5 2.5C21.8978 2.89782 22.1213 3.43739 22.1213 4C22.1213 4.56261 21.8978 5.10218 21.5 5.5L12 15L8 16L9 12L18.5 2.5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        </button>
                      )}
                    </div>
                  </>
                </div>
              </div>
            )
          })}
          {isLoading && (
            <div className="media-opportunity-message media-opportunity-message--ai">
              <div className="media-opportunity-message-bubble media-opportunity-message-bubble--ai">
                <div className="media-opportunity-typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="media-opportunity-input-container">
          {error && (
            <div className="media-opportunity-error">{error}</div>
          )}
          
          {attachedFileName && (
            <div className="media-opportunity-file-preview">
              <div className="media-opportunity-file-preview-content">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                  <path d="M14 2V8H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                </svg>
                <span>{attachedFileName}</span>
              </div>
              <button 
                className="media-opportunity-file-remove"
                onClick={handleRemoveFile}
                aria-label="Remove file"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          )}

          <div className="media-opportunity-input-wrapper">
            <div className="media-opportunity-text-input-wrapper">
              <textarea
                className="media-opportunity-text-input"
                placeholder="Type your media opportunity here..."
                value={mediaText}
                onChange={(e) => setMediaText(e.target.value)}
                rows={1}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    if (mediaText.trim() || attachedFile) {
                      handleRunModel()
                    }
                  }
                }}
              />
              <div className="media-opportunity-input-actions">
                <button
                  className="media-opportunity-action-btn"
                  title="Link"
                  aria-label="Add link"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M10 13C10.4295 13.5741 10.9774 14.0491 11.6066 14.3929C12.2357 14.7367 12.9315 14.9411 13.6466 14.9923C14.3618 15.0435 15.0796 14.9403 15.7513 14.6897C16.4231 14.4392 17.0331 14.047 17.54 13.54L20.54 10.54C21.4508 9.59695 21.9548 8.33394 21.9434 7.02296C21.932 5.71198 21.4061 4.45791 20.4791 3.53087C19.5521 2.60383 18.298 2.07799 16.987 2.0666C15.676 2.0552 14.413 2.55918 13.47 3.46997L11.75 5.17997" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M14 11C13.5705 10.4259 13.0226 9.95085 12.3934 9.60707C11.7643 9.26329 11.0685 9.05886 10.3534 9.00766C9.63824 8.95645 8.92037 9.05972 8.24864 9.31026C7.5769 9.5608 6.96695 9.95304 6.45997 10.46L3.45997 13.46C2.54918 14.403 2.04519 15.6661 2.05659 16.977C2.06798 18.288 2.59382 19.5421 3.52086 20.4691C4.44791 21.3962 5.70198 21.922 7.01296 21.9334C8.32394 21.9448 9.58695 21.4408 10.53 20.53L12.24 18.82" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </button>
                <button
                  className="media-opportunity-action-btn"
                  title="Image"
                  aria-label="Add image"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <circle cx="8.5" cy="8.5" r="1.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M21 15L16 10L5 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  id="file-attach"
                  className="media-opportunity-file-input"
                  onChange={handleFileAttach}
                  accept=".pdf,.doc,.docx,.txt"
                />
                <label htmlFor="file-attach" className="media-opportunity-action-btn media-opportunity-action-btn--upload" title="Upload">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M21 15V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M7 10L12 5L17 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M12 5V15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </label>
                <button
                  className="media-opportunity-send-button"
                  onClick={handleRunModel}
                  disabled={(!mediaText.trim() && !attachedFile) || isLoading}
                  aria-label="Generate pitch"
                >
                  {isLoading ? (
                    <svg className="media-opportunity-spinner" width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeDasharray="32" strokeDashoffset="32">
                        <animate attributeName="stroke-dasharray" dur="2s" values="0 32;16 16;0 32;0 32" repeatCount="indefinite" />
                        <animate attributeName="stroke-dashoffset" dur="2s" values="0;-16;-32;-32" repeatCount="indefinite" />
                      </circle>
                    </svg>
                  ) : (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M22 2L11 13M22 2L15 22L11 13M22 2L2 9L11 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Message Modal */}
      {editingMessageId && (
        <Modal
          isOpen={!!editingMessageId}
          onClose={handleCloseEditModal}
          title="Edit Prompt"
          description="Edit your message and resubmit to generate a new pitch"
          className="modal-content--edit-prompt"
        >
          <div className="media-opportunity-edit-modal-content">
            {editingFileName && !editingFile && (
              <div className="media-opportunity-edit-modal-file-preview">
                <div className="media-opportunity-edit-modal-file-preview-content">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                    <path d="M14 2V8H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                  </svg>
                  <span>{editingFileName}</span>
                </div>
                <button 
                  className="media-opportunity-edit-modal-file-remove"
                  onClick={handleRemoveEditFile}
                  aria-label="Remove file"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>
            )}
            {editingFile && (
              <div className="media-opportunity-edit-modal-file-preview">
                <div className="media-opportunity-edit-modal-file-preview-content">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                    <path d="M14 2V8H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                  </svg>
                  <span>{editingFileName}</span>
                </div>
                <button 
                  className="media-opportunity-edit-modal-file-remove"
                  onClick={handleRemoveEditFile}
                  aria-label="Remove file"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>
            )}
            <div className="media-opportunity-edit-modal-textarea-wrapper">
              <textarea
                ref={editInputRef}
                className="media-opportunity-edit-modal-textarea"
                value={editingText}
                onChange={(e) => setEditingText(e.target.value)}
                placeholder="Edit your prompt here..."
                rows={10}
                autoFocus
              />
            </div>
            <div className="media-opportunity-edit-modal-file-upload">
              <input
                ref={editFileInputRef}
                type="file"
                id="edit-file-attach"
                className="media-opportunity-edit-modal-file-input"
                onChange={handleEditFileAttach}
                accept=".pdf,.doc,.docx,.txt"
              />
              <label htmlFor="edit-file-attach" className="media-opportunity-edit-modal-file-upload-button">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M21 15V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M7 10L12 5L17 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M12 5V15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <span>Upload File</span>
              </label>
            </div>
            <div className="media-opportunity-edit-modal-actions">
              <button
                className="media-opportunity-edit-modal-cancel"
                onClick={handleCloseEditModal}
              >
                Cancel
              </button>
              <button
                className="media-opportunity-edit-modal-done"
                onClick={handleResubmitEditedMessage}
                disabled={(!editingText.trim() && !editingFile) || isLoading}
              >
                {isLoading ? 'Submitting...' : 'Done'}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Text Selection Popup */}
      {selectionPopup.visible && selectedText && (
        <div
          className="media-opportunity-selection-popup"
          style={{
            position: 'fixed',
            left: `${selectionPopup.x}px`,
            top: `${selectionPopup.y}px`,
            transform: 'translate(-50%, -100%)',
            zIndex: 1000
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            className="media-opportunity-selection-popup-button"
            onClick={handleAskAboutSelection}
            disabled={isLoading}
            title="Ask AI about this text"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M21 15C21 15.5304 20.7893 16.0391 20.4142 16.4142C20.0391 16.7893 19.5304 17 19 17H7L3 21V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H19C19.5304 3 20.0391 3.21071 20.4142 3.58579C20.7893 3.96086 21 4.46957 21 5V15Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
              <path d="M9 9H15M9 13H12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
            </svg>
            <span>Ask AI</span>
          </button>
        </div>
      )}

      {/* AI Chat Modal */}
      {isAIChatModalOpen && (
        <Modal
          isOpen={isAIChatModalOpen}
          onClose={handleCloseAiChatModal}
          title="AI Assistant"
          description={`Ask questions about: "${aiChatContext}"`}
          className="modal-content--ai-chat"
          wide={true}
        >
          <div className="ai-chat-modal-content">
            <div className="ai-chat-messages">
              {aiChatMessages.map((message) => (
                <div key={message.id} className={`ai-chat-message ai-chat-message--${message.type}`}>
                  <div className={`ai-chat-message-bubble ai-chat-message-bubble--${message.type}`}>
                    <p className="ai-chat-message-text">{message.text}</p>
                    <div className="ai-chat-message-time">
                      {formatTimestamp(message.timestamp)}
                    </div>
                  </div>
                </div>
              ))}
              {isAiChatLoading && (
                <div className="ai-chat-message ai-chat-message--ai">
                  <div className="ai-chat-message-bubble ai-chat-message-bubble--ai">
                    <div className="media-opportunity-typing-indicator">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                  </div>
                </div>
              )}
              <div ref={aiChatMessagesEndRef} />
            </div>

            <div className="ai-chat-input-container">
              <div className="ai-chat-input-wrapper">
                <textarea
                  className="ai-chat-input"
                  placeholder="Ask a follow-up question..."
                  value={aiChatInput}
                  onChange={(e) => setAiChatInput(e.target.value)}
                  rows={1}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault()
                      if (aiChatInput.trim()) {
                        handleAiChatSend()
                      }
                    }
                  }}
                />
                <button
                  className="ai-chat-send-button"
                  onClick={() => handleAiChatSend()}
                  disabled={!aiChatInput.trim() || isAiChatLoading}
                  aria-label="Send message"
                >
                  {isAiChatLoading ? (
                    <svg className="media-opportunity-spinner" width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeDasharray="32" strokeDashoffset="32">
                        <animate attributeName="stroke-dasharray" dur="2s" values="0 32;16 16;0 32;0 32" repeatCount="indefinite" />
                        <animate attributeName="stroke-dashoffset" dur="2s" values="0;-16;-32;-32" repeatCount="indefinite" />
                      </circle>
                    </svg>
                  ) : (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M22 2L11 13M22 2L15 22L11 13M22 2L2 9L11 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
