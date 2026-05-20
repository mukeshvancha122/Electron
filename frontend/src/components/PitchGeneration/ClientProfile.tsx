import React, { useState, useEffect } from 'react'
import { getClientById, Client } from '../../services/api/pitch'
import { RecentPrompts } from './RecentPrompts'
import { ClientProfileModal } from './ClientProfileModal'
import './ClientProfile.css'

interface ClientProfileProps {
  selectedClientId?: string
  onClientSelect?: (client: Client) => void
  onPromptClick?: (conversationId: string) => void
}

export const ClientProfile: React.FC<ClientProfileProps> = ({ 
  selectedClientId = '1',
  onClientSelect,
  onPromptClick
}) => {
  const [client, setClient] = useState<Client | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false)

  useEffect(() => {
    const fetchClient = async () => {
      setIsLoading(true)
      setError(null)
      try {
        const clientData = await getClientById(selectedClientId)
        if (clientData) {
          setClient(clientData)
          if (onClientSelect) {
            onClientSelect(clientData)
          }
        } else {
          setError('Client not found')
        }
      } catch (err) {
        console.error('Error fetching client:', err)
        setError('Failed to load client')
      } finally {
        setIsLoading(false)
      }
    }

    fetchClient()
  }, [selectedClientId, onClientSelect])

  const handleClientClick = () => {
    setIsModalOpen(true)
  }

  if (isLoading) {
    return (
      <div className="client-profile">
        <div className="client-profile-content">
          <div className="client-profile-loading">Loading...</div>
        </div>
      </div>
    )
  }

  if (error || !client) {
    return (
      <div className="client-profile">
        <div className="client-profile-content">
          <div className="client-profile-error">{error || 'Client not found'}</div>
        </div>
      </div>
    )
  }

  return (
    <div className="client-profile">
      <div className="client-profile-content">
        <div 
          className="client-profile-card"
          onClick={() => setIsModalOpen(true)}
          style={{ cursor: 'pointer' }}
        >
          <div className="client-profile-card-content">
            <div className="client-profile-image-wrapper">
              <img 
                src={client.image} 
                alt={client.name}
                className="client-profile-image"
              />
            </div>
            <h3 className="client-profile-name">{client.name}</h3>
          </div>
        </div>

        <RecentPrompts onPromptClick={onPromptClick} />
      </div>

      <ClientProfileModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        client={client}
      />
    </div>
  )
}

