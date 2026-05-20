import React, { useState, useEffect, useCallback } from 'react'
import { Modal } from '../../components/ui/Modal'
import { clientsApi, toDisplayClient, type ClientDisplay, type ClientCreatePayload } from '../../services/api/clients'
import { getErrorMessage } from '../../services/api/clients'
import './ClientProfiles.css'

export const ClientProfiles: React.FC = () => {
  const [clients, setClients] = useState<ClientDisplay[]>([])
  const [selectedClient, setSelectedClient] = useState<ClientDisplay | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [isEditingDetail, setIsEditingDetail] = useState(false)
  const [editedClient, setEditedClient] = useState<ClientDisplay | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage] = useState(10)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [actionLoading, setActionLoading] = useState(false)

  const fetchClients = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await clientsApi.list({ limit: 200 })
      const mapped = res.clients.map(toDisplayClient)
      setClients(mapped)
      if (mapped.length > 0 && !selectedClient) setSelectedClient(mapped[0])
    } catch (e) {
      setError(getErrorMessage(e))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchClients()
  }, [fetchClients])

  // Filter clients based on search
  const filteredClients = clients
    .filter(client =>
      client.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      client.clientId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      client.industry.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => a.name.localeCompare(b.name)) // Sort alphabetically

  // Pagination calculations
  const totalPages = Math.ceil(filteredClients.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const paginatedClients = filteredClients.slice(startIndex, endIndex)

  // Reset to page 1 when search changes
  useEffect(() => {
    setCurrentPage(1)
  }, [searchQuery])

  // Get status symbol
  const getStatusSymbol = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
        return (
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="6" cy="6" r="5" fill="#10B981" />
          </svg>
        )
      case 'prospect':
        return (
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="6" cy="6" r="5" fill="#F59E0B" />
          </svg>
        )
      case 'archived':
        return (
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="6" cy="6" r="5" fill="#EF4444" />
          </svg>
        )
      default:
        return (
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="6" cy="6" r="5" fill="#6B7280" />
          </svg>
        )
    }
  }

  const handleClientSelect = (client: ClientDisplay) => {
    setSelectedClient(client)
    setIsEditingDetail(false)
  }

  const handleAddClient = async (clientData: Partial<ClientDisplay>) => {
    setActionLoading(true)
    try {
      const payload: ClientCreatePayload = {
        name: clientData.name || '',
        description: clientData.description || '',
        bio: clientData.bio || '',
        industry: clientData.industry || '',
        status: (clientData.status as string) || 'Active',
        email: clientData.email,
        location: clientData.location,
        tags: clientData.tags,
        tone_style: clientData.toneStyle,
        social_media: clientData.social_media ?? undefined,
      }
      const created = await clientsApi.create(payload)
      const display = toDisplayClient(created)
      setClients(prev => [...prev, display])
      setSelectedClient(display)
      setIsAddModalOpen(false)
    } catch (e) {
      setError(getErrorMessage(e))
    } finally {
      setActionLoading(false)
    }
  }

  const handleUpdateClient = async (updatedData: Partial<ClientDisplay>) => {
    if (!selectedClient) return
    setActionLoading(true)
    try {
      const payload = {
        name: updatedData.name,
        description: updatedData.description,
        bio: updatedData.bio,
        industry: updatedData.industry,
        status: updatedData.status,
        email: updatedData.email,
        location: updatedData.location,
        tags: updatedData.tags,
        tone_style: updatedData.toneStyle,
        achievements: updatedData.achievements,
        press_mentions: updatedData.pressMentions,
        social_media: updatedData.social_media,
      }
      const updated = await clientsApi.update(selectedClient.id, payload)
      const display = toDisplayClient(updated)
      setClients(prev => prev.map(c => c.id === selectedClient.id ? display : c))
      setSelectedClient(display)
      setIsEditModalOpen(false)
      setIsEditingDetail(false)
    } catch (e) {
      setError(getErrorMessage(e))
    } finally {
      setActionLoading(false)
    }
  }

  const handleDeleteClient = async () => {
    if (!selectedClient) return
    if (!window.confirm(`Are you sure you want to delete "${selectedClient.name}"? This action cannot be undone.`)) return
    setActionLoading(true)
    try {
      await clientsApi.delete(selectedClient.id)
      const next = clients.filter(c => c.id !== selectedClient.id)
      setClients(next)
      setSelectedClient(next[0] || null)
      setIsDeleteModalOpen(false)
    } catch (e) {
      setError(getErrorMessage(e))
    } finally {
      setActionLoading(false)
    }
  }

  const handleArchiveClient = () => {
    if (!selectedClient) return
    handleUpdateClient({ status: 'Archived' })
  }

  const handleActivateClient = () => {
    if (!selectedClient) return
    handleUpdateClient({ status: 'Active' })
  }

  return (
    <div className="client-profiles-page">
      <div className="client-profiles-container">
        {/* Left Panel */}
        <div className="client-profiles-left-panel">
          {/* Header */}
          <div className="left-panel-header">
            <h1 className="page-title">Client Profiles</h1>
            <button
              className="add-client-button"
              onClick={() => setIsAddModalOpen(true)}
              disabled={actionLoading}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </svg>
              Add New Client
            </button>
          </div>

          {/* Search */}
          <div className="search-container">
            <svg className="search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2" fill="none" />
              <path d="M21 21L16.65 16.65" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </svg>
            <input
              type="text"
              className="search-input"
              placeholder="Search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Error */}
          {error && (
            <div className="client-profiles-error" role="alert">
              {error}
              <button type="button" onClick={() => setError(null)} aria-label="Dismiss">×</button>
            </div>
          )}

          {/* Client Table */}
          <div className="client-table-container">
            {loading ? (
              <div className="client-profiles-loading">
                <div className="client-profiles-spinner" aria-hidden />
                <p>Loading clients…</p>
              </div>
            ) : (
            <table className="client-table">
              <thead>
                <tr>
                  <th>CLIENT NAME</th>
                  <th>CLIENT ID</th>
                  <th>INDUSTRY</th>
                  <th>STATUS</th>
                  <th>TC PI</th>
                </tr>
              </thead>
              <tbody>
                {paginatedClients.map((client) => (
                  <tr
                    key={client.id}
                    className={selectedClient?.id === client.id ? 'selected' : ''}
                    onClick={() => handleClientSelect(client)}
                  >
                    <td className="client-name-cell">
                      <span className="client-name-link">{client.name}</span>
                    </td>
                    <td>{client.clientId}</td>
                    <td>{client.industry}</td>
                    <td>
                      <span className={`status-badge status-${client.status.toLowerCase()}`}>
                        {getStatusSymbol(client.status)}
                      </span>
                    </td>
                    <td>{client.totalPitches}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pagination-container">
              <div className="pagination-info">
                Showing {startIndex + 1} to {Math.min(endIndex, filteredClients.length)} of {filteredClients.length} clients
              </div>
              <div className="pagination-controls">
                <button
                  className="pagination-button"
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                >
                  Previous
                </button>
                <div className="pagination-pages">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => {
                    // Show first page, last page, current page, and pages around current
                    if (
                      page === 1 ||
                      page === totalPages ||
                      (page >= currentPage - 1 && page <= currentPage + 1)
                    ) {
                      return (
                        <button
                          key={page}
                          className={`pagination-page-button ${currentPage === page ? 'active' : ''}`}
                          onClick={() => setCurrentPage(page)}
                        >
                          {page}
                        </button>
                      )
                    } else if (page === currentPage - 2 || page === currentPage + 2) {
                      return <span key={page} className="pagination-ellipsis">...</span>
                    }
                    return null
                  })}
                </div>
                <button
                  className="pagination-button"
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Panel */}
        <div className="client-profiles-right-panel">
          {selectedClient ? (
            <>
              {/* Profile Header */}
              <div className="profile-header">
                <div className="profile-header-left">
                  <img
                    src={selectedClient.image}
                    alt={selectedClient.name}
                    className="profile-image"
                  />
                  <div className="profile-info">
                    <div className="profile-name-row">
                      <h2 className="profile-name">{selectedClient.name}</h2>
                      <button
                        className="edit-button-small"
                        onClick={() => setIsEditModalOpen(true)}
                      >
                        Edit
                      </button>
                    </div>
                    <p className="profile-client-id">Client ID : {selectedClient.clientId}</p>
                  </div>
                </div>
                <div className="profile-actions">
                  <button
                    className="action-button action-edit"
                    onClick={() => setIsEditModalOpen(true)}
                  >
                    Edit
                  </button>
                  <button
                    className="action-button action-archive"
                    onClick={handleArchiveClient}
                  >
                    Archive
                  </button>
                  <button
                    className={`action-button action-status ${selectedClient.status === 'Active' ? 'active' : ''}`}
                    onClick={selectedClient.status === 'Active' ? handleArchiveClient : handleActivateClient}
                  >
                    {selectedClient.status === 'Active' ? 'Active' : 'Activate'}
                  </button>
                </div>
              </div>

              {/* Detail View */}
              <div className="detail-view-section">
                <div className="detail-view-header">
                  <h3 className="detail-view-title">Detail View</h3>
                  <button
                    className="edit-button-small"
                    onClick={() => setIsEditingDetail(!isEditingDetail)}
                  >
                    Edit
                  </button>
                </div>

                <div className="detail-view-content">
                  {/* Bio */}
                  <div className="detail-item">
                    <h4 className="detail-item-title">Bio</h4>
                    {isEditingDetail ? (
                      <textarea
                        className="detail-edit-input"
                        value={selectedClient.bio}
                        onChange={(e) => setSelectedClient({ ...selectedClient, bio: e.target.value })}
                        rows={3}
                      />
                    ) : (
                      <p className="detail-item-value">{selectedClient.bio}</p>
                    )}
                  </div>

                  {/* Tone Style */}
                  <div className="detail-item">
                    <h4 className="detail-item-title">Tone Style</h4>
                    {isEditingDetail ? (
                      <div className="tags-edit-container">
                        <input
                          type="text"
                          className="tags-input"
                          placeholder="Add tags separated by commas"
                          defaultValue={selectedClient.toneStyle.join(', ')}
                          onBlur={(e) => {
                            const tags = e.target.value.split(',').map(t => t.trim()).filter(t => t)
                            setSelectedClient({ ...selectedClient, toneStyle: tags })
                          }}
                        />
                      </div>
                    ) : (
                      <div className="tags-container">
                        {selectedClient.toneStyle.map((tag, index) => (
                          <span key={index} className="tag">{tag}</span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Availability */}
                  <div className="detail-item">
                    <h4 className="detail-item-title">Availability</h4>
                    {isEditingDetail ? (
                      <select
                        className="detail-edit-select"
                        value={selectedClient.availability}
                        onChange={(e) => setSelectedClient({ ...selectedClient, availability: e.target.value })}
                      >
                        <option value="Available">Available</option>
                        <option value="Limited">Limited</option>
                        <option value="Unavailable">Unavailable</option>
                      </select>
                    ) : (
                      <div className="tags-container">
                        <span className="tag">{selectedClient.availability}</span>
                      </div>
                    )}
                  </div>

                  {/* Achievements */}
                  <div className="detail-item">
                    <h4 className="detail-item-title">Achievements</h4>
                    {isEditingDetail ? (
                      <textarea
                        className="detail-edit-input"
                        value={selectedClient.achievements.join('\n')}
                        onChange={(e) => {
                          const achievements = e.target.value.split('\n').filter(a => a.trim())
                          setSelectedClient({ ...selectedClient, achievements })
                        }}
                        rows={4}
                        placeholder="Enter achievements, one per line"
                      />
                    ) : (
                      <div className="achievements-list">
                        {selectedClient.achievements.map((achievement, index) => (
                          <div key={index} className="achievement-item">{achievement}</div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {isEditingDetail && (
                  <div className="detail-edit-actions">
                    <button
                      className="save-button"
                      onClick={() => {
                        handleUpdateClient(selectedClient)
                        setIsEditingDetail(false)
                      }}
                    >
                      Save Changes
                    </button>
                    <button
                      className="cancel-button"
                      onClick={() => {
                        setSelectedClient(clients.find(c => c.id === selectedClient.id) || selectedClient)
                        setIsEditingDetail(false)
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="no-client-selected">
              <p>Select a client from the list to view details</p>
            </div>
          )}
        </div>
      </div>

      {/* Add Client Modal */}
      <AddClientModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleAddClient}
      />

      {/* Edit Client Modal */}
      {selectedClient && (
        <EditClientModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          client={selectedClient}
          onUpdate={handleUpdateClient}
          onDelete={() => {
            setIsEditModalOpen(false)
            setIsDeleteModalOpen(true)
          }}
        />
      )}

      {/* Delete Confirmation Modal */}
      <DeleteClientModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        client={selectedClient}
        onConfirm={handleDeleteClient}
      />
    </div>
  )
}

// Add Client Modal Component
interface AddClientModalProps {
  isOpen: boolean
  onClose: () => void
  onAdd: (client: Partial<Client>) => void
}

const AddClientModal: React.FC<AddClientModalProps> = ({ isOpen, onClose, onAdd }) => {
  const [formData, setFormData] = useState({
    name: '',
    industry: '',
    bio: '',
    description: '',
    email: '',
    location: '',
    toneStyle: '',
    availability: 'Available',
    status: 'Active' as 'Active' | 'Prospect' | 'Archived',
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name.trim()) {
      alert('Please enter a client name')
      return
    }

    onAdd({
      ...formData,
      toneStyle: formData.toneStyle.split(',').map(t => t.trim()).filter(t => t),
      tags: [formData.industry],
    })

    setFormData({
      name: '',
      industry: '',
      bio: '',
      description: '',
      email: '',
      location: '',
      toneStyle: '',
      availability: 'Available',
      status: 'Active',
    })
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add New Client"
      description="Create a new client profile"
    >
      <form className="client-form client-add-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">
            Client Name <span className="required-asterisk">*</span>
          </label>
          <input
            type="text"
            className="form-input"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
            placeholder="Enter client name"
          />
        </div>

        <div className="form-group">
          <label className="form-label">
            Industry <span className="required-asterisk">*</span>
          </label>
          <input
            type="text"
            className="form-input"
            value={formData.industry}
            onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
            required
            placeholder="e.g., Technology"
          />
        </div>

        <div className="form-group">
          <label className="form-label">Status</label>
          <div className="select-wrapper">
            <select
              className="form-select"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
            >
              <option value="Active">Active</option>
              <option value="Prospect">Prospect</option>
              <option value="Archived">Archived</option>
            </select>
            <svg className="select-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M6 9L12 15L18 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </svg>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Bio</label>
          <textarea
            className="form-textarea"
            value={formData.bio}
            onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
            placeholder="Enter client bio"
            rows={4}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Description</label>
          <textarea
            className="form-textarea"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Enter client description"
            rows={3}
          />
        </div>

        <div className="form-actions">
          <button type="button" className="form-button form-button-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="form-button form-button-primary">
            Add Client
          </button>
        </div>
      </form>
    </Modal>
  )
}

// Edit Client Modal Component
interface EditClientModalProps {
  isOpen: boolean
  onClose: () => void
  client: Client
  onUpdate: (client: Partial<Client>) => void
  onDelete: () => void
}

const EditClientModal: React.FC<EditClientModalProps> = ({ isOpen, onClose, client, onUpdate, onDelete }) => {
  const [formData, setFormData] = useState({
    name: client.name,
    industry: client.industry,
    bio: client.bio,
    description: client.description,
    email: client.email || '',
    location: client.location || '',
    toneStyle: client.toneStyle.join(', '),
    availability: client.availability,
    status: client.status,
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onUpdate({
      ...formData,
      toneStyle: formData.toneStyle.split(',').map(t => t.trim()).filter(t => t),
    })
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Client"
      description="Update client information"
      className="modal-content--edit-client"
    >
      <form className="client-form client-edit-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">
            Client Name <span className="required-asterisk">*</span>
          </label>
          <input
            type="text"
            className="form-input"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">
            Industry <span className="required-asterisk">*</span>
          </label>
          <input
            type="text"
            className="form-input"
            value={formData.industry}
            onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Status</label>
          <div className="select-wrapper">
            <select
              className="form-select"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
            >
              <option value="Active">Active</option>
              <option value="Prospect">Prospect</option>
              <option value="Archived">Archived</option>
            </select>
            <svg className="select-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M6 9L12 15L18 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </svg>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Bio</label>
          <textarea
            className="form-textarea"
            value={formData.bio}
            onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
            rows={4}
            placeholder="Enter client bio"
          />
        </div>

        <div className="form-group">
          <label className="form-label">Description</label>
          <textarea
            className="form-textarea"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            rows={3}
            placeholder="Enter client description"
          />
        </div>

        <div className="form-group">
          <label className="form-label">Email</label>
          <input
            type="email"
            className="form-input"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="client@example.com"
          />
        </div>

        <div className="form-group">
          <label className="form-label">Location</label>
          <input
            type="text"
            className="form-input"
            value={formData.location}
            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            placeholder="City, State"
          />
        </div>

        <div className="form-actions">
          <button type="button" className="form-button form-button-danger" onClick={onDelete}>
            Delete
          </button>
          <div className="form-actions-right">
            <button type="button" className="form-button form-button-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="form-button form-button-primary">
              Save Changes
            </button>
          </div>
        </div>
      </form>
    </Modal>
  )
}

// Delete Client Modal Component
interface DeleteClientModalProps {
  isOpen: boolean
  onClose: () => void
  client: Client | null
  onConfirm: () => void
}

const DeleteClientModal: React.FC<DeleteClientModalProps> = ({ isOpen, onClose, client, onConfirm }) => {
  if (!client) return null

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Delete Client"
      description={`Are you sure you want to delete "${client.name}"? This action cannot be undone.`}
    >
      <div className="delete-modal-content">
        <div className="delete-warning">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="10" stroke="#EF4444" strokeWidth="2" fill="none" />
            <path d="M12 8V12M12 16H12.01" stroke="#EF4444" strokeWidth="2" strokeLinecap="round" fill="none" />
          </svg>
          <p>This will permanently delete the client and all associated data.</p>
        </div>
        <div className="form-actions">
          <button className="form-button form-button-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="form-button form-button-danger" onClick={onConfirm}>
            Delete Client
          </button>
        </div>
      </div>
    </Modal>
  )
}

