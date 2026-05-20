import React, { useState, useEffect } from 'react'
import { Logo } from '../Brand'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { setPage } from '../../store/navigationSlice'
import './Sidebar.css'

interface SidebarProps {
  className?: string
}

interface MenuItem {
  id: string
  label: string
  icon: React.ReactNode
  active?: boolean
}

export const Sidebar: React.FC<SidebarProps> = ({ className = '' }) => {
  const dispatch = useAppDispatch()
  const currentPage = useAppSelector((state) => state.navigation.currentPage)
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false)
  
  // Set active item based on current page
  const getActiveItemId = () => {
    const pageToIdMap: Record<string, string> = {
      'pitch-generation': 'pitch-generation',
      'client-profiles': 'client-profiles',
      'reports-analytics': 'reports-analytics',
      'data-importer': 'data-importer',
      'security-status': 'security-status-shield',
      'pitch-history': 'pitch-history',
      'opportunity-tracker': 'opportunity-tracker',
      'multi-client-workspace': 'multi-client-workspace',
      'editorial-review-hub': 'editorial-review-hub',
      'help-support': 'help-support',
      'notifications': 'notifications',
      'profile': 'profile',
    }
    return pageToIdMap[currentPage] || 'pitch-generation'
  }
  
  const activeItem = getActiveItemId()

  useEffect(() => {
    // Update CSS variable for responsive margin
    const updateWidth = () => {
      const width = window.innerWidth > 1024 
        ? (isCollapsed ? '80px' : '260px')
        : window.innerWidth > 768
        ? (isCollapsed ? '72px' : '240px')
        : (isCollapsed ? '64px' : '220px')
      
      document.documentElement.style.setProperty('--sidebar-width', width)
    }

    updateWidth()
    window.addEventListener('resize', updateWidth)
    
    return () => window.removeEventListener('resize', updateWidth)
  }, [isCollapsed])

  const menuItems: MenuItem[] = [
    {
      id: 'pitch-generation',
      label: 'Pitch Generation',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M4.5 16.5C4.5 16.5 6 18 8 18C10 18 11.5 16.5 11.5 16.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M12.5 15.5C12.5 15.5 14 14 16 14C18 14 19.5 15.5 19.5 15.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M5.5 11.5L12 2L18.5 11.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M12 2V22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
      ),
    },
    {
      id: 'client-profiles',
      label: 'Client Profiles',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M17 21V19C17 17.9391 16.5786 16.9217 15.8284 16.1716C15.0783 15.4214 14.0609 15 13 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="2" fill="none" />
          <path d="M23 21V19C22.9993 18.1137 22.7044 17.2528 22.1614 16.5523C21.6184 15.8519 20.8581 15.3516 20 15.13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M16 3.13C16.8604 3.35031 17.623 3.85071 18.1676 4.55232C18.7122 5.25392 19.0078 6.11683 19.0078 7.005C19.0078 7.89318 18.7122 8.75608 18.1676 9.45769C17.623 10.1593 16.8604 10.6597 16 10.88" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
      ),
    },
    {
      id: 'reports-analytics',
      label: 'Reports & Analytics',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2" fill="none" />
          <path d="M12 1V3M12 21V23M4.22 4.22L5.64 5.64M18.36 18.36L19.78 19.78M1 12H3M21 12H23M4.22 19.78L5.64 18.36M18.36 5.64L19.78 4.22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
        </svg>
      ),
    },
    {
      id: 'data-importer',
      label: 'Data Importer',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M14 2V8H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M12 18V12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M9 15L12 12L15 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
      ),
    },
    {
      id: 'security-status-shield',
      label: 'Security Status',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 2L4 5V11C4 16.55 7.16 21.74 14 23C20.84 21.74 24 16.55 24 11V5L16 2L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M9 12L11 14L15 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
      ),
    },
    {
      id: 'pitch-history',
      label: 'Pitch History',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M14 2V8H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M8 12H16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M8 16H16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M8 8H12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
      ),
    },
    {
      id: 'opportunity-tracker',
      label: 'Opportunity Tracker',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
          <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2" fill="none" />
          <path d="M12 1V3M12 21V23M4.22 4.22L5.64 5.64M18.36 18.36L19.78 19.78M1 12H3M21 12H23M4.22 19.78L5.64 18.36M18.36 5.64L19.78 4.22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
        </svg>
      ),
    },
    {
      id: 'multi-client-workspace',
      label: 'Multi-Client Workspace',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="3" y="3" width="7" height="7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <rect x="14" y="3" width="7" height="7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <rect x="3" y="14" width="7" height="7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <rect x="14" y="14" width="7" height="7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
      ),
    },
    {
      id: 'editorial-review-hub',
      label: 'Editorial Review Hub',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M14 2V8H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M16 13H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M16 17H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M10 9H9H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
      ),
    },
    {
      id: 'help-support',
      label: 'Help & Support',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
          <path d="M9.09 9C9.3251 8.33167 9.78915 7.76811 10.4 7.40913C11.0108 7.05016 11.7289 6.91894 12.4272 7.03871C13.1255 7.15849 13.7588 7.52152 14.2151 8.06353C14.6713 8.60553 14.9211 9.29152 14.92 10C14.92 12 11.92 13 11.92 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="12" cy="17" r="1" fill="currentColor" />
        </svg>
      ),
    },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M18 8A6 6 0 0 0 6 8C6 5.31371 8.31371 3 11 3H13C15.6863 3 18 5.31371 18 8Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M13.73 21C13.5542 21.3031 13.3019 21.5547 12.9982 21.7295C12.6946 21.9044 12.3504 21.9965 12 21.9965C11.6496 21.9965 11.3054 21.9044 11.0018 21.7295C10.6982 21.5547 10.4458 21.3031 10.27 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M4 8C4 9.65685 5.34315 11 7 11H17C18.6569 11 20 9.65685 20 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
      ),
    },
    {
      id: 'profile',
      label: 'profile',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2" fill="none" />
        </svg>
      ),
    }
  ]

  const handleItemClick = (id: string) => {
    // Map menu item IDs to page names
    const pageMap: Record<string, 'home' | 'pitch-generation' | 'client-profiles' | 'reports-analytics' | 'data-importer' | 'security-status' | 'help-support' | 'profile' | 'pitch-history' | 'opportunity-tracker' | 'multi-client-workspace' | 'editorial-review-hub' | 'notifications'> = {
      'pitch-generation': 'pitch-generation',
      'client-profiles': 'client-profiles',
      'reports-analytics': 'reports-analytics',
      'data-importer': 'data-importer',
      'security-status-shield': 'security-status',
      'pitch-history': 'pitch-history',
      'opportunity-tracker': 'opportunity-tracker',
      'multi-client-workspace': 'multi-client-workspace',
      'editorial-review-hub': 'editorial-review-hub',
      'help-support': 'help-support',
      'notifications': 'notifications',
      'profile': 'profile',
    }
    
    const page = pageMap[id] || 'home'
    dispatch(setPage(page))
  }

  const toggleSidebar = () => {
    setIsCollapsed(!isCollapsed)
  }

  return (
    <nav className={`sidebar ${isCollapsed ? 'sidebar--collapsed' : ''} ${className}`}>
      <div className="sidebar-content">
        {/* Logo at Top */}
        <div className="sidebar-header">
          <Logo size="medium" showIcon={true} showText={false} showTagline={false} />
        </div>

        {/* Menu Items */}
        <div className="sidebar-menu">
          {menuItems.map((item) => (
            <button
              key={item.id}
              className={`sidebar-menu-item ${activeItem === item.id ? 'sidebar-menu-item--active' : ''}`}
              onClick={() => handleItemClick(item.id)}
              aria-label={item.label}
              data-tour={item.id}
              data-tour-id={item.id}
            >
              <span className="sidebar-menu-icon">{item.icon}</span>
              {!isCollapsed && <span className="sidebar-menu-label">{item.label}</span>}
              {isCollapsed && (
                <span className="sidebar-tooltip">
                  {item.label}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Toggle Button */}
        <div className="sidebar-toggle-container">
          <button
            className="sidebar-toggle"
            onClick={toggleSidebar}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              {isCollapsed ? (
                <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              ) : (
                <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              )}
            </svg>
          </button>
        </div>

        {/* Brand Name in Middle */}
        <div className="sidebar-brand">
          {!isCollapsed ? (
            <Logo size="small" showIcon={true} showText={true} showTagline={false} />
          ) : (
            <Logo size="small" showIcon={true} showText={false} showTagline={false} />
          )}
        </div>
      </div>
    </nav>
  )
}
