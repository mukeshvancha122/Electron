import React from 'react'
import dummySecurityData from '../../data/dummySecurity.json'
import './SecurityStatus.css'

interface SecurityActivity {
  id: string
  event: string
  status: string
  date: string
  type: 'success' | 'warning' | 'cancel' | 'info'
}

interface Recommendation {
  id: string
  title: string
  description: string
  action: string
  icon: string
}

interface ComplianceStatus {
  id: string
  name: string
  subtitle: string
  encryption: string
  status: string
  statusText: string
}

// Circular Security Gauge Component
const SecurityGauge: React.FC<{ score: number; status: string; lastScan: string }> = ({ 
  score, 
  status, 
  lastScan 
}) => {
  const size = 200
  const strokeWidth = 16
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 100) * circumference

  const getStatusColor = () => {
    if (score >= 90) return '#10B981'
    if (score >= 70) return '#F59E0B'
    return '#EF4444'
  }

  return (
    <div className="security-gauge">
      <div className="gauge-container">
        <svg width={size} height={size} className="gauge-svg">
          {/* Background circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#E5E7EB"
            strokeWidth={strokeWidth}
          />
          {/* Progress circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={getStatusColor()}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
            className="gauge-progress"
          />
        </svg>
        <div className="gauge-content">
          <div className="gauge-score">{score}%</div>
          <div className="gauge-label">Secure</div>
          <div className="gauge-status">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2L4 5V11C4 16.55 7.16 21.74 14 23C20.84 21.74 24 16.55 24 11V5L16 2L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              <path d="M9 12L11 14L15 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </svg>
            <span>{status}</span>
          </div>
        </div>
      </div>
      <div className="gauge-footer">
        <span className="last-scan">Last Scan: {lastScan}</span>
      </div>
    </div>
  )
}

export const SecurityStatus: React.FC = () => {
  const securityPosture = dummySecurityData.securityPosture
  const complianceStatus: ComplianceStatus[] = dummySecurityData.complianceStatus as ComplianceStatus[]
  const recentActivity: SecurityActivity[] = dummySecurityData.recentActivity as SecurityActivity[]
  const recommendations: Recommendation[] = dummySecurityData.recommendations as Recommendation[]

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'success':
        return '#10B981'
      case 'warning':
        return '#F59E0B'
      case 'cancel':
        return '#EF4444'
      default:
        return '#64748B'
    }
  }

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'success':
        return (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
            <path d="M9 12L11 14L15 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </svg>
        )
      case 'warning':
        return (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 9V13M12 17H12.01M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </svg>
        )
      case 'cancel':
        return (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
            <path d="M15 9L9 15M9 9L15 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </svg>
        )
      default:
        return null
    }
  }

  const getRecommendationIcon = (iconName: string) => {
    switch (iconName) {
      case 'arrow-right':
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M5 12H19M19 12L12 5M19 12L12 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </svg>
        )
      case 'arrow-up':
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 19V5M5 12L12 5L19 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </svg>
        )
      case 'shield':
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2L4 5V11C4 16.55 7.16 21.74 14 23C20.84 21.74 24 16.55 24 11V5L16 2L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <path d="M9 12L11 14L15 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </svg>
        )
      case 'check':
        return (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M20 6L9 17L4 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </svg>
        )
      default:
        return null
    }
  }

  const handleAction = (action: string, id: string) => {
    console.log(`Action: ${action} for recommendation ${id}`)
    // Implement action handlers here
    alert(`${action} functionality will be implemented here`)
  }

  const handleViewLog = (eventId: string) => {
    console.log(`View log for event: ${eventId}`)
    alert(`View log functionality for event ${eventId} will be implemented here`)
  }

  return (
    <div className="security-status-page">
      <div className="security-container">
        {/* Header */}
        <div className="security-header">
          <h1 className="security-title">Security & Compliance Status</h1>
          <p className="security-description">
            Monitor your security posture and compliance status. Review access logs, 
            manage encryption settings, and ensure your PR data is protected with industry-standard security measures.
          </p>
        </div>

        {/* Overall Security Posture */}
        <div className="security-posture-section">
          <h2 className="section-title">Overall Security Posture</h2>
          <div className="posture-grid">
            {/* Security Gauge Card */}
            <div className="posture-card">
              <SecurityGauge
                score={securityPosture.score}
                status={securityPosture.status}
                lastScan={securityPosture.lastScan}
              />
            </div>

            {/* Compliance Status Cards */}
            {complianceStatus.map((compliance) => (
              <div key={compliance.id} className="posture-card compliance-card">
                <div className="compliance-header">
                  <div className="compliance-icon">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" stroke="currentColor" strokeWidth="2" fill="none" />
                      <path d="M7 11V7C7 5.67392 7.52678 4.40215 8.46447 3.46447C9.40215 2.52678 10.6739 2 12 2C13.3261 2 14.5979 2.52678 15.5355 3.46447C16.4732 4.40215 17 5.67392 17 7V11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                    </svg>
                  </div>
                  <div className="compliance-title-group">
                    <h3 className="compliance-name">{compliance.name}</h3>
                    <span className="compliance-subtitle">{compliance.subtitle}</span>
                  </div>
                </div>
                <div className="compliance-details">
                  <p className="compliance-encryption">{compliance.encryption}</p>
                  <div className="compliance-status-badge">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
                      <path d="M12 8V12M12 16H12.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                    </svg>
                    <span>{compliance.statusText}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity & Alerts */}
        <div className="activity-section">
          <h2 className="section-title">Recent Activity & Alerts</h2>
          <div className="activity-table-container">
            <table className="activity-table">
              <thead>
                <tr>
                  <th>Event</th>
                  <th>View Log</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentActivity.map((activity) => (
                  <tr key={activity.id}>
                    <td className="activity-event">{activity.event}</td>
                    <td>
                      <button
                        className="view-log-link"
                        onClick={() => handleViewLog(activity.id)}
                      >
                        {activity.type === 'warning' && (
                          <span className="activity-icon" style={{ color: getActivityColor(activity.type) }}>
                            {getActivityIcon(activity.type)}
                          </span>
                        )}
                        View Log
                      </button>
                    </td>
                    <td>{activity.date}</td>
                    <td>
                      <div className="activity-status-cell">
                        <span
                          className="activity-status-dot"
                          style={{ backgroundColor: getActivityColor(activity.type) }}
                        ></span>
                        <span className="activity-status-text">{activity.status}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recommendations & Actions */}
        <div className="recommendations-section">
          <h2 className="section-title">Recommendations & Actions</h2>
          <div className="recommendations-grid">
            {recommendations.map((recommendation) => (
              <div key={recommendation.id} className="recommendation-card">
                <div className="recommendation-content">
                  <div className="recommendation-icon-wrapper">
                    {getRecommendationIcon(recommendation.icon)}
                  </div>
                  <div className="recommendation-text">
                    <h3 className="recommendation-title">{recommendation.title}</h3>
                    <p className="recommendation-description">{recommendation.description}</p>
                  </div>
                </div>
                <button
                  className="recommendation-action-button"
                  onClick={() => handleAction(recommendation.action, recommendation.id)}
                >
                  {recommendation.action}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

