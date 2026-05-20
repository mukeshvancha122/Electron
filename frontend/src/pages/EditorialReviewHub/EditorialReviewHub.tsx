import React, { useState } from 'react'
import dummyEditorialData from '../../data/dummyEditorialReviews.json'
import { Modal } from '../../components/ui/Modal'
import './EditorialReviewHub.css'

interface Author {
  name: string
  image: string
  role: string
}

interface Submission {
  id: string
  title: string
  author: Author
  description: string
  submittedDate: string
  overview: string
  status: 'pending' | 'in-review' | 'approved' | 'rejected'
  priority: 'high' | 'medium' | 'low'
}

interface Review {
  id: string
  submissionId: string
  assignee: Author
  status: 'pending' | 'in-review' | 'approved' | 'rejected'
  lastUpdated: string
  comments: string
  reviewDate: string
}

export const EditorialReviewHub: React.FC = () => {
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(
    dummyEditorialData.submissions[0] as Submission
  )
  const [selectedStatus, setSelectedStatus] = useState<string>('all')
  const [isViewModalOpen, setIsViewModalOpen] = useState(false)
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false)

  const submissions: Submission[] = dummyEditorialData.submissions as Submission[]
  const reviews: Review[] = dummyEditorialData.reviews as Review[]
  const stats = dummyEditorialData.stats

  // Get reviews for selected submission
  const submissionReviews = selectedSubmission
    ? reviews.filter((r) => r.submissionId === selectedSubmission.id)
    : []

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return '#10B981'
      case 'rejected':
        return '#EF4444'
      case 'in-review':
        return '#F59E0B'
      case 'pending':
        return '#64748B'
      default:
        return '#64748B'
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return '#EF4444'
      case 'medium':
        return '#F59E0B'
      case 'low':
        return '#64748B'
      default:
        return '#64748B'
    }
  }

  const handleViewFinalVersion = () => {
    setIsViewModalOpen(true)
  }

  const handleReviewAction = (action: 'approve' | 'reject' | 'request-changes') => {
    setIsReviewModalOpen(true)
  }

  const filteredSubmissions = submissions.filter((sub) => {
    if (selectedStatus === 'all') return true
    return sub.status === selectedStatus
  })

  return (
    <div className="editorial-review-page">
      <div className="editorial-review-container">
        {/* Header */}
        <div className="editorial-header">
          <div className="header-left">
            <h1 className="editorial-title">Editorial Review Hub</h1>
            <p className="editorial-description">
              Review, manage, and approve pitches and submissions. Track review progress and collaborate with your team.
            </p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">Total Submissions</div>
            <div className="stat-value">{stats.totalSubmissions}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Pending</div>
            <div className="stat-value stat-value-warning">{stats.pending}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">In Review</div>
            <div className="stat-value stat-value-info">{stats.inReview}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Approved</div>
            <div className="stat-value stat-value-success">{stats.approved}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Rejected</div>
            <div className="stat-value stat-value-error">{stats.rejected}</div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="editorial-content-grid">
          {/* Submissions List */}
          <div className="submissions-section">
            <div className="section-header-bar">
              <h2 className="section-title">Submissions</h2>
              <div className="status-filters-inline">
                <button
                  className={`status-filter-btn ${selectedStatus === 'all' ? 'active' : ''}`}
                  onClick={() => setSelectedStatus('all')}
                >
                  All
                </button>
                <button
                  className={`status-filter-btn ${selectedStatus === 'pending' ? 'active' : ''}`}
                  onClick={() => setSelectedStatus('pending')}
                >
                  Pending
                </button>
                <button
                  className={`status-filter-btn ${selectedStatus === 'in-review' ? 'active' : ''}`}
                  onClick={() => setSelectedStatus('in-review')}
                >
                  In Review
                </button>
                <button
                  className={`status-filter-btn ${selectedStatus === 'approved' ? 'active' : ''}`}
                  onClick={() => setSelectedStatus('approved')}
                >
                  Approved
                </button>
              </div>
            </div>
            <div className="submissions-list">
              {filteredSubmissions.map((submission) => (
                <div
                  key={submission.id}
                  className={`submission-card ${selectedSubmission?.id === submission.id ? 'selected' : ''}`}
                  onClick={() => setSelectedSubmission(submission)}
                >
                  <div className="submission-card-header">
                    <div className="submission-author">
                      <img src={submission.author.image} alt={submission.author.name} className="author-avatar" />
                      <div className="author-info">
                        <div className="author-name">{submission.author.name}</div>
                        <div className="author-role">{submission.author.role}</div>
                      </div>
                    </div>
                    <div className="submission-meta">
                      <span
                        className="priority-badge"
                        style={{ backgroundColor: getPriorityColor(submission.priority) }}
                      >
                        {submission.priority}
                      </span>
                      <span
                        className="status-badge-small"
                        style={{ color: getStatusColor(submission.status) }}
                      >
                        {submission.status.replace('-', ' ')}
                      </span>
                    </div>
                  </div>
                  <h3 className="submission-title">{submission.title}</h3>
                  <p className="submission-description">{submission.description}</p>
                  <div className="submission-footer">
                    <span className="submission-date">Submitted: {submission.submittedDate}</span>
                    <span className="submission-overview">{submission.overview}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Review Details */}
          {selectedSubmission && (
            <div className="review-details-section">
              <div className="submission-details-card">
                <div className="submission-details-header">
                  <div className="submission-author-large">
                    <img
                      src={selectedSubmission.author.image}
                      alt={selectedSubmission.author.name}
                      className="author-avatar-large"
                    />
                    <div className="author-info-large">
                      <div className="author-name-large">{selectedSubmission.author.name}</div>
                      <div className="author-role-large">{selectedSubmission.author.role}</div>
                    </div>
                  </div>
                  <div className="submission-status-large">
                    <span
                      className="status-badge-large"
                      style={{ backgroundColor: getStatusColor(selectedSubmission.status) }}
                    >
                      {selectedSubmission.status.replace('-', ' ').toUpperCase()}
                    </span>
                  </div>
                </div>
                <h2 className="submission-title-large">{selectedSubmission.title}</h2>
                <p className="submission-description-large">{selectedSubmission.description}</p>
                <div className="submission-meta-large">
                  <div className="meta-item">
                    <span className="meta-label">Submitted:</span>
                    <span className="meta-value">{selectedSubmission.submittedDate}</span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-label">Priority:</span>
                    <span
                      className="meta-value priority-text"
                      style={{ color: getPriorityColor(selectedSubmission.priority) }}
                    >
                      {selectedSubmission.priority.toUpperCase()}
                    </span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-label">Overview:</span>
                    <span className="meta-value">{selectedSubmission.overview}</span>
                  </div>
                </div>
              </div>

              {/* Review Status Table */}
              <div className="review-status-card">
                <h3 className="review-status-title">Review Status</h3>
                <div className="review-table-container">
                  <table className="review-table">
                    <thead>
                      <tr>
                        <th>Assignee</th>
                        <th>Status</th>
                        <th>Last Updated</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {submissionReviews.length > 0 ? (
                        submissionReviews.map((review) => (
                          <tr key={review.id}>
                            <td>
                              <div className="review-assignee">
                                <img
                                  src={review.assignee.image}
                                  alt={review.assignee.name}
                                  className="assignee-avatar"
                                />
                                <div className="assignee-info">
                                  <div className="assignee-name">{review.assignee.name}</div>
                                  <div className="assignee-role">{review.assignee.role}</div>
                                </div>
                              </div>
                            </td>
                            <td>
                              <span
                                className="review-status-badge"
                                style={{ color: getStatusColor(review.status) }}
                              >
                                {review.status.replace('-', ' ').toUpperCase()}
                              </span>
                            </td>
                            <td className="last-updated-cell">{review.lastUpdated}</td>
                            <td>
                              <button
                                className="action-button-small"
                                onClick={() => handleReviewAction('approve')}
                              >
                                View
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={4} className="no-reviews">
                            No reviews assigned yet
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="action-buttons-section">
                <button
                  className="action-button-primary"
                  onClick={handleViewFinalVersion}
                >
                  View Final Version
                </button>
                <div className="review-actions">
                  <button
                    className="action-button-secondary"
                    onClick={() => handleReviewAction('approve')}
                  >
                    Approve
                  </button>
                  <button
                    className="action-button-secondary action-button-warning"
                    onClick={() => handleReviewAction('request-changes')}
                  >
                    Request Changes
                  </button>
                  <button
                    className="action-button-secondary action-button-danger"
                    onClick={() => handleReviewAction('reject')}
                  >
                    Reject
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* View Final Version Modal */}
        <ViewFinalVersionModal
          isOpen={isViewModalOpen}
          onClose={() => setIsViewModalOpen(false)}
          submission={selectedSubmission}
        />

        {/* Review Action Modal */}
        <ReviewActionModal
          isOpen={isReviewModalOpen}
          onClose={() => setIsReviewModalOpen(false)}
          submission={selectedSubmission}
          onActionComplete={() => setIsReviewModalOpen(false)}
        />
      </div>
    </div>
  )
}

// View Final Version Modal
interface ViewFinalVersionModalProps {
  isOpen: boolean
  onClose: () => void
  submission: Submission | null
}

const ViewFinalVersionModal: React.FC<ViewFinalVersionModalProps> = ({ isOpen, onClose, submission }) => {
  if (!submission) return null

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Final Version: ${submission.title}`}
      description="Review the final approved version"
      wide={true}
    >
      <div className="final-version-modal">
        <div className="version-content">
          <div className="version-header">
            <div className="version-author">
              <img src={submission.author.image} alt={submission.author.name} className="version-avatar" />
              <div>
                <div className="version-author-name">{submission.author.name}</div>
                <div className="version-author-role">{submission.author.role}</div>
              </div>
            </div>
            <div className="version-meta">
              <span>Submitted: {submission.submittedDate}</span>
              <span>Status: {submission.status}</span>
            </div>
          </div>
          <div className="version-body">
            <h3>{submission.title}</h3>
            <div className="version-text">
              <p>{submission.description}</p>
              <p>
                This is the final approved version of the submission. All reviews have been completed and the content
                has been approved for publication. The pitch includes comprehensive details about the product launch,
                target audience analysis, key messaging points, and media outreach strategy.
              </p>
              <p>
                The content has been reviewed for accuracy, tone, and alignment with brand guidelines. All
                stakeholders have provided their approval, and the submission is ready for distribution.
              </p>
            </div>
          </div>
        </div>
        <div className="version-actions">
          <button className="form-button form-button-secondary" onClick={onClose}>
            Close
          </button>
          <button className="form-button form-button-primary" onClick={onClose}>
            Download PDF
          </button>
        </div>
      </div>
    </Modal>
  )
}

// Review Action Modal
interface ReviewActionModalProps {
  isOpen: boolean
  onClose: () => void
  submission: Submission | null
  onActionComplete: () => void
}

const ReviewActionModal: React.FC<ReviewActionModalProps> = ({
  isOpen,
  onClose,
  submission,
  onActionComplete,
}) => {
  const [action, setAction] = useState<'approve' | 'reject' | 'request-changes'>('approve')
  const [comments, setComments] = useState('')

  if (!submission) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    console.log('Review action:', { action, comments, submission: submission.id })
    alert(`Submission ${action === 'approve' ? 'approved' : action === 'reject' ? 'rejected' : 'changes requested'} successfully!`)
    onActionComplete()
    setComments('')
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Review: ${submission.title}`}
      description="Provide your review and take action"
    >
      <form className="review-action-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">Action</label>
          <div className="action-options">
            <button
              type="button"
              className={`action-option ${action === 'approve' ? 'active' : ''}`}
              onClick={() => setAction('approve')}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M20 6L9 17L4 12"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              </svg>
              Approve
            </button>
            <button
              type="button"
              className={`action-option ${action === 'request-changes' ? 'active' : ''}`}
              onClick={() => setAction('request-changes')}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M12 6V18M6 12H18"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
              Request Changes
            </button>
            <button
              type="button"
              className={`action-option ${action === 'reject' ? 'active' : ''}`}
              onClick={() => setAction('reject')}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M18 6L6 18M6 6L18 18"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              </svg>
              Reject
            </button>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Comments</label>
          <textarea
            className="form-textarea"
            value={comments}
            onChange={(e) => setComments(e.target.value)}
            placeholder="Add your review comments..."
            rows={6}
            required
          />
        </div>

        <div className="form-actions">
          <button type="button" className="form-button form-button-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="form-button form-button-primary">
            {action === 'approve'
              ? 'Approve Submission'
              : action === 'reject'
              ? 'Reject Submission'
              : 'Request Changes'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
