import React, { useState } from 'react'
import { Modal } from '../../components/ui/Modal'
import './ClonePitchModal.css'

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

interface ClonePitchModalProps {
  isOpen: boolean
  onClose: () => void
  pitches: Pitch[]
  onClone: (clonedPitches: Array<{ originalId: string; newTitle: string; tags: string[] }>) => void
}

export const ClonePitchModal: React.FC<ClonePitchModalProps> = ({
  isOpen,
  onClose,
  pitches,
  onClone,
}) => {
  const [clonedPitches, setClonedPitches] = useState<
    Array<{ originalId: string; newTitle: string; tags: string[] }>
  >(
    pitches.map((pitch) => ({
      originalId: pitch.id,
      newTitle: `${pitch.title} (Copy)`,
      tags: [...pitch.tags],
    }))
  )

  const handleTitleChange = (originalId: string, newTitle: string) => {
    setClonedPitches((prev) =>
      prev.map((cp) => (cp.originalId === originalId ? { ...cp, newTitle } : cp))
    )
  }

  const handleTagToggle = (originalId: string, tag: string) => {
    setClonedPitches((prev) =>
      prev.map((cp) => {
        if (cp.originalId === originalId) {
          const tags = cp.tags.includes(tag)
            ? cp.tags.filter((t) => t !== tag)
            : [...cp.tags, tag]
          return { ...cp, tags }
        }
        return cp
      })
    )
  }

  const handleClone = () => {
    onClone(clonedPitches)
    onClose()
  }

  const getOriginalPitch = (originalId: string) => {
    return pitches.find((p) => p.id === originalId)
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Clone Pitch"
      description={`Cloning ${pitches.length} pitch${pitches.length > 1 ? 'es' : ''}. Customize the details below.`}
      wide={true}
    >
      <div className="clone-pitch-modal">
        <div className="clone-pitches-list">
          {clonedPitches.map((clonedPitch) => {
            const original = getOriginalPitch(clonedPitch.originalId)
            if (!original) return null

            return (
              <div key={clonedPitch.originalId} className="clone-pitch-item">
                <div className="clone-pitch-header">
                  <div className="clone-original-info">
                    <span className="clone-original-title">Original: {original.title}</span>
                    <span className="clone-original-version">v{original.version}</span>
                  </div>
                </div>

                <div className="clone-form-group">
                  <label className="clone-label">New Pitch Title</label>
                  <input
                    type="text"
                    className="clone-input"
                    value={clonedPitch.newTitle}
                    onChange={(e) => handleTitleChange(clonedPitch.originalId, e.target.value)}
                    placeholder="Enter new pitch title"
                  />
                </div>

                <div className="clone-form-group">
                  <label className="clone-label">Tags</label>
                  <div className="clone-tags-container">
                    {original.tags.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        className={`clone-tag-button ${
                          clonedPitch.tags.includes(tag) ? 'clone-tag-button-active' : ''
                        }`}
                        onClick={() => handleTagToggle(clonedPitch.originalId, tag)}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="clone-pitch-preview">
                  <div className="clone-preview-item">
                    <span className="clone-preview-label">Client:</span>
                    <span className="clone-preview-value">{original.clientName || 'N/A'}</span>
                  </div>
                  <div className="clone-preview-item">
                    <span className="clone-preview-label">Status:</span>
                    <span className="clone-preview-value">{original.status}</span>
                  </div>
                  {original.metrics && (
                    <div className="clone-preview-item">
                      <span className="clone-preview-label">Original Metrics:</span>
                      <span className="clone-preview-value">
                        {original.metrics.views} views, {original.metrics.conversions} conversions
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        <div className="clone-actions">
          <button className="clone-cancel-button" onClick={onClose}>
            Cancel
          </button>
          <button className="clone-confirm-button" onClick={handleClone}>
            Clone {pitches.length > 1 ? 'Pitches' : 'Pitch'}
          </button>
        </div>
      </div>
    </Modal>
  )
}

