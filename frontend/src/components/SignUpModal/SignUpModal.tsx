import React, { useState, FormEvent } from 'react'
import { Modal } from '../ui/Modal'
import { Button, Input, Separator, Alert } from '../ui'
import { GoogleIcon, MicrosoftIcon, AppleIcon, PhoneIcon } from '../icons/SocialIcons'
import { Logo } from '../Brand'
import { SocialProvider } from '../../types'
import { requestOTP, verifyOTP, socialLogin, getErrorMessage } from '../../services/api/auth'
import { useAppDispatch } from '../../store/hooks'
import { setUser } from '../../store/userSlice'
import './SignUpModal.css'

interface SignUpModalProps {
  isOpen: boolean
  onClose: () => void
}

export const SignUpModal: React.FC<SignUpModalProps> = ({ isOpen, onClose }) => {
  const dispatch = useAppDispatch()
  const [email, setEmail] = useState<string>('')
  const [otp, setOtp] = useState<string>('')
  const [step, setStep] = useState<'email' | 'otp'>('email')
  const [error, setError] = useState<string>('')
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    if (name === 'email') {
      setEmail(value)
    } else if (name === 'otp') {
      const numericValue = value.replace(/\D/g, '').slice(0, 6)
      setOtp(numericValue)
    }
    if (error) setError('')
  }

  const handleEmailSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    setAlert(null)

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!email) {
      setError('Please enter your email address')
      return
    }

    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address')
      return
    }

    setIsLoading(true)
    try {
      const response = await requestOTP({ email })
      
      if (response.success) {
        // Move to OTP step
        setStep('otp')
        setAlert({
          type: 'success',
          message: response.message || `OTP sent to ${email}. Check your inbox.`
        })
      } else {
        setAlert({
          type: 'error',
          message: response.message || 'Failed to send OTP. Please try again.'
        })
      }
    } catch (err) {
      setAlert({
        type: 'error',
        message: getErrorMessage(err)
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleOTPSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    setAlert(null)

    if (!otp || otp.length !== 6) {
      setError('Please enter a valid 6-digit OTP')
      return
    }

    setIsLoading(true)
    try {
      const response = await verifyOTP({ email, otp })

      if (response.success && response.token && response.user) {
        const u = response.user
        dispatch(setUser({
          user: {
            id: u.id,
            email: u.email,
            name: u.name,
            displayName: u.display_name,
            image: u.image,
            role: u.role,
            accessLevel: u.access_level,
            preferredLanguage: u.preferred_language,
            theme: u.theme as 'light' | 'dark' | undefined,
            aiTonePreference: u.ai_tone_preference,
          },
          token: response.token,
          refreshToken: response.refreshToken,
        }))
        setAlert({
          type: 'success',
          message: 'Registration successful! Redirecting to home...'
        })
        
        // Close modal after delay
        setTimeout(() => {
          handleClose()
        }, 2000)
      } else {
        setAlert({
          type: 'error',
          message: response.message || 'Invalid OTP. Please try again.'
        })
      }
    } catch (err) {
      setAlert({
        type: 'error',
        message: getErrorMessage(err)
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleSocialSignup = async (provider: SocialProvider) => {
    setIsLoading(true)
    setAlert(null)
    try {
      const response = await socialLogin(provider)
      
      if (response.success && response.token && response.user) {
        const u = response.user
        dispatch(setUser({
          user: {
            id: u.id,
            email: u.email,
            name: u.name,
            displayName: u.display_name,
            image: u.image,
            role: u.role,
            accessLevel: u.access_level,
            preferredLanguage: u.preferred_language,
            theme: u.theme as 'light' | 'dark' | undefined,
            aiTonePreference: u.ai_tone_preference,
          },
          token: response.token,
          refreshToken: response.refreshToken,
        }))
        setAlert({
          type: 'success',
          message: 'Registration successful! Redirecting to home...'
        })
        setTimeout(() => handleClose(), 2000)
      } else {
        setAlert({
          type: 'error',
          message: response.message || 'Social signup failed. Please try again.'
        })
      }
    } catch (err) {
      setAlert({
        type: 'error',
        message: getErrorMessage(err)
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleBackToEmail = () => {
    setStep('email')
    setOtp('')
    setError('')
    setAlert(null)
  }

  const handleClose = () => {
    setEmail('')
    setOtp('')
    setStep('email')
    setError('')
    setAlert(null)
    setIsLoading(false)
    onClose()
  }

  return (
    <>
      {alert && (
        <Alert
          isOpen={!!alert}
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert(null)}
        />
      )}
      <Modal
        isOpen={isOpen}
        onClose={handleClose}
        title=""
        description=""
      >
        <div className="signup-modal-header">
          <Logo size="medium" showIcon={true} showText={true} showTagline={false} />
          <h2 className="signup-modal-title">Log in or sign up</h2>
          <p className="signup-modal-description">
            You'll get smarter responses and can upload files, images, and more.
          </p>
        </div>
        <div className="signup-modal-content">
          {step === 'email' && (
            <>
              <div className="signup-social">
                <Button
                  variant="social"
                  fullWidth
                  onClick={() => handleSocialSignup('google')}
                  icon={<GoogleIcon />}
                >
                  Continue with Google
                </Button>

                <Button
                  variant="social"
                  fullWidth
                  onClick={() => handleSocialSignup('apple')}
                  icon={<AppleIcon />}
                >
                  Continue with Apple
                </Button>

                <Button
                  variant="social"
                  fullWidth
                  onClick={() => handleSocialSignup('microsoft')}
                  icon={<MicrosoftIcon />}
                >
                  Continue with Microsoft
                </Button>

                <Button
                  variant="social"
                  fullWidth
                  onClick={() => handleSocialSignup('phone')}
                  icon={<PhoneIcon />}
                >
                  Continue with phone
                </Button>
              </div>

              <Separator />
            </>
          )}

          {step === 'email' ? (
            <form onSubmit={handleEmailSubmit} className="signup-form">
              <Input
                type="email"
                name="email"
                placeholder="Email address"
                value={email}
                onChange={handleInputChange}
                disabled={isLoading}
                error={error}
              />

              <Button
                type="submit"
                variant="primary"
                fullWidth
                disabled={isLoading}
              >
                {isLoading ? 'Sending OTP...' : 'Continue'}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleOTPSubmit} className="signup-form">
              <div className="signup-email-display">
                <span className="signup-email-text">{email}</span>
                <button
                  type="button"
                  className="signup-email-change"
                  onClick={handleBackToEmail}
                  disabled={isLoading}
                >
                  Change
                </button>
              </div>

              <div className="signup-otp-info">
                <p className="signup-otp-text">
                  We've sent a 6-digit OTP to <strong>{email}</strong>
                </p>
              </div>

              <Input
                type="text"
                name="otp"
                placeholder="Enter 6-digit OTP"
                value={otp}
                onChange={handleInputChange}
                disabled={isLoading}
                error={error}
                maxLength={6}
              />

              <Button
                type="submit"
                variant="primary"
                fullWidth
                disabled={isLoading || otp.length !== 6}
              >
                {isLoading ? 'Verifying OTP...' : 'Verify OTP'}
              </Button>
            </form>
          )}
        </div>
      </Modal>
    </>
  )
}

