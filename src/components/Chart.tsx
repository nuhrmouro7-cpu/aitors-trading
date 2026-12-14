import { useMemo, useState } from 'react'

// Gráficos SVG ligeros para series no temporales (curvas de capital, rachas, Monte Carlo).
// Los gráficos de velas con datos de mercado llegarán con Lightweight Charts en la fase 5.

export interface Series { name: string; values: number[]; color?: string; width?: number; opacity?: number; dashed?: boolean }

function niceTicks(min: number, max: number, count = 4): number[] {
  if (min === max) { min -= 1; max += 1 }
  const span = max - min
  const step0 = span / count
  const mag = 10 ** Math.floor(Math.log10(step0))
  const step = [1, 2, 2.5, 5, 10].map(m => m * mag).find(s => s >= step0) ?? step0
  const start = Math.ceil(min / step) * step
  const out: number[] = []
  for (let v = start; v <= max + 1e-9; v += step) out.push(+v.toFixed(10))
  return out
}

export function LineChart({ series, height = 220, format = (v: number) => String(Math.round(v)), xLabel, baseline, ariaLabel }: {
  series: Series[]; height?: number; format?: (v: number) => string; xLabel?: string; baseline?: number; ariaLabel: string
}) {
  const W = 640, H = height, L = 64, R = 12, T = 12, B = xLabel ? 34 : 22
  const [hover, setHover] = useState<number | null>(null)
  const { min, max, n } = useMemo(() => {
    let min = Infinity, max = -Infinity, n = 0
    for (const s of series) for (const v of s.values) { if (Number.isFinite(v)) { min = Math.min(min, v); max = Math.max(max, v) } n = Math.max(n, s.values.length) }
    if (baseline !== undefined) { min = Math.min(min, baseline); max = Math.max(max, baseline) }
    if (!Number.isFinite(min)) { min = 0; max = 1 }
    const pad = (max - min) * 0.06 || Math.abs(max) * 0.05 || 1
    return { min: min - pad, max: max + pad, n }
  }, [series, baseline])
  const x = (i: number) => L + (n <= 1 ? 0 : (i / (n - 1)) * (W - L - R))
  const y = (v: number) => T + (1 - (v - min) / (max - min)) * (H - T - B)
  const ticks = niceTicks(min, max)
  const main = series[0]
  return (
    <div className="chart" role="img" aria-label={ariaLabel}>
      <svg viewBox={`0 0 ${W} ${H}`} onMouseLeave={() => setHover(null)} onMouseMove={e => {
        const rect = (e.currentTarget as SVGSVGElement).getBoundingClientRect()
        const px = ((e.clientX - rect.left) / rect.width) * W
        const i = Math.round(((px - L) / (W - L - R)) * (n - 1))
        setHover(i >= 0 && i < n ? i : null)
      }}>
        {ticks.map(t => (
          <g key={t}>
            <line className="gridline" x1={L} x2={W - R} y1={y(t)} y2={y(t)} />
            <text x={L - 8} y={y(t) + 4} textAnchor="end">{format(t)}</text>
          </g>
        ))}
        {baseline !== undefined && <line x1={L} x2={W - R} y1={y(baseline)} y2={y(baseline)} stroke="var(--text-3)" strokeWidth={1} />}
        <line className="axis" x1={L} x2={W - R} y1={H - B} y2={H - B} />
        <text x={L} y={H - B + 15}>0</text>
        <text x={W - R} y={H - B + 15} textAnchor="end">{n - 1}</text>
        {xLabel && <text x={(L + W - R) / 2} y={H - 4} textAnchor="middle">{xLabel}</text>}
        {series.map((s, si) => (
          <polyline key={si} fill="none" stroke={s.color ?? 'var(--green)'} strokeWidth={s.width ?? 2} strokeOpacity={s.opacity ?? 1}
            strokeDasharray={s.dashed ? '5 4' : undefined} strokeLinejoin="round"
            points={s.values.map((v, i) => Number.isFinite(v) ? `${x(i)},${y(v)}` : null).filter(Boolean).join(' ')} />
        ))}
        {hover !== null && main && Number.isFinite(main.values[hover]) && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={T} y2={H - B} stroke="var(--text-3)" strokeDasharray="2 3" />
            <circle cx={x(hover)} cy={y(main.values[hover])} r={4} fill={main.color ?? 'var(--green)'} />
            <rect x={Math.min(x(hover) + 8, W - 150)} y={T} width={140} height={36} rx={6} fill="var(--card-2)" stroke="var(--border)" />
            <text x={Math.min(x(hover) + 16, W - 142)} y={T + 15} style={{ fill: 'var(--text-2)' }}>{xLabel ?? 'Punto'} {hover}</text>
            <text x={Math.min(x(hover) + 16, W - 142)} y={T + 29} style={{ fill: 'var(--text)', fontWeight: 600 }}>{format(main.values[hover])}</text>
          </g>
        )}
      </svg>
    </div>
  )
}

export function BarChart({ data, height = 180, format = (v: number) => String(v), ariaLabel, color = 'var(--blue)' }: {
  data: { label: string; value: number; color?: string }[]; height?: number; format?: (v: number) => string; ariaLabel: string; color?: string
}) {
  const W = 640, H = height, L = 40, R = 8, T = 16, B = 30
  const max = Math.max(1e-9, ...data.map(d => Math.abs(d.value)))
  const hasNeg = data.some(d => d.value < 0)
  const zero = hasNeg ? T + (H - T - B) / 2 : H - B
  const scale = (hasNeg ? (H - T - B) / 2 : H - T - B) / max
  const bw = (W - L - R) / Math.max(1, data.length)
  return (
    <div className="chart" role="img" aria-label={ariaLabel}>
      <svg viewBox={`0 0 ${W} ${H}`}>
        <line className="axis" x1={L} x2={W - R} y1={zero} y2={zero} />
        {data.map((d, i) => {
          const h = Math.abs(d.value) * scale
          const yy = d.value >= 0 ? zero - h : zero
          return (
            <g key={i}>
              <rect x={L + i * bw + bw * 0.18} y={yy} width={bw * 0.64} height={Math.max(h, d.value ? 1 : 0)} rx={3} fill={d.color ?? color}>
                <title>{`${d.label}: ${format(d.value)}`}</title>
              </rect>
              {data.length <= 16 && <text x={L + i * bw + bw / 2} y={H - 10} textAnchor="middle">{d.label}</text>}
              {data.length <= 12 && d.value !== 0 && <text x={L + i * bw + bw / 2} y={d.value >= 0 ? yy - 4 : yy + h + 12} textAnchor="middle" style={{ fill: 'var(--text-2)' }}>{format(d.value)}</text>}
            </g>
          )
        })}
      </svg>
    </div>
  )
}
