import React from 'react'
import './Separator.css'

interface SeparatorProps {
  text?: string
}

export const Separator: React.FC<SeparatorProps> = ({ text = 'OR' }) => {
  return (
    <div className="separator">
      <div className="separator__line"></div>
      <span className="separator__text">{text}</span>
      <div className="separator__line"></div>
    </div>
  )
}

