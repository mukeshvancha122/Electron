import React, { useState } from 'react'
import './Notifications.css'

interface Notification {
  id: string
  type: 'success' | 'info' | 'warning' | 'error' | 'pitch' | 'opportunity' | 'client' | 'system'
  title: string
  message: string
  timestamp: Date
  read: boolean
  actionUrl?: string
  actionLabel?: string
  relatedEntity?: {
    type: string
    id: string
    name: string
  }
}

const dummyNotifications: Notification[] = [
  {
    id: '1',
    type: 'pitch',
    title: 'Pitch Generated Successfully',
    message: 'A new pitch for Becca Bloom has been generated for the Green News sustainable fashion feature.',
    timestamp: new Date(Date.now() - 5 * 60 * 1000),
    read: false,
    actionUrl: '/pitch-history',
    actionLabel: 'View Pitch',
    relatedEntity: {
      type: 'pitch',
      id: 'pitch_123',
      name: 'Becca Bloom - Green News'
    }
  },
  {
    id: '2',
    type: 'opportunity',
    title: 'New Media Opportunity',
    message: 'A new media opportunity has been matched to 3 of your clients. Review and prioritize now.',
    timestamp: new Date(Date.now() - 15 * 60 * 1000),
    read: false,
    actionUrl: '/opportunity-tracker',
    actionLabel: 'View Opportunity',
    relatedEntity: {
      type: 'opportunity',
      id: 'opp_456',
      name: 'Tech Innovation Discussion'
    }
  },
  {
    id: '3',
    type: 'client',
    title: 'Client Profile Updated',
    message: 'Russell Simmons profile has been updated with new achievements and press mentions.',
    timestamp: new Date(Date.now() - 30 * 60 * 1000),
    read: false,
    actionUrl: '/client-profiles',
    actionLabel: 'View Profile',
    relatedEntity: {
      type: 'client',
      id: 'client_789',
      name: 'Russell Simmons'
    }
  },
  {
    id: '4',
    type: 'success',
    title: 'Data Import Completed',
    message: 'Your CSV file has been successfully imported. 45 new contacts have been added.',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
    read: true,
    actionUrl: '/data-importer',
    actionLabel: 'View Import'
  },
  {
    id: '5',
    type: 'info',
    title: 'Editorial Review Required',
    message: 'A new submission requires your review in the Editorial Review Hub.',
    timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000),
    read: true,
    actionUrl: '/editorial-review-hub',
    actionLabel: 'Review Now',
    relatedEntity: {
      type: 'submission',
      id: 'sub_101',
      name: 'Sustainable Living Feature'
    }
  },
  {
    id: '6',
    type: 'warning',
    title: 'Template Library Update',
    message: 'A template you frequently use has been updated. Review changes to ensure compatibility.',
    timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000),
    read: true,
    actionUrl: '/pitch-generation',
    actionLabel: 'View Template'
  },
  {
    id: '7',
    type: 'pitch',
    title: 'Pitch Accepted',
    message: 'Great news! Your pitch for Alex Chen has been accepted by TechCrunch for their AI feature.',
    timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    read: true,
    actionUrl: '/pitch-history',
    actionLabel: 'View Details',
    relatedEntity: {
      type: 'pitch',
      id: 'pitch_234',
      name: 'Alex Chen - TechCrunch'
    }
  },
  {
    id: '8',
    type: 'system',
    title: 'System Maintenance Scheduled',
    message: 'Scheduled maintenance will occur on Saturday, January 20th from 2:00 AM to 4:00 AM EST.',
    timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    read: true
  },
  {
    id: '9',
    type: 'opportunity',
    title: 'High-Priority Opportunity',
    message: 'A high-priority media opportunity matching your client Becca Bloom requires immediate attention.',
    timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    read: true,
    actionUrl: '/opportunity-tracker',
    actionLabel: 'View Opportunity',
    relatedEntity: {
      type: 'opportunity',
      id: 'opp_567',
      name: 'Home Organization Feature'
    }
  },
  {
    id: '10',
    type: 'error',
    title: 'Import Error',
    message: 'There was an error importing your last file. Please review the error log and try again.',
    timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
    read: true,
    actionUrl: '/data-importer',
    actionLabel: 'View Error Log'
  }
]

export const Notifications: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>(dummyNotifications)
  const [filter, setFilter] = useState<'all' | 'unread' | Notification['type']>('all')
  const [searchQuery, setSearchQuery] = useState<string>('')

  const unreadCount = notifications.filter(n => !n.read).length

  const handleMarkAsRead = (id: string) => {
    setNotifications(prev =>
      prev.map(notif => (notif.id === id ? { ...notif, read: true } : notif))
    )
  }

  const handleMarkAllAsRead = () => {
    setNotifications(prev => prev.map(notif => ({ ...notif, read: true })))
  }

  const handleDelete = (id: string) => {
    setNotifications(prev => prev.filter(notif => notif.id !== id))
  }

  const handleClearAll = () => {
    setNotifications([])
  }

  const getFilteredNotifications = () => {
    let filtered = notifications

    // Apply filter
    if (filter === 'unread') {
      filtered = filtered.filter(n => !n.read)
    } else if (filter !== 'all') {
      filtered = filtered.filter(n => n.type === filter)
    }

    // Apply search
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        n =>
          n.title.toLowerCase().includes(query) ||
          n.message.toLowerCase().includes(query) ||
          n.relatedEntity?.name.toLowerCase().includes(query)
      )
    }

    return filtered
  }

  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'pitch':
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M4.5 16.5C4.5 16.5 6 18 8 18C10 18 11.5 16.5 11.5 16.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <path d="M12.5 15.5C12.5 15.5 14 14 16 14C18 14 19.5 15.5 19.5 15.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <path d="M5.5 11.5L12 2L18.5 11.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <path d="M12 2V22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </svg>
        )
      case 'opportunity':
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
            <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2" fill="none" />
          </svg>
        )
      case 'client':
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M17 21V19C17 17.9391 16.5786 16.9217 15.8284 16.1716C15.0783 15.4214 14.0609 15 13 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="2" fill="none" />
          </svg>
        )
      case 'success':
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
            <path d="M9 12L11 14L15 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </svg>
        )
      case 'warning':
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 9V13M12 17H12.01M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </svg>
        )
      case 'error':
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
            <path d="M15 9L9 15M9 9L15 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </svg>
        )
      case 'system':
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="2" y="3" width="20" height="14" rx="2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <path d="M8 21H16M12 21V17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </svg>
        )
      default:
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
            <path d="M12 16V12M12 8H12.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </svg>
        )
    }
  }

  const getNotificationColor = (type: Notification['type']) => {
    switch (type) {
      case 'pitch':
        return 'var(--color-highlight)'
      case 'opportunity':
        return '#10B981'
      case 'client':
        return '#8B5CF6'
      case 'success':
        return '#10B981'
      case 'warning':
        return '#F59E0B'
      case 'error':
        return '#EF4444'
      case 'system':
        return '#6B7280'
      default:
        return '#6B7280'
    }
  }

  const formatTimestamp = (date: Date) => {
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const minutes = Math.floor(diff / (1000 * 60))
    const hours = Math.floor(diff / (1000 * 60 * 60))
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))

    if (minutes < 1) return 'Just now'
    if (minutes < 60) return `${minutes}m ago`
    if (hours < 24) return `${hours}h ago`
    if (days === 1) return 'Yesterday'
    if (days < 7) return `${days}d ago`
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  const filteredNotifications = getFilteredNotifications()

  return (
    <div className="notifications-page">
      <div className="notifications-header">
        <div className="notifications-header-left">
          <h1 className="notifications-title">Notifications</h1>
          {unreadCount > 0 && (
            <span className="notifications-badge">{unreadCount} unread</span>
          )}
        </div>
        <div className="notifications-header-actions">
          {unreadCount > 0 && (
            <button
              className="notifications-action-button"
              onClick={handleMarkAllAsRead}
            >
              Mark all as read
            </button>
          )}
          {notifications.length > 0 && (
            <button
              className="notifications-action-button notifications-action-button--danger"
              onClick={handleClearAll}
            >
              Clear all
            </button>
          )}
        </div>
      </div>

      <div className="notifications-filters">
        <div className="notifications-search">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <path d="M21 21L16.65 16.65" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </svg>
          <input
            type="text"
            className="notifications-search-input"
            placeholder="Search notifications..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="notifications-filter-buttons">
          <button
            className={`notifications-filter-button ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All
          </button>
          <button
            className={`notifications-filter-button ${filter === 'unread' ? 'active' : ''}`}
            onClick={() => setFilter('unread')}
          >
            Unread {unreadCount > 0 && <span className="filter-badge">{unreadCount}</span>}
          </button>
          <button
            className={`notifications-filter-button ${filter === 'pitch' ? 'active' : ''}`}
            onClick={() => setFilter('pitch')}
          >
            Pitches
          </button>
          <button
            className={`notifications-filter-button ${filter === 'opportunity' ? 'active' : ''}`}
            onClick={() => setFilter('opportunity')}
          >
            Opportunities
          </button>
          <button
            className={`notifications-filter-button ${filter === 'client' ? 'active' : ''}`}
            onClick={() => setFilter('client')}
          >
            Clients
          </button>
          <button
            className={`notifications-filter-button ${filter === 'system' ? 'active' : ''}`}
            onClick={() => setFilter('system')}
          >
            System
          </button>
        </div>
      </div>

      <div className="notifications-content">
        {filteredNotifications.length === 0 ? (
          <div className="notifications-empty">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M18 8A6 6 0 0 0 6 8C6 5.31371 8.31371 3 11 3H13C15.6863 3 18 5.31371 18 8Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              <path d="M13.73 21C13.5542 21.3031 13.3019 21.5547 12.9982 21.7295C12.6946 21.9044 12.3504 21.9965 12 21.9965C11.6496 21.9965 11.3054 21.9044 11.0018 21.7295C10.6982 21.5547 10.4458 21.3031 10.27 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </svg>
            <h3>No notifications found</h3>
            <p>You're all caught up! There are no notifications matching your filters.</p>
          </div>
        ) : (
          <div className="notifications-list">
            {filteredNotifications.map((notification) => (
              <div
                key={notification.id}
                className={`notification-item ${!notification.read ? 'unread' : ''}`}
                onClick={() => !notification.read && handleMarkAsRead(notification.id)}
              >
                <div className="notification-icon" style={{ color: getNotificationColor(notification.type) }}>
                  {getNotificationIcon(notification.type)}
                </div>
                <div className="notification-content">
                  <div className="notification-header">
                    <h3 className="notification-title">{notification.title}</h3>
                    {!notification.read && <div className="notification-unread-dot"></div>}
                  </div>
                  <p className="notification-message">{notification.message}</p>
                  {notification.relatedEntity && (
                    <div className="notification-related">
                      <span className="notification-related-label">{notification.relatedEntity.type}:</span>
                      <span className="notification-related-name">{notification.relatedEntity.name}</span>
                    </div>
                  )}
                  <div className="notification-footer">
                    <span className="notification-time">{formatTimestamp(notification.timestamp)}</span>
                    {notification.actionUrl && notification.actionLabel && (
                      <a
                        href={notification.actionUrl}
                        className="notification-action-link"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleMarkAsRead(notification.id)
                        }}
                      >
                        {notification.actionLabel} →
                      </a>
                    )}
                  </div>
                </div>
                <div className="notification-actions">
                  {!notification.read && (
                    <button
                      className="notification-action-btn"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleMarkAsRead(notification.id)
                      }}
                      title="Mark as read"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M20 6L9 17L4 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                      </svg>
                    </button>
                  )}
                  <button
                    className="notification-action-btn notification-action-btn--delete"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleDelete(notification.id)
                    }}
                    title="Delete"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

