import React from 'react'

export default function Header({ modelMode }) {
  return (
    <header className="relative z-10 border-b" style={{ borderColor: 'rgba(30,42,69,0.7)', background: 'rgba(10,14,26,0.75)', backdropFilter: 'blur(20px)' }}>
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">

        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#0EA5E9,#06B6D4)' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M12 2C8 2 4 5.5 4 10c0 5 5 10 8 12 3-2 8-7 8-12 0-4.5-4-8-8-8z" fill="rgba(255,255,255,0.9)" />
                <path d="M8 13c0-1.5 1.5-3 4-3s4 1.5 4 3" stroke="#0A0E1A" strokeWidth="1.5" strokeLinecap="round" />
                <circle cx="12" cy="10" r="2" fill="#0A0E1A" />
              </svg>
            </div>
            <span className="pulse-dot absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full" style={{ background: '#10B981', boxShadow: '0 0 6px #10B981' }} />
          </div>

          <div>
            <h1 className="font-display text-lg font-700 leading-none tracking-tight" style={{ fontWeight: 700, color: '#E2E8F0' }}>
              FloodSense<span style={{ color: '#0EA5E9' }}> AI</span>
            </h1>
            <p className="text-xs mt-0.5" style={{ color: '#475569', fontFamily: "'DM Sans'" }}>
              Intelligent Flood Detection System
            </p>
          </div>
        </div>

      </div>
    </header>
  )
}
