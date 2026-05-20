import React, { useState } from 'react'
import dummyReportsData from '../../data/dummyReports.json'
import './ReportsAnalytics.css'

interface Campaign {
  id: string
  name: string
  pitchesSent: number
  conversion: number
  conversionRate: number
  status: 'success' | 'warning' | 'danger'
}

interface ChartData {
  month: string
  opportunities: number
  pitches: number
}

interface ChannelData {
  channel: string
  conversions: number
  percentage: number
}

// Chart Component for Line Chart
const LineChart: React.FC<{ data: ChartData[], title: string, width?: number, height?: number }> = ({ 
  data, 
  title, 
  width = 800, 
  height = 300 
}) => {
  const padding = { top: 20, right: 40, bottom: 40, left: 60 }
  const graphWidth = width - padding.left - padding.right
  const graphHeight = height - padding.top - padding.bottom
  const maxValue = Math.max(...data.map(d => Math.max(d.opportunities, d.pitches)))
  const xStep = graphWidth / (data.length - 1)
  const yScale = graphHeight / maxValue

  const opportunitiesPath = data
    .map((point, index) => {
      const x = padding.left + index * xStep
      const y = padding.top + graphHeight - point.opportunities * yScale
      return `${index === 0 ? 'M' : 'L'} ${x} ${y}`
    })
    .join(' ')

  const pitchesPath = data
    .map((point, index) => {
      const x = padding.left + index * xStep
      const y = padding.top + graphHeight - point.pitches * yScale
      return `${index === 0 ? 'M' : 'L'} ${x} ${y}`
    })
    .join(' ')

  const areaPath = `${opportunitiesPath} L ${padding.left + (data.length - 1) * xStep} ${padding.top + graphHeight} L ${padding.left} ${padding.top + graphHeight} Z`

  return (
    <div className="chart-wrapper">
      <h3 className="chart-subtitle">{title}</h3>
      <div className="chart-container">
        <svg width={width} height={height} className="chart-svg">
          {[0, 1, 2, 3, 4, 5].map(i => {
            const y = padding.top + (graphHeight / 5) * i
            return (
              <line key={i} x1={padding.left} y1={y} x2={padding.left + graphWidth} y2={y} stroke="#E5E7EB" strokeWidth="1" />
            )
          })}
          <path d={areaPath} fill="rgba(0, 116, 217, 0.1)" stroke="none" />
          <path d={opportunitiesPath} fill="none" stroke="#0074D9" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d={pitchesPath} fill="none" stroke="#10B981" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="5,5" />
          {data.map((point, index) => {
            const x = padding.left + index * xStep
            const yOpp = padding.top + graphHeight - point.opportunities * yScale
            const yPit = padding.top + graphHeight - point.pitches * yScale
            return (
              <g key={index}>
                <circle cx={x} cy={yOpp} r="5" fill="#0074D9" stroke="#fff" strokeWidth="2" />
                <circle cx={x} cy={yPit} r="5" fill="#10B981" stroke="#fff" strokeWidth="2" />
              </g>
            )
          })}
          {data.map((point, index) => {
            const x = padding.left + index * xStep
            return (
              <text key={`label-${index}`} x={x} y={height - 10} textAnchor="middle" fill="#64748B" fontSize="12" fontFamily="var(--font-family-primary)">
                {point.month}
              </text>
            )
          })}
          {[0, 1, 2, 3, 4, 5].map(i => {
            const value = Math.round((maxValue / 5) * (5 - i))
            const y = padding.top + (graphHeight / 5) * i
            return (
              <text key={`y-label-${i}`} x={padding.left - 10} y={y + 4} textAnchor="end" fill="#64748B" fontSize="12" fontFamily="var(--font-family-primary)">
                {value}
              </text>
            )
          })}
        </svg>
      </div>
      <div className="chart-legend">
        <div className="legend-item">
          <div className="legend-color" style={{ backgroundColor: '#0074D9' }}></div>
          <span>Opportunities Generated</span>
        </div>
        <div className="legend-item">
          <div className="legend-color" style={{ backgroundColor: '#10B981', borderStyle: 'dashed' }}></div>
          <span>Pitches Sent</span>
        </div>
      </div>
    </div>
  )
}

// Bar Chart Component
const BarChart: React.FC<{ data: any[], title: string, valueKey: string, labelKey: string, color?: string }> = ({ 
  data, 
  title, 
  valueKey, 
  labelKey, 
  color = '#0074D9' 
}) => {
  const width = 800
  const height = 300
  const padding = { top: 20, right: 40, bottom: 60, left: 60 }
  const graphWidth = width - padding.left - padding.right
  const graphHeight = height - padding.top - padding.bottom
  const maxValue = Math.max(...data.map(d => d[valueKey]))
  const barWidth = graphWidth / data.length - 10
  const yScale = graphHeight / maxValue

  return (
    <div className="chart-wrapper">
      <h3 className="chart-subtitle">{title}</h3>
      <div className="chart-container">
        <svg width={width} height={height} className="chart-svg">
          {[0, 1, 2, 3, 4, 5].map(i => {
            const y = padding.top + (graphHeight / 5) * i
            return (
              <line key={i} x1={padding.left} y1={y} x2={padding.left + graphWidth} y2={y} stroke="#E5E7EB" strokeWidth="1" />
            )
          })}
          {data.map((item, index) => {
            const barHeight = item[valueKey] * yScale
            const x = padding.left + index * (graphWidth / data.length) + 5
            const y = padding.top + graphHeight - barHeight
            return (
              <g key={index}>
                <rect x={x} y={y} width={barWidth} height={barHeight} fill={color} rx="4" />
                <text x={x + barWidth / 2} y={y - 5} textAnchor="middle" fill="#64748B" fontSize="11" fontFamily="var(--font-family-primary)">
                  {item[valueKey]}
                </text>
                <text x={x + barWidth / 2} y={height - 15} textAnchor="middle" fill="#64748B" fontSize="11" fontFamily="var(--font-family-primary)" transform={`rotate(-45 ${x + barWidth / 2} ${height - 15})`}>
                  {item[labelKey]}
                </text>
              </g>
            )
          })}
          {[0, 1, 2, 3, 4, 5].map(i => {
            const value = Math.round((maxValue / 5) * (5 - i))
            const y = padding.top + (graphHeight / 5) * i
            return (
              <text key={`y-label-${i}`} x={padding.left - 10} y={y + 4} textAnchor="end" fill="#64748B" fontSize="12" fontFamily="var(--font-family-primary)">
                {value}
              </text>
            )
          })}
        </svg>
      </div>
    </div>
  )
}

// Pie Chart Component
const PieChart: React.FC<{ data: ChannelData[], title: string }> = ({ data, title }) => {
  const containerHeight = 300
  const pieSize = 250
  const radius = pieSize / 2 - 20
  const centerX = pieSize / 2
  const centerY = pieSize / 2
  const total = data.reduce((sum, item) => sum + item.conversions, 0)
  
  let currentAngle = -90
  const colors = ['#0074D9', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6']

  const paths = data.map((item, index) => {
    const percentage = (item.conversions / total) * 100
    const angle = (percentage / 100) * 360
    const startAngle = currentAngle
    const endAngle = currentAngle + angle
    currentAngle = endAngle

    const startX = centerX + radius * Math.cos((startAngle * Math.PI) / 180)
    const startY = centerY + radius * Math.sin((startAngle * Math.PI) / 180)
    const endX = centerX + radius * Math.cos((endAngle * Math.PI) / 180)
    const endY = centerY + radius * Math.sin((endAngle * Math.PI) / 180)
    const largeArcFlag = angle > 180 ? 1 : 0

    const pathData = `M ${centerX} ${centerY} L ${startX} ${startY} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${endX} ${endY} Z`

    return { pathData, color: colors[index % colors.length], item, percentage }
  })

  return (
    <div className="chart-wrapper">
      <h3 className="chart-subtitle">{title}</h3>
      <div className="chart-container pie-chart-container" style={{ height: `${containerHeight}px` }}>
        <div className="pie-chart-svg-wrapper">
          <svg width={pieSize} height={pieSize} className="chart-svg">
            {paths.map((path, index) => (
              <path key={index} d={path.pathData} fill={path.color} stroke="#fff" strokeWidth="2" />
            ))}
          </svg>
        </div>
        <div className="pie-chart-legend">
          <div className="pie-legend-title">Channels</div>
          {paths.map((path, index) => (
            <div key={index} className="pie-legend-item">
              <div className="pie-legend-color" style={{ backgroundColor: path.color }}></div>
              <div className="pie-legend-text">
                <span className="pie-legend-label">{path.item.channel}</span>
                <span className="pie-legend-value">{path.percentage.toFixed(1)}% ({path.item.conversions} conversions)</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// Area Chart Component
const AreaChart: React.FC<{ data: any[], title: string, valueKey: string, labelKey: string }> = ({ 
  data, 
  title, 
  valueKey, 
  labelKey 
}) => {
  const width = 800
  const height = 300
  const padding = { top: 20, right: 40, bottom: 40, left: 60 }
  const graphWidth = width - padding.left - padding.right
  const graphHeight = height - padding.top - padding.bottom
  const maxValue = Math.max(...data.map(d => d[valueKey]))
  const xStep = graphWidth / (data.length - 1)
  const yScale = graphHeight / maxValue

  const areaPath = data
    .map((point, index) => {
      const x = padding.left + index * xStep
      const y = padding.top + graphHeight - point[valueKey] * yScale
      return `${index === 0 ? 'M' : 'L'} ${x} ${y}`
    })
    .join(' ') + ` L ${padding.left + (data.length - 1) * xStep} ${padding.top + graphHeight} L ${padding.left} ${padding.top + graphHeight} Z`

  const linePath = data
    .map((point, index) => {
      const x = padding.left + index * xStep
      const y = padding.top + graphHeight - point[valueKey] * yScale
      return `${index === 0 ? 'M' : 'L'} ${x} ${y}`
    })
    .join(' ')

  return (
    <div className="chart-wrapper">
      <h3 className="chart-subtitle">{title}</h3>
      <div className="chart-container">
        <svg width={width} height={height} className="chart-svg">
          {[0, 1, 2, 3, 4, 5].map(i => {
            const y = padding.top + (graphHeight / 5) * i
            return (
              <line key={i} x1={padding.left} y1={y} x2={padding.left + graphWidth} y2={y} stroke="#E5E7EB" strokeWidth="1" />
            )
          })}
          <path d={areaPath} fill="rgba(0, 116, 217, 0.2)" stroke="none" />
          <path d={linePath} fill="none" stroke="#0074D9" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          {data.map((point, index) => {
            const x = padding.left + index * xStep
            const y = padding.top + graphHeight - point[valueKey] * yScale
            return (
              <circle key={index} cx={x} cy={y} r="5" fill="#0074D9" stroke="#fff" strokeWidth="2" />
            )
          })}
          {data.map((point, index) => {
            const x = padding.left + index * xStep
            return (
              <text key={`label-${index}`} x={x} y={height - 10} textAnchor="middle" fill="#64748B" fontSize="12" fontFamily="var(--font-family-primary)">
                {point[labelKey]}
              </text>
            )
          })}
          {[0, 1, 2, 3, 4, 5].map(i => {
            const value = Math.round((maxValue / 5) * (5 - i))
            const y = padding.top + (graphHeight / 5) * i
            return (
              <text key={`y-label-${i}`} x={padding.left - 10} y={y + 4} textAnchor="end" fill="#64748B" fontSize="12" fontFamily="var(--font-family-primary)">
                {value >= 1000 ? `$${value / 1000}K` : `$${value}`}
              </text>
            )
          })}
        </svg>
      </div>
    </div>
  )
}

export const ReportsAnalytics: React.FC = () => {
  const [selectedMetrics, setSelectedMetrics] = useState<string[]>(['Campaign Success Rate', 'Opportunities Generated'])
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 5

  const metrics = dummyReportsData.metrics
  const trends = dummyReportsData.performanceTrends as ChartData[]
  const campaigns: Campaign[] = dummyReportsData.campaigns as Campaign[]
  const availableMetrics = dummyReportsData.reportMetrics
  const conversionByChannel: ChannelData[] = dummyReportsData.conversionByChannel as ChannelData[]
  const campaignPerformance = dummyReportsData.campaignPerformance
  const monthlyRevenue = dummyReportsData.monthlyRevenue
  const clientEngagement = dummyReportsData.clientEngagement
  const responseTime = dummyReportsData.responseTime

  const totalPages = Math.ceil(campaigns.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedCampaigns = campaigns.slice(startIndex, startIndex + itemsPerPage)

  const formatCurrency = (value: number) => {
    if (value >= 1000000) {
      return `$${(value / 1000000).toFixed(1)}M`
    } else if (value >= 1000) {
      return `$${(value / 1000).toFixed(0)}K`
    }
    return `$${value}`
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return '#10B981'
      case 'warning': return '#F59E0B'
      case 'danger': return '#EF4444'
      default: return '#64748B'
    }
  }

  const toggleMetric = (metric: string) => {
    setSelectedMetrics(prev =>
      prev.includes(metric)
        ? prev.filter(m => m !== metric)
        : [...prev, metric]
    )
  }

  const handleDownloadReport = (format: 'pdf' | 'csv') => {
    if (format === 'csv') {
      let csv = 'Campaign Name,Pitches Sent,Conversion,Conversion Rate\n'
      campaigns.forEach(campaign => {
        csv += `${campaign.name},${campaign.pitchesSent},${campaign.conversion},${campaign.conversionRate}%\n`
      })
      const blob = new Blob([csv], { type: 'text/csv' })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `reports-analytics-${new Date().toISOString().split('T')[0]}.csv`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)
    } else {
      alert('PDF generation will be implemented with a PDF library. For now, CSV download is available.')
    }
  }

  return (
    <div className="reports-analytics-page">
      <div className="reports-container">
        {/* Header */}
        <div className="reports-header">
          <div>
            <h1 className="reports-title">End-to-End Performance Overview</h1>
            <p className="reports-description">
              Your sorted view with a unified view of all PR campaign metrics. Pitch metrics on success, 
              working to success, to get your detailed insights.
            </p>
          </div>
        </div>

        {/* Key Metrics Cards */}
        <div className="metrics-grid">
          <div className="metric-card">
            <div className="metric-header">
              <span className="metric-label">Overall Campaign Success Rate</span>
            </div>
            <div className="metric-value-container">
              <span className="metric-value metric-value-primary">{metrics.campaignSuccessRate.current}%</span>
              <div className="metric-change metric-change-up">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 19V5M5 12L12 5L19 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                </svg>
                <span>Up from {metrics.campaignSuccessRate.previous}% last month</span>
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

        {/* Charts Grid - Row 1 */}
        <div className="charts-grid">
          <div className="chart-card">
            <LineChart data={trends} title="Performance Trends" />
          </div>
          <div className="chart-card">
            <PieChart data={conversionByChannel} title="Conversion by Channel" />
          </div>
        </div>

        {/* Charts Grid - Row 2 */}
        <div className="charts-grid">
          <div className="chart-card">
            <AreaChart data={monthlyRevenue} title="Monthly Revenue Trend" valueKey="revenue" labelKey="month" />
          </div>
          <div className="chart-card">
            <BarChart data={campaignPerformance} title="Campaign Performance vs Target" valueKey="value" labelKey="campaign" color="#10B981" />
          </div>
        </div>

        {/* Charts Grid - Row 3 */}
        <div className="charts-grid">
          <div className="chart-card">
            <BarChart data={clientEngagement} title="Client Engagement Score" valueKey="engagement" labelKey="client" color="#8B5CF6" />
          </div>
          <div className="chart-card">
            <BarChart data={responseTime} title="Average Response Time (Hours)" valueKey="avgHours" labelKey="period" color="#F59E0B" />
          </div>
        </div>

        {/* Detailed Reports Table */}
        <div className="table-card">
          <h2 className="table-title">Detailed Reports</h2>
          <div className="table-container">
            <table className="reports-table">
              <thead>
                <tr>
                  <th>Campaign Name</th>
                  <th>Pitches Sent</th>
                  <th>Conversion</th>
                  <th>Conversion Rate</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {paginatedCampaigns.map((campaign) => (
                  <tr key={campaign.id}>
                    <td className="campaign-name">{campaign.name}</td>
                    <td>{campaign.pitchesSent}</td>
                    <td>
                      <div className="conversion-cell">
                        <span className="conversion-dot" style={{ backgroundColor: getStatusColor(campaign.status) }}></span>
                        <span>{campaign.conversion}</span>
                      </div>
                    </td>
                    <td>{campaign.conversionRate}%</td>
                    <td>
                      <span className={`status-badge status-${campaign.status}`}>
                        {campaign.status === 'success' ? 'High' : campaign.status === 'warning' ? 'Medium' : 'Low'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="table-pagination">
            <button className="pagination-button" onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))} disabled={currentPage === 1}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </svg>
            </button>
            <span className="pagination-info">Page {currentPage} of {totalPages}</span>
            <button className="pagination-button" onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))} disabled={currentPage === totalPages}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </svg>
            </button>
          </div>
        </div>

        {/* Custom Report Builder */}
        <div className="report-builder-card">
          <h2 className="report-builder-title">Custom Report Builder</h2>
          <div className="report-builder-content">
            <div className="metrics-selector">
              <label className="metrics-label">Select Metrics</label>
              <div className="metrics-checkboxes">
                {availableMetrics.map((metric) => (
                  <label key={metric} className="metric-checkbox">
                    <input type="checkbox" checked={selectedMetrics.includes(metric)} onChange={() => toggleMetric(metric)} />
                    <span>{metric}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="report-actions">
              <div className="format-selector">
                <label>Export Format:</label>
                <select className="format-dropdown">
                  <option value="csv">CSV</option>
                  <option value="pdf">PDF</option>
                </select>
              </div>
              <button className="generate-report-button" onClick={() => handleDownloadReport('csv')}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M21 15V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                  <path d="M7 10L12 15L17 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                  <path d="M12 15V3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                </svg>
                Generate Report
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
