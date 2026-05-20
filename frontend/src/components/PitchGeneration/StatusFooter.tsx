import React from 'react'
import './StatusFooter.css'

interface StatusItem {
  icon: React.ReactNode
  label: string
  color?: 'green' | 'blue'
}

const statusItems: StatusItem[] = [
  {
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="currentColor" />
      </svg>
    ),
    label: 'Local-only processing',
    color: 'green',
  },
  {
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" stroke="currentColor" strokeWidth="2" fill="none" />
        <path d="M7 11V7C7 5.67392 7.52678 4.40215 8.46447 3.46447C9.40215 2.52678 10.6739 2 12 2C13.3261 2 14.5979 2.52678 15.5355 3.46447C16.4732 4.40215 17 5.67392 17 7V11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </svg>
    ),
    label: 'AES-256 encryption active',
    color: 'blue',
  },
  {
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
        <path d="M12 6V12L16 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </svg>
    ),
    label: 'Intel AI acceleration enabled',
    color: 'blue',
  },
  {
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M9 12L11 14L15 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
      </svg>
    ),
    label: 'Secure Mode Active',
    color: 'green',
  },
]

export const StatusFooter: React.FC = () => {
  return (
    <div className="status-footer">
      {statusItems.map((item, index) => (
        <div key={index} className={`status-footer-item status-footer-item--${item.color || 'blue'}`}>
          <span className="status-footer-icon">{item.icon}</span>
          <span className="status-footer-label">{item.label}</span>
        </div>
      ))}
    </div>
  )
}

