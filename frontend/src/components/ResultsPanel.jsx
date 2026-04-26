import React, { useEffect, useRef, useState } from 'react'

/* ── Animated counter hook ──────────────────────────────────────────────── */
function useCountUp(target, duration = 1200) {
  const [value, setValue] = useState(0)
  const frameRef = useRef(null)

  useEffect(() => {
    if (target === null || target === undefined) return
    const start = performance.now()
    const startVal = 0

    const tick = (now) => {
      const elapsed = now - start
      const progress = Math.min(elapsed / duration, 1)
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3)
      setValue(parseFloat((startVal + (target - startVal) * eased).toFixed(1)))
      if (progress < 1) frameRef.current = requestAnimationFrame(tick)
    }

    frameRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frameRef.current)
  }, [target, duration])

  return value
}

/* ── SVG ring ───────────────────────────────────────────────────────────── */
function ProbabilityRing({ probability, riskLevel }) {
  const displayed = useCountUp(probability)
  const radius = 80
  const stroke = 8
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (displayed / 100) * circumference

  const colorMap = {
    'High Risk':     ['#EF4444', '#F97316'],
    'Moderate Risk': ['#F59E0B', '#EAB308'],
    'Low Risk':      ['#10B981', '#06B6D4'],
  }
  const [c1, c2] = colorMap[riskLevel] || ['#0EA5E9', '#06B6D4']
  const gradId = 'ring-grad-' + riskLevel?.replace(/\s/g, '')

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative" style={{ width: 196, height: 196 }}>
        <svg width="196" height="196" viewBox="0 0 196 196" className="prob-ring" style={{ transform: 'rotate(-90deg)' }}>
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={c1} />
              <stop offset="100%" stopColor={c2} />
            </linearGradient>
          </defs>
          {/* Track */}
          <circle
            cx="98" cy="98" r={radius}
            fill="none"
            stroke="rgba(30,42,69,0.8)"
            strokeWidth={stroke}
          />
          {/* Progress */}
          <circle
            cx="98" cy="98" r={radius}
            fill="none"
            stroke={`url(#${gradId})`}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ filter: `drop-shadow(0 0 8px ${c1}66)`, transition: 'stroke-dashoffset 1.2s cubic-bezier(0.34,1.2,0.64,1)' }}
          />
        </svg>

        {/* Centre label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display leading-none" style={{ fontSize: 42, fontWeight: 800, fontFamily: "'Syne'", background: `linear-gradient(135deg,${c1},${c2})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            {displayed.toFixed(0)}%
          </span>
          <span className="text-xs mt-1" style={{ color: '#64748B' }}>Flood Probability</span>
        </div>
      </div>
    </div>
  )
}

/* ── Risk badge ─────────────────────────────────────────────────────────── */
function RiskBadge({ level }) {
  const cls = {
    'High Risk':     'badge-high',
    'Moderate Risk': 'badge-medium',
    'Low Risk':      'badge-low',
  }[level] || 'badge-low'

  const icon = {
    'High Risk':     '⚠',
    'Moderate Risk': '◉',
    'Low Risk':      '✓',
  }[level] || '?'

  return (
    <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-600 ${cls}`} style={{ fontFamily: "'Syne'", fontWeight: 600, letterSpacing: '0.02em' }}>
      <span>{icon}</span>
      {level}
    </div>
  )
}

/* ── Segmentation image viewer ──────────────────────────────────────────── */
function SegmentationViewer({ maskImage, overlayImage, originalImage }) {
  const [showOverlay, setShowOverlay] = useState(true)
  const [opacity, setOpacity] = useState(65)

  const displaySrc = showOverlay ? overlayImage : maskImage

  return (
    <div className="glass-card rounded-2xl overflow-hidden">
      {/* Toolbar */}
      <div className="px-4 py-3 flex items-center justify-between flex-wrap gap-2" style={{ borderBottom: '1px solid rgba(30,42,69,0.7)' }}>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ background: '#0EA5E9' }} />
          <span className="text-xs font-mono" style={{ color: '#94A3B8', fontFamily: "'JetBrains Mono'" }}>Segmentation Output</span>
        </div>

        <div className="flex items-center gap-3">
          {/* Toggle */}
          <button
            onClick={() => setShowOverlay(v => !v)}
            className="flex items-center gap-2 text-xs px-3 py-1.5 rounded-lg transition-all duration-200"
            style={{ background: showOverlay ? 'rgba(14,165,233,0.15)' : 'rgba(30,42,69,0.6)', border: `1px solid ${showOverlay ? 'rgba(14,165,233,0.4)' : 'rgba(30,42,69,0.9)'}`, color: showOverlay ? '#38BDF8' : '#64748B', fontFamily: "'DM Sans'" }}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="currentColor" strokeWidth="2"/><circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2"/></svg>
            Overlay
          </button>

          {/* Opacity slider */}
          {showOverlay && (
            <div className="flex items-center gap-2">
              <span className="text-xs" style={{ color: '#475569' }}>Opacity</span>
              <input
                type="range" min="10" max="100" value={opacity}
                onChange={e => setOpacity(Number(e.target.value))}
                className="w-20 accent-blue-500"
                style={{ accentColor: '#0EA5E9' }}
              />
              <span className="text-xs font-mono w-8" style={{ color: '#64748B', fontFamily: "'JetBrains Mono'" }}>{opacity}%</span>
            </div>
          )}
        </div>
      </div>

      {/* Image */}
      <div className="relative" style={{ aspectRatio: '4/3', background: '#0A0E1A' }}>
        <img
          src={showOverlay ? originalImage : maskImage}
          alt="Original"
          className="absolute inset-0 w-full h-full object-cover"
        />
        {showOverlay && (
          <img
            src={maskImage}
            alt="Flood mask"
            className="absolute inset-0 w-full h-full object-cover"
            style={{ opacity: opacity / 100, mixBlendMode: 'screen' }}
          />
        )}
        {!showOverlay && (
          <img
            src={maskImage}
            alt="Mask"
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}

        {/* Legend */}
        <div className="absolute bottom-3 left-3 flex items-center gap-2 px-3 py-1.5 rounded-lg" style={{ background: 'rgba(10,14,26,0.8)', backdropFilter: 'blur(8px)', border: '1px solid rgba(30,42,69,0.7)' }}>
          <div className="w-3 h-3 rounded-sm" style={{ background: 'rgba(0,120,255,0.8)' }} />
          <span className="text-xs" style={{ color: '#94A3B8' }}>Flood Area</span>
        </div>
      </div>
    </div>
  )
}

/* ── Main results panel ─────────────────────────────────────────────────── */
export default function ResultsPanel({ result, isLoading }) {
  if (isLoading) {
    return (
      <div className="flex flex-col gap-5">
        <div className="glass-card rounded-2xl p-8 flex flex-col items-center gap-6">
          <div className="skeleton rounded-full" style={{ width: 196, height: 196 }} />
          <div className="skeleton rounded-full" style={{ width: 140, height: 36 }} />
        </div>
        <div className="skeleton rounded-2xl" style={{ height: 300 }} />
      </div>
    )
  }

  if (!result) {
    return (
      <div className="glass-card rounded-2xl flex flex-col items-center justify-center p-12 min-h-[480px] text-center fade-in">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4" style={{ background: 'rgba(14,165,233,0.08)', border: '1px solid rgba(14,165,233,0.2)' }}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none"><path d="M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v18m0 0h10a2 2 0 002-2V9M9 21H5a2 2 0 01-2-2V9m0 0h18" stroke="#0EA5E9" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </div>
        <p className="font-display text-base font-600" style={{ fontWeight: 600, color: '#475569', fontFamily: "'Syne'" }}>
          No Analysis Yet
        </p>
        <p className="text-sm mt-2" style={{ color: '#334155' }}>
          Upload a satellite image and click Analyse to begin
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-5 fade-in">
      {/* Probability + Badge */}
      <div className="glass-card rounded-2xl p-6 flex flex-col items-center gap-4">
        <ProbabilityRing probability={result.flood_probability} riskLevel={result.risk_level} />
        <RiskBadge level={result.risk_level} />
        <p className="text-xs text-center" style={{ color: '#475569' }}>
          Based on satellite imagery analysis · {new Date(result.timestamp).toLocaleTimeString()}
        </p>
      </div>

      {/* Segmentation */}
      <SegmentationViewer
        maskImage={result.mask_image}
        overlayImage={result.overlay_image}
        originalImage={result.original_image}
      />
    </div>
  )
}
