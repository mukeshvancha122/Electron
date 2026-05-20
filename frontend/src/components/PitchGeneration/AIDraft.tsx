import React, { useState, useEffect } from 'react'
import { getClientById, getDraftByClientId, getDraftById, downloadDraft, Client, AIDraft as AIDraftType } from '../../services/api/pitch'
import './AIDraft.css'

interface AIDraftProps {
  selectedClientId?: string
  draftId?: string
}

export const AIDraft: React.FC<AIDraftProps> = ({ 
  selectedClientId = '1',
  draftId 
}) => {
  const [client, setClient] = useState<Client | null>(null)
  const [draft, setDraft] = useState<AIDraftType | null>(null)
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [isDownloading, setIsDownloading] = useState<{ docx: boolean; txt: boolean }>({ docx: false, txt: false })

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true)
      try {
        // Fetch client data
        const clientData = await getClientById(selectedClientId)
        if (clientData) {
          setClient(clientData)
        }

        // Fetch draft if draftId is provided, otherwise fetch by clientId
        if (draftId) {
          const draftData = await getDraftById(draftId)
          if (draftData) {
            setDraft(draftData)
          }
        } else {
          const draftData = await getDraftByClientId(selectedClientId)
          if (draftData) {
            setDraft(draftData)
          }
        }
      } catch (err) {
        console.error('Error fetching draft data:', err)
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [selectedClientId, draftId])

  const handleDownload = async (format: 'docx' | 'txt') => {
    if (!draft) {
      console.error('No draft available to download')
      return
    }

    setIsDownloading(prev => ({ ...prev, [format]: true }))

    try {
      const blob = await downloadDraft({
        draftId: draft.id,
        format
      })

      // Create download link
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `pitch-${client?.name || 'draft'}-${Date.now()}.${format === 'docx' ? 'docx' : 'txt'}`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    } catch (err) {
      console.error(`Error downloading ${format}:`, err)
      alert(`Failed to download ${format} file`)
    } finally {
      setIsDownloading(prev => ({ ...prev, [format]: false }))
    }
  }

  if (isLoading || !client) {
    return (
      <div className="ai-draft">
        <h2 className="ai-draft-title">AI Draft</h2>
        <div className="ai-draft-content">
          <div className="ai-draft-loading">Loading...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="ai-draft">
      <h2 className="ai-draft-title">AI Draft</h2>
      
      <div className="ai-draft-content">
        <div className="ai-draft-selector">
          <button
            className="ai-draft-dropdown"
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            aria-label="Select client"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="2" fill="none" />
              <path d="M6 20C6 16 9 13 12 13C15 13 18 16 18 20" stroke="currentColor" strokeWidth="2" fill="none" />
            </svg>
            <span className="ai-draft-dropdown-text">{client.name}</span>
            <svg 
              width="16" 
              height="16" 
              viewBox="0 0 24 24" 
              fill="none" 
              xmlns="http://www.w3.org/2000/svg"
              className={`ai-draft-dropdown-arrow ${isDropdownOpen ? 'ai-draft-dropdown-arrow--open' : ''}`}
            >
              <path d="M6 9L12 15L18 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </svg>
          </button>
        </div>

        <div className="ai-draft-info">
          <div className="ai-draft-tags">
            {client.tags.map((tag, index) => (
              <span key={index} className="ai-draft-tag">
                {tag}
              </span>
            ))}
          </div>

          <p className="ai-draft-description">{client.description}</p>

          <div className="ai-draft-press">
            <h4 className="ai-draft-press-title">Press Mentions</h4>
            <ul className="ai-draft-press-list">
              {client.pressMentions.map((mention, index) => (
                <li key={index} className="ai-draft-press-item">
                  {mention}
                </li>
              ))}
            </ul>
          </div>

          {draft && (
            <div className="ai-draft-content-preview">
              <h4 className="ai-draft-content-title">Generated Pitch</h4>
              <div className="ai-draft-content-text">
                {draft.content}
              </div>
            </div>
          )}
        </div>

        <div className="ai-draft-actions">
          <button
            className="ai-draft-download ai-draft-download--docx"
            onClick={() => handleDownload('docx')}
            disabled={!draft || isDownloading.docx}
          >
            {isDownloading.docx ? 'Downloading...' : '.docx'}
          </button>
          <button
            className="ai-draft-download ai-draft-download--txt"
            onClick={() => handleDownload('txt')}
            disabled={!draft || isDownloading.txt}
          >
            {isDownloading.txt ? 'Downloading...' : '.txt'}
          </button>
        </div>
      </div>
    </div>
  )
}

