import React, { useState, useRef, useEffect } from 'react'
import dummyDataImporterData from '../../data/dummyDataImporter.json'
import { ErrorLogModal } from './ErrorLogModal'
import './DataImporter.css'

interface ImportedFile {
  id: string
  fileName: string
  status: string
  date: string
  progress: number
}

interface Service {
  id: string
  name: string
  icon: string
  connected: boolean
}

export const DataImporter: React.FC = () => {
  const [useAIMapping, setUseAIMapping] = useState(dummyDataImporterData.aiMappingStatus?.enabled || false)
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([])
  const [dragActive, setDragActive] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [connectedServices, setConnectedServices] = useState<Record<string, boolean>>({})
  const [isErrorLogOpen, setIsErrorLogOpen] = useState(false)
  const [retryCount, setRetryCount] = useState(0)
  const [isRetrying, setIsRetrying] = useState(false)

  const metrics = dummyDataImporterData.metrics
  const importedFiles: ImportedFile[] = dummyDataImporterData.importedFiles as ImportedFile[]
  const services: Service[] = dummyDataImporterData.services as Service[]
  const supportedFormats = dummyDataImporterData.supportedFormats
  const currentFile = dummyDataImporterData.currentFile
  const errorLog = dummyDataImporterData.errorLog || []
  const aiMappingStatus = dummyDataImporterData.aiMappingStatus

  const formatCurrency = (value: number) => {
    if (value >= 1000000) {
      return `$${(value / 1000000).toFixed(1)}M`
    } else if (value >= 1000) {
      return `$${(value / 1000).toFixed(0)}K`
    }
    return `$${value}`
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
        return '#10B981'
      case 'cancel':
        return '#EF4444'
      case 'processing':
        return '#F59E0B'
      default:
        return '#64748B'
    }
  }

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files)
    }
  }

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFiles(e.target.files)
    }
  }

  const handleFiles = (files: FileList) => {
    const fileArray = Array.from(files)
    const validFiles = fileArray.filter(file => {
      const extension = file.name.split('.').pop()?.toLowerCase()
      return extension && supportedFormats.includes(extension)
    })
    setUploadedFiles(prev => [...prev, ...validFiles])
  }

  const handleBrowseFiles = () => {
    fileInputRef.current?.click()
  }

  const handleRemoveFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index))
  }

  const handleConnectService = (serviceId: string) => {
    setConnectedServices(prev => ({
      ...prev,
      [serviceId]: !prev[serviceId]
    }))
  }

  const handleViewErrorLog = () => {
    setIsErrorLogOpen(true)
  }

  const handleRetry = async () => {
    setIsRetrying(true)
    setRetryCount(prev => prev + 1)
    
    // Simulate retry process
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    // In a real app, this would retry the import process
    console.log(`Retry attempt ${retryCount + 1} for file: ${currentFile.name}`)
    
    setIsRetrying(false)
    alert(`Retry attempt ${retryCount + 1} completed. Processing file: ${currentFile.name}`)
  }

  const handleAIMappingToggle = (enabled: boolean) => {
    setUseAIMapping(enabled)
    // In a real app, this would trigger AI mapping
    console.log(`AI Mapping ${enabled ? 'enabled' : 'disabled'}`)
    if (enabled && aiMappingStatus) {
      console.log(`AI Mapping Status: ${aiMappingStatus.successRate}% success rate, ${aiMappingStatus.mappedFields}/${aiMappingStatus.totalFields} fields mapped`)
      // Show a brief notification or update UI to indicate AI mapping is active
      if (aiMappingStatus.successRate > 0) {
        // You could add a toast notification here
        console.log(`Last run: ${aiMappingStatus.lastRun}`)
      }
    }
  }

  const getServiceIcon = (iconName: string) => {
    switch (iconName) {
      case 'analytics':
        return (
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M3 3V21H21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <path d="M7 16L12 11L16 15L21 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <path d="M21 10V3H14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </svg>
        )
      case 'social':
        return (
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M21 11.5C21.0034 12.8199 20.6951 14.1219 20.1 15.3C19.3944 16.7118 18.3098 17.8992 16.9674 18.7293C15.6251 19.5594 14.0782 19.9994 12.5 20C11.1801 20.0035 9.87812 19.6951 8.7 19.1L3 21L4.9 15.3C4.30493 14.1219 3.99656 12.8199 4 11.5C4.00061 9.92179 4.44061 8.37488 5.27072 7.03258C6.10083 5.69028 7.28825 4.6056 8.7 3.90003C9.87812 3.30496 11.1801 2.99659 12.5 3.00003H13C15.0843 3.11502 17.053 3.99479 18.5291 5.47089C20.0052 6.94699 20.885 8.91568 21 11V11.5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </svg>
        )
      case 'crm':
        return (
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="3" y="3" width="7" height="7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <rect x="14" y="3" width="7" height="7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <rect x="3" y="14" width="7" height="7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <rect x="14" y="14" width="7" height="7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </svg>
        )
      case 'news':
        return (
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M4 22H20C21.1 22 22 21.1 22 20V4C22 2.9 21.1 2 20 2H8C6.9 2 6 2.9 6 4V16C6 17.1 5.1 18 4 18C2.9 18 2 17.1 2 16V6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <path d="M18 14H9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <path d="M18 10H9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <circle cx="13" cy="6" r="1" fill="currentColor" />
          </svg>
        )
      default:
        return null
    }
  }

  return (
    <div className="data-importer-page">
      <div className="data-importer-container">
        {/* Header */}
        <div className="data-importer-header">
          <h1 className="data-importer-title">Import Your Data Overview</h1>
          <p className="data-importer-description">
            Drag and drop files or connect services to bring your PR data into the platform.
          </p>
        </div>

        {/* Key Metrics Cards */}
        <div className="metrics-grid">
          <div className="metric-card">
            <div className="metric-header">
              <span className="metric-label">Overall Campaign Success</span>
            </div>
            <div className="metric-value-container">
              <span className="metric-value metric-value-primary">{metrics.campaignSuccess.current}%</span>
              <div className="metric-change metric-change-up">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 19V5M5 12L12 5L19 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                </svg>
                <span>Up from {metrics.campaignSuccess.previous}% last month</span>
              </div>
            </div>
          </div>

          <div className="metric-card">
            <div className="metric-header">
              <span className="metric-label">Total Opportunities Generated</span>
            </div>
            <div className="metric-value-container">
              <span className="metric-value">{metrics.opportunitiesGenerated.current}</span>
              <div className="metric-change metric-change-up">
                <span>vs {metrics.opportunitiesGenerated.previous} last month</span>
              </div>
            </div>
          </div>

          <div className="metric-card">
            <div className="metric-header">
              <span className="metric-label">Estimated Media Value</span>
            </div>
            <div className="metric-value-container">
              <span className="metric-value">{formatCurrency(metrics.estimatedMediaValue.current)}</span>
              <div className="metric-change metric-change-up">
                <span>vs {formatCurrency(metrics.estimatedMediaValue.previous)} last month</span>
              </div>
            </div>
          </div>
        </div>

        {/* Upload Section */}
        <div className="upload-section">
          <h2 className="section-title">Performance Trends</h2>
          
          <div className="upload-connect-grid">
            {/* Upload File Section */}
            <div className="upload-file-card">
              <h3 className="upload-subtitle">Upload File</h3>
              <div
                className={`drop-zone ${dragActive ? 'drop-zone-active' : ''}`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M21 15V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                  <path d="M17 8L12 3L7 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                  <path d="M12 3V15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                </svg>
                <p className="drop-zone-text">Drag-Drop Files Here or</p>
                <div className="browse-buttons">
                  <button className="browse-button browse-button-secondary" onClick={handleBrowseFiles}>
                    Browse Files
                  </button>
                  <button className="browse-button browse-button-primary" onClick={handleBrowseFiles}>
                    Browse Files
                  </button>
                </div>
                <p className="supported-formats">Supported Formats: {supportedFormats.join(', ')}</p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept={supportedFormats.map(f => `.${f}`).join(',')}
                onChange={handleFileInput}
                style={{ display: 'none' }}
              />
            </div>

            {/* Connect Services Section */}
            <div className="connect-services-card">
              <h3 className="upload-subtitle">Connect Services</h3>
              <div className="services-grid">
                {services.map((service) => (
                  <div key={service.id} className="service-card">
                    <div className="service-icon">
                      {getServiceIcon(service.icon)}
                    </div>
                    <span className="service-name">{service.name}</span>
                    {service.id === 'news-wire' && (
                      <button
                        className="service-connect-button"
                        onClick={() => handleConnectService(service.id)}
                      >
                        {connectedServices[service.id] ? 'Connected' : 'Connect'}
                      </button>
                    )}
                  </div>
                ))}
                <button className="service-connect-button service-connect-button-standalone">
                  Connect
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Current File Progress */}
        {uploadedFiles.length > 0 && (
          <div className="current-file-section">
            <div className="current-file-info">
              <div className="file-name-display">
                <span>{currentFile.name} ({currentFile.progress}%)</span>
                <button className="remove-file-button" onClick={() => setUploadedFiles([])}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                  </svg>
                </button>
              </div>
              <div className="pitch-sent-display">
                <span>Pitch Sent: Complete</span>
              </div>
            </div>
          </div>
        )}

        {/* AI Mapping and Controls - Always visible */}
        <div className="ai-mapping-section">
          <div className="ai-mapping-controls">
            <div className="ai-toggle-group">
              <label className="ai-toggle-label" htmlFor="ai-mapping-toggle">
                Use AI for Automatic Mapping
              </label>
              <div className="toggle-switch">
                <input
                  type="checkbox"
                  id="ai-mapping-toggle"
                  checked={useAIMapping}
                  onChange={(e) => handleAIMappingToggle(e.target.checked)}
                  className="toggle-input"
                />
                <span className="toggle-slider"></span>
              </div>
            </div>
            <div className="action-buttons">
              <button 
                className="action-link" 
                onClick={handleViewErrorLog}
                disabled={errorLog.length === 0}
              >
                View Error Log
                {errorLog.length > 0 && (
                  <span className="error-count-badge">
                    {errorLog.filter(e => e.level === 'error').length}
                  </span>
                )}
              </button>
              <button 
                className="action-button" 
                onClick={handleRetry}
                disabled={isRetrying || !currentFile.hasErrors}
              >
                {isRetrying ? 'Retrying...' : 'Retry'}
              </button>
            </div>
          </div>
        </div>

        {/* Field Mapping & Preview */}
        <div className="mapping-preview-section">
          <h2 className="section-title">Field Mapping & Preview</h2>
          <div className="mapping-table-container">
            <table className="mapping-table">
              <thead>
                <tr>
                  <th>File Name</th>
                  <th>View Log</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {importedFiles.map((file) => (
                  <tr key={file.id}>
                    <td className="file-name-cell">{file.fileName}</td>
                    <td>
                      <button className="view-log-button">View Log</button>
                    </td>
                    <td>{file.date}</td>
                    <td>
                      <div className="status-cell">
                        <span className="status-dot" style={{ backgroundColor: getStatusColor(file.status) }}></span>
                        <span className="status-text">{file.status}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Error Log Modal */}
        <ErrorLogModal
          isOpen={isErrorLogOpen}
          onClose={() => setIsErrorLogOpen(false)}
          errorLog={errorLog}
        />
      </div>
    </div>
  )
}

