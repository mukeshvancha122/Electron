import { describe, it, expect, beforeEach, vi } from 'vitest'
import userReducer, { setUser, clearUser, updateUser, updateProfileSettings } from './userSlice'
import type { User } from './userSlice'

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
}

global.localStorage = localStorageMock as any

describe('userSlice', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorageMock.getItem.mockReturnValue(null)
  })

  const mockUser: User = {
    id: '1',
    email: 'test@example.com',
    name: 'Test User',
    image: 'https://example.com/image.jpg',
    displayName: 'Test Display Name',
    role: 'Admin',
    accessLevel: 'Full',
  }

  const mockToken = 'test_token_123'
  const mockRefreshToken = 'refresh_token_123'

  describe('initial state', () => {
    it('should return initial state when localStorage is empty', () => {
      localStorageMock.getItem.mockReturnValue(null)
      const state = userReducer(undefined, { type: 'unknown' })
      
      expect(state).toEqual({
        user: null,
        token: null,
        refreshToken: null,
        isAuthenticated: false,
      })
    })

    it('should load initial state from localStorage', () => {
      localStorageMock.getItem.mockImplementation((key: string) => {
        if (key === 'authToken') return mockToken
        if (key === 'refreshToken') return mockRefreshToken
        if (key === 'user') return JSON.stringify(mockUser)
        return null
      })

      const state = userReducer(undefined, { type: 'unknown' })
      
      expect(state.user).toEqual(mockUser)
      expect(state.token).toBe(mockToken)
      expect(state.refreshToken).toBe(mockRefreshToken)
      expect(state.isAuthenticated).toBe(true)
    })
  })

  describe('setUser', () => {
    it('should set user and token', () => {
      const initialState = {
        user: null,
        token: null,
        refreshToken: null,
        isAuthenticated: false,
      }

      const action = setUser({
        user: mockUser,
        token: mockToken,
        refreshToken: mockRefreshToken,
      })

      const state = userReducer(initialState, action)

      expect(state.user).toEqual(mockUser)
      expect(state.token).toBe(mockToken)
      expect(state.refreshToken).toBe(mockRefreshToken)
      expect(state.isAuthenticated).toBe(true)
      expect(localStorageMock.setItem).toHaveBeenCalledWith('authToken', mockToken)
      expect(localStorageMock.setItem).toHaveBeenCalledWith('refreshToken', mockRefreshToken)
      expect(localStorageMock.setItem).toHaveBeenCalledWith('user', JSON.stringify(mockUser))
    })

    it('should set user without refreshToken', () => {
      const initialState = {
        user: null,
        token: null,
        refreshToken: null,
        isAuthenticated: false,
      }

      const action = setUser({
        user: mockUser,
        token: mockToken,
      })

      const state = userReducer(initialState, action)

      expect(state.user).toEqual(mockUser)
      expect(state.token).toBe(mockToken)
      expect(state.refreshToken).toBeNull()
      expect(state.isAuthenticated).toBe(true)
      expect(localStorageMock.setItem).toHaveBeenCalledWith('authToken', mockToken)
      expect(localStorageMock.setItem).not.toHaveBeenCalledWith('refreshToken', expect.anything())
    })
  })

  describe('clearUser', () => {
    it('should clear user and token', () => {
      const initialState = {
        user: mockUser,
        token: mockToken,
        refreshToken: mockRefreshToken,
        isAuthenticated: true,
      }

      const state = userReducer(initialState, clearUser())

      expect(state.user).toBeNull()
      expect(state.token).toBeNull()
      expect(state.refreshToken).toBeNull()
      expect(state.isAuthenticated).toBe(false)
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('authToken')
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('refreshToken')
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('user')
    })
  })

  describe('updateUser', () => {
    it('should update user properties', () => {
      const initialState = {
        user: mockUser,
        token: mockToken,
        refreshToken: mockRefreshToken,
        isAuthenticated: true,
      }

      const updates = {
        name: 'Updated Name',
        email: 'updated@example.com',
      }

      const state = userReducer(initialState, updateUser(updates))

      expect(state.user).toEqual({
        ...mockUser,
        ...updates,
      })
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'user',
        JSON.stringify({ ...mockUser, ...updates })
      )
    })

    it('should not update if user is null', () => {
      const initialState = {
        user: null,
        token: null,
        refreshToken: null,
        isAuthenticated: false,
      }

      const state = userReducer(initialState, updateUser({ name: 'New Name' }))

      expect(state.user).toBeNull()
      expect(localStorageMock.setItem).not.toHaveBeenCalled()
    })
  })

  describe('updateProfileSettings', () => {
    it('should update profile settings', () => {
      const initialState = {
        user: mockUser,
        token: mockToken,
        refreshToken: mockRefreshToken,
        isAuthenticated: true,
      }

      const settings = {
        displayName: 'New Display Name',
        preferredLanguage: 'Spanish',
        theme: 'dark' as const,
        aiTonePreference: 'formal' as const,
      }

      const state = userReducer(initialState, updateProfileSettings(settings))

      expect(state.user).toEqual({
        ...mockUser,
        ...settings,
      })
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'user',
        JSON.stringify({ ...mockUser, ...settings })
      )
    })

    it('should update partial profile settings', () => {
      const initialState = {
        user: mockUser,
        token: mockToken,
        refreshToken: mockRefreshToken,
        isAuthenticated: true,
      }

      const settings = {
        theme: 'dark' as const,
      }

      const state = userReducer(initialState, updateProfileSettings(settings))

      expect(state.user).toEqual({
        ...mockUser,
        theme: 'dark',
      })
    })

    it('should not update if user is null', () => {
      const initialState = {
        user: null,
        token: null,
        refreshToken: null,
        isAuthenticated: false,
      }

      const state = userReducer(
        initialState,
        updateProfileSettings({ theme: 'dark' })
      )

      expect(state.user).toBeNull()
      expect(localStorageMock.setItem).not.toHaveBeenCalled()
    })
  })
})

