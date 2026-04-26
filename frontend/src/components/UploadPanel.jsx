import React, { useCallback, useRef, useState } from 'react'

const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp', 'image/tiff']

function CloudUploadIcon() {
  return (
    <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="24" cy="24" r="24" fill="rgba(14,165,233,0.08)" />
      <path d="M24 16v12m0-12l-4 4m4-4l4 4" stroke="#0EA5E9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M16 30c-2.2-1-4-3.1-4-5.5a6 6 0 0 1 6-6 6 6 0 0 1 5-2.7 8 8 0 0 1 7.9 8.7c1.2.5 2.1 1.7 2.1 3 0 1.9-1.6 3.5-3.5 3.5H16z" stroke="#0EA5E9" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  )
}

export default function UploadPanel({ onFileSelect, uploadedImage, isLoading }) {
  const [isDragging, setIsDragging] = useState(false)
  const inputRef = useRef(null)

  const handleFile = useCallback((file) => {
    if (!file) return
    if (!ACCEPTED.includes(file.type)) {
      alert('Please upload a JPG, PNG, WebP, or TIFF image.')
      return
    }
    onFileSelect(file)
  }, [onFileSelect])

  const onDrop = useCallback((e) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    handleFile(file)
  }, [handleFile])

  const onDragOver = (e) => { e.preventDefault(); setIsDragging(true) }
  const onDragLeave = () => setIsDragging(false)

  return (
    <div className="flex flex-col gap-5">
      {/* Upload zone */}
      <div
        className={`upload-zone rounded-2xl flex flex-col items-center justify-center p-8 min-h-[240px] transition-all ${isDragging ? 'drag-over' : ''}`}
        style={{ background: 'rgba(20,27,45,0.6)' }}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onClick={() => !isLoading && inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED.join(',')}
          className="hidden"
          onChange={e => handleFile(e.target.files[0])}
        />

        <div className="flex flex-col items-center gap-4 pointer-events-none">
          <div style={{ filter: isDragging ? 'drop-shadow(0 0 12px rgba(14,165,233,0.5))' : 'none', transition: 'filter 0.2s' }}>
            <CloudUploadIcon />
          </div>

          <div className="text-center">
            <p className="font-display font-600 text-base" style={{ fontWeight: 600, color: '#CBD5E1', fontFamily: "'Syne'" }}>
              {isDragging ? 'Drop your satellite image here' : 'Drag & drop satellite image'}
            </p>
            <p className="text-sm mt-1" style={{ color: '#475569' }}>
              or <span style={{ color: '#0EA5E9' }}>click to browse</span> · JPG, PNG, WebP, TIFF
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap justify-center">
            {['Aerial Photo', 'Satellite', 'Drone Feed'].map(tag => (
              <span key={tag} className="text-xs px-2.5 py-1 rounded-full font-mono" style={{ background: 'rgba(14,165,233,0.08)', border: '1px solid rgba(14,165,233,0.2)', color: '#38BDF8', fontFamily: "'JetBrains Mono'" }}>
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Preview */}
      {uploadedImage && (
        <div className="glass-card rounded-2xl overflow-hidden fade-in">
          <div className="px-4 py-3 flex items-center justify-between" style={{ borderBottom: '1px solid rgba(30,42,69,0.7)' }}>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full" style={{ background: '#10B981' }} />
              <span className="text-xs font-mono" style={{ color: '#94A3B8', fontFamily: "'JetBrains Mono'" }}>Original Image</span>
            </div>
            <div className="flex gap-1.5">
              {['#FF5F57','#FEBC2E','#28C840'].map(c => (
                <div key={c} className="w-2.5 h-2.5 rounded-full" style={{ background: c }} />
              ))}
            </div>
          </div>

          <div className="relative" style={{ aspectRatio: '4/3', background: '#0A0E1A' }}>
            <img
              src={uploadedImage}
              alt="Uploaded satellite"
              className="w-full h-full object-cover"
              style={{ display: 'block' }}
            />
            {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center" style={{ background: 'rgba(10,14,26,0.7)', backdropFilter: 'blur(4px)' }}>
                <div className="flex flex-col items-center gap-3">
                  <div className="w-10 h-10 rounded-full border-2 border-t-transparent spin" style={{ borderColor: 'rgba(14,165,233,0.3)', borderTopColor: '#0EA5E9' }} />
                  <p className="text-xs font-mono" style={{ color: '#38BDF8', fontFamily: "'JetBrains Mono'" }}>Analysing…</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
