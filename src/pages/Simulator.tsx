import { useEffect, useMemo, useState } from 'react'
import { PageHead, Tabs, Empty, toast, confirmDialog } from '../components/ui'
import { Icon } from '../components/Icon'
import { CandleChart } from '../components/CandleChart'
import { getState, setState, useStore } from '../lib/store'
import { href, navigate } from '../lib/router'
import { usePageContext } from '../lib/pageContext'
import { useMarkets } from '../lib/marketData'
import { eur, eurSigned, num, uid, dayKey } from '../lib/format'
import { atr, sma } from '../lib/indicators'
import { toCandles, type MarketAsset, type MarketFile } from '../lib/marketStats'
import {
  balanceOf, closeTrade, eurPerUnit, explainResult, feesEur, grossEur, resolveExit, sizeFor, validPlan,
  type DatedCandle, type Side,
} from '../lib/sim'
import type { Emotion, JournalEntry, SimTrade } from '../lib/types'
import { EMOJI, fmtDate, fmtPrice } from './MarketsToday'
import { EMOTIONS } from './Psychology'

/**
 * Simulador de la cuenta de práctica con precios reales (0.7.0).
 * - "Practicar con el pasado": vela a vela sobre datos reales antiguos, sin ver el futuro.
 * - "Con el precio de hoy": operaciones que se resuelven solas con el cierre de cada día.
 * Nunca toca dinero real ni se conecta a ningún bróker.
 */

type Tab = 'pasado' | 'hoy' | 'historial'
const TABS: { id: Tab; label: string }[] = [
  { id: 'pasado', label: 'Practicar con el pasado' },
  { id: 'hoy', label: 'Con el precio de hoy' },
  { id: 'historial', label: 'Mis resultados' },
]
const EMO_LABEL: Record<Emotion, string> = { calma: 'Calma', confianza: 'Confianza', ilusion: 'Ilusión', aburrimiento: 'Aburrimiento', ansiedad: 'Ansiedad', miedo: 'Miedo', frustracion: 'Frustración', euforia: 'Euforia', impaciencia: 'Impaciencia', 'ganas de recuperar': 'Ganas de recuperar', cansancio: 'Cansancio' }
const KIND_LABEL: Record<string, string> = { indice: 'Índices', materia: 'Materias primas', divisa: 'Divisas', cripto: 'Criptomonedas' }

const dated = (a: MarketAsset): DatedCandle[] => toCandles(a).map((k, i) => ({ ...k, date: a.candles[i][0] }))
const lastEurUsd = (d: MarketFile) => { const e = d.assets.find(a => a.id === 'eurusd'); return e ? e.candles[e.candles.length - 1][4] : undefined }
const eurUsdAt = (d: MarketFile, date: string) => {
  const e = d.assets.find(a => a.id === 'eurusd'); if (!e) return undefined
  let v: number | undefined
  for (const k of e.candles) { if (k[0] > date) break; v = k[4] }
  return v ?? e.candles[0]?.[4]
}

function useBalance() {
  const initial = useStore(s => s.account.initialCapital)
  const trades = useStore(s => s.account.trades)
  return balanceOf(initial, trades)
}

export function SimulatorPage({ tab }: { tab?: string }) {
  usePageContext({ section: 'Simulador' })
  const t: Tab = tab === 'hoy' || tab === 'historial' ? tab : 'pasado'
  const data = useMarkets()
  const balance = useBalance()
  const initial = useStore(s => s.account.initialCapital)
  return (
    <div>
      <PageHead eyebrow="Practicar" title="Simulador">
        Opera con precios reales y dinero de mentira. Aquí se aprende a seguir un plan: siempre con stop y arriesgando poco.
      </PageHead>
      <div className="row between mb" style={{ flexWrap: 'wrap', gap: 10 }}>
        <Tabs tabs={TABS} value={t} onChange={v => navigate(v === 'pasado' ? '/simulador' : `/simulador/${v}`)} />
        <div className="card" style={{ padding: '8px 14px' }}>
          <span className="xs muted">Saldo de tu cuenta de práctica</span>{' '}
          <b className="num" style={{ fontSize: '1.15rem' }}>{eur(balance, 0)}</b>{' '}
          <span className={'small num ' + (balance >= initial ? 'pos' : 'neg')}>({eurSigned(balance - initial, 0)})</span>
        </div>
      </div>
      {data === undefined && <div className="card">Cargando precios…</div>}
      {data === null && <div className="callout warn"><p>Los precios todavía no están disponibles. Se descargan solos cada día; vuelve en un rato.</p></div>}
      {data && t === 'pasado' && <ReplayGame data={data} />}
      {data && t === 'hoy' && <TodayTrades data={data} />}
      {t === 'historial' && <History />}
    </div>
  )
}

/* ---------- Boleto de orden (común a los dos modos) ---------- */

interface Ticket { side: Side; stop: number; target: number; qty: number; riskEur: number; fees: number; note: string }

function OrderTicket({ asset, price, atrNow, eurPer, onOpen, entryText }: {
  asset: MarketAsset; price: number; atrNow: number; eurPer: number; entryText: string
  onOpen: (t: Ticket) => void
}) {
  const balance = useBalance()
  const planRisk = useStore(s => s.psychology.plan.riskPerTradePct)
  const [side, setSide] = useState<Side | null>(null)
  const [stopAtr, setStopAtr] = useState(2)
  const [ratio, setRatio] = useState(2)
  const [risk, setRisk] = useState(Math.min(2, planRisk || 1))
  const [note, setNote] = useState('')
  if (!side) {
    return (
      <div className="card stack">
        <h3 style={{ margin: 0 }}>¿Qué crees que hará {asset.name}?</h3>
        <p className="small muted" style={{ margin: 0 }}>{entryText} No hace falta operar siempre: esperar también es una decisión.</p>
        <div className="grid g2">
          <button className="btn sim-up" onClick={() => setSide('long')}>📈 Comprar<span className="xs">Creo que subirá</span></button>
          <button className="btn sim-down" onClick={() => setSide('short')}>📉 Vender<span className="xs">Creo que bajará</span></button>
        </div>
        <p className="xs muted" style={{ margin: 0 }}>«Vender» sin tenerlo se llama ir en corto: ganas si el precio baja y pierdes si sube.</p>
      </div>
    )
  }
  const dist = stopAtr * atrNow
  const stop = side === 'long' ? price - dist : price + dist
  const target = side === 'long' ? price + dist * ratio : price - dist * ratio
  const riskEur = balance * risk / 100
  const qty = sizeFor(riskEur, price, stop, eurPer)
  const fees = feesEur(asset.kind, qty, price, eurPer)
  const win = grossEur(side, qty, price, target, eurPer) - fees
  const err = validPlan(side, price, stop, target)
  return (
    <div className="card stack">
      <div className="row between"><h3 style={{ margin: 0 }}>{side === 'long' ? '📈 Comprar' : '📉 Vender'} {asset.name}</h3><button className="btn sm ghost" onClick={() => setSide(null)}>Cambiar</button></div>
      <label className="field"><span>🛑 <b>Stop</b> (dónde aceptas que te has equivocado): {num(stopAtr, 1)} veces su movimiento diario → <b className="num">{fmtPrice(asset, stop)}</b></span>
        <input type="range" min={1} max={3} step={0.5} value={stopAtr} onChange={e => setStopAtr(Number(e.target.value))} /></label>
      <label className="field"><span>🎯 <b>Objetivo</b>: ganar {num(ratio, 1)} veces lo que arriesgas → <b className="num">{fmtPrice(asset, target)}</b></span>
        <input type="range" min={1} max={3} step={0.5} value={ratio} onChange={e => setRatio(Number(e.target.value))} /></label>
      <label className="field"><span>💶 <b>Riesgo</b>: {num(risk, 2)} % de tu cuenta ({eur(riskEur, 0)})</span>
        <input type="range" min={0.25} max={2} step={0.25} value={risk} onChange={e => setRisk(Number(e.target.value))} /></label>
      {risk > (planRisk || 1) && <p className="small" style={{ color: 'var(--amber)', margin: 0 }}>⚠️ Es más de lo que dice tu plan ({num(planRisk || 1, 2)} %).</p>}
      <div className="grid g3 sim-sum">
        <div><div className="xs muted">Si sale mal</div><b className="num neg">−{eur(riskEur + fees, 0)}</b></div>
        <div><div className="xs muted">Si sale bien</div><b className="num pos">+{eur(Math.max(0, win), 0)}</b></div>
        <div><div className="xs muted">Cantidad</div><b className="num">{num(qty, qty < 10 ? 3 : 1)}</b> <span className="xs muted">uds.</span></div>
      </div>
      <label className="field">¿Por qué entras? (una frase)<input value={note} onChange={e => setNote(e.target.value)} placeholder="Ej.: lleva semanas subiendo y ha rebotado en su media" /></label>
      {err && <p className="small neg" style={{ margin: 0 }}>{err}</p>}
      <button className="btn primary" disabled={!!err || !(qty > 0)} onClick={() => { onOpen({ side, stop, target, qty, riskEur, fees, note: note.trim() }); setSide(null); setNote('') }}>
        <Icon name="check" /> Abrir operación
      </button>
      <p className="xs muted" style={{ margin: 0 }}>Incluye un coste aproximado de {eur(fees, 2)} (diferencial y comisión). Precios en {asset.unit}{eurPer !== 1 ? ', convertidos a euros' : ''}.</p>
    </div>
  )
}

function newTrade(asset: MarketAsset, t: Ticket, entry: number, entryDate: string, eurPer: number, mode: 'pasado' | 'hoy'): SimTrade {
  return {
    id: uid('sim-'), symbol: asset.name, assetId: asset.id, kind: asset.kind, side: t.side, qty: t.qty, entry, stop: t.stop, target: t.target,
    riskEur: t.riskEur, fees: t.fees, eurPerUnit: eurPer, openedAt: new Date().toISOString(), entryDate, mode, note: t.note || undefined,
  }
}

function saveClosed(t: SimTrade) {
  setState(s => ({ ...s, account: { ...s.account, trades: [...s.account.trades.filter(x => x.id !== t.id), t] } }))
}

/* ---------- Modo 1: practicar con el pasado ---------- */

interface Game { assetId: string; start: number; cursor: number; tradeId: string | null; lastClosed: string | null }

function ReplayGame({ data }: { data: MarketFile }) {
  const [game, setGame] = useState<Game | null>(null)
  const [choice, setChoice] = useState('azar')
  const trades = useStore(s => s.account.trades)

  const start = () => {
    const pool = data.assets.filter(a => a.candles.length > 330)
    const a = choice === 'azar' ? pool[Math.floor(Math.random() * pool.length)] : pool.find(x => x.id === choice) ?? pool[0]
    const s = 260 + Math.floor(Math.random() * (a.candles.length - 260 - 61))
    setGame({ assetId: a.id, start: s, cursor: s, tradeId: null, lastClosed: null })
  }

  if (!game) {
    return (
      <div className="grid g2">
        <div className="card stack">
          <h3 style={{ margin: 0 }}>🎮 Partida nueva</h3>
          <p className="small" style={{ margin: 0 }}>Te enseño un gráfico real de un día del pasado <b>sin decirte la fecha</b>. Tú decides si comprar, vender o esperar, y avanzas día a día viendo qué pasó de verdad. Como un vídeo que vas pasando.</p>
          <label className="field">Mercado<select value={choice} onChange={e => setChoice(e.target.value)}>
            <option value="azar">🎲 Al azar</option>
            {data.assets.map(a => <option key={a.id} value={a.id}>{EMOJI[a.id]} {a.name}</option>)}
          </select></label>
          <button className="btn primary" onClick={start}><Icon name="play" /> Empezar</button>
        </div>
        <div className="card stack">
          <h3 style={{ margin: 0 }}>Las reglas</h3>
          <ol className="small" style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 6 }}>
            <li>Toda operación lleva <b>stop</b>: el precio donde aceptas que te has equivocado.</li>
            <li>Arriesgas un porcentaje pequeño de tu cuenta, casi siempre el 1 %.</li>
            <li>Lo que cuenta es seguir el plan, no acertar una vez.</li>
            <li>Al terminar cada operación, apunta en el diario cómo te sentiste.</li>
          </ol>
        </div>
      </div>
    )
  }

  const asset = data.assets.find(a => a.id === game.assetId)!
  const all = dated(asset)
  const cur = all[game.cursor]
  const end = game.cursor >= all.length - 1
  const trade = game.tradeId ? trades.find(x => x.id === game.tradeId) ?? null : null
  const closed = game.lastClosed ? trades.find(x => x.id === game.lastClosed) ?? null : null
  const atrNow = atr(all.slice(0, game.cursor + 1), 14).at(-1) ?? 0
  const eurPer = eurPerUnit(asset.id, eurUsdAt(data, cur.date))
  const from = Math.max(0, game.cursor - 100)
  const view = all.slice(from, game.cursor + 1)
  const ma = sma(all.slice(0, game.cursor + 1).map(k => k.c), 50).slice(from)
  const days = game.cursor - game.start

  const advance = (n: number) => {
    let cursor = game.cursor
    let t = trade
    let lastClosed = game.lastClosed
    for (let i = 0; i < n && cursor < all.length - 1; i++) {
      cursor++
      if (t && t.stop !== undefined && t.target !== undefined) {
        const ex = resolveExit(t.side, t.stop, t.target, [all[cursor]])
        if (ex) { const c = closeTrade(t, ex.price, ex.date, ex.reason); saveClosed(c); lastClosed = c.id; t = null; break }
      }
    }
    setGame({ ...game, cursor, tradeId: t ? t.id : null, lastClosed })
  }
  const closeNow = () => {
    if (!trade) return
    const c = closeTrade(trade, cur.c, cur.date, 'manual'); saveClosed(c)
    setGame({ ...game, tradeId: null, lastClosed: c.id })
  }
  const open = (t: Ticket) => {
    const tr = newTrade(asset, t, cur.c, cur.date, eurPer, 'pasado')
    setState(s => ({ ...s, account: { ...s.account, trades: [...s.account.trades, tr] } }))
    setGame({ ...game, tradeId: tr.id, lastClosed: null })
  }
  const levels = trade ? [
    { value: trade.entry, label: 'Entrada', color: 'var(--text-2)' },
    { value: trade.stop!, label: 'Stop', color: 'var(--red)' },
    { value: trade.target!, label: 'Objetivo', color: 'var(--green)' },
  ] : []
  const open$ = trade ? grossEur(trade.side, trade.qty, trade.entry, cur.c, trade.eurPerUnit ?? 1) - trade.fees : 0

  return (
    <div className="stack">
      <div className="card">
        <div className="card-head">
          <h3>{EMOJI[asset.id]} {asset.name} · día {days + 1} de la partida</h3>
          <div className="row">
            <span className="small muted">Cierre: <b className="num">{fmtPrice(asset, cur.c)}</b></span>
            <button className="btn sm ghost" onClick={async () => { if (!trade || await confirmDialog({ title: '¿Terminar la partida?', body: 'La operación abierta se cerrará al precio de ahora.' })) { if (trade) closeNow(); setGame(null) } }}>Terminar</button>
          </div>
        </div>
        <CandleChart candles={view} lines={[{ name: 'Media 50', values: ma, color: 'var(--amber)' }]} levels={levels} height={300} ariaLabel={`Velas de ${asset.name}`} format={v => fmtPrice(asset, v)} />
        <div className="row mt-s" style={{ flexWrap: 'wrap', gap: 8 }}>
          <button className="btn primary" disabled={end} onClick={() => advance(1)}>Siguiente día ▶</button>
          <button className="btn" disabled={end} onClick={() => advance(5)}>Avanzar una semana ⏩</button>
          {trade && <button className="btn" disabled={end} onClick={() => advance(250)}>Hasta que se cierre ⏭</button>}
          {trade && <button className="btn ghost" onClick={closeNow}>Cerrar ahora</button>}
          <span className="xs muted"><span style={{ color: 'var(--amber)' }}>━</span> media de 50 días</span>
        </div>
      </div>

      {trade && (
        <div className="card row between" style={{ flexWrap: 'wrap', gap: 10 }}>
          <span>Operación abierta: <b>{trade.side === 'long' ? '📈 comprado' : '📉 vendido'}</b> a {fmtPrice(asset, trade.entry)}. Stop {fmtPrice(asset, trade.stop!)} · objetivo {fmtPrice(asset, trade.target!)}.</span>
          <b className={'num ' + (open$ >= 0 ? 'pos' : 'neg')} style={{ fontSize: '1.2rem' }}>{eurSigned(open$, 0)}</b>
        </div>
      )}
      {closed && <ResultCard t={closed} />}
      {!trade && !end && <OrderTicket key={game.cursor} asset={asset} price={cur.c} atrNow={atrNow} eurPer={eurPer} entryText="Entras al precio de cierre de hoy." onOpen={open} />}
      {end && (
        <div className="callout"><p style={{ margin: 0 }}><b>Fin de la partida.</b> Era {asset.name} entre el {fmtDate(all[game.start].date)} y el {fmtDate(cur.date)}. <button className="btn sm primary" onClick={() => setGame(null)}>Partida nueva</button></p></div>
      )}
      {!end && days > 0 && !trade && <p className="xs muted">Pista: si no lo ves claro, avanza sin operar. Esperar también es operar bien.</p>}
    </div>
  )
}

/* ---------- Resultado + diario ---------- */

function ResultCard({ t }: { t: SimTrade }) {
  const [emo, setEmo] = useState<Emotion | ''>('')
  const journaled = useStore(s => s.account.trades.find(x => x.id === t.id)?.journaled)
  const good = (t.pnl ?? 0) >= 0
  return (
    <div className="card stack" style={{ borderColor: good ? 'var(--green)' : 'var(--red)' }}>
      <div className="row between"><h3 style={{ margin: 0 }}>{t.exitReason === 'stop' ? '🛑 Saltó el stop' : t.exitReason === 'objetivo' ? '🎯 Objetivo alcanzado' : '✋ Cerrada a mano'}</h3>
        <b className={'num ' + (good ? 'pos' : 'neg')} style={{ fontSize: '1.4rem' }}>{eurSigned(t.pnl ?? 0, 0)} <span className="small">({t.r !== undefined ? `${t.r >= 0 ? '+' : '−'}${num(Math.abs(t.r), 1)} R` : ''})</span></b></div>
      <p style={{ margin: 0 }}>{explainResult(t)}</p>
      {!journaled ? <>
        <div className="small"><b>¿Cómo te has sentido?</b></div>
        <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>{EMOTIONS.map(m => <button key={m} className="chip" aria-pressed={emo === m} onClick={() => setEmo(m)}>{EMO_LABEL[m]}</button>)}</div>
        <div><button className="btn" onClick={() => { toJournal(t, emo); toast('Guardada en tu diario') }}><Icon name="journal" /> Guardar en el diario</button></div>
      </> : <p className="small muted" style={{ margin: 0 }}>✓ Guardada en tu <a href={href('/diario')}>diario</a>.</p>}
      <p className="xs muted" style={{ margin: 0 }}>R = cuántas veces lo que arriesgabas. +2 R es ganar el doble de lo arriesgado; −1 R es perder justo lo previsto.</p>
    </div>
  )
}

function toJournal(t: SimTrade, emotion: Emotion | '') {
  const now = new Date().toISOString()
  const e: JournalEntry = {
    id: uid('j-'), date: dayKey(), asset: t.symbol, market: KIND_LABEL[t.kind ?? ''] ?? 'Otro', timeframe: 'Diario', strategy: 'Simulador',
    side: t.side, hypothesis: t.note ?? '', entryReason: t.note ?? '',
    exitReason: t.exitReason === 'stop' ? 'Saltó el stop' : t.exitReason === 'objetivo' ? 'Llegó al objetivo' : 'Cerrada a mano',
    result: Math.round((t.pnl ?? 0) * 100) / 100, risk: Math.round((t.riskEur ?? 0) * 100) / 100, fees: Math.round(t.fees * 100) / 100,
    emotion, errors: [], followedPlan: t.exitReason !== 'manual', reflection: '', learning: '',
    tags: ['simulador', t.mode === 'hoy' ? 'precio de hoy' : 'pasado'], images: [], createdAt: now, updatedAt: now,
  }
  setState(s => ({ ...s, journal: [e, ...s.journal], account: { ...s.account, trades: s.account.trades.map(x => x.id === t.id ? { ...x, journaled: true } : x) } }))
}

/* ---------- Modo 2: con el precio de hoy ---------- */

function TodayTrades({ data }: { data: MarketFile }) {
  const trades = useStore(s => s.account.trades)
  const [choice, setChoice] = useState(data.assets[0]?.id ?? '')
  const open = trades.filter(t => t.mode === 'hoy' && t.exit === undefined)
  const recent = trades.filter(t => t.mode === 'hoy' && t.exit !== undefined).slice(-3).reverse()

  // Al entrar, se resuelven solas las operaciones cuyo stop u objetivo se tocó en días posteriores.
  useEffect(() => {
    const st = getState()
    for (const t of st.account.trades) {
      if (t.mode !== 'hoy' || t.exit !== undefined || !t.assetId || t.stop === undefined || t.target === undefined) continue
      const a = data.assets.find(x => x.id === t.assetId); if (!a) continue
      const after = dated(a).filter(k => k.date > (t.entryDate ?? ''))
      const ex = resolveExit(t.side, t.stop, t.target, after)
      if (ex) saveClosed(closeTrade(t, ex.price, ex.date, ex.reason))
    }
  }, [data])

  const asset = data.assets.find(a => a.id === choice) ?? data.assets[0]
  const all = useMemo(() => dated(asset), [asset])
  const last = all[all.length - 1]
  const atrNow = atr(all, 14).at(-1) ?? 0
  const eurPer = eurPerUnit(asset.id, lastEurUsd(data))
  const already = open.some(t => t.assetId === asset.id)

  return (
    <div className="stack">
      <div className="callout small"><p style={{ margin: 0 }}>Aquí operas con el <b>último precio real</b> ({fmtDate(last.date)}). Los precios se actualizan una vez al día, al cierre, así que esto va despacio: abres hoy y vuelves en los próximos días para ver qué ha pasado. Si el precio toca tu stop o tu objetivo, la operación se cierra sola.</p></div>
      {open.length > 0 && (
        <div className="card stack">
          <h3 style={{ margin: 0 }}>Operaciones abiertas</h3>
          {open.map(t => {
            const a = data.assets.find(x => x.id === t.assetId)
            if (!a) return null
            const lc = a.candles[a.candles.length - 1]
            const p = grossEur(t.side, t.qty, t.entry, lc[4], t.eurPerUnit ?? 1) - t.fees
            return (
              <div key={t.id} className="row between sim-open" style={{ flexWrap: 'wrap', gap: 8 }}>
                <span>{EMOJI[a.id]} <b>{a.name}</b> {t.side === 'long' ? '📈 comprado' : '📉 vendido'} a {fmtPrice(a, t.entry)} el {fmtDate(t.entryDate ?? '')}. <span className="xs muted">Stop {fmtPrice(a, t.stop!)} · objetivo {fmtPrice(a, t.target!)} · ahora {fmtPrice(a, lc[4])}</span></span>
                <span className="row" style={{ gap: 8 }}><b className={'num ' + (p >= 0 ? 'pos' : 'neg')}>{eurSigned(p, 0)}</b>
                  <button className="btn sm ghost" onClick={async () => { if (await confirmDialog({ title: 'Cerrar operación', body: `Se cerrará al último precio (${fmtPrice(a, lc[4])}).` })) saveClosed(closeTrade(t, lc[4], lc[0], 'manual')) }}>Cerrar</button></span>
              </div>
            )
          })}
        </div>
      )}
      {recent.map(t => <ResultCard key={t.id} t={t} />)}
      <div className="grid g2">
        <div className="card stack">
          <label className="field">Mercado<select value={asset.id} onChange={e => setChoice(e.target.value)}>
            {data.assets.map(a => <option key={a.id} value={a.id}>{EMOJI[a.id]} {a.name}</option>)}
          </select></label>
          <CandleChart candles={all.slice(-90)} lines={[{ name: 'Media 50', values: sma(all.map(k => k.c), 50).slice(-90), color: 'var(--amber)' }]} height={220} ariaLabel={`Velas de ${asset.name}`} format={v => fmtPrice(asset, v)} />
          <p className="xs muted" style={{ margin: 0 }}>Últimos 3 meses. ¿Quieres verlo explicado? <a href={href(`/mercados-hoy/${asset.id}`)}>Ficha de {asset.name}</a>.</p>
        </div>
        {already
          ? <Empty icon="check" title="Ya tienes una operación abierta aquí">Una a la vez por mercado: así es más fácil seguirla.</Empty>
          : <OrderTicket key={asset.id} asset={asset} price={last.c} atrNow={atrNow} eurPer={eurPer} entryText={`Entras al último cierre: ${fmtPrice(asset, last.c)}.`} onOpen={t => {
            const tr = newTrade(asset, t, last.c, last.date, eurPer, 'hoy')
            setState(s => ({ ...s, account: { ...s.account, trades: [...s.account.trades, tr] } }))
            toast('Operación abierta. Vuelve mañana para ver cómo va.')
          }} />}
      </div>
    </div>
  )
}

/* ---------- Historial ---------- */

function History() {
  const trades = useStore(s => s.account.trades)
  const closed = trades.filter(t => t.exit !== undefined && t.pnl !== undefined).slice().reverse()
  if (closed.length === 0) return <Empty icon="play" title="Todavía no hay operaciones" action={<a className="btn sm primary" href={href('/simulador')}>Jugar una partida</a>}>Cuando cierres tu primera operación del simulador, aparecerá aquí.</Empty>
  const rs = closed.map(t => t.r ?? 0)
  const wins = rs.filter(r => r > 0).length
  const avg = rs.reduce((a, b) => a + b, 0) / rs.length
  const plan = closed.filter(t => t.exitReason !== 'manual').length
  return (
    <div className="stack">
      <div className="grid g4">
        <div className="card"><div className="xs muted">Operaciones</div><b className="num" style={{ fontSize: '1.4rem' }}>{closed.length}</b></div>
        <div className="card"><div className="xs muted">Ganadoras</div><b className="num" style={{ fontSize: '1.4rem' }}>{num(wins / closed.length * 100, 0)} %</b></div>
        <div className="card"><div className="xs muted">Media por operación</div><b className={'num ' + (avg >= 0 ? 'pos' : 'neg')} style={{ fontSize: '1.4rem' }}>{avg >= 0 ? '+' : '−'}{num(Math.abs(avg), 2)} R</b></div>
        <div className="card"><div className="xs muted">Cerradas por el plan</div><b className="num" style={{ fontSize: '1.4rem' }}>{num(plan / closed.length * 100, 0)} %</b></div>
      </div>
      <div><button className="btn ghost sm" onClick={async () => { if (await confirmDialog({ title: 'Empezar de cero', body: 'Se borran todas las operaciones del simulador y tu cuenta de práctica vuelve al saldo inicial. El diario no se toca.', confirm: 'Borrar todo', danger: true, typed: 'BORRAR' })) { setState(s => ({ ...s, account: { ...s.account, trades: [] } })); toast('Cuenta de práctica reiniciada') } }}><Icon name="trash" /> Empezar la cuenta de práctica de cero</button></div>
      {closed.length < 30 && <p className="small muted" style={{ margin: 0 }}>Con menos de 30 operaciones estos números todavía dicen poco: es normal que cambien mucho.</p>}
      <div className="table-wrap">
        <table>
          <thead><tr><th>Mercado</th><th>Tipo</th><th>Modo</th><th>Salida</th><th className="num">Resultado</th><th className="num">R</th><th></th><th></th></tr></thead>
          <tbody>{closed.map(t => (
            <tr key={t.id}>
              <td>{EMOJI[t.assetId ?? ''] ?? ''} {t.symbol}</td>
              <td>{t.side === 'long' ? 'Compra' : 'Venta'}</td>
              <td className="small muted">{t.mode === 'hoy' ? 'Precio de hoy' : 'Pasado'}</td>
              <td className="small">{t.exitReason === 'stop' ? '🛑 Stop' : t.exitReason === 'objetivo' ? '🎯 Objetivo' : '✋ A mano'}</td>
              <td className={'num ' + ((t.pnl ?? 0) >= 0 ? 'pos' : 'neg')}>{eurSigned(t.pnl ?? 0, 0)}</td>
              <td className="num">{t.r !== undefined ? num(t.r, 2) : '—'}</td>
              <td>{t.journaled ? <span className="xs muted">En diario</span> : <button className="btn sm ghost" onClick={() => { toJournal(t, ''); toast('Guardada en tu diario') }}>Al diario</button>}</td>
              <td><button className="btn ghost sm icon-btn" aria-label="Borrar operación" title="Borrar operación" onClick={async () => { if (await confirmDialog({ title: 'Borrar operación', body: 'Se borra del simulador y tu saldo vuelve a como estaba sin ella. Lo que guardaste en el diario se queda allí (lo puedes borrar en el diario).', confirm: 'Borrar', danger: true })) { setState(s => ({ ...s, account: { ...s.account, trades: s.account.trades.filter(x => x.id !== t.id) } })); toast('Operación borrada') } }}><Icon name="trash" /></button></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  )
}
