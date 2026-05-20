import React from 'react'
import { Modal } from '../../components/ui/Modal'
import './ComparePitchModal.css'

interface Pitch {
  id: string
  title: string
  conversionStatus: string
  lastModified: string
  status: 'won' | 'lost' | 'pending' | 'completed'
  conversionRate?: number
  tags: string[]
  version: number
  createdDate?: string
  clientName?: string
  description?: string
  content?: string
  metrics?: {
    views: number
    opens: number
    responses: number
    conversions: number
  }
  targetAudience?: string
  channels?: string[]
}

interface ComparePitchModalProps {
  isOpen: boolean
  onClose: () => void
  pitches: Pitch[]
}

export const ComparePitchModal: React.FC<ComparePitchModalProps> = ({
  isOpen,
  onClose,
  pitches,
}) => {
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

  const formatNumber = (num: number) => {
    return num.toLocaleString()
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Compare Pitches"
      description={`Comparing ${pitches.length} pitch${pitches.length > 1 ? 'es' : ''}`}
      wide={true}
    >
      <div className="compare-pitch-modal">
        <div className="compare-table-container">
          <table className="compare-table">
            <thead>
              <tr>
                <th>Metric</th>
                {pitches.map((pitch) => (
                  <th key={pitch.id} className="pitch-column">
                    <div className="pitch-header">
                      <div className="pitch-title-compare">{pitch.title}</div>
                      <div className="pitch-meta-compare">
                        <span className="pitch-version-compare">v{pitch.version}</span>
                        <span
                          className="pitch-status-compare"
                          style={{ color: getStatusColor(pitch.status) }}
                        >
                          {pitch.status.toUpperCase()}
                        </span>
                      </div>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="metric-label">Client Name</td>
                {pitches.map((pitch) => (
                  <td key={pitch.id}>{pitch.clientName || 'N/A'}</td>
                ))}
              </tr>
              <tr>
                <td className="metric-label">Created Date</td>
                {pitches.map((pitch) => (
                  <td key={pitch.id}>{pitch.createdDate || pitch.lastModified || 'N/A'}</td>
                ))}
              </tr>
              <tr>
                <td className="metric-label">Last Modified</td>
                {pitches.map((pitch) => (
                  <td key={pitch.id}>{pitch.lastModified || 'N/A'}</td>
                ))}
              </tr>
              <tr>
                <td className="metric-label">Conversion Status</td>
                {pitches.map((pitch) => (
                  <td key={pitch.id}>
                    <span style={{ color: getStatusColor(pitch.status) }}>
                      {pitch.conversionStatus}
                    </span>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="metric-label">Tags</td>
                {pitches.map((pitch) => (
                  <td key={pitch.id}>
                    <div className="tags-compare">
                      {pitch.tags.map((tag) => (
                        <span key={tag} className="tag-compare">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </td>
                ))}
              </tr>
              {pitches.some((p) => p.metrics) && (
                <>
                  <tr className="metrics-section">
                    <td colSpan={pitches.length + 1} className="section-header">
                      Performance Metrics
                    </td>
                  </tr>
                  <tr>
                    <td className="metric-label">Views</td>
                    {pitches.map((pitch) => (
                      <td key={pitch.id}>
                        {pitch.metrics ? formatNumber(pitch.metrics.views) : 'N/A'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="metric-label">Opens</td>
                    {pitches.map((pitch) => (
                      <td key={pitch.id}>
                        {pitch.metrics ? formatNumber(pitch.metrics.opens) : 'N/A'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="metric-label">Responses</td>
                    {pitches.map((pitch) => (
                      <td key={pitch.id}>
                        {pitch.metrics ? formatNumber(pitch.metrics.responses) : 'N/A'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="metric-label">Conversions</td>
                    {pitches.map((pitch) => (
                      <td key={pitch.id}>
                        {pitch.metrics ? formatNumber(pitch.metrics.conversions) : 'N/A'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="metric-label">Conversion Rate</td>
                    {pitches.map((pitch) => (
                      <td key={pitch.id}>
                        {pitch.metrics && pitch.metrics.opens > 0
                          ? `${((pitch.metrics.conversions / pitch.metrics.opens) * 100).toFixed(1)}%`
                          : 'N/A'}
                      </td>
                    ))}
                  </tr>
                </>
              )}
              {pitches.some((p) => p.targetAudience) && (
                <>
                  <tr className="metrics-section">
                    <td colSpan={pitches.length + 1} className="section-header">
                      Campaign Details
                    </td>
                  </tr>
                  <tr>
                    <td className="metric-label">Target Audience</td>
                    {pitches.map((pitch) => (
                      <td key={pitch.id}>{pitch.targetAudience || 'N/A'}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="metric-label">Channels</td>
                    {pitches.map((pitch) => (
                      <td key={pitch.id}>
                        {pitch.channels ? pitch.channels.join(', ') : 'N/A'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="metric-label">Description</td>
                    {pitches.map((pitch) => (
                      <td key={pitch.id} className="description-cell">
                        {pitch.description || 'N/A'}
                      </td>
                    ))}
                  </tr>
                </>
              )}
            </tbody>
          </table>
        </div>
        <div className="compare-actions">
          <button className="compare-close-button" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </Modal>
  )
}

