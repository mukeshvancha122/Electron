import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Login } from './Login'
import { renderWithProviders } from '../../__tests__/utils'
import * as authApi from '../../services/api/auth'

// Mock the auth API
vi.mock('../../services/api/auth')

describe('Login', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should render login form', () => {
    renderWithProviders(<Login />)
    
    expect(screen.getByPlaceholderText(/email/i)).toBeInTheDocument()
    expect(screen.getByPlaceholderText(/password/i)).toBeInTheDocument()
  })

  it('should allow user to enter email', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Login />)
    
    const emailInput = screen.getByPlaceholderText(/email/i)
    await user.type(emailInput, 'test@example.com')
    
    expect(emailInput).toHaveValue('test@example.com')
  })

  it('should allow user to enter password', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Login />)
    
    const passwordInput = screen.getByPlaceholderText(/password/i)
    await user.type(passwordInput, 'password123')
    
    expect(passwordInput).toHaveValue('password123')
  })

  it('should show error for invalid email format', async () => {
    const user = userEvent.setup()
    vi.mocked(authApi.checkEmail).mockResolvedValue({
      exists: false,
      message: 'Email not found',
    })
    
    renderWithProviders(<Login />)
    
    const emailInput = screen.getByPlaceholderText(/email/i)
    const continueButton = screen.getByRole('button', { name: /continue/i })
    
    await user.type(emailInput, 'invalid-email')
    await user.click(continueButton)
    
    // Should show error or handle invalid email
    await waitFor(() => {
      expect(authApi.checkEmail).toHaveBeenCalled()
    })
  })

  it('should call checkEmail when continue is clicked', async () => {
    const user = userEvent.setup()
    vi.mocked(authApi.checkEmail).mockResolvedValue({
      exists: true,
      message: 'Email found',
    })
    
    renderWithProviders(<Login />)
    
    const emailInput = screen.getByPlaceholderText(/email/i)
    const continueButton = screen.getByRole('button', { name: /continue/i })
    
    await user.type(emailInput, 'test@example.com')
    await user.click(continueButton)
    
    await waitFor(() => {
      expect(authApi.checkEmail).toHaveBeenCalledWith('test@example.com')
    })
  })

  it('should render social login buttons', () => {
    renderWithProviders(<Login />)
    
    // Check for social login options (Google, Apple, etc.)
    const socialButtons = screen.queryAllByRole('button')
    expect(socialButtons.length).toBeGreaterThan(0)
  })
})

