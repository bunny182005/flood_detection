import React from 'react'

export default function ActionBar({ hasFile, hasResult, isLoading, onAnalyse, onReset, result }) {

  const handleDownload = () => {
    if (!result?.overlay_image) return
    const a = document.createElement('a')
    a.href = result.overlay_image
    a.download = `floodsense-result-${Date.now()}.png`
    a.click()
  }

  return (
    <div className="flex flex-wrap items-center gap-3">

      {/* Analyse */}
      <button
        onClick={onAnalyse}
        disabled={!hasFile || isLoading}
        className="btn-primary flex items-center gap-2.5 px-6 py-2.5 rounded-xl text-sm"
        style={{ fontFamily: "'Syne'", fontWeight: 600 }}
      >
        {isLoading ? (
          <>
            <div className="w-4 h-4 rounded-full border-2 border-t-transparent spin" style={{ borderColor: 'rgba(255,255,255,0.3)', borderTopColor: '#fff' }} />
            Analysing…
          </>
        ) : (
          <>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v18m0 0h10a2 2 0 002-2V9M9 21H5a2 2 0 01-2-2V9m0 0h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
            Run Analysis
          </>
        )}
      </button>

      {/* Download */}
      {hasResult && (
        <button
          onClick={handleDownload}
          className="btn-ghost flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          Download
        </button>
      )}

      {/* Reset */}
      {(hasFile || hasResult) && (
        <button
          onClick={onReset}
          className="btn-ghost flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><path d="M3 3v5h5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          Reset
        </button>
      )}

      {/* Model mode badge */}
      {hasResult && result?.model_mode && (
        <span className="ml-auto text-xs font-mono px-3 py-1.5 rounded-full" style={{ background: 'rgba(30,42,69,0.6)', color: '#475569', border: '1px solid rgba(30,42,69,0.9)', fontFamily: "'JetBrains Mono'" }}>
          {result.model_mode === 'inference' ? '🔬 Real Inference' : '🧪 Demo Mode'}
        </span>
      )}
    </div>
  )
}
