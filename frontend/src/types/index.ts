export interface LoginFormData {
  email: string
  password?: string
}

export type SocialProvider = 'google' | 'microsoft' | 'apple' | 'phone'

export interface ButtonProps {
  children: React.ReactNode
  onClick?: () => void
  type?: 'button' | 'submit' | 'reset'
  variant?: 'primary' | 'secondary' | 'social'
  disabled?: boolean
  fullWidth?: boolean
  icon?: React.ReactNode
}

export interface InputProps {
  type?: string
  placeholder?: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  disabled?: boolean
  error?: string
}

