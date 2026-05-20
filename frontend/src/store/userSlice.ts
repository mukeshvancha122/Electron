import { createSlice, PayloadAction } from '@reduxjs/toolkit'

export interface User {
  id: string
  email: string
  name: string
  image?: string
  displayName?: string
  role?: string
  accessLevel?: string
  lastLogin?: string
  preferredLanguage?: string
  theme?: 'light' | 'dark'
  aiTonePreference?: string
}

interface UserState {
  user: User | null
  token: string | null
  refreshToken: string | null
  isAuthenticated: boolean
}

// Load initial state from localStorage
const loadInitialState = (): UserState => {
  const token = localStorage.getItem('authToken')
  const refreshToken = localStorage.getItem('refreshToken')
  const userStr = localStorage.getItem('user')
  const user = userStr ? JSON.parse(userStr) : null

  return {
    user,
    token,
    refreshToken,
    isAuthenticated: !!(token && user),
  }
}

const initialState: UserState = loadInitialState()

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<{ user: User; token: string; refreshToken?: string }>) => {
      state.user = action.payload.user
      state.token = action.payload.token
      state.refreshToken = action.payload.refreshToken || null
      state.isAuthenticated = true

      // Persist to localStorage
      localStorage.setItem('authToken', action.payload.token)
      if (action.payload.refreshToken) {
        localStorage.setItem('refreshToken', action.payload.refreshToken)
      }
      localStorage.setItem('user', JSON.stringify(action.payload.user))
    },
    clearUser: (state) => {
      state.user = null
      state.token = null
      state.refreshToken = null
      state.isAuthenticated = false

      // Clear localStorage
      localStorage.removeItem('authToken')
      localStorage.removeItem('refreshToken')
      localStorage.removeItem('user')
    },
    updateUser: (state, action: PayloadAction<Partial<User>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload }
        localStorage.setItem('user', JSON.stringify(state.user))
      }
    },
    updateProfileSettings: (state, action: PayloadAction<{
      displayName?: string
      preferredLanguage?: string
      theme?: 'light' | 'dark'
      aiTonePreference?: 'formal' | 'casual'
    }>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload }
        localStorage.setItem('user', JSON.stringify(state.user))
      }
    },
  },
})

export const { setUser, clearUser, updateUser, updateProfileSettings } = userSlice.actions
export default userSlice.reducer

