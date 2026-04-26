import React, { useState, useCallback } from 'react'

import Header     from './components/Header.jsx'
import UploadPanel  from './components/UploadPanel.jsx'
import ResultsPanel from './components/ResultsPanel.jsx'
import StatsSection from './components/StatsSection.jsx'
import ActionBar    from './components/ActionBar.jsx'


const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

export default function App() {
  const [file, setFile]         = useState(null)
  const [preview, setPreview]   = useState(null)
  const [result, setResult]     = useState(null)
  const [isLoading, setLoading] = useState(false)
  const [error, setError]       = useState(null)

  /* ── File selected ──────────────────────────────────────────────────── */
  const handleFileSelect = useCallback((f) => {
    setFile(f)
    setResult(null)
    setError(null)
    const reader = new FileReader()
    reader.onload = (e) => setPreview(e.target.result)
    reader.readAsDataURL(f)
  }, [])

  /* ── Analyse ────────────────────────────────────────────────────────── */
  const handleAnalyse = useCallback(async () => {
    if (!file) return
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const form = new FormData()
      form.append('image', file)

      const res = await fetch(`${API_BASE}/predict`, {
        method: 'POST',
        body: form,
      })

      if (!res.ok) {
        const text = await res.text()
        throw new Error(text || `Server error ${res.status}`)
      }

      const data = await res.json()
      if (!data.success) throw new Error(data.error || 'Prediction failed')
      setResult(data)
    } catch (err) {
      console.error(err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [file])

  /* ── Reset ──────────────────────────────────────────────────────────── */
  const handleReset = useCallback(() => {
    setFile(null)
    setPreview(null)
    setResult(null)
    setError(null)
  }, [])

  return (
    <div className="relative min-h-screen" style={{ fontFamily: "'DM Sans'" }}>
      {/* Mesh background */}
      <div className="mesh-bg" />

      {/* Header */}
      <Header modelMode={result?.model_mode ?? null} />

      {/* Main content */}
      <main className="relative z-10 max-w-7xl mx-auto px-4 md:px-6 py-8 flex flex-col gap-8">

        {/* Page title */}
        <div className="fade-in">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-mono px-2.5 py-1 rounded-full" style={{ background: 'rgba(14,165,233,0.1)', border: '1px solid rgba(14,165,233,0.2)', color: '#38BDF8', fontFamily: "'JetBrains Mono'" }}>
              v2.1 · SAR Enhanced
            </span>
          </div>
          <h2 className="font-display text-3xl md:text-4xl font-800" style={{ fontWeight: 800, fontFamily: "'Syne'", color: '#E2E8F0', lineHeight: 1.1 }}>
            Satellite Flood<br />
            <span style={{ background: 'linear-gradient(135deg,#0EA5E9,#06B6D4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Intelligence
            </span>
          </h2>
          <p className="mt-3 text-sm max-w-lg" style={{ color: '#475569' }}>
            Upload a satellite or aerial image. FloodSense AI segments flooded regions, scores risk,
            and delivers analytics — in seconds.
          </p>
        </div>

        {/* Action bar */}
        <div className="fade-in-delay">
          <ActionBar
            hasFile={!!file}
            hasResult={!!result}
            isLoading={isLoading}
            onAnalyse={handleAnalyse}
            onReset={handleReset}
            result={result}
          />
        </div>

        {/* Error banner */}
        {error && (
          <div className="fade-in flex items-start gap-3 px-5 py-4 rounded-2xl" style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)' }}>
            <span style={{ fontSize: 18 }}>⚠</span>
            <div>
              <p className="text-sm font-600" style={{ fontWeight: 600, color: '#FCA5A5', fontFamily: "'Syne'" }}>
                Analysis Failed
              </p>
              <p className="text-xs mt-0.5" style={{ color: '#94A3B8' }}>{error}</p>
            </div>
          </div>
        )}

        {/* 2-column grid */}
        <div className="grid lg:grid-cols-2 gap-6 fade-in-delay">
          {/* Left: upload + preview */}
          <UploadPanel
            onFileSelect={handleFileSelect}
            uploadedImage={preview}
            isLoading={isLoading}
          />

          {/* Right: results */}
          <ResultsPanel
            result={result}
            isLoading={isLoading}
          />
        </div>

        {/* Stats dashboard */}
        {(result || isLoading) && (
          <StatsSection result={result} isLoading={isLoading} />
        )}
      </main>
    </div>
  )
}
