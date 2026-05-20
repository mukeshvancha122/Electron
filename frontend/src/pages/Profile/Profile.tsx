import React, { useState, useEffect } from 'react'
import { useAppSelector, useAppDispatch } from '../../store/hooks'
import { updateProfileSettings } from '../../store/userSlice'
import './Profile.css'

export const Profile: React.FC = () => {
  const dispatch = useAppDispatch()
  const user = useAppSelector((state) => state.user.user)
  
  // Initialize with default values if user data is missing
  const [displayName, setDisplayName] = useState(user?.displayName || user?.name || '')
  const [preferredLanguage, setPreferredLanguage] = useState(user?.preferredLanguage || 'English (US)')
  const [aiTonePreference, setAiTonePreference] = useState<'formal' | 'casual'>(user?.aiTonePreference || 'casual')
  
  // Default profile data if not in user state
  const profileData = {
    name: user?.name || 'Mukesh',
    email: user?.email || 'mukesh@aiowl.com',
    image: user?.image || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=faces',
    role: user?.role || 'Pit Expert',
    accessLevel: user?.accessLevel || 'Full',
    lastLogin: user?.lastLogin || 'Yesterday at 14:53',
  }

  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName || user.name || '')
      setPreferredLanguage(user.preferredLanguage || 'English (US)')
      setAiTonePreference(user.aiTonePreference || 'casual')
    }
  }, [user])

  const handleSaveChanges = () => {
    dispatch(updateProfileSettings({
      displayName,
      preferredLanguage,
      aiTonePreference,
    }))
    // Show success message (you can add a toast notification here)
    alert('Profile settings saved successfully!')
  }

  const handleImageUpload = () => {
    // Handle image upload (you can implement file upload logic here)
    alert('Image upload functionality will be implemented here')
  }

  const handleChangePassword = () => {
    // Navigate to change password page or show modal
    alert('Change password functionality will be implemented here')
  }

  const handleNotificationPreferences = () => {
    // Navigate to notification preferences page
    alert('Notification preferences will be implemented here')
  }

  // Ensure component renders even if user is null
  if (!user) {
    console.warn('Profile: User is null, using default data')
  }

  return (
    <div className="profile-page" style={{ minHeight: '100vh', background: '#F5F5F5' }}>
      <div className="profile-container">
        {/* Header */}
        <div className="profile-header">
          <h1 className="profile-title">Profile Overview</h1>
          <div className="profile-secure-badge">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2L4 5V11C4 16.55 7.16 21.74 14 23C20.84 21.74 24 16.55 24 11V5L16 2L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              <path d="M9 12L11 14L15 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </svg>
            <span>Secure</span>
          </div>
        </div>

        {/* Profile Information Card */}
        <div className="profile-card profile-info-card">
          <div className="profile-info-content">
            <div className="profile-picture-section">
              <img
                src={profileData.image}
                alt={profileData.name}
                className="profile-picture"
                onError={(e) => {
                  // Fallback to a default profile image if the image fails to load
                  const target = e.target as HTMLImageElement
                  target.src = 'https://ui-avatars.com/api/?name=' + encodeURIComponent(profileData.name) + '&size=120&background=0074D9&color=fff&bold=true'
                }}
              />
            </div>
            
            <div className="profile-identity">
              <h2 className="profile-name">{profileData.name}</h2>
              <p className="profile-email">{profileData.email}</p>
            </div>

            <div className="profile-details">
              <div className="profile-detail-row">
                <span className="profile-detail-label">Role</span>
                <span className="profile-detail-value">{profileData.role}</span>
              </div>
              <div className="profile-detail-row">
                <span className="profile-detail-label">Access Level</span>
                <span className="profile-detail-value">{profileData.accessLevel}</span>
              </div>
              <div className="profile-detail-row">
                <span className="profile-detail-label">Last Login</span>
                <span className="profile-detail-value">{profileData.lastLogin}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Settings Card */}
        <div className="profile-card profile-settings-card">
          <div className="profile-setting-item">
            <label className="profile-setting-label">Display Name</label>
            <input
              type="text"
              className="profile-setting-input"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />
          </div>

          <div className="profile-setting-item">
            <label className="profile-setting-label">Upload New</label>
            <button
              className="profile-setting-link"
              onClick={handleImageUpload}
            >
              Change &gt;
            </button>
          </div>

          <div className="profile-setting-item">
            <label className="profile-setting-label">Preferred Language</label>
            <button className="profile-setting-button">
              {preferredLanguage}
            </button>
          </div>

          <div className="profile-setting-item">
            <label className="profile-setting-label">Notification Preferences</label>
            <button
              className="profile-setting-arrow"
              onClick={handleNotificationPreferences}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </svg>
            </button>
          </div>

          <div className="profile-setting-item">
            <label className="profile-setting-label">AI Tone Preference</label>
            <div className="profile-tone-buttons">
              <button
                className={`profile-tone-button ${aiTonePreference === 'formal' ? 'profile-tone-button--active' : ''}`}
                onClick={() => setAiTonePreference('formal')}
              >
                Formal
              </button>
              <button
                className={`profile-tone-button ${aiTonePreference === 'casual' ? 'profile-tone-button--active' : ''}`}
                onClick={() => setAiTonePreference('casual')}
              >
                Casual
              </button>
            </div>
          </div>

          <div className="profile-setting-item">
            <label className="profile-setting-label">Change Password</label>
            <button
              className="profile-setting-arrow"
              onClick={handleChangePassword}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </svg>
            </button>
          </div>

          <button
            className="profile-save-button"
            onClick={handleSaveChanges}
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  )
}

