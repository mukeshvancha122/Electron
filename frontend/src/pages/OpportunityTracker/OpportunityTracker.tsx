import React, { useState, useEffect, useCallback } from 'react'
import { opportunitiesApi, type Opportunity as ApiOpportunity, getErrorMessage } from '../../services/api/opportunities'
import { Modal } from '../../components/ui/Modal'
import './OpportunityTracker.css'

interface MatchedClient {
  id: string
  name: string
  matchScore: number
  tags: string[]
}

interface PitchHistory {
  similarPitches: number
  lastOutcome: 'accepted' | 'rejected' | null
  lastPitchDate: string | null
  pitchHistoryLink: string | null
}

interface Opportunity {
  id: string
  title: string
  type: string
  pitchSent: string
  conversation: string
  status: string
  date: string
  clientName: string
  matchedClients?: MatchedClient[]
  priority: string
  description?: string
  pitchHistory?: PitchHistory
  assignedTo?: string
  source?: string
}

interface AISuggestion {
  id: string
  title: string
  description: string
  priority: string
  status: string
  clientName: string
  image: string
  reason: string
  opportunityType?: string
  matchScore?: number
}

function toDisplayOpportunity(o: ApiOpportunity): Opportunity {
  return {
    id: o.id,
    title: o.title,
    type: o.type ?? '',
    pitchSent: '—',
    conversation: '0',
    status: o.status,
    date: o.created_at,
    clientName: o.client_name ?? '—',
    matchedClients: o.match_score != null ? [{ id: o.id, name: o.client_name ?? '', matchScore: Math.round(o.match_score), tags: [] }] : undefined,
    priority: o.priority ?? 'medium',
    description: o.description ?? undefined,
    source: o.source ?? undefined,
  }
}

export const OpportunityTracker: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedStatus, setSelectedStatus] = useState<string>('all')
  const [selectedType, setSelectedType] = useState<string>('all')
  const [selectedDateRange, setSelectedDateRange] = useState<string>('')
  const [isLogModalOpen, setIsLogModalOpen] = useState(false)
  const [isDateRangeModalOpen, setIsDateRangeModalOpen] = useState(false)
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [opportunities, setOpportunities] = useState<Opportunity[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [actionLoading, setActionLoading] = useState(false)
  const itemsPerPage = 10

  const fetchOpportunities = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await opportunitiesApi.list({ limit: 200 })
      setOpportunities(res.opportunities.map(toDisplayOpportunity))
    } catch (e) {
      setError(getErrorMessage(e))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchOpportunities()
  }, [fetchOpportunities])

  const allOpportunities: Opportunity[] = opportunities
  const statusCounts = allOpportunities.reduce((acc, o) => {
    acc[o.status] = (acc[o.status] ?? 0) + 1
    return acc
  }, {} as Record<string, number>)
  const typeCounts = allOpportunities.reduce((acc, o) => {
    if (o.type) acc[o.type] = (acc[o.type] ?? 0) + 1
    return acc
  }, {} as Record<string, number>)
  const aiSuggestions: AISuggestion[] = []

  // Filter opportunities
  const filteredOpportunities = allOpportunities.filter(opp => {
    const matchesSearch = opp.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         opp.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         opp.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         opp.source?.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = selectedStatus === 'all' || opp.status === selectedStatus
    const matchesType = selectedType === 'all' || opp.type === selectedType
    return matchesSearch && matchesStatus && matchesType
  })

  // Pagination
  const totalPages = Math.ceil(filteredOpportunities.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedOpportunities = filteredOpportunities.slice(startIndex, startIndex + itemsPerPage)

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'accepted':
        return '#10B981'
      case 'rejected':
        return '#EF4444'
      case 'considering':
        return '#3B82F6'
      case 'sent':
        return '#F59E0B'
      case 'drafted':
        return '#64748B'
      default:
        return '#64748B'
    }
  }

  const getStatusDot = (status: string) => {
    const color = getStatusColor(status)
    return (
      <span className="status-dot" style={{ backgroundColor: color }}></span>
    )
  }

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'media-request':
        return 'Media Request'
      case 'editorial-opening':
        return 'Editorial Opening'
      case 'podcast-invite':
        return 'Podcast Invite'
      case 'event-coverage':
        return 'Event Coverage'
      default:
        return type
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'media-request':
        return '#3B82F6'
      case 'editorial-opening':
        return '#8B5CF6'
      case 'podcast-invite':
        return '#F59E0B'
      case 'event-coverage':
        return '#10B981'
      default:
        return '#64748B'
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return '#EF4444'
      case 'medium':
        return '#F59E0B'
      case 'low':
        return '#64748B'
      default:
        return '#64748B'
    }
  }

  const handleLogOpportunity = async (formData: {
    title: string
    type?: string
    status?: string
    date?: string
    clientName?: string
    priority?: string
    description?: string
    assignedTo?: string
    source?: string
  }) => {
    setActionLoading(true)
    try {
      await opportunitiesApi.create({
        title: formData.title,
        type: formData.type ?? undefined,
        priority: (formData.priority as 'high' | 'medium' | 'low') ?? 'medium',
        description: formData.description,
        source: formData.source,
      })
      await fetchOpportunities()
      setIsLogModalOpen(false)
    } catch (e) {
      setError(getErrorMessage(e))
    } finally {
      setActionLoading(false)
    }
  }

  const getStatusLabel = (status: string) => {
    return status.charAt(0).toUpperCase() + status.slice(1)
  }

  return (
    <div className="opportunity-tracker-page">
      <div className="opportunity-tracker-container">
        {error && (
          <div className="opportunity-tracker-error" role="alert">
            {error}
            <button type="button" onClick={() => setError(null)} aria-label="Dismiss">×</button>
          </div>
        )}
        {/* Header */}
        <div className="opportunity-header">
          <div className="header-left">
            <h1 className="opportunity-title">Opportunity Tracker</h1>
            <p className="opportunity-description">
              Centralized opportunity management for media requests, editorial openings, podcast invites, and event coverage. 
              Track every opportunity, match clients automatically, and learn from pitch history to maximize success.
            </p>
          </div>
          <button className="log-opportunity-button" onClick={() => setIsLogModalOpen(true)} disabled={actionLoading}>
            {actionLoading ? 'Saving…' : 'Log New Opportunity'}
          </button>
        </div>

        {/* Search and Filter Section */}
        <div className="search-filter-section">
          <div className="search-filter-row">
            <div className="search-input-container">
              <input
                type="text"
                className="search-input"
                placeholder="Search opportunities, clients, sources..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <svg className="search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2" fill="none" />
                <path d="M21 21L16.65 16.65" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </svg>
            </div>
            <button 
              className={`filter-button ${selectedDateRange ? 'filter-button-active' : ''}`}
              onClick={() => setIsDateRangeModalOpen(true)}
            >
              Date Range
            </button>
            <button 
              className={`filter-button ${selectedStatus !== 'all' ? 'filter-button-active' : ''}`}
              onClick={() => setIsStatusModalOpen(true)}
            >
              Status
            </button>
            <div className="type-filter-group">
              <span className="type-filter-label">Type:</span>
              <select 
                className="type-filter-select"
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
              >
                <option value="all">All Types</option>
                <option value="media-request">Media Request ({typeCounts['media-request'] || 0})</option>
                <option value="editorial-opening">Editorial Opening ({typeCounts['editorial-opening'] || 0})</option>
                <option value="podcast-invite">Podcast Invite ({typeCounts['podcast-invite'] || 0})</option>
                <option value="event-coverage">Event Coverage ({typeCounts['event-coverage'] || 0})</option>
              </select>
            </div>
          </div>
        </div>

        {/* AI-Prioritization Suggestions */}
        <div className="ai-suggestions-section">
          <div className="section-header-with-icon">
            <h2 className="section-title">AI-Prioritization Suggestions</h2>
            <svg className="info-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
              <path d="M12 16V12M12 8H12.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
            </svg>
          </div>
          <div className="ai-suggestions-grid">
            {aiSuggestions.map((suggestion) => (
              <div key={suggestion.id} className="ai-suggestion-card">
                <div className="suggestion-image">
                  <img src={suggestion.image} alt={suggestion.clientName} />
                </div>
                <div className="suggestion-content">
                  <div className="suggestion-header">
                    <div className="suggestion-title">{suggestion.title}</div>
                    {suggestion.matchScore && (
                      <div className="match-score-badge" style={{ backgroundColor: `rgba(16, 185, 129, 0.1)`, color: '#10B981' }}>
                        {suggestion.matchScore}% Match
                      </div>
                    )}
                  </div>
                  <div className="suggestion-description">{suggestion.description}</div>
                  <div className="suggestion-meta">
                    {suggestion.opportunityType && (
                      <span className="suggestion-type-badge" style={{ backgroundColor: `${getTypeColor(suggestion.opportunityType)}15`, color: getTypeColor(suggestion.opportunityType), borderColor: `${getTypeColor(suggestion.opportunityType)}40` }}>
                        {getTypeLabel(suggestion.opportunityType)}
                      </span>
                    )}
                    {suggestion.status === 'accepted' && (
                      <div className="suggestion-status-badge">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M20 6L9 17L4 12" stroke="#10B981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                        </svg>
                        <span>Accepted</span>
                      </div>
                    )}
                  </div>
                  <div className="suggestion-reason">{suggestion.reason}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Status Filters */}
        <div className="status-filters-section">
          <div className="section-header-with-icon">
            <h2 className="section-title">Quick Status Filters</h2>
          </div>
          <div className="status-filters">
            <span className="status-label">Status:</span>
            <button
              className={`status-filter-button ${selectedStatus === 'considering' ? 'status-filter-active' : ''}`}
              onClick={() => setSelectedStatus(selectedStatus === 'considering' ? 'all' : 'considering')}
            >
              {getStatusDot('considering')}
              Considering ({statusCounts.considering ?? 0})
            </button>
            <button
              className={`status-filter-button ${selectedStatus === 'drafted' ? 'status-filter-active' : ''}`}
              onClick={() => setSelectedStatus(selectedStatus === 'drafted' ? 'all' : 'drafted')}
            >
              {getStatusDot('drafted')}
              Drafted ({statusCounts.drafted ?? 0})
            </button>
            <button
              className={`status-filter-button ${selectedStatus === 'sent' ? 'status-filter-active' : ''}`}
              onClick={() => setSelectedStatus(selectedStatus === 'sent' ? 'all' : 'sent')}
            >
              {getStatusDot('sent')}
              Sent ({statusCounts.sent ?? 0})
            </button>
            <button
              className={`status-filter-button ${selectedStatus === 'accepted' ? 'status-filter-active' : ''}`}
              onClick={() => setSelectedStatus(selectedStatus === 'accepted' ? 'all' : 'accepted')}
            >
              {getStatusDot('accepted')}
              Accepted ({statusCounts.accepted ?? 0})
            </button>
            <button
              className={`status-filter-button ${selectedStatus === 'rejected' ? 'status-filter-active' : ''}`}
              onClick={() => setSelectedStatus(selectedStatus === 'rejected' ? 'all' : 'rejected')}
            >
              {getStatusDot('rejected')}
              Rejected ({statusCounts.rejected ?? 0})
            </button>
          </div>
        </div>

        {/* Opportunities Table */}
        <div className="opportunities-table-section">
          <div className="section-header">
            <h2 className="section-title">All Opportunities</h2>
            <div className="table-stats">
              {loading ? 'Loading…' : `Showing ${paginatedOpportunities.length} of ${filteredOpportunities.length} opportunities`}
            </div>
          </div>
          {loading ? (
            <div className="opportunity-tracker-loading">
              <div className="opportunity-tracker-spinner" aria-hidden />
              <p>Loading opportunities…</p>
            </div>
          ) : (
          <>
          <div className="table-container">
            <table className="opportunity-table">
              <thead>
                <tr>
                  <th>Opportunity</th>
                  <th>Type</th>
                  <th>Matched Client</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Pitch History</th>
                  <th>Assigned To</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {paginatedOpportunities.map((opp) => (
                  <tr key={opp.id}>
                    <td className="title-cell">
                      <div className="opportunity-title-cell">
                        <div className="opportunity-title-text">{opp.title}</div>
                        {opp.source && (
                          <div className="opportunity-source">{opp.source}</div>
                        )}
                      </div>
                    </td>
                    <td>
                      <span 
                        className="type-badge" 
                        style={{ 
                          backgroundColor: `${getTypeColor(opp.type)}15`, 
                          color: getTypeColor(opp.type),
                          borderColor: `${getTypeColor(opp.type)}40`
                        }}
                      >
                        {getTypeLabel(opp.type)}
                      </span>
                    </td>
                    <td>
                      <div className="matched-client-cell">
                        <div className="client-name">{opp.clientName}</div>
                        {opp.matchedClients && opp.matchedClients.length > 0 && (
                          <div className="match-info">
                            <span className="match-score">{opp.matchedClients[0].matchScore}% match</span>
                            <div className="client-tags">
                              {opp.matchedClients[0].tags.slice(0, 2).map((tag, idx) => (
                                <span key={idx} className="client-tag">{tag}</span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="status-cell">
                        {getStatusDot(opp.status)}
                        <span>{getStatusLabel(opp.status)}</span>
                      </div>
                    </td>
                    <td>
                      <span 
                        className="priority-badge" 
                        style={{ 
                          backgroundColor: `${getPriorityColor(opp.priority)}15`, 
                          color: getPriorityColor(opp.priority)
                        }}
                      >
                        {opp.priority.toUpperCase()}
                      </span>
                    </td>
                    <td>
                      {opp.pitchHistory && opp.pitchHistory.similarPitches > 0 ? (
                        <div className="pitch-history-cell">
                          <a 
                            href={opp.pitchHistory.pitchHistoryLink || '#'} 
                            className="pitch-history-link"
                            onClick={(e) => {
                              e.preventDefault()
                              // Navigate to pitch history
                              console.log('Navigate to pitch history:', opp.pitchHistory?.pitchHistoryLink)
                            }}
                          >
                            {opp.pitchHistory.similarPitches} similar pitches
                          </a>
                          {opp.pitchHistory.lastOutcome && (
                            <div className="pitch-outcome">
                              Last: {opp.pitchHistory.lastOutcome === 'accepted' ? '✓ Accepted' : '✗ Rejected'}
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="no-history">No history</span>
                      )}
                    </td>
                    <td>
                      {opp.assignedTo ? (
                        <div className="assigned-to-cell">{opp.assignedTo}</div>
                      ) : (
                        <span className="unassigned">Unassigned</span>
                      )}
                    </td>
                    <td>
                      <div className="date-cell">{new Date(opp.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {!loading && totalPages > 1 && (
            <div className="pagination-controls">
              <button
                className="pagination-button"
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                </svg>
              </button>
              <div className="pagination-info">
                <span className="pagination-square"></span>
                <span className="pagination-text">Page {currentPage} of {totalPages}</span>
              </div>
              <button
                className="pagination-button"
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                </svg>
              </button>
            </div>
          )}
          </>
          )}
        </div>

        {/* Log Opportunity Modal */}
        <LogOpportunityModal
          isOpen={isLogModalOpen}
          onClose={() => setIsLogModalOpen(false)}
          onLog={handleLogOpportunity}
          isSubmitting={actionLoading}
        />

        {/* Date Range Modal */}
        <DateRangeModal
          isOpen={isDateRangeModalOpen}
          onClose={() => setIsDateRangeModalOpen(false)}
          dateRange={selectedDateRange}
          onDateRangeChange={setSelectedDateRange}
        />

        {/* Status Filter Modal */}
        <StatusFilterModal
          isOpen={isStatusModalOpen}
          onClose={() => setIsStatusModalOpen(false)}
          selectedStatus={selectedStatus}
          onStatusChange={setSelectedStatus}
          statusCounts={statusCounts}
        />
      </div>
    </div>
  )
}

// Log Opportunity Modal Component
interface LogOpportunityModalProps {
  isOpen: boolean
  onClose: () => void
  onLog: (data: any) => void | Promise<void>
  isSubmitting?: boolean
}

const LogOpportunityModal: React.FC<LogOpportunityModalProps> = ({ isOpen, onClose, onLog, isSubmitting = false }) => {
  const [formData, setFormData] = useState({
    title: '',
    clientName: '',
    type: 'media-request',
    status: 'considering',
    priority: 'medium',
    date: new Date().toISOString().split('T')[0],
    description: '',
    assignedTo: '',
    source: '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await Promise.resolve(onLog(formData))
    setFormData({
      title: '',
      clientName: '',
      type: 'media-request',
      status: 'considering',
      priority: 'medium',
      date: new Date().toISOString().split('T')[0],
      description: '',
      assignedTo: '',
      source: '',
    })
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Log New Opportunity"
      description="Create a new opportunity to track in your centralized dashboard"
    >
      <form className="log-opportunity-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">Opportunity Title *</label>
          <input
            type="text"
            className="form-input"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            required
            placeholder="e.g., TechCrunch Editorial Opening - AI Innovation"
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Opportunity Type *</label>
            <select
              className="form-select"
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              required
            >
              <option value="media-request">Media Request</option>
              <option value="editorial-opening">Editorial Opening</option>
              <option value="podcast-invite">Podcast Invite</option>
              <option value="event-coverage">Event Coverage</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Client Name *</label>
            <input
              type="text"
              className="form-input"
              value={formData.clientName}
              onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
              required
              placeholder="Client will be auto-matched"
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Status *</label>
            <select
              className="form-select"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              required
            >
              <option value="considering">Considering</option>
              <option value="drafted">Drafted</option>
              <option value="sent">Sent</option>
              <option value="rejected">Rejected</option>
              <option value="accepted">Accepted</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Priority *</label>
            <select
              className="form-select"
              value={formData.priority}
              onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
              required
            >
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Date *</label>
            <input
              type="date"
              className="form-input"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Assigned To</label>
            <input
              type="text"
              className="form-input"
              value={formData.assignedTo}
              onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })}
              placeholder="Team member name"
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Source</label>
          <input
            type="text"
            className="form-input"
            value={formData.source}
            onChange={(e) => setFormData({ ...formData, source: e.target.value })}
            placeholder="e.g., TechCrunch Editorial Team"
          />
        </div>

        <div className="form-group">
          <label className="form-label">Description</label>
          <textarea
            className="form-textarea"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Enter opportunity description and context"
            rows={4}
          />
        </div>

        <div className="form-actions">
          <button type="button" className="form-button form-button-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="form-button form-button-primary" disabled={isSubmitting}>
            {isSubmitting ? 'Saving…' : 'Log Opportunity'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

// Date Range Modal Component
interface DateRangeModalProps {
  isOpen: boolean
  onClose: () => void
  dateRange: string
  onDateRangeChange: (range: string) => void
}

const DateRangeModal: React.FC<DateRangeModalProps> = ({ isOpen, onClose, dateRange, onDateRangeChange }) => {
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  const handleApply = () => {
    if (startDate && endDate) {
      onDateRangeChange(`${startDate} to ${endDate}`)
    }
    onClose()
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Select Date Range"
      description="Choose a date range to filter opportunities"
    >
      <div className="date-range-modal-content">
        <div className="form-group">
          <label className="form-label">Start Date</label>
          <input
            type="date"
            className="form-input"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label className="form-label">End Date</label>
          <input
            type="date"
            className="form-input"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
        <div className="search-modal-actions">
          <button className="form-button form-button-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="form-button form-button-primary" onClick={handleApply}>
            Apply
          </button>
        </div>
      </div>
    </Modal>
  )
}

// Status Filter Modal Component
interface StatusFilterModalProps {
  isOpen: boolean
  onClose: () => void
  selectedStatus: string
  onStatusChange: (status: string) => void
  statusCounts: any
}

const StatusFilterModal: React.FC<StatusFilterModalProps> = ({ 
  isOpen, 
  onClose, 
  selectedStatus, 
  onStatusChange,
  statusCounts 
}) => {
  const statuses = [
    { value: 'all', label: 'All', count: null },
    { value: 'considering', label: 'Considering', count: statusCounts.considering },
    { value: 'drafted', label: 'Drafted', count: statusCounts.drafted },
    { value: 'sent', label: 'Sent', count: statusCounts.sent },
    { value: 'rejected', label: 'Rejected', count: statusCounts.rejected },
    { value: 'accepted', label: 'Accepted', count: statusCounts.accepted },
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'accepted': return '#10B981'
      case 'rejected': return '#EF4444'
      case 'considering': return '#3B82F6'
      case 'sent': return '#F59E0B'
      case 'drafted': return '#64748B'
      default: return '#64748B'
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Filter by Status"
      description="Select a status to filter opportunities"
    >
      <div className="status-filter-modal-content">
        {statuses.map((status) => (
          <button
            key={status.value}
            className={`status-filter-option ${selectedStatus === status.value ? 'status-filter-option-active' : ''}`}
            onClick={() => {
              onStatusChange(status.value)
              onClose()
            }}
          >
            {status.value !== 'all' && (
              <span 
                className="status-dot" 
                style={{ backgroundColor: getStatusColor(status.value) }}
              ></span>
            )}
            <span>{status.label}</span>
            {status.count !== null && (
              <span className="status-count">({status.count})</span>
            )}
          </button>
        ))}
      </div>
    </Modal>
  )
}
