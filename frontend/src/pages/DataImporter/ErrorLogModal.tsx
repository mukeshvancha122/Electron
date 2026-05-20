import React from 'react'
import { Modal } from '../../components/ui/Modal'
import './ErrorLogModal.css'

interface ErrorLogEntry {
  id: string
  timestamp: string
  level: 'error' | 'warning' | 'info'
  message: string
  file: string
  row: number | null
}

interface ErrorLogModalProps {
  isOpen: boolean
  onClose: () => void
  errorLog: ErrorLogEntry[]
}

export const ErrorLogModal: React.FC<ErrorLogModalProps> = ({
  isOpen,
  onClose,
  errorLog,
}) => {
  const getLevelColor = (level: string) => {
    switch (level) {
      case 'error':
        return '#EF4444'
      case 'warning':
        return '#F59E0B'
      case 'info':
        return '#3B82F6'
      default:
        return '#64748B'
    }
  }

  const getLevelIcon = (level: string) => {
    switch (level) {
      case 'error':
        return (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
            <path d="M12 8V12M12 16H12.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
          </svg>
        )
      case 'warning':
        return (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 9V13M12 17H12.01M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </svg>
        )
      case 'info':
        return (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
            <path d="M12 16V12M12 8H12.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
          </svg>
        )
      default:
        return null
    }
  }

  const errorCount = errorLog.filter(e => e.level === 'error').length
  const warningCount = errorLog.filter(e => e.level === 'warning').length
  const infoCount = errorLog.filter(e => e.level === 'info').length

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Error Log"
      description={`${errorLog.length} log entries found`}
      wide={true}
    >
      <div className="error-log-modal">
        {/* Summary */}
        <div className="error-log-summary">
          <div className="summary-item">
            <span className="summary-label">Errors:</span>
            <span className="summary-value summary-value-error">{errorCount}</span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Warnings:</span>
            <span className="summary-value summary-value-warning">{warningCount}</span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Info:</span>
            <span className="summary-value summary-value-info">{infoCount}</span>
          </div>
        </div>

        {/* Error Log List */}
        <div className="error-log-list">
          {errorLog.map((entry) => (
            <div key={entry.id} className="error-log-entry">
              <div className="error-log-header">
                <div className="error-log-level" style={{ color: getLevelColor(entry.level) }}>
                  {getLevelIcon(entry.level)}
                  <span className="level-text">{entry.level.toUpperCase()}</span>
                </div>
                <span className="error-log-timestamp">{entry.timestamp}</span>
              </div>
              <div className="error-log-message">{entry.message}</div>
              <div className="error-log-details">
                <span className="error-log-file">File: {entry.file}</span>
                {entry.row !== null && (
                  <span className="error-log-row">Row: {entry.row}</span>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="error-log-actions">
          <button className="error-log-close-button" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </Modal>
  )
}

