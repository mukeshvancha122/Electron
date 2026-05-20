import React, { useState } from 'react'
import { MediaOpportunity } from '../../components/PitchGeneration/MediaOpportunity'
import { ClientProfile } from '../../components/PitchGeneration/ClientProfile'
import { ClientSearch } from '../../components/PitchGeneration/ClientSearch'
import { Client } from '../../services/api/pitch'
import './PitchGeneration.css'

export const PitchGeneration: React.FC = () => {
  const [selectedClientId, setSelectedClientId] = useState<string>('1')
  const [isRightPanelOpen, setIsRightPanelOpen] = useState<boolean>(true)
  const [conversationToLoad, setConversationToLoad] = useState<string | null>(null)

  const handleClientSelect = (client: Client) => {
    setSelectedClientId(client.id)
  }

  const toggleRightPanel = () => {
    setIsRightPanelOpen(!isRightPanelOpen)
  }

  const handlePromptClick = (conversationId: string) => {
    setConversationToLoad(conversationId)
  }

  return (
    <div className="pitch-generation">
      <div className="pitch-generation-header">
        <div className="pitch-generation-header-content">
          <div className="pitch-generation-header-text">
            <h1 className="pitch-generation-title">Generate Pitches in Abundance. Securely.</h1>
            <p className="pitch-generation-subtitle">
              AI-powered drafting tailored to your clients, all on-device.
            </p>
          </div>
          <div className="pitch-generation-header-search">
            <ClientSearch
              onClientSelect={handleClientSelect}
              selectedClientId={selectedClientId}
            />
          </div>
        </div>
      </div>

      <div className="pitch-generation-content">
        <div className={`pitch-generation-columns ${isRightPanelOpen ? 'right-panel-open' : 'right-panel-closed'}`}>
          <div className="pitch-generation-main-column">
            <MediaOpportunity 
              selectedClientId={selectedClientId}
              conversationToLoad={conversationToLoad}
              onConversationLoaded={() => setConversationToLoad(null)}
            />
          </div>
          <button
            className={`pitch-generation-toggle-panel ${isRightPanelOpen ? 'panel-open' : 'panel-closed'}`}
            onClick={toggleRightPanel}
            aria-label={isRightPanelOpen ? 'Close panel' : 'Open panel'}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M15 18L9 12L15 6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <div className={`pitch-generation-right-panel ${isRightPanelOpen ? 'open' : 'closed'}`}>
            <div className="pitch-generation-right-panel-content">
              <div className="pitch-generation-panel-header">
                <h3 className="pitch-generation-panel-title">Select Client Profile</h3>
                <button
                  className="pitch-generation-panel-close"
                  onClick={toggleRightPanel}
                  aria-label="Close panel"
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M18 6L6 18M6 6L18 18"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>
              <ClientProfile 
                selectedClientId={selectedClientId}
                onClientSelect={handleClientSelect}
                onPromptClick={handlePromptClick}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

