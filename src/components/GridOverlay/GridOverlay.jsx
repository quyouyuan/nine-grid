import React from 'react'
import './GridOverlay.css'

const GridOverlay = ({ color = 'rgba(255, 255, 255, 0.6)', shadow = true, className = '' }) => {
  const style = {
    '--grid-color': color,
    '--grid-shadow': shadow ? 'inset 0 0 0 1px rgba(0,0,0,0.05)' : 'none',
  }
  return <div className={`grid-overlay ${className}`} style={style} />
}

export default GridOverlay
