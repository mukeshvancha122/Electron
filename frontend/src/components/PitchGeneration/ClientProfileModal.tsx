import React, { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Client } from '../../services/api/pitch'
import './ClientProfileModal.css'

interface ClientProfileModalProps {
  isOpen: boolean
  onClose: () => void
  client: Client | null
}

export const ClientProfileModal: React.FC<ClientProfileModalProps> = ({
  isOpen,
  onClose,
  client
}) => {
  useEffect(() => {
    if (isOpen) {
      // Prevent scrolling on the body
      const scrollY = window.scrollY
      document.body.style.overflow = 'hidden'
      document.body.style.position = 'fixed'
      document.body.style.top = `-${scrollY}px`
      document.body.style.width = '100%'
      document.body.style.height = '100%'
      
      // Also prevent scrolling on html
      document.documentElement.style.overflow = 'hidden'
      document.documentElement.style.height = '100%'
    } else {
      const scrollY = document.body.style.top
      document.body.style.overflow = ''
      document.body.style.position = ''
      document.body.style.top = ''
      document.body.style.width = ''
      document.body.style.height = ''
      document.documentElement.style.overflow = ''
      document.documentElement.style.height = ''
      
      if (scrollY) {
        window.scrollTo(0, parseInt(scrollY || '0') * -1)
      }
    }

    return () => {
      document.body.style.overflow = ''
      document.body.style.position = ''
      document.body.style.top = ''
      document.body.style.width = ''
      document.body.style.height = ''
      document.documentElement.style.overflow = ''
      document.documentElement.style.height = ''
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

  if (!client || !isOpen) return null

  const modalContent = (
    <div className="client-profile-modal-wrapper" onClick={onClose}>
      <div className="client-profile-modal" onClick={(e) => e.stopPropagation()}>
        <button
          className="client-profile-modal-close"
          onClick={onClose}
          aria-label="Close modal"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        <div className="client-profile-modal-card">
          <div className="client-profile-modal-image-wrapper">
            <img
              src={client.image}
              alt={client.name}
              className="client-profile-modal-image"
            />
          </div>

          <h3 className="client-profile-modal-name">{client.name}</h3>

          <div className="client-profile-modal-tags">
            {client.tags.map((tag, index) => (
              <button
                key={index}
                className={`client-profile-modal-tag ${index === 0 ? 'client-profile-modal-tag--active' : ''}`}
              >
                {tag}
              </button>
            ))}
          </div>

          <p className="client-profile-modal-description">{client.description}</p>

          {client.pressMentions && client.pressMentions.length > 0 && (
            <div className="client-profile-modal-press-section">
              <h4 className="client-profile-modal-press-title">PRESS MENTIONS</h4>
              <ul className="client-profile-modal-press-list">
                {client.pressMentions.map((mention, index) => (
                  <li key={index} className="client-profile-modal-press-item">
                    {mention}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {client.socialMedia && (
            <div className="client-profile-modal-social">
              {client.socialMedia.linkedin && (
                <a
                  href={client.socialMedia.linkedin.startsWith('http') ? client.socialMedia.linkedin : `https://www.linkedin.com/in/${client.socialMedia.linkedin.replace('@', '').replace('linkedin.com/in/', '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="client-profile-modal-social-link client-profile-modal-social-link--linkedin"
                  title="LinkedIn"
                  onClick={(e) => e.stopPropagation()}
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                    <path d="M16 8C17.5913 8 19.1174 8.63214 20.2426 9.75736C21.3679 10.8826 22 12.4087 22 14V21H18V14C18 13.4696 17.7893 12.9609 17.4142 12.5858C17.0391 12.2107 16.5304 12 16 12C15.4696 12 14.9609 12.2107 14.5858 12.5858C14.2107 12.9609 14 13.4696 14 14V21H10V14C10 12.4087 10.6321 10.8826 11.7574 9.75736C12.8826 8.63214 14.4087 8 16 8Z" />
                    <path d="M6 9H2V21H6V9Z" />
                    <path d="M4 6C5.10457 6 6 5.10457 6 4C6 2.89543 5.10457 2 4 2C2.89543 2 2 2.89543 2 4C2 5.10457 2.89543 6 4 6Z" />
                  </svg>
                </a>
              )}
              {client.socialMedia.twitter && (
                <a
                  href={client.socialMedia.twitter.startsWith('http') ? client.socialMedia.twitter : `https://twitter.com/${client.socialMedia.twitter.replace('@', '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="client-profile-modal-social-link client-profile-modal-social-link--twitter"
                  title="Twitter"
                  onClick={(e) => e.stopPropagation()}
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                    <path d="M23 3C22.0424 3.67548 20.9821 4.19211 19.86 4.53C19.2577 3.83751 18.4573 3.34669 17.567 3.12393C16.6767 2.90118 15.7395 2.95791 14.8821 3.28766C14.0247 3.6174 13.2884 4.20566 12.773 4.96372C12.2575 5.72178 11.9877 6.61219 12 7.52V8.53C10.2426 8.57557 8.50127 8.18581 6.93101 7.39545C5.36074 6.60508 4.01032 5.43864 3 4C3 4 -1 13 8 17C5.94053 18.398 3.48716 19.099 1 19C10 24 21 19 21 7.5C20.9991 7.22145 20.9723 6.94359 20.92 6.67C21.9406 5.66349 22.6608 4.39271 23 3Z" />
                  </svg>
                </a>
              )}
              {client.socialMedia.instagram && (
                <a
                  href={client.socialMedia.instagram.startsWith('http') ? client.socialMedia.instagram : `https://www.instagram.com/${client.socialMedia.instagram.replace('@', '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="client-profile-modal-social-link client-profile-modal-social-link--instagram"
                  title="Instagram"
                  onClick={(e) => e.stopPropagation()}
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2.163C15.204 2.163 15.584 2.175 16.85 2.233C18.105 2.291 18.92 2.523 19.612 2.848C20.375 3.21 20.99 3.625 21.605 4.24C22.22 4.855 22.635 5.47 22.997 6.233C23.322 6.925 23.554 7.74 23.612 8.995C23.67 10.261 23.682 10.641 23.682 13.845C23.682 17.049 23.67 17.429 23.612 18.695C23.554 19.95 23.322 20.765 22.997 21.457C22.635 22.22 22.22 22.835 21.605 23.45C20.99 24.065 20.375 24.48 19.612 24.842C18.92 25.167 18.105 25.399 16.85 25.457C15.584 25.515 15.204 25.527 12 25.527C8.796 25.527 8.416 25.515 7.15 25.457C5.895 25.399 5.08 25.167 4.388 24.842C3.625 24.48 3.01 24.065 2.395 23.45C1.78 22.835 1.365 22.22 1.003 21.457C0.678 20.765 0.446 19.95 0.388 18.695C0.33 17.429 0.318 17.049 0.318 13.845C0.318 10.641 0.33 10.261 0.388 8.995C0.446 7.74 0.678 6.925 1.003 6.233C1.365 5.47 1.78 4.855 2.395 4.24C3.01 3.625 3.625 3.21 4.388 2.848C5.08 2.523 5.895 2.291 7.15 2.233C8.416 2.175 8.796 2.163 12 2.163ZM12 0C8.741 0 8.333 0.014 7.053 0.072C5.775 0.132 4.905 0.333 4.14 0.63C3.305 0.955 2.592 1.365 1.875 2.082C1.158 2.799 0.748 3.512 0.423 4.347C0.126 5.112 -0.075 5.982 -0.135 7.26C-0.197 8.54 -0.211 8.948 -0.211 12.207C-0.211 15.466 -0.197 15.874 -0.135 17.154C-0.075 18.432 0.126 19.302 0.423 20.067C0.748 20.902 1.158 21.615 1.875 22.332C2.592 23.049 3.305 23.459 4.14 23.784C4.905 24.081 5.775 24.282 7.053 24.342C8.333 24.404 8.741 24.418 12 24.418C15.259 24.418 15.667 24.404 16.947 24.342C18.225 24.282 19.095 24.081 19.86 23.784C20.695 23.459 21.408 23.049 22.125 22.332C22.842 21.615 23.252 20.902 23.577 20.067C23.874 19.302 24.075 18.432 24.135 17.154C24.197 15.874 24.211 15.466 24.211 12.207C24.211 8.948 24.197 8.54 24.135 7.26C24.075 5.982 23.874 5.112 23.577 4.347C23.252 3.512 22.842 2.799 22.125 2.082C21.408 1.365 20.695 0.955 19.86 0.63C19.095 0.333 18.225 0.132 16.947 0.072C15.667 0.014 15.259 0 12 0Z" />
                    <path d="M12 5.838C8.597 5.838 5.838 8.597 5.838 12C5.838 15.403 8.597 18.162 12 18.162C15.403 18.162 18.162 15.403 18.162 12C18.162 8.597 15.403 5.838 12 5.838ZM12 16C9.791 16 8 14.209 8 12C8 9.791 9.791 8 12 8C14.209 8 16 9.791 16 12C16 14.209 14.209 16 12 16Z" />
                    <circle cx="18.406" cy="5.594" r="1.44" />
                  </svg>
                </a>
              )}
            </div>
          )}

          <button 
            className="client-profile-modal-view-btn"
            onClick={(e) => {
              e.stopPropagation()
              // Add view profile functionality here
            }}
          >
            View Profile
          </button>
        </div>
      </div>
    </div>
  )

  return createPortal(modalContent, document.body)
}

