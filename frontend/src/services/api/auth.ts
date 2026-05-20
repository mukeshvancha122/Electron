import { apiClient, getErrorMessage } from './client'

export interface LoginRequest {
  email: string
  password: string
}

export interface SignUpRequest {
  email: string
  password: string
  name?: string
}

export interface AuthUser {
  id: string
  email: string
  name: string
  display_name?: string
  image?: string
  role?: string
  access_level?: string
  preferred_language?: string
  theme?: string
  ai_tone_preference?: string
}

export interface AuthResponse {
  success: boolean
  token?: string
  refreshToken?: string
  user?: AuthUser
  message?: string
}

export interface EmailCheckResponse {
  exists: boolean
  message?: string
}

export const checkEmail = async (email: string): Promise<EmailCheckResponse> => {
  const { data } = await apiClient.post<EmailCheckResponse>('/auth/check-email', { email })
  return data
}

export const login = async (credentials: LoginRequest): Promise<AuthResponse> => {
  const { data } = await apiClient.post<AuthResponse>('/auth/login', credentials)
  return data
}

export const signup = async (payload: SignUpRequest): Promise<AuthResponse> => {
  const { data } = await apiClient.post<AuthResponse>('/auth/signup', {
    email: payload.email,
    password: payload.password,
    name: payload.name || payload.email.split('@')[0],
  })
  return data
}

export const socialLogin = async (
  _provider: 'google' | 'apple' | 'microsoft' | 'phone',
  _token?: string
): Promise<AuthResponse> => {
  return {
    success: false,
    message: 'Social login is not configured. Please use email sign in.',
  }
}

export interface OTPRequest {
  email: string
}

export interface OTPResponse {
  success: boolean
  message?: string
}

export const requestOTP = async (payload: OTPRequest): Promise<OTPResponse> => {
  const { data } = await apiClient.post<OTPResponse>('/auth/request-otp', payload)
  return data
}

export interface VerifyOTPRequest {
  email: string
  otp: string
}

export interface VerifyOTPResponse {
  success: boolean
  message?: string
  token?: string
  refreshToken?: string
  user?: AuthUser
}

export const verifyOTP = async (payload: VerifyOTPRequest): Promise<VerifyOTPResponse> => {
  const { data } = await apiClient.post<VerifyOTPResponse>('/auth/verify-otp', payload)
  return data
}

export const logout = async (): Promise<void> => {
  try {
    await apiClient.post('/auth/logout')
  } finally {
    localStorage.removeItem('authToken')
    localStorage.removeItem('refreshToken')
    localStorage.removeItem('user')
  }
}

export const getMe = async (): Promise<AuthUser> => {
  const { data } = await apiClient.get<AuthUser>('/auth/me')
  return data
}

export interface ProfileUpdatePayload {
  display_name?: string
  preferred_language?: string
  theme?: string
  ai_tone_preference?: string
}

export const updateProfile = async (payload: ProfileUpdatePayload): Promise<AuthUser> => {
  const { data } = await apiClient.put<AuthUser>('/auth/profile', payload)
  return data
}

export const changePassword = async (current_password: string, new_password: string): Promise<void> => {
  await apiClient.post('/auth/change-password', {
    current_password,
    new_password,
  })
}

export { getErrorMessage }
