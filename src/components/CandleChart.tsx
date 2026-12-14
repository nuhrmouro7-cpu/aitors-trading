import type { Candle } from '../lib/indicators'

/** Gráfico de velas sencillo en SVG para los ejercicios (sin librerías externas). */
export function CandleChart({ candles, lines = [], level, levels = [], volume = false, height = 240, ariaLabel, format = (v: number) => v.toFixed(2) }: {
  candles: Candle[]
  lines?: { values: number[]; color: string; name: string }[]
  level?: { value: number; label: string; color?: string }
  levels?: { value: number; label: string; color: string }[]
  volume?: boolean
  height?: number
  ariaLabel: string
  format?: (v: number) => string
}) {
  const W = 640, L = 8, R = 56, T = 10
  const volH = volume ? 46 : 0
  const H = height, B = 10 + volH
  const all = candles.flatMap(k => [k.h, k.l]).concat(lines.flatMap(l => l.values.filter(Number.isFinite)))
  if (level) all.push(level.value)
  for (const lv of levels) all.push(lv.value)
  let min = Math.min(...all), max = Math.max(...all)
  const pad = (max - min) * 0.06 || 1
  min -= pad; max += pad
  const n = candles.length
  const step = (W - L - R) / Math.max(n, 1)
  const x = (i: number) => L + step * (i + 0.5)
  const y = (v: number) => T + (1 - (v - min) / (max - min)) * (H - T - B)
  const bw = Math.min(46, Math.max(1.5, step * 0.62))
  const vmax = Math.max(...candles.map(k => k.v), 1)
  const ticks = [min + pad, (min + max) / 2, max - pad]
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={ariaLabel} style={{ display: 'block' }}>
      {ticks.map((t, i) => <g key={i}><line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="var(--border)" strokeDasharray="2 4" /><text x={W - R + 6} y={y(t) + 4} fontSize="11" fill="var(--text-3)">{format(t)}</text></g>)}
      {volume && candles.map((k, i) => {
        const h = (k.v / vmax) * (volH - 6)
        return <rect key={'v' + i} x={x(i) - bw / 2} y={H - h - 2} width={bw} height={h} fill={k.c >= k.o ? 'var(--green)' : 'var(--red)'} opacity={0.35} />
      })}
      {candles.map((k, i) => {
        const up = k.c >= k.o
        const col = up ? 'var(--green)' : 'var(--red)'
        const top = y(Math.max(k.o, k.c)), bot = y(Math.min(k.o, k.c))
        return (
          <g key={i}>
            <line x1={x(i)} x2={x(i)} y1={y(k.h)} y2={y(k.l)} stroke={col} strokeWidth={1.2} />
            <rect x={x(i) - bw / 2} y={top} width={bw} height={Math.max(1, bot - top)} fill={col} rx={1} />
          </g>
        )
      })}
      {lines.map(l => {
        const pts = l.values.map((v, i) => Number.isFinite(v) ? `${x(i)},${y(v)}` : null).filter(Boolean).join(' ')
        return <polyline key={l.name} points={pts} fill="none" stroke={l.color} strokeWidth={2} />
      })}
      {levels.map(lv => <g key={lv.label}><line x1={L} x2={W - R} y1={y(lv.value)} y2={y(lv.value)} stroke={lv.color} strokeWidth={1.6} strokeDasharray="6 4" /><text x={L + 4} y={y(lv.value) - 5} fontSize="11" fontWeight="600" fill={lv.color}>{lv.label}</text></g>)}
      {level && <g><line x1={L} x2={W - R} y1={y(level.value)} y2={y(level.value)} stroke={level.color ?? 'var(--amber, #f5b942)'} strokeWidth={1.6} strokeDasharray="6 4" /><text x={L + 4} y={y(level.value) - 5} fontSize="11" fill={level.color ?? 'var(--amber, #f5b942)'}>{level.label}</text></g>}
    </svg>
  )
}
