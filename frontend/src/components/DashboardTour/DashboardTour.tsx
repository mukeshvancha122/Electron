import React, { useState, useEffect, useRef } from 'react'
import { useAppDispatch } from '../../store/hooks'
import { setPage } from '../../store/navigationSlice'
import './DashboardTour.css'

export interface TourStep {
  id: string
  title: string
  description: string
  target: string 
  position: 'top' | 'bottom' | 'left' | 'right' | 'center'
  page?: string 
  action?: () => void 
}

interface DashboardTourProps {
  isOpen: boolean
  onClose: () => void
  onComplete?: () => void
}

const tourSteps: TourStep[] = [
  {
    id: 'welcome',
    title: 'Welcome to Shelter PR!',
    description: 'Let\'s take a quick tour of the platform. You can skip or cancel at any time.',
    target: 'body',
    position: 'center',
  },
  {
    id: 'sidebar',
    title: 'Navigation Sidebar',
    description: 'This is your main navigation. Use it to access all features like Pitch Generation, Client Profiles, Reports, and more. You can collapse it using the toggle button at the bottom.',
    target: '.sidebar',
    position: 'right',
  },
  {
    id: 'pitch-generation',
    title: 'Pitch Generation',
    description: 'Create AI-powered pitches for your clients. Select a client, choose your tone, and let AI generate professional pitches in seconds.',
    target: '[data-tour="pitch-generation"]',
    position: 'right',
    page: 'pitch-generation',
  },
  {
    id: 'client-profiles',
    title: 'Client Profiles',
    description: 'Manage all your client information in one place. Add new clients, view their details, and organize your client database.',
    target: '[data-tour="client-profiles"]',
    position: 'right',
    page: 'client-profiles',
  },
  {
    id: 'reports-analytics',
    title: 'Reports & Analytics',
    description: 'Track your PR campaign performance with comprehensive analytics. View charts, download reports, and analyze your success metrics.',
    target: '[data-tour="reports-analytics"]',
    position: 'right',
    page: 'reports-analytics',
  },
  {
    id: 'opportunity-tracker',
    title: 'Opportunity Tracker',
    description: 'Never miss a PR opportunity. Track media requests, editorial openings, podcast invites, and event coverage. AI matches opportunities to your clients automatically.',
    target: '[data-tour="opportunity-tracker"]',
    position: 'right',
    page: 'opportunity-tracker',
  },
  {
    id: 'help-support',
    title: 'Help & Support',
    description: 'Need help? Access tutorials, FAQs, and documentation. You can also contact the internal admin for assistance.',
    target: '[data-tour="help-support"]',
    position: 'right',
    page: 'help-support',
  },
  {
    id: 'profile',
    title: 'Your Profile',
    description: 'Manage your account settings, preferences, and profile information. Customize your experience to match your workflow.',
    target: '[data-tour="profile"]',
    position: 'right',
    page: 'profile',
  },
  {
    id: 'complete',
    title: 'Tour Complete!',
    description: 'You\'re all set! Start creating pitches, managing clients, and tracking opportunities. Remember, you can always access Help & Support if you need assistance.',
    target: 'body',
    position: 'center',
  },
]

export const DashboardTour: React.FC<DashboardTourProps> = ({
  isOpen,
  onClose,
  onComplete,
}) => {
  const [currentStep, setCurrentStep] = useState(0)
  const [highlightedElement, setHighlightedElement] = useState<HTMLElement | null>(null)
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 })
  const dispatch = useAppDispatch()
  const overlayRef = useRef<HTMLDivElement>(null)
  const tooltipRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isOpen) return

    const step = tourSteps[currentStep]
    if (!step) return

    // Navigate to page if specified
    if (step.page) {
      dispatch(setPage(step.page as any))
      // Wait for navigation to complete
      setTimeout(() => {
        highlightElement(step)
      }, 300)
    } else {
      highlightElement(step)
    }

    return () => {
      removeHighlight()
    }
  }, [currentStep, isOpen, dispatch])

  const highlightElement = (step: TourStep) => {
    removeHighlight()

    // Wait a bit for page navigation to complete
    setTimeout(() => {
      let element: HTMLElement | null = null

      if (step.target === 'body') {
        element = document.body
      } else if (step.target === '.sidebar') {
        element = document.querySelector('.sidebar') as HTMLElement
      } else {
        element = document.querySelector(step.target) as HTMLElement
      }

      if (!element) {
        // If element not found, try to find by data attribute
        const sidebarItem = document.querySelector(`[data-tour-id="${step.id}"]`) as HTMLElement
        if (sidebarItem) {
          element = sidebarItem
        }
      }

      if (element && element !== document.body) {
        setHighlightedElement(element)
        positionTooltip(element, step.position)
        element.classList.add('tour-highlighted')
        
        // Scroll element into view if needed
        element.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' })
      } else if (element === document.body) {
        // For body/center position, don't highlight
        setHighlightedElement(null)
        positionTooltip(document.body, 'center')
      }
    }, step.page ? 500 : 100)
  }

  const removeHighlight = () => {
    if (highlightedElement) {
      highlightedElement.classList.remove('tour-highlighted')
    }
    setHighlightedElement(null)
  }

  const positionTooltip = (element: HTMLElement, position: string) => {
    const rect = element.getBoundingClientRect()
    const tooltipWidth = 320
    const tooltipHeight = 220
    const spacing = 20

    let top = 0
    let left = 0

    switch (position) {
      case 'top':
        top = rect.top - tooltipHeight - spacing
        left = rect.left + rect.width / 2 - tooltipWidth / 2
        break
      case 'bottom':
        top = rect.bottom + spacing
        left = rect.left + rect.width / 2 - tooltipWidth / 2
        break
      case 'left':
        top = rect.top + rect.height / 2 - tooltipHeight / 2
        left = rect.left - tooltipWidth - spacing
        break
      case 'right':
        top = rect.top + rect.height / 2 - tooltipHeight / 2
        left = rect.right + spacing
        // For sidebar items, position to the right of sidebar
        if (element.closest('.sidebar')) {
          const sidebar = document.querySelector('.sidebar') as HTMLElement
          if (sidebar) {
            const sidebarRect = sidebar.getBoundingClientRect()
            left = sidebarRect.right + spacing
            top = rect.top + window.scrollY
          }
        }
        break
      case 'center':
        top = window.innerHeight / 2 - tooltipHeight / 2
        left = window.innerWidth / 2 - tooltipWidth / 2
        break
    }

    // Keep tooltip within viewport
    top = Math.max(20, Math.min(top, window.innerHeight - tooltipHeight - 20))
    left = Math.max(20, Math.min(left, window.innerWidth - tooltipWidth - 20))

    setTooltipPosition({ top, left })
  }

  const handleNext = () => {
    if (currentStep < tourSteps.length - 1) {
      setCurrentStep(currentStep + 1)
    } else {
      handleComplete()
    }
  }

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleSkip = () => {
    handleComplete()
  }

  const handleComplete = () => {
    removeHighlight()
    localStorage.setItem('dashboard-tour-completed', 'true')
    if (onComplete) {
      onComplete()
    }
    onClose()
  }

  const handleCancel = () => {
    removeHighlight()
    onClose()
  }

  if (!isOpen) return null

  const step = tourSteps[currentStep]
  const isFirstStep = currentStep === 0
  const isLastStep = currentStep === tourSteps.length - 1
  const progress = ((currentStep + 1) / tourSteps.length) * 100

  return (
    <div className="dashboard-tour-overlay" ref={overlayRef}>
      {/* Highlight overlay */}
      {highlightedElement && step.target !== 'body' && (
        <div
          className="tour-highlight"
          style={{
            top: highlightedElement.getBoundingClientRect().top + window.scrollY,
            left: highlightedElement.getBoundingClientRect().left + window.scrollX,
            width: highlightedElement.getBoundingClientRect().width,
            height: highlightedElement.getBoundingClientRect().height,
          }}
        />
      )}

      {/* Tooltip */}
      <div
        ref={tooltipRef}
        className="tour-tooltip"
        style={{
          top: `${tooltipPosition.top}px`,
          left: `${tooltipPosition.left}px`,
        }}
      >
        <div className="tour-tooltip-header">
          <div className="tour-progress-bar">
            <div className="tour-progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <div className="tour-step-indicator">
            Step {currentStep + 1} of {tourSteps.length}
          </div>
        </div>
        <div className="tour-tooltip-content">
          <h3 className="tour-tooltip-title">{step.title}</h3>
          <p className="tour-tooltip-description">{step.description}</p>
        </div>
        <div className="tour-tooltip-actions">
          <button className="tour-button tour-button-secondary" onClick={handleCancel}>
            Cancel
          </button>
          <div className="tour-navigation">
            {!isFirstStep && (
              <button className="tour-button tour-button-secondary" onClick={handlePrevious}>
                Previous
              </button>
            )}
            <button className="tour-button tour-button-skip" onClick={handleSkip}>
              Skip Tour
            </button>
            <button className="tour-button tour-button-primary" onClick={handleNext}>
              {isLastStep ? 'Finish' : 'Next'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

