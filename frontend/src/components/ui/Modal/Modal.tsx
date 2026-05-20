import React, { useEffect } from 'react'
import './Modal.css'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  description?: string
  children: React.ReactNode
  showCloseButton?: boolean
  wide?: boolean
  className?: string
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  description,
  children,
  showCloseButton = true,
  wide = false,
  className = '',
}) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }

    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isOpen])

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose()
      }
    }

    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className={`modal-content ${wide ? 'modal-content--wide' : ''} ${className}`} onClick={(e) => e.stopPropagation()}>
        {showCloseButton && (
          <div className="modal-header">
            {title ? (
              <div className="modal-header-text">
                <h2 className="modal-title">{title}</h2>
                {description && <p className="modal-description">{description}</p>}
              </div>
            ) : (
              <div className="modal-header-text"></div>
            )}
            <button
              className="modal-close"
              onClick={onClose}
              aria-label="Close modal"
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>
        )}
        {!showCloseButton && title && (
          <div className="modal-header">
            <div className="modal-header-text">
              <h2 className="modal-title">{title}</h2>
              {description && <p className="modal-description">{description}</p>}
            </div>
          </div>
        )}
        <div className={`modal-body ${className.includes('edit-client') ? 'modal-body-scrollable' : ''}`}>{children}</div>
      </div>
    </div>
  )
}

