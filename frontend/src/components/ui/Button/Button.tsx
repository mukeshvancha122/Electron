import React from 'react'
import { ButtonProps } from '../../../types'
import './Button.css'

export const Button: React.FC<ButtonProps> = ({
  children,
  onClick,
  type = 'button',
  variant = 'primary',
  disabled = false,
  fullWidth = false,
  icon,
  ...props
}) => {
  const className = [
    'btn',
    `btn--${variant}`,
    fullWidth && 'btn--full-width',
    disabled && 'btn--disabled',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <button
      type={type}
      className={className}
      onClick={onClick}
      disabled={disabled}
      {...props}
    >
      {icon && <span className="btn__icon">{icon}</span>}
      <span className="btn__text">{children}</span>
    </button>
  )
}

