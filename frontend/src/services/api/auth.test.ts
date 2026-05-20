import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import {
  checkEmail,
  login,
  signup,
  socialLogin,
  requestOTP,
  verifyOTP,
  logout,
} from './auth'
import dummyAuthData from '../../../data/dummyAuth.json'

// Mock sessionStorage
const sessionStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
}

global.sessionStorage = sessionStorageMock as any

describe('auth API service', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  describe('checkEmail', () => {
    it('should return exists: true for existing email', async () => {
      const email = dummyAuthData.users[0].email
      const promise = checkEmail(email)
      
      await vi.runAllTimersAsync()
      const result = await promise

      expect(result.exists).toBe(true)
      expect(result.message).toContain('Email found')
    })

    it('should return exists: false for non-existing email', async () => {
      const email = 'nonexistent@example.com'
      const promise = checkEmail(email)
      
      await vi.runAllTimersAsync()
      const result = await promise

      expect(result.exists).toBe(false)
      expect(result.message).toContain('Email not found')
    })

    it('should be case-insensitive', async () => {
      const email = dummyAuthData.users[0].email.toUpperCase()
      const promise = checkEmail(email)
      
      await vi.runAllTimersAsync()
      const result = await promise

      expect(result.exists).toBe(true)
    })
  })

  describe('login', () => {
    it('should login successfully with correct credentials', async () => {
      const credentials = {
        email: dummyAuthData.users[0].email,
        password: dummyAuthData.users[0].password,
      }

      const promise = login(credentials)
      await vi.runAllTimersAsync()
      const result = await promise

      expect(result.success).toBe(true)
      expect(result.token).toBe(dummyAuthData.users[0].token)
      expect(result.refreshToken).toBe(dummyAuthData.users[0].refreshToken)
      expect(result.user).toBeDefined()
      expect(result.user?.email).toBe(credentials.email)
    })

    it('should fail with incorrect password', async () => {
      const credentials = {
        email: dummyAuthData.users[0].email,
        password: 'wrongpassword',
      }

      const promise = login(credentials)
      await vi.runAllTimersAsync()
      const result = await promise

      expect(result.success).toBe(false)
      expect(result.message).toContain('Invalid email or password')
    })

    it('should fail with non-existing email', async () => {
      const credentials = {
        email: 'nonexistent@example.com',
        password: 'password',
      }

      const promise = login(credentials)
      await vi.runAllTimersAsync()
      const result = await promise

      expect(result.success).toBe(false)
      expect(result.message).toContain('Invalid email or password')
    })

    it('should be case-insensitive for email', async () => {
      const credentials = {
        email: dummyAuthData.users[0].email.toUpperCase(),
        password: dummyAuthData.users[0].password,
      }

      const promise = login(credentials)
      await vi.runAllTimersAsync()
      const result = await promise

      expect(result.success).toBe(true)
    })
  })

  describe('signup', () => {
    it('should signup successfully with new email', async () => {
      const signupData = {
        email: 'newuser@example.com',
        password: 'password123',
        name: 'New User',
      }

      const promise = signup(signupData)
      await vi.runAllTimersAsync()
      const result = await promise

      expect(result.success).toBe(true)
      expect(result.token).toBeDefined()
      expect(result.refreshToken).toBeDefined()
      expect(result.user).toBeDefined()
      expect(result.user?.email).toBe(signupData.email)
    })

    it('should fail if email already exists', async () => {
      const signupData = {
        email: dummyAuthData.users[0].email,
        password: 'password123',
      }

      const promise = signup(signupData)
      await vi.runAllTimersAsync()
      const result = await promise

      expect(result.success).toBe(false)
      expect(result.message).toContain('Email already exists')
    })

    it('should generate name from email if name not provided', async () => {
      const signupData = {
        email: 'testuser@example.com',
        password: 'password123',
      }

      const promise = signup(signupData)
      await vi.runAllTimersAsync()
      const result = await promise

      expect(result.success).toBe(true)
      expect(result.user?.name).toBe('testuser')
    })
  })

  describe('socialLogin', () => {
    it('should login successfully with Google', async () => {
      const promise = socialLogin('google')
      await vi.runAllTimersAsync()
      const result = await promise

      expect(result.success).toBe(true)
      expect(result.token).toContain('google')
      expect(result.user).toBeDefined()
      expect(result.user?.email).toContain('google')
    })

    it('should login successfully with Apple', async () => {
      const promise = socialLogin('apple')
      await vi.runAllTimersAsync()
      const result = await promise

      expect(result.success).toBe(true)
      expect(result.token).toContain('apple')
      expect(result.user?.email).toContain('apple')
    })

    it('should login successfully with Microsoft', async () => {
      const promise = socialLogin('microsoft')
      await vi.runAllTimersAsync()
      const result = await promise

      expect(result.success).toBe(true)
      expect(result.token).toContain('microsoft')
    })

    it('should login successfully with Phone', async () => {
      const promise = socialLogin('phone')
      await vi.runAllTimersAsync()
      const result = await promise

      expect(result.success).toBe(true)
      expect(result.token).toContain('phone')
    })
  })

  describe('requestOTP', () => {
    it('should request OTP successfully', async () => {
      const email = 'test@example.com'
      const promise = requestOTP({ email })
      await vi.runAllTimersAsync()
      const result = await promise

      expect(result.success).toBe(true)
      expect(result.message).toContain('OTP sent')
      expect(result.otp).toBe('123456')
      expect(sessionStorageMock.setItem).toHaveBeenCalledWith(
        `otp_${email}`,
        '123456'
      )
      expect(sessionStorageMock.setItem).toHaveBeenCalledWith(
        `otp_timestamp_${email}`,
        expect.any(String)
      )
    })
  })

  describe('verifyOTP', () => {
    beforeEach(() => {
      sessionStorageMock.getItem.mockImplementation((key: string) => {
        if (key === 'otp_test@example.com') return '123456'
        if (key === 'otp_timestamp_test@example.com') return String(Date.now())
        return null
      })
    })

    it('should verify OTP successfully', async () => {
      const verifyData = {
        email: 'test@example.com',
        otp: '123456',
      }

      const promise = verifyOTP(verifyData)
      await vi.runAllTimersAsync()
      const result = await promise

      expect(result.success).toBe(true)
      expect(result.message).toContain('verified successfully')
      expect(result.token).toBeDefined()
      expect(result.user).toBeDefined()
      expect(sessionStorageMock.removeItem).toHaveBeenCalledWith(
        'otp_test@example.com'
      )
    })

    it('should fail with incorrect OTP', async () => {
      const verifyData = {
        email: 'test@example.com',
        otp: '000000',
      }

      const promise = verifyOTP(verifyData)
      await vi.runAllTimersAsync()
      const result = await promise

      expect(result.success).toBe(false)
      expect(result.message).toContain('Invalid OTP')
    })

    it('should fail with expired OTP', async () => {
      const expiredTimestamp = Date.now() - 11 * 60 * 1000 // 11 minutes ago
      sessionStorageMock.getItem.mockImplementation((key: string) => {
        if (key === 'otp_test@example.com') return '123456'
        if (key === 'otp_timestamp_test@example.com') return String(expiredTimestamp)
        return null
      })

      const verifyData = {
        email: 'test@example.com',
        otp: '123456',
      }

      const promise = verifyOTP(verifyData)
      await vi.runAllTimersAsync()
      const result = await promise

      expect(result.success).toBe(false)
      expect(result.message).toContain('expired')
    })

    it('should fail if OTP not found', async () => {
      sessionStorageMock.getItem.mockReturnValue(null)

      const verifyData = {
        email: 'test@example.com',
        otp: '123456',
      }

      const promise = verifyOTP(verifyData)
      await vi.runAllTimersAsync()
      const result = await promise

      expect(result.success).toBe(false)
      expect(result.message).toContain('expired or invalid')
    })
  })

  describe('logout', () => {
    it('should logout successfully', async () => {
      const promise = logout()
      await vi.runAllTimersAsync()
      await promise

      // Logout should complete without errors
      expect(true).toBe(true)
    })
  })
})

