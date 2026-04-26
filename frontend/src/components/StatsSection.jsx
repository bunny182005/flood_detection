import React from 'react'
import {
  BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine,
} from 'recharts'

/* ── Stat card ──────────────────────────────────────────────────────────── */
function StatCard({ icon, label, value, unit, sub, color = '#0EA5E9' }) {
  return (
    <div className="glass-card rounded-2xl p-5 flex flex-col gap-3 hover-lift" style={{ transition: 'transform 0.2s, box-shadow 0.2s' }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.3)'; }}
      onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}
    >
      <div className="flex items-center justify-between">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${color}18`, border: `1px solid ${color}30` }}>
          <span style={{ fontSize: 16 }}>{icon}</span>
        </div>
        {sub && (
          <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(30,42,69,0.8)', color: '#64748B', fontFamily: "'JetBrains Mono'" }}>
            {sub}
          </span>
        )}
      </div>

      <div>
        <div className="flex items-baseline gap-1">
          <span className="font-display text-2xl font-700" style={{ fontWeight: 700, color: '#E2E8F0', fontFamily: "'Syne'" }}>
            {value}
          </span>
          {unit && <span className="text-sm" style={{ color: '#64748B' }}>{unit}</span>}
        </div>
        <p className="text-xs mt-0.5" style={{ color: '#475569' }}>{label}</p>
      </div>
    </div>
  )
}

/* ── Custom chart tooltip ───────────────────────────────────────────────── */
function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="glass-card px-3 py-2 rounded-xl text-xs" style={{ border: '1px solid rgba(14,165,233,0.3)' }}>
      <p style={{ color: '#94A3B8' }}>{label}</p>
      <p style={{ color: '#0EA5E9', fontFamily: "'JetBrains Mono'", fontWeight: 600 }}>
        {payload[0].value.toFixed(1)}%
      </p>
    </div>
  )
}

/* ── Skeleton version ───────────────────────────────────────────────────── */
function SkeletonStats() {
  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="skeleton rounded-2xl" style={{ height: 110 }} />
        ))}
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <div className="skeleton rounded-2xl" style={{ height: 220 }} />
        <div className="skeleton rounded-2xl" style={{ height: 220 }} />
      </div>
    </div>
  )
}

/* ── Main stats section ─────────────────────────────────────────────────── */
export default function StatsSection({ result, isLoading }) {
  if (isLoading) return <SkeletonStats />

  if (!result) return null

  const { flood_coverage, confidence_score, image_resolution, processing_time_ms, historical_data, flood_probability } = result

  const barData = historical_data?.map(d => ({
    ...d,
    fill: d.month === 'Apr' ? '#0EA5E9' : 'rgba(14,165,233,0.35)',
  })) || []

  const lineData = historical_data?.map((d, i) => ({
    ...d,
    trend: (d.probability * (0.9 + i * 0.05)).toFixed(1),
  })) || []

  return (
    <div className="flex flex-col gap-6 fade-in-late">
      {/* Section header */}
      <div className="flex items-center gap-3">
        <div className="h-px flex-1" style={{ background: 'linear-gradient(90deg, rgba(14,165,233,0.4), transparent)' }} />
        <span className="text-xs font-mono px-3" style={{ color: '#475569', fontFamily: "'JetBrains Mono'" }}>
          ANALYTICS · DETAILED METRICS
        </span>
        <div className="h-px flex-1" style={{ background: 'linear-gradient(270deg, rgba(14,165,233,0.4), transparent)' }} />
      </div>

      {/* Metric cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          icon="🌊"
          label="Flood Coverage"
          value={flood_coverage}
          unit="%"
          sub="area"
          color="#0EA5E9"
        />
        <StatCard
          icon="🎯"
          label="Confidence Score"
          value={confidence_score}
          unit="%"
          sub="model"
          color="#06B6D4"
        />
        <StatCard
          icon="🖼"
          label="Image Resolution"
          value={image_resolution}
          color="#6366F1"
        />
        <StatCard
          icon="⚡"
          label="Processing Time"
          value={processing_time_ms}
          unit="ms"
          sub="inference"
          color="#8B5CF6"
        />
      </div>

      {/* Charts row */}
      <div className="grid md:grid-cols-2 gap-4">
        {/* Historical bar chart */}
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="font-display text-sm font-600" style={{ fontWeight: 600, color: '#CBD5E1', fontFamily: "'Syne'" }}>
                Historical Flood Risk
              </p>
              <p className="text-xs mt-0.5" style={{ color: '#475569' }}>Last 6 months comparison</p>
            </div>
            <span className="text-xs px-2 py-1 rounded-lg font-mono" style={{ background: 'rgba(14,165,233,0.1)', color: '#38BDF8', border: '1px solid rgba(14,165,233,0.2)', fontFamily: "'JetBrains Mono'" }}>
              Bar
            </span>
          </div>

          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={barData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(30,42,69,0.8)" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: '#475569', fontSize: 11, fontFamily: "'JetBrains Mono'" }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fill: '#475569', fontSize: 11, fontFamily: "'JetBrains Mono'" }} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(14,165,233,0.05)' }} />
              <ReferenceLine y={65} stroke="rgba(239,68,68,0.3)" strokeDasharray="4 4" />
              <Bar
                dataKey="probability"
                radius={[4, 4, 0, 0]}
                maxBarSize={32}
              >
                {barData.map((entry, i) => (
                  <rect key={i} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Trend line chart */}
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="font-display text-sm font-600" style={{ fontWeight: 600, color: '#CBD5E1', fontFamily: "'Syne'" }}>
                Probability Trend
              </p>
              <p className="text-xs mt-0.5" style={{ color: '#475569' }}>Risk trajectory over time</p>
            </div>
            <span className="text-xs px-2 py-1 rounded-lg font-mono" style={{ background: 'rgba(6,182,212,0.1)', color: '#22D3EE', border: '1px solid rgba(6,182,212,0.2)', fontFamily: "'JetBrains Mono'" }}>
              Line
            </span>
          </div>

          <ResponsiveContainer width="100%" height={160}>
            <LineChart data={lineData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0EA5E9" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#0EA5E9" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(30,42,69,0.8)" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: '#475569', fontSize: 11, fontFamily: "'JetBrains Mono'" }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fill: '#475569', fontSize: 11, fontFamily: "'JetBrains Mono'" }} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTooltip />} />
              <Line
                type="monotone"
                dataKey="probability"
                stroke="#0EA5E9"
                strokeWidth={2.5}
                dot={{ fill: '#0EA5E9', r: 3, strokeWidth: 0 }}
                activeDot={{ r: 5, fill: '#38BDF8', strokeWidth: 0 }}
              />
              <Line
                type="monotone"
                dataKey="trend"
                stroke="rgba(6,182,212,0.4)"
                strokeWidth={1.5}
                strokeDasharray="5 5"
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>

          <div className="flex items-center gap-4 mt-3">
            <div className="flex items-center gap-1.5">
              <div className="w-4 h-0.5 rounded" style={{ background: '#0EA5E9' }} />
              <span className="text-xs" style={{ color: '#475569' }}>Actual</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-4 border-t border-dashed" style={{ borderColor: 'rgba(6,182,212,0.4)' }} />
              <span className="text-xs" style={{ color: '#475569' }}>Trend</span>
            </div>
          </div>
        </div>
      </div>

      {/* Insight strip */}
      <div className="rounded-2xl px-5 py-4 flex items-start gap-3" style={{ background: flood_probability >= 65 ? 'rgba(239,68,68,0.06)' : flood_probability >= 35 ? 'rgba(245,158,11,0.06)' : 'rgba(16,185,129,0.06)', border: `1px solid ${flood_probability >= 65 ? 'rgba(239,68,68,0.2)' : flood_probability >= 35 ? 'rgba(245,158,11,0.2)' : 'rgba(16,185,129,0.2)'}` }}>
        <span style={{ fontSize: 20 }}>{flood_probability >= 65 ? '🚨' : flood_probability >= 35 ? '⚠️' : '✅'}</span>
        <div>
          <p className="font-display text-sm font-600" style={{ fontWeight: 600, fontFamily: "'Syne'", color: flood_probability >= 65 ? '#FCA5A5' : flood_probability >= 35 ? '#FCD34D' : '#6EE7B7' }}>
            {flood_probability >= 65
              ? 'Immediate Action Recommended'
              : flood_probability >= 35
              ? 'Monitor Closely — Elevated Risk'
              : 'Situation Normal — Low Risk Detected'}
          </p>
          <p className="text-xs mt-1" style={{ color: '#64748B' }}>
            {flood_probability >= 65
              ? `FloodSense detected ${flood_coverage}% area coverage with ${confidence_score}% confidence. Evacuate flood zones and deploy emergency response.`
              : flood_probability >= 35
              ? `Moderate flood signals in ${flood_coverage}% of the scanned area. Activate monitoring and prepare contingency plans.`
              : `Flood coverage at ${flood_coverage}%. Conditions appear stable. Continue routine monitoring.`}
          </p>
        </div>
      </div>
    </div>
  )
}
