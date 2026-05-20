import React, { useState, useEffect, useCallback } from 'react'
import { pitchesApi, type Pitch as ApiPitch } from '../../services/api/pitches'
import { getErrorMessage } from '../../services/api/pitches'
import { ComparePitchModal } from './ComparePitchModal'
import { ClonePitchModal } from './ClonePitchModal'
import './PitchHistory.css'

interface Pitch {
  id: string
  title: string
  client_id?: string
  conversionStatus: string
  lastModified: string
  status: string
  conversionRate?: number
  tags: string[]
  version: number
  createdDate?: string
  clientName?: string
  description?: string
  content?: string
  metrics?: { views: number; opens: number; responses: number; conversions: number }
  targetAudience?: string
  channels?: string[]
}

function formatDate(d: string | null | undefined): string {
  if (!d) return ''
  try {
    const date = new Date(d)
    return isNaN(date.getTime()) ? String(d) : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  } catch {
    return String(d)
  }
}

function toDisplayPitch(p: ApiPitch): Pitch {
  return {
    ...p,
    conversionStatus: p.conversion_status ?? '',
    lastModified: formatDate(p.last_modified as string) || (p.last_modified as string) || '',
    createdDate: (p.created_date as string) ?? (p.created_at as string),
    clientName: p.client_name ?? undefined,
    tags: p.tags ?? [],
    channels: p.channels ?? [],
  }
}

export const PitchHistory: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedStatus, setSelectedStatus] = useState<string>('All')
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [selectedPitches, setSelectedPitches] = useState<string[]>([])
  const [currentPage, setCurrentPage] = useState(1)
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false)
  const [isCloneModalOpen, setIsCloneModalOpen] = useState(false)
  const [allPitches, setAllPitches] = useState<Pitch[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [actionLoading, setActionLoading] = useState(false)
  const itemsPerPage = 10

  const availableTags = Array.from(new Set(allPitches.flatMap(p => p.tags))).slice(0, 20)
  const availableStatuses = ['All', 'won', 'lost', 'pending', 'completed']

  const fetchPitches = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await pitchesApi.list({ limit: 200 })
      setAllPitches(res.pitches.map(toDisplayPitch))
    } catch (e) {
      setError(getErrorMessage(e))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchPitches()
  }, [fetchPitches])

  // Filter pitches based on search, status, and tags
  const filteredPitches = allPitches.filter(pitch => {
    const matchesSearch = pitch.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         pitch.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
    const matchesStatus = selectedStatus === 'All' || pitch.status === selectedStatus.toLowerCase()
    const matchesTags = selectedTags.length === 0 || selectedTags.some(tag => pitch.tags.includes(tag))
    
    return matchesSearch && matchesStatus && matchesTags
  })

  // Pagination
  const totalPages = Math.ceil(filteredPitches.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedPitches = filteredPitches.slice(startIndex, startIndex + itemsPerPage)

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'won':
        return '#10B981'
      case 'lost':
        return '#EF4444'
      case 'pending':
        return '#F59E0B'
      case 'completed':
        return '#64748B'
      default:
        return '#64748B'
    }
  }

  const getStatusDotColor = (status: string) => {
    switch (status) {
      case 'won':
        return '#10B981'
      case 'lost':
        return '#EF4444'
      case 'pending':
        return '#F59E0B'
      default:
        return '#64748B'
    }
  }

  const toggleTag = (tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag)
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    )
  }

  const togglePitchSelection = (pitchId: string) => {
    setSelectedPitches(prev =>
      prev.includes(pitchId)
        ? prev.filter(id => id !== pitchId)
        : [...prev, pitchId]
    )
  }

  const handleCompare = () => {
    if (selectedPitches.length < 2) {
      alert('Please select at least 2 pitches to compare')
      return
    }
    setIsCompareModalOpen(true)
  }

  const handleClone = () => {
    if (selectedPitches.length === 0) {
      alert('Please select at least one pitch to clone')
      return
    }
    setIsCloneModalOpen(true)
  }

  const handleCloneConfirm = async (clonedPitches: Array<{ originalId: string; newTitle: string; tags: string[] }>) => {
    setActionLoading(true)
    try {
      for (const { originalId, newTitle } of clonedPitches) {
        const original = allPitches.find(p => p.id === originalId)
        await pitchesApi.clone(originalId, newTitle, original?.client_id)
      }
      await fetchPitches()
      setSelectedPitches([])
      setIsCloneModalOpen(false)
    } catch (e) {
      setError(getErrorMessage(e))
    } finally {
      setActionLoading(false)
    }
  }

  const getSelectedPitchData = (): Pitch[] => {
    return allPitches.filter((pitch) => selectedPitches.includes(pitch.id))
  }

  const handleGenerateReport = () => {
    alert('Generate Report functionality will be implemented here')
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  return (
    <div className="pitch-history-page">
      <div className="pitch-history-container">
        {error && (
          <div className="pitch-history-error" role="alert">
            {error}
            <button type="button" onClick={() => setError(null)} aria-label="Dismiss">×</button>
          </div>
        )}
        {/* Header */}
        <div className="pitch-history-header">
          <h1 className="pitch-history-title">Pitch History</h1>
          <p className="pitch-history-description">
            Your sorted view with a unified view of all PR campaign metrics. Pitch metrics on success, 
            working to success, to get your detailed insights and see what worked.
          </p>
        </div>

        {/* Search and Filter Section */}
        <div className="search-filter-section">
          <div className="search-filter-row">
            <div className="search-input-wrapper">
              <input
                type="text"
                className="search-input"
                placeholder="Search Pitches..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <svg className="search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2" fill="none" />
                <path d="M21 21L16.65 16.65" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </svg>
            </div>
            <div className="filter-buttons-group">
              <button className="filter-button" onClick={() => alert('Date Range filter')}>
                Date Range
              </button>
              <button className="filter-button" onClick={() => alert('Filters')}>
                Filters
              </button>
              <button 
                className={`filter-button ${selectedStatus !== 'All' ? 'filter-button-active' : ''}`}
                onClick={() => alert('Status filter')}
              >
                Status
              </button>
              <button 
                className={`filter-button ${selectedTags.length > 0 ? 'filter-button-active' : ''}`}
                onClick={() => alert('Tags filter')}
              >
                Tags
              </button>
              <button className="filter-button" onClick={() => alert('Details filter')}>
                Details
              </button>
            </div>
          </div>

          {/* Tags Filter */}
          {selectedTags.length > 0 && (
            <div className="selected-tags">
              {selectedTags.map(tag => (
                <span key={tag} className="tag-badge">
                  {tag}
                  <button className="tag-remove" onClick={() => toggleTag(tag)}>×</button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Pitch History Table */}
        <div className="pitch-table-section">
          {loading ? (
            <div className="pitch-history-loading">
              <div className="pitch-history-spinner" aria-hidden />
              <p>Loading pitches…</p>
            </div>
          ) : (
          <>
          <div className="table-container">
            <table className="pitch-history-table">
              <thead>
                <tr>
                  <th className="table-checkbox-column">
                    <input
                      type="checkbox"
                      checked={selectedPitches.length === paginatedPitches.length && paginatedPitches.length > 0}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedPitches(paginatedPitches.map(p => p.id))
                        } else {
                          setSelectedPitches([])
                        }
                      }}
                    />
                  </th>
                  <th>Pitch Title</th>
                  <th>Conversion Status</th>
                  <th>Last Modified</th>
                  <th>Tags</th>
                  <th>Version</th>
                </tr>
              </thead>
              <tbody>
                {paginatedPitches.map((pitch) => (
                  <tr key={pitch.id} className={selectedPitches.includes(pitch.id) ? 'row-selected' : ''}>
                    <td className="table-checkbox-column">
                      <input
                        type="checkbox"
                        checked={selectedPitches.includes(pitch.id)}
                        onChange={() => togglePitchSelection(pitch.id)}
                      />
                    </td>
                    <td className="pitch-title-cell">
                      <span className="pitch-title">{pitch.title}</span>
                    </td>
                    <td>
                      <div className="conversion-status-cell">
                        {pitch.conversionRate !== undefined && (
                          <>
                            <span className="status-dot" style={{ backgroundColor: getStatusDotColor(pitch.status) }}></span>
                            <span className="version-count">{pitch.version}</span>
                            <span className="status-dot" style={{ backgroundColor: getStatusDotColor(pitch.status) }}></span>
                          </>
                        )}
                        <span className="conversion-status-text" style={{ color: getStatusColor(pitch.status) }}>
                          {pitch.conversionStatus}
                        </span>
                      </div>
                    </td>
                    <td className="last-modified-cell">
                      {pitch.lastModified || '-'}
                    </td>
                    <td>
                      <div className="tags-cell">
                        {pitch.tags.slice(0, 2).map(tag => (
                          <span key={tag} className="tag-chip" onClick={() => toggleTag(tag)}>
                            {tag}
                          </span>
                        ))}
                        {pitch.tags.length > 2 && (
                          <span className="tag-chip tag-chip-more">+{pitch.tags.length - 2}</span>
                        )}
                      </div>
                    </td>
                    <td className="version-cell">
                      v{pitch.version}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {paginatedPitches.length === 0 && (
            <div className="empty-state">
              <p>No pitches found matching your criteria</p>
            </div>
          )}
          </>
          )}
        </div>

        {/* Action Buttons and Pagination */}
        <div className="pitch-actions-section">
          <div className="actions-left">
            <span className="selection-info">
              {selectedPitches.length > 0 ? `${selectedPitches.length} selected` : 'Select pitches to compare or clone'}
            </span>
          </div>
          <div className="actions-right">
            <button
              className="action-button action-button-secondary"
              onClick={handleCompare}
              disabled={selectedPitches.length < 2 || actionLoading}
            >
              Compare
            </button>
            <button
              className="action-button action-button-secondary"
              onClick={handleClone}
              disabled={selectedPitches.length === 0 || actionLoading}
            >
              {actionLoading ? 'Cloning…' : 'Clone'}
            </button>
            <button
              className="action-button action-button-primary"
              onClick={handleGenerateReport}
            >
              Generate Report
            </button>
          </div>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="pagination-section">
            <button
              className="pagination-button"
              onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </svg>
            </button>
            <div className="pagination-slider">
              <div className="pagination-track">
                <div
                  className="pagination-handle"
                  style={{ left: `${((currentPage - 1) / (totalPages - 1)) * 100}%` }}
                ></div>
              </div>
            </div>
            <button
              className="pagination-button"
              onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </svg>
            </button>
            <span className="pagination-info">
              Page {currentPage} of {totalPages}
            </span>
          </div>
        )}

        {/* Compare Modal */}
        <ComparePitchModal
          isOpen={isCompareModalOpen}
          onClose={() => setIsCompareModalOpen(false)}
          pitches={getSelectedPitchData()}
        />

        {/* Clone Modal */}
        <ClonePitchModal
          isOpen={isCloneModalOpen}
          onClose={() => setIsCloneModalOpen(false)}
          pitches={getSelectedPitchData()}
          onClone={handleCloneConfirm}
        />
      </div>
    </div>
  )
}
