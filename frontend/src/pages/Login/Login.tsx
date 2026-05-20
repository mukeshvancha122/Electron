import React, { useState, FormEvent } from 'react'
import { Button, Input, Separator, Alert } from '../../components/ui'
import { GoogleIcon, MicrosoftIcon, AppleIcon, PhoneIcon } from '../../components/icons/SocialIcons'
import { SignUpModal } from '../../components/SignUpModal'
import { Logo } from '../../components/Brand'
import { LoginFormData, SocialProvider } from '../../types'
import { checkEmail, login, socialLogin, getErrorMessage } from '../../services/api/auth'
import { useAppDispatch } from '../../store/hooks'
import { setUser } from '../../store/userSlice'
import './Login.css'

export const Login: React.FC = () => {
  const dispatch = useAppDispatch()
  const [formData, setFormData] = useState<LoginFormData>({
    email: '',
    password: '',
  })
  const [step, setStep] = useState<'email' | 'password'>('email')
  const [error, setError] = useState<string>('')
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [isSignUpModalOpen, setIsSignUpModalOpen] = useState<boolean>(false)
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    if (error) setError('')
  }

  const handleEmailSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!formData.email) {
      setError('Please enter your email address')
      return
    }

    if (!emailRegex.test(formData.email)) {
      setError('Please enter a valid email address')
      return
    }

    setIsLoading(true)
    try {
      const response = await checkEmail(formData.email)
      
      if (response.exists) {
        // Email exists, move to password step
        setStep('password')
      } else {
        // Email doesn't exist, suggest signup
        setAlert({
          type: 'error',
          message: 'Email not found. Please sign up to create an account.'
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

  const handlePasswordSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')

    if (!formData.password) {
      setError('Please enter your password')
      return
    }

    setIsLoading(true)
    try {
      const response = await login({
        email: formData.email,
        password: formData.password,
      })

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
          message: 'Login successful! Redirecting to home...'
        })
      } else {
        setAlert({
          type: 'error',
          message: response.message || 'Invalid email or password'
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
    setFormData(prev => ({ ...prev, password: '' }))
    setError('')
  }

  const handleSocialLogin = async (provider: SocialProvider) => {
    setIsLoading(true)
    try {
      const response = await socialLogin(provider)
      
      if (response.success && response.token && response.user) {
        // Dispatch Redux action to set user
        dispatch(setUser({
          user: response.user,
          token: response.token,
          refreshToken: response.refreshToken,
        }))
        
        setAlert({
          type: 'success',
          message: 'Login successful! Redirecting to home...'
        })
      } else {
        setAlert({
          type: 'error',
          message: 'Social login failed. Please try again.'
        })
      }
    } catch (err) {
      setAlert({
        type: 'error',
        message: 'Social login failed. Please try again.'
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleSignUpClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    setIsSignUpModalOpen(true)
  }

  return (
    <div className="login-container">
      {alert && (
        <Alert
          isOpen={!!alert}
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert(null)}
        />
      )}
      <div className="login-content">
        <div className="login-header">
          <Logo size="large" showIcon={true} showText={true} showTagline={false} />
        </div>

        <div className="login-card">
          <h2 className="login-title">
            {step === 'email' ? 'WELCOME BACK' : 'Enter your password'}
          </h2>

          {step === 'email' ? (
            <form onSubmit={handleEmailSubmit} className="login-form">
              <Input
                type="email"
                name="email"
                placeholder="Email address"
                value={formData.email}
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
                {isLoading ? 'Checking...' : 'Continue'}
              </Button>
            </form>
          ) : (
            <form onSubmit={handlePasswordSubmit} className="login-form">
              <div className="login-email-display">
                <span className="login-email-text">{formData.email}</span>
                <button
                  type="button"
                  className="login-email-change"
                  onClick={handleBackToEmail}
                  disabled={isLoading}
                >
                  Change
                </button>
              </div>

              <Input
                type="password"
                name="password"
                placeholder="Password"
                value={formData.password || ''}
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
                {isLoading ? 'Signing in...' : 'Sign in'}
              </Button>
            </form>
          )}

          <div className="login-signup">
            <span className="login-signup-text">Don't have an account? </span>
            <a
              href="#"
              className="login-signup-link"
              onClick={handleSignUpClick}
            >
              Sign up
            </a>
          </div>

          <Separator />

          <div className="login-social">
            <Button
              variant="social"
              fullWidth
              onClick={() => handleSocialLogin('google')}
              icon={<GoogleIcon />}
            >
              Continue with Google
            </Button>

            <Button
              variant="social"
              fullWidth
              onClick={() => handleSocialLogin('microsoft')}
              icon={<MicrosoftIcon />}
            >
              Continue with Microsoft Account
            </Button>

            <Button
              variant="social"
              fullWidth
              onClick={() => handleSocialLogin('apple')}
              icon={<AppleIcon />}
            >
              Continue with Apple
            </Button>

            <Button
              variant="social"
              fullWidth
              onClick={() => handleSocialLogin('phone')}
              icon={<PhoneIcon />}
            >
              Continue with phone
            </Button>
          </div>
        </div>

        <div className="login-footer">
          <a href="#" className="login-footer-link">
            Terms of Use
          </a>
          <span className="login-footer-separator">|</span>
          <a href="#" className="login-footer-link">
            Privacy Policy
          </a>
        </div>
      </div>

      <SignUpModal
        isOpen={isSignUpModalOpen}
        onClose={() => setIsSignUpModalOpen(false)}
      />
    </div>
  )
}

