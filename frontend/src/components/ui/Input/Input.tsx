import React from 'react'
import { InputProps } from '../../../types'
import './Input.css'

export const Input: React.FC<InputProps> = ({
  type = 'text',
  placeholder,
  value,
  onChange,
  disabled = false,
  error,
  ...props
}) => {
  const className = [
    'input',
    error && 'input--error',
    disabled && 'input--disabled',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className="input-wrapper">
      <input
        type={type}
        className={className}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        disabled={disabled}
        {...props}
      />
      {error && <span className="input__error">{error}</span>}
    </div>
  )
}

