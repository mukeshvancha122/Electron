import React, { useState } from 'react'
import { Modal } from '../../components/ui/Modal'
import { startDashboardTour } from '../Home/Home'
import './HelpSupport.css'

interface VideoTutorial {
  id: string
  title: string
  thumbnail: string
  icon: string
  description: string
  duration: string
  steps: string[]
}

interface AccordionItem {
  id: string
  title: string
  content: string
  icon: string
  isOpen: boolean
}

export const HelpSupport: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedQuickStart, setSelectedQuickStart] = useState<string | null>(null)
  const [selectedVideo, setSelectedVideo] = useState<string | null>(null)
  const [isContactAdminOpen, setIsContactAdminOpen] = useState(false)
  const [isBrowseOnlineOpen, setIsBrowseOnlineOpen] = useState(false)
  const [contactFormData, setContactFormData] = useState({ name: '', message: '' })
  
  const [accordionItems, setAccordionItems] = useState<AccordionItem[]>([
    {
      id: '1',
      title: 'How do I add a new client?',
      content: 'To add a new client, navigate to the Client Profiles section from the sidebar. Click on "Add New Client" button and fill in the required information including client name, contact details, and relevant tags. Once saved, the client will be available for pitch generation and opportunity matching.',
      icon: 'settings',
      isOpen: true,
    },
    {
      id: '2',
      title: 'What data sources are supported?',
      content: 'Our platform supports multiple data sources including CSV imports, API integrations with major media platforms, email integrations, and manual data entry. You can connect your accounts through the Data Importer section. Supported platforms include Gmail, Outlook, Slack, and various CRM systems.',
      icon: 'document',
      isOpen: true,
    },
    {
      id: '3',
      title: 'Is my data secure?',
      content: 'Yes, your data security is our top priority. We use enterprise-grade encryption for data at rest and in transit. All data is stored in secure, compliant data centers with regular security audits. We follow SOC 2 Type II compliance standards and GDPR regulations. You can view detailed security information in the Security Status section.',
      icon: 'check',
      isOpen: false,
    },
  ])

  const videoTutorials: VideoTutorial[] = [
    {
      id: '1',
      title: 'Crafting Pitches with Pitch AI',
      thumbnail: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=400&h=300&fit=crop',
      icon: 'play',
      description: 'Learn how to create compelling pitches using our AI-powered pitch generation tool. This tutorial covers everything from selecting clients to customizing tone and generating professional pitches.',
      duration: '12:45',
      steps: [
        'Navigate to Pitch Generation from the sidebar',
        'Select a client from your client profiles',
        'Choose your pitch type and tone preference',
        'Review and customize the AI-generated pitch',
        'Export or send your pitch directly',
      ],
    },
    {
      id: '2',
      title: 'Analyzing Media Impact Reports',
      thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&h=300&fit=crop',
      icon: 'play',
      description: 'Master the Reports & Analytics dashboard to track your PR campaign performance, analyze media impact, and generate comprehensive reports for stakeholders.',
      duration: '15:30',
      steps: [
        'Access Reports & Analytics from the sidebar',
        'Explore different chart types and metrics',
        'Filter data by date range and campaign',
        'Download reports in various formats',
        'Set up automated report generation',
      ],
    },
    {
      id: '3',
      title: 'Managing Client Workspace',
      thumbnail: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&h=300&fit=crop',
      icon: 'play',
      description: 'Efficiently manage multiple clients, organize your workspace, and streamline your PR workflow with our multi-client workspace features.',
      duration: '10:20',
      steps: [
        'Navigate to Multi-Client Workspace',
        'Create and organize client folders',
        'Assign team members to specific clients',
        'Track client-specific metrics',
        'Manage permissions and access levels',
      ],
    },
    {
      id: '4',
      title: 'Managing Media & Reports',
      thumbnail: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=400&h=300&fit=crop',
      icon: 'play',
      description: 'Learn how to manage media relationships, track coverage, and generate comprehensive reports that showcase your PR success.',
      duration: '18:15',
      steps: [
        'Set up media contact databases',
        'Track media mentions and coverage',
        'Generate coverage reports',
        'Analyze media sentiment',
        'Export reports for client presentations',
      ],
    },
  ]

  const quickStartItems = [
    {
      id: '1',
      title: 'Onboarding Checklist',
      icon: 'rocket',
      content: {
        title: 'Onboarding Checklist',
        description: 'Complete these steps to get started with the platform',
        items: [
          { checked: false, text: 'Create your account and verify email' },
          { checked: false, text: 'Complete your profile information' },
          { checked: false, text: 'Add your first client profile' },
          { checked: false, text: 'Connect at least one data source' },
          { checked: false, text: 'Generate your first pitch' },
          { checked: false, text: 'Explore the dashboard and reports' },
          { checked: false, text: 'Invite team members (optional)' },
          { checked: false, text: 'Set up notification preferences' },
        ],
      },
    },
    {
      id: '2',
      title: 'Connect Your Accounts',
      icon: 'link',
      content: {
        title: 'Connect Your Accounts',
        description: 'Link your accounts to streamline data import and synchronization',
        connections: [
          { name: 'Gmail', icon: '📧', connected: false, description: 'Import emails and calendar events' },
          { name: 'Outlook', icon: '📅', connected: false, description: 'Sync calendar and contacts' },
          { name: 'Slack', icon: '💬', connected: false, description: 'Import messages and channels' },
          { name: 'CRM Systems', icon: '📊', connected: false, description: 'Connect Salesforce, HubSpot, etc.' },
        ],
      },
    },
    {
      id: '3',
      title: 'Generate Your First Pitch',
      icon: 'briefcase',
      content: {
        title: 'Generate Your First Pitch',
        description: 'Follow these steps to create your first AI-powered pitch',
        steps: [
          'Go to Pitch Generation from the sidebar',
          'Select a client from your client profiles',
          'Choose the type of pitch you want to create',
          'Select tone and style preferences',
          'Review the AI-generated pitch',
          'Edit and customize as needed',
          'Save or send your pitch',
        ],
      },
    },
    {
      id: '4',
      title: 'Understand Your Dashboard',
      icon: 'dashboard',
      content: {
        title: 'Understand Your Dashboard',
        description: 'Learn about the key features and sections of your dashboard',
        sections: [
          { name: 'Pitch Generation', description: 'Create and manage AI-powered pitches', icon: '✍️' },
          { name: 'Client Profiles', description: 'Manage all your client information', icon: '👥' },
          { name: 'Reports & Analytics', description: 'Track performance and generate reports', icon: '📈' },
          { name: 'Opportunity Tracker', description: 'Track and manage PR opportunities', icon: '🎯' },
          { name: 'Security Status', description: 'Monitor your account security', icon: '🔒' },
        ],
      },
    },
  ]

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    console.log('Searching for:', searchQuery)
    // Implement search functionality
  }

  const toggleAccordion = (id: string) => {
    setAccordionItems(items =>
      items.map(item =>
        item.id === id ? { ...item, isOpen: !item.isOpen } : item
      )
    )
  }

  const handleDownloadPDF = (type: 'guide' | 'tutorials') => {
    console.log(`Downloading ${type} PDF`)
    // Simulate PDF download
    const link = document.createElement('a')
    link.href = '#' // Replace with actual PDF URL
    link.download = `${type === 'guide' ? 'User_Guide' : 'Video_Tutorials'}.pdf`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    alert(`${type === 'guide' ? 'User Guide' : 'Video Tutorials'} PDF download started`)
  }

  const handleContactAdmin = () => {
    setIsContactAdminOpen(true)
  }

  const handleSubmitContactForm = () => {
    if (!contactFormData.name || !contactFormData.message) {
      alert('Please fill in all fields')
      return
    }
    console.log('Submitting contact form:', contactFormData)
    alert('Your message has been sent to the internal admin. You will receive a response shortly.')
    setContactFormData({ name: '', message: '' })
    setIsContactAdminOpen(false)
  }

  const handleBrowseOnline = () => {
    setIsBrowseOnlineOpen(true)
  }

  return (
    <div className="help-support-page">
      <div className="help-support-container">
        {/* Header Section */}
        <div className="help-header">
          <div className="help-header-content">
            <div>
              <h1 className="help-title">Help & Support Center</h1>
              <p className="help-subtitle">
                Your guide to getting the most out of the platform.
              </p>
            </div>
            <button className="start-tour-button" onClick={startDashboardTour}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </svg>
              Start Dashboard Tour
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="search-section">
          <form className="search-form" onSubmit={handleSearch}>
            <div className="search-input-wrapper">
              <svg className="search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2" fill="none" />
                <path d="M21 21L16.65 16.65" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </svg>
              <input
                type="text"
                className="search-input"
                placeholder="Search for articles and FAQs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <button type="submit" className="search-button">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2" fill="none" />
                <path d="M21 21L16.65 16.65" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </svg>
            </button>
          </form>
        </div>

        {/* Main Content Grid */}
        <div className="help-content-grid">
          {/* Left Column */}
          <div className="help-left-column">
            {/* Quick Start Guide */}
            <div className="help-section">
              <h2 className="section-title">Quick Start Guide</h2>
              <div className="quick-start-card">
                {quickStartItems.map((item) => (
                  <div 
                    key={item.id} 
                    className="quick-start-item"
                    onClick={() => setSelectedQuickStart(item.id)}
                  >
                    <div className="quick-start-icon">
                      {item.icon === 'rocket' && (
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M4.5 16.5C4.5 16.5 8.5 20.5 12 20.5C15.5 20.5 19.5 16.5 19.5 16.5M4.5 16.5L2 19L4.5 21.5L7 19L4.5 16.5ZM19.5 16.5L22 19L19.5 21.5L17 19L19.5 16.5ZM12 3L13.5 7.5L12 12L10.5 7.5L12 3Z" stroke="var(--color-highlight)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                        </svg>
                      )}
                      {item.icon === 'link' && (
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M10 13C10.4295 13.5741 10.9774 14.0491 11.6066 14.3929C12.2357 14.7367 12.9315 14.9411 13.6467 14.9923C14.3618 15.0435 15.0796 14.9403 15.7513 14.6897C16.4231 14.4392 17.0331 14.047 17.54 13.54L20.54 10.54C21.4508 9.59695 21.9548 8.33394 21.9434 7.02296C21.932 5.71198 21.4061 4.45791 20.4791 3.53087C19.5521 2.60383 18.298 2.07799 16.987 2.0666C15.676 2.0552 14.413 2.55918 13.47 3.46997L11.75 5.17997M14 11C13.5705 10.4259 13.0226 9.9508 12.3934 9.60704C11.7643 9.26329 11.0685 9.05886 10.3533 9.00766C9.63816 8.95645 8.92037 9.05972 8.24864 9.31026C7.57691 9.5608 6.96688 9.95302 6.46 10.46L3.46 13.46C2.54921 14.403 2.04523 15.666 2.05662 16.977C2.06802 18.288 2.59386 19.5421 3.5209 20.4691C4.44794 21.3962 5.70201 21.922 7.01299 21.9334C8.32397 21.9448 9.58698 21.4408 10.53 20.53L12.24 18.82" stroke="var(--color-highlight)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                        </svg>
                      )}
                      {item.icon === 'briefcase' && (
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <rect x="2" y="7" width="20" height="14" rx="2" ry="2" stroke="var(--color-highlight)" strokeWidth="2" fill="none" />
                          <path d="M16 21V5C16 4.46957 15.7893 3.96086 15.4142 3.58579C15.0391 3.21071 14.5304 3 14 3H10C9.46957 3 8.96086 3.21071 8.58579 3.58579C8.21071 3.96086 8 4.46957 8 5V21" stroke="var(--color-highlight)" strokeWidth="2" fill="none" />
                        </svg>
                      )}
                      {item.icon === 'dashboard' && (
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <rect x="3" y="3" width="7" height="7" stroke="var(--color-highlight)" strokeWidth="2" fill="none" />
                          <rect x="14" y="3" width="7" height="7" stroke="var(--color-highlight)" strokeWidth="2" fill="none" />
                          <rect x="3" y="14" width="7" height="7" stroke="var(--color-highlight)" strokeWidth="2" fill="none" />
                          <rect x="14" y="14" width="7" height="7" stroke="var(--color-highlight)" strokeWidth="2" fill="none" />
                        </svg>
                      )}
                    </div>
                    <span className="quick-start-text">{item.title}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* FAQs Section */}
            <div className="help-section">
              <h2 className="section-title">FAQS</h2>
              <div className="faqs-card">
                <h3 className="faqs-card-title">Comprehensive User Guide</h3>
                <div className="contact-form">
                  <input
                    type="text"
                    className="contact-input"
                    placeholder="Your Name"
                    value={contactFormData.name}
                    onChange={(e) => setContactFormData({ ...contactFormData, name: e.target.value })}
                  />
                  <textarea
                    className="contact-textarea"
                    placeholder="Message"
                    rows={4}
                    value={contactFormData.message}
                    onChange={(e) => setContactFormData({ ...contactFormData, message: e.target.value })}
                  />
                  <button className="download-button" onClick={() => handleDownloadPDF('guide')}>
                    Download PDF
                  </button>
                </div>
                <button className="contact-admin-link" onClick={handleContactAdmin}>
                  Contact Internal Admin
                </button>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="help-right-column">
            {/* Tutorials for PR Teams */}
            <div className="help-section">
              <div className="section-header-with-icon">
                <h2 className="section-title">Tutorials for PR Teams</h2>
                <svg className="play-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="12" cy="12" r="10" stroke="var(--color-highlight)" strokeWidth="2" fill="none" />
                  <path d="M10 8L16 12L10 16V8Z" fill="var(--color-highlight)" />
                </svg>
              </div>
              <div className="video-tutorials-grid">
                {videoTutorials.map((tutorial) => (
                  <div 
                    key={tutorial.id} 
                    className="video-tutorial-card"
                    onClick={() => setSelectedVideo(tutorial.id)}
                  >
                    <div className="video-thumbnail">
                      <img src={tutorial.thumbnail} alt={tutorial.title} />
                      <div className="video-overlay">
                        <svg className="play-button-icon" width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="2" fill="rgba(0, 116, 217, 0.8)" />
                          <path d="M10 8L16 12L10 16V8Z" fill="white" />
                        </svg>
                      </div>
                    </div>
                    <h3 className="video-title">{tutorial.title}</h3>
                  </div>
                ))}
              </div>
            </div>

            {/* Video Tutorials Accordion */}
            <div className="help-section">
              <h2 className="section-title">Video Tutorials for PR Teams</h2>
              <div className="accordion-container">
                {accordionItems.map((item) => (
                  <div key={item.id} className="accordion-item">
                    <button
                      className={`accordion-header ${item.isOpen ? 'accordion-open' : ''}`}
                      onClick={() => toggleAccordion(item.id)}
                    >
                      <div className="accordion-left">
                        <div className="accordion-icon">
                          {item.icon === 'settings' && (
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                              <circle cx="12" cy="12" r="3" stroke="var(--color-highlight)" strokeWidth="2" fill="none" />
                              <path d="M12 1V3M12 21V23M4.22 4.22L5.64 5.64M18.36 18.36L19.78 19.78M1 12H3M21 12H23M4.22 19.78L5.64 18.36M18.36 5.64L19.78 4.22" stroke="var(--color-highlight)" strokeWidth="2" strokeLinecap="round" fill="none" />
                            </svg>
                          )}
                          {item.icon === 'document' && (
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                              <path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke="var(--color-highlight)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                              <path d="M14 2V8H20" stroke="var(--color-highlight)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                            </svg>
                          )}
                          {item.icon === 'check' && (
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                              <path d="M20 6L9 17L4 12" stroke="var(--color-highlight)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                            </svg>
                          )}
                        </div>
                        <span className="accordion-title">{item.title}</span>
                      </div>
                      <svg
                        className={`accordion-chevron ${item.isOpen ? 'accordion-chevron-open' : ''}`}
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path d="M6 9L12 15L18 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                      </svg>
                    </button>
                    {item.isOpen && (
                      <div className="accordion-content">
                        <p>{item.content}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <div className="accordion-actions">
                <button className="action-button" onClick={() => handleDownloadPDF('tutorials')}>
                  Download PDF
                </button>
                <button className="action-button" onClick={handleBrowseOnline}>
                  Browse Online
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Start Modals */}
      {selectedQuickStart && (
        <QuickStartModal
          item={quickStartItems.find(item => item.id === selectedQuickStart)!}
          onClose={() => setSelectedQuickStart(null)}
        />
      )}

      {/* Video Tutorial Modals */}
      {selectedVideo && (
        <VideoTutorialModal
          tutorial={videoTutorials.find(t => t.id === selectedVideo)!}
          onClose={() => setSelectedVideo(null)}
        />
      )}

      {/* Contact Admin Modal */}
      <ContactAdminModal
        isOpen={isContactAdminOpen}
        onClose={() => setIsContactAdminOpen(false)}
        formData={contactFormData}
        onFormDataChange={setContactFormData}
        onSubmit={handleSubmitContactForm}
      />

      {/* Browse Online Modal */}
      <BrowseOnlineModal
        isOpen={isBrowseOnlineOpen}
        onClose={() => setIsBrowseOnlineOpen(false)}
      />
    </div>
  )
}

// Quick Start Modal Component
interface QuickStartModalProps {
  item: any
  onClose: () => void
}

const QuickStartModal: React.FC<QuickStartModalProps> = ({ item, onClose }) => {
  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={item.content.title}
      description={item.content.description}
      wide={true}
    >
      <div className="quick-start-modal-content">
        {item.id === '1' && (
          <div className="checklist-container">
            {item.content.items.map((checkItem: any, index: number) => (
              <label key={index} className="checklist-item">
                <input type="checkbox" />
                <span>{checkItem.text}</span>
              </label>
            ))}
          </div>
        )}
        {item.id === '2' && (
          <div className="connections-container">
            {item.content.connections.map((conn: any, index: number) => (
              <div key={index} className="connection-card">
                <div className="connection-header">
                  <span className="connection-icon">{conn.icon}</span>
                  <div>
                    <h4>{conn.name}</h4>
                    <p>{conn.description}</p>
                  </div>
                </div>
                <button className={`connection-button ${conn.connected ? 'connected' : ''}`}>
                  {conn.connected ? 'Connected' : 'Connect'}
                </button>
              </div>
            ))}
          </div>
        )}
        {(item.id === '3' || item.id === '4') && (
          <div className="steps-container">
            {item.content.steps?.map((step: string, index: number) => (
              <div key={index} className="step-item">
                <div className="step-number">{index + 1}</div>
                <p>{step}</p>
              </div>
            ))}
            {item.content.sections?.map((section: any, index: number) => (
              <div key={index} className="section-item">
                <span className="section-icon">{section.icon}</span>
                <div>
                  <h4>{section.name}</h4>
                  <p>{section.description}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Modal>
  )
}

// Video Tutorial Modal Component
interface VideoTutorialModalProps {
  tutorial: VideoTutorial
  onClose: () => void
}

const VideoTutorialModal: React.FC<VideoTutorialModalProps> = ({ tutorial, onClose }) => {
  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={tutorial.title}
      description={tutorial.description}
      wide={true}
    >
      <div className="video-tutorial-modal-content">
        <div className="video-player-container">
          <div className="video-placeholder">
            <img src={tutorial.thumbnail} alt={tutorial.title} />
            <div className="video-play-overlay">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="2" fill="rgba(0, 116, 217, 0.9)" />
                <path d="M10 8L16 12L10 16V8Z" fill="white" />
              </svg>
            </div>
          </div>
          <div className="video-info">
            <span className="video-duration">Duration: {tutorial.duration}</span>
          </div>
        </div>
        <div className="tutorial-steps">
          <h3>What you'll learn:</h3>
          <ul>
            {tutorial.steps.map((step, index) => (
              <li key={index}>{step}</li>
            ))}
          </ul>
        </div>
      </div>
    </Modal>
  )
}

// Contact Admin Modal Component
interface ContactAdminModalProps {
  isOpen: boolean
  onClose: () => void
  formData: { name: string; message: string }
  onFormDataChange: (data: { name: string; message: string }) => void
  onSubmit: () => void
}

const ContactAdminModal: React.FC<ContactAdminModalProps> = ({
  isOpen,
  onClose,
  formData,
  onFormDataChange,
  onSubmit,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Contact Internal Admin"
      description="Send a message to the internal administrator"
    >
      <div className="contact-admin-modal-content">
        <div className="form-group">
          <label className="form-label">Your Name *</label>
          <input
            type="text"
            className="form-input"
            value={formData.name}
            onChange={(e) => onFormDataChange({ ...formData, name: e.target.value })}
            placeholder="Enter your name"
            required
          />
        </div>
        <div className="form-group">
          <label className="form-label">Message *</label>
          <textarea
            className="form-textarea"
            value={formData.message}
            onChange={(e) => onFormDataChange({ ...formData, message: e.target.value })}
            placeholder="Enter your message"
            rows={6}
            required
          />
        </div>
        <div className="form-actions">
          <button className="form-button form-button-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="form-button form-button-primary" onClick={onSubmit}>
            Send Message
          </button>
        </div>
      </div>
    </Modal>
  )
}

// Browse Online Modal Component
interface BrowseOnlineModalProps {
  isOpen: boolean
  onClose: () => void
}

const BrowseOnlineModal: React.FC<BrowseOnlineModalProps> = ({ isOpen, onClose }) => {
  const tutorials = [
    { id: '1', title: 'Getting Started Guide', url: '#' },
    { id: '2', title: 'API Documentation', url: '#' },
    { id: '3', title: 'Best Practices', url: '#' },
    { id: '4', title: 'Troubleshooting', url: '#' },
    { id: '5', title: 'Video Tutorials Library', url: '#' },
    { id: '6', title: 'FAQ Database', url: '#' },
  ]

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Browse Online Resources"
      description="Access our online documentation and resources"
    >
      <div className="browse-online-modal-content">
        <div className="online-resources-grid">
          {tutorials.map((tutorial) => (
            <a
              key={tutorial.id}
              href={tutorial.url}
              className="resource-card"
              onClick={(e) => {
                e.preventDefault()
                console.log('Opening:', tutorial.title)
                alert(`Opening ${tutorial.title} in a new window`)
              }}
            >
              <div className="resource-icon">📚</div>
              <h4>{tutorial.title}</h4>
            </a>
          ))}
        </div>
      </div>
    </Modal>
  )
}
