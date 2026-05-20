import React, { useState } from 'react'
import { useAppDispatch } from '../../store/hooks'
import { setPage } from '../../store/navigationSlice'
import { Modal } from '../../components/ui/Modal'
import './MultiClientWorkspace.css'

interface Client {
  id: string
  name: string
  description?: string
  pitchCount?: number
  lastActivity?: string
}

const clients: Client[] = [
  {
    id: '1',
    name: 'Habitat Dynamics',
    description: 'Real estate and property development',
    pitchCount: 12,
    lastActivity: '2 days ago',
  },
  {
    id: '2',
    name: 'Venture Commerce',
    description: 'E-commerce and retail solutions',
    pitchCount: 8,
    lastActivity: '1 week ago',
  },
  {
    id: '3',
    name: 'Green Energy Solutions',
    description: 'Renewable energy and sustainability',
    pitchCount: 15,
    lastActivity: '3 days ago',
  },
  {
    id: '4',
    name: 'Exceisior Enterprises',
    description: 'Business consulting and strategy',
    pitchCount: 6,
    lastActivity: '5 days ago',
  },
]

export const MultiClientWorkspace: React.FC = () => {
  const dispatch = useAppDispatch()
  const [selectedClient, setSelectedClient] = useState<Client | null>(null)
  const [isClientModalOpen, setIsClientModalOpen] = useState(false)
  const [isAddClientModalOpen, setIsAddClientModalOpen] = useState(false)
  const [newClientName, setNewClientName] = useState('')
  const [newClientDescription, setNewClientDescription] = useState('')

  const handleClientClick = (client: Client) => {
    setSelectedClient(client)
    setIsClientModalOpen(true)
  }

  const handleViewClientProfile = (client: Client) => {
    // Navigate to client profiles page
    dispatch(setPage('client-profiles'))
    setIsClientModalOpen(false)
  }

  const handleAddClient = () => {
    if (!newClientName.trim()) {
      alert('Please enter a client name')
      return
    }
    // In a real app, this would add the client to the database
    console.log('Adding new client:', { name: newClientName, description: newClientDescription })
    alert(`Client "${newClientName}" has been added successfully!`)
    setNewClientName('')
    setNewClientDescription('')
    setIsAddClientModalOpen(false)
  }

  return (
    <div className="multi-client-workspace-page">
      <div className="multi-client-workspace-container">
        {/* Header */}
        <div className="workspace-header">
          <div>
            <h1 className="workspace-title">Multi-Client Workspace</h1>
            <p className="workspace-subtitle">
              Manage multiple clients in one dashboard
            </p>
          </div>
          <button 
            className="add-client-button"
            onClick={() => setIsAddClientModalOpen(true)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </svg>
            Add New Client
          </button>
        </div>

        {/* Client Grid */}
        <div className="clients-grid">
          {clients.map((client) => (
            <div
              key={client.id}
              className="client-card"
              onClick={() => handleClientClick(client)}
            >
              <div className="client-card-icon">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M3 7V5C3 3.89543 3.89543 3 5 3H19C20.1046 3 21 3.89543 21 5V19C21 20.1046 20.1046 21 19 21H5C3.89543 21 3 20.1046 3 19V17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                  <path d="M7 7H17M7 11H17M7 15H13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                </svg>
              </div>
              <div className="client-card-content">
                <h3 className="client-card-name">{client.name}</h3>
                {client.description && (
                  <p className="client-card-description">{client.description}</p>
                )}
                <div className="client-card-stats">
                  {client.pitchCount !== undefined && (
                    <span className="client-stat">
                      {client.pitchCount} {client.pitchCount === 1 ? 'Pitch' : 'Pitches'}
                    </span>
                  )}
                  {client.lastActivity && (
                    <span className="client-stat">{client.lastActivity}</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Client Details Modal */}
        <ClientDetailsModal
          isOpen={isClientModalOpen}
          onClose={() => setIsClientModalOpen(false)}
          client={selectedClient}
          onViewProfile={handleViewClientProfile}
        />

        {/* Add Client Modal */}
        <AddClientModal
          isOpen={isAddClientModalOpen}
          onClose={() => {
            setIsAddClientModalOpen(false)
            setNewClientName('')
            setNewClientDescription('')
          }}
          clientName={newClientName}
          clientDescription={newClientDescription}
          onClientNameChange={setNewClientName}
          onClientDescriptionChange={setNewClientDescription}
          onAdd={handleAddClient}
        />
      </div>
    </div>
  )
}

// Client Details Modal Component
interface ClientDetailsModalProps {
  isOpen: boolean
  onClose: () => void
  client: Client | null
  onViewProfile: (client: Client) => void
}

const ClientDetailsModal: React.FC<ClientDetailsModalProps> = ({
  isOpen,
  onClose,
  client,
  onViewProfile,
}) => {
  if (!client) return null

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={client.name}
      description={client.description}
    >
      <div className="client-details-modal-content">
        <div className="client-details-section">
          <h4 className="details-section-title">Client Information</h4>
          <div className="details-grid">
            <div className="detail-item">
              <span className="detail-label">Client Name</span>
              <span className="detail-value">{client.name}</span>
            </div>
            {client.description && (
              <div className="detail-item">
                <span className="detail-label">Description</span>
                <span className="detail-value">{client.description}</span>
              </div>
            )}
            {client.pitchCount !== undefined && (
              <div className="detail-item">
                <span className="detail-label">Total Pitches</span>
                <span className="detail-value">{client.pitchCount}</span>
              </div>
            )}
            {client.lastActivity && (
              <div className="detail-item">
                <span className="detail-label">Last Activity</span>
                <span className="detail-value">{client.lastActivity}</span>
              </div>
            )}
          </div>
        </div>

        <div className="client-details-actions">
          <button className="details-button details-button-secondary" onClick={onClose}>
            Close
          </button>
          <button 
            className="details-button details-button-primary" 
            onClick={() => onViewProfile(client)}
          >
            View Client Profile
          </button>
        </div>
      </div>
    </Modal>
  )
}

// Add Client Modal Component
interface AddClientModalProps {
  isOpen: boolean
  onClose: () => void
  clientName: string
  clientDescription: string
  onClientNameChange: (name: string) => void
  onClientDescriptionChange: (description: string) => void
  onAdd: () => void
}

const AddClientModal: React.FC<AddClientModalProps> = ({
  isOpen,
  onClose,
  clientName,
  clientDescription,
  onClientNameChange,
  onClientDescriptionChange,
  onAdd,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add New Client"
      description="Create a new client workspace"
    >
      <div className="add-client-modal-content">
        <div className="form-group">
          <label className="form-label">Client Name *</label>
          <input
            type="text"
            className="form-input"
            value={clientName}
            onChange={(e) => onClientNameChange(e.target.value)}
            placeholder="Enter client name"
            required
          />
        </div>
        <div className="form-group">
          <label className="form-label">Description</label>
          <textarea
            className="form-textarea"
            value={clientDescription}
            onChange={(e) => onClientDescriptionChange(e.target.value)}
            placeholder="Enter client description (optional)"
            rows={4}
          />
        </div>
        <div className="form-actions">
          <button className="form-button form-button-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="form-button form-button-primary" onClick={onAdd}>
            Add Client
          </button>
        </div>
      </div>
    </Modal>
  )
}
