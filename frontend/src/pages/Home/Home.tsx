import React from 'react'
import { Sidebar } from '../../components/Sidebar'
import { useAppSelector } from '../../store/hooks'
import { PitchGeneration } from '../PitchGeneration'
import { Profile } from '../Profile'
import { ReportsAnalytics } from '../ReportsAnalytics'
import { DataImporter } from '../DataImporter'
import { SecurityStatus } from '../SecurityStatus'
import { PitchHistory } from '../PitchHistory'
import { OpportunityTracker } from '../OpportunityTracker'
import { MultiClientWorkspace } from '../MultiClientWorkspace'
import { EditorialReviewHub } from '../EditorialReviewHub'
import { HelpSupport } from '../HelpSupport'
import { ClientProfiles } from '../ClientProfiles'
import { Notifications } from '../Notifications'
import { DashboardTour } from '../../components/DashboardTour'
import { useState, useEffect } from 'react'
import './Home.css'

// Global tour state management
let tourStateSetter: ((value: boolean) => void) | null = null

export const startDashboardTour = () => {
  if (tourStateSetter) {
    tourStateSetter(true)
  }
}

export const Home: React.FC = () => {
  const currentPage = useAppSelector((state) => state.navigation.currentPage)
  const [isTourOpen, setIsTourOpen] = useState(false)

  // Expose tour state setter globally
  useEffect(() => {
    tourStateSetter = setIsTourOpen
    return () => {
      tourStateSetter = null
    }
  }, [])

  // Scroll to top when page changes
  useEffect(() => {
    const pageContent = document.querySelector('.home-page-content')
    if (pageContent) {
      pageContent.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }, [currentPage])

  // Check if tour should auto-start for new users
  useEffect(() => {
    const tourCompleted = localStorage.getItem('dashboard-tour-completed')
    const hasSeenWelcome = sessionStorage.getItem('has-seen-welcome')
    
    if (!tourCompleted && !hasSeenWelcome) {
      // Auto-start tour for first-time users after a short delay
      const timer = setTimeout(() => {
        setIsTourOpen(true)
        sessionStorage.setItem('has-seen-welcome', 'true')
      }, 1000)
      return () => clearTimeout(timer)
    }
  }, [])

  const renderPage = () => {
    switch (currentPage) {
      case 'pitch-generation':
        return <PitchGeneration />
      case 'profile':
        return <Profile />
      case 'reports-analytics':
        return <ReportsAnalytics />
      case 'data-importer':
        return <DataImporter />
      case 'security-status':
        return <SecurityStatus />
      case 'pitch-history':
        return <PitchHistory />
      case 'opportunity-tracker':
        return <OpportunityTracker />
      case 'multi-client-workspace':
        return <MultiClientWorkspace />
      case 'editorial-review-hub':
        return <EditorialReviewHub />
      case 'help-support':
        return <HelpSupport />
      case 'client-profiles':
        return <ClientProfiles />
      case 'notifications':
        return <Notifications />
      case 'home':
      default:
        return null
    }
  }

  // Debug: Log current page
  console.log('Current page:', currentPage)

  return (
    <div className="home-container">
      <Sidebar />
      <div className="home-page-content">
        {renderPage()}
      </div>
      <DashboardTour
        isOpen={isTourOpen}
        onClose={() => setIsTourOpen(false)}
        onComplete={() => {
          console.log('Tour completed')
        }}
      />
    </div>
  )
}

