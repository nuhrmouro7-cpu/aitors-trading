// Descarga diaria de precios reales (cierre diario) para "Mercados hoy".
// Se ejecuta en GitHub Actions antes de compilar la web. Sin claves ni costes.
// Si una fuente falla, se reutilizan los datos publicados anteriormente para ese activo.
import { mkdir, writeFile } from 'node:fs/promises'

const PREVIOUS = 'https://nuhrmouro7-cpu.github.io/aitors-trading/data/markets.json'
const UA = { 'User-Agent': 'Mozilla/5.0 (compatible; aitors-trading-edu/1.0)', 'Accept': 'application/json' }

export const ASSETS = [
  { id: 'oro', name: 'Oro', kind: 'materia', unit: '$ por onza', yahoo: 'GC=F', note: 'Futuro del oro (contrato más cercano).' },
  { id: 'plata', name: 'Plata', kind: 'materia', unit: '$ por onza', yahoo: 'SI=F', note: 'Futuro de la plata.' },
  { id: 'brent', name: 'Petróleo Brent', kind: 'materia', unit: '$ por barril', yahoo: 'BZ=F', note: 'Futuro del Brent.' },
  { id: 'ibex', name: 'IBEX 35', kind: 'indice', unit: 'puntos', yahoo: '^IBEX', note: 'Índice de la bolsa española.' },
  { id: 'sp500', name: 'S&P 500', kind: 'indice', unit: 'puntos', yahoo: '^GSPC', note: '500 grandes empresas de EE. UU.' },
  { id: 'nasdaq', name: 'Nasdaq 100', kind: 'indice', unit: 'puntos', yahoo: '^NDX', note: '100 grandes empresas tecnológicas y no financieras de EE. UU.' },
  { id: 'dax', name: 'DAX', kind: 'indice', unit: 'puntos', yahoo: '^GDAXI', note: 'Índice de la bolsa alemana.' },
  { id: 'eurusd', name: 'Euro / Dólar', kind: 'divisa', unit: '$ por euro', yahoo: 'EURUSD=X', frankfurter: true, note: 'Cuántos dólares cuesta un euro.' },
  { id: 'bitcoin', name: 'Bitcoin', kind: 'cripto', unit: '$', yahoo: 'BTC-USD', binance: 'BTCUSDT', note: 'La criptomoneda más grande.' },
  { id: 'ethereum', name: 'Ethereum', kind: 'cripto', unit: '$', yahoo: 'ETH-USD', binance: 'ETHUSDT', note: 'La segunda criptomoneda por tamaño.' },
]

async function getJSON(url, tries = 3) {
  let last
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(20000) })
      if (!r.ok) throw new Error(`HTTP ${r.status}`)
      return await r.json()
    } catch (e) { last = e; await new Promise(res => setTimeout(res, 1500 * (i + 1))) }
  }
  throw last
}

const day = ts => new Date(ts).toISOString().slice(0, 10)
const round = v => Math.round(v * 1e6) / 1e6

async function fromYahoo(sym) {
  for (const host of ['query1', 'query2']) {
    try {
      const j = await getJSON(`https://${host}.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?range=2y&interval=1d`)
      const res = j.chart?.result?.[0]
      const q = res?.indicators?.quote?.[0]
      if (!res || !q) throw new Error('respuesta vacía')
      const out = []
      res.timestamp.forEach((t, i) => {
        const o = q.open[i], h = q.high[i], l = q.low[i], c = q.close[i]
        if ([o, h, l, c].every(v => typeof v === 'number' && Number.isFinite(v))) out.push([day(t * 1000), round(o), round(h), round(l), round(c), Math.round(q.volume?.[i] ?? 0)])
      })
      if (out.length < 100) throw new Error('pocos datos')
      return { candles: out, source: 'Yahoo Finance (cierre diario)' }
    } catch (e) { console.warn(`  ${host} ${sym}: ${e.message}`) }
  }
  throw new Error('Yahoo no disponible')
}

async function fromBinance(pair) {
  const j = await getJSON(`https://data-api.binance.vision/api/v3/klines?symbol=${pair}&interval=1d&limit=730`)
  const out = j.map(k => [day(k[0]), +k[1], +k[2], +k[3], +k[4], Math.round(+k[5])])
  return { candles: out, source: 'Binance (par contra USDT, cierre diario UTC)' }
}

async function fromFrankfurter() {
  const end = new Date(), start = new Date(Date.now() - 730 * 864e5)
  const j = await getJSON(`https://api.frankfurter.app/${day(start)}..${day(end)}?from=EUR&to=USD`)
  const out = Object.entries(j.rates).map(([d, r]) => [d, r.USD, r.USD, r.USD, r.USD, 0])
  return { candles: out, source: 'Banco Central Europeo vía Frankfurter (cambio de referencia diario)' }
}

async function main() {
  let previous = {}
  try { const p = await getJSON(PREVIOUS, 1); for (const a of p.assets ?? []) previous[a.id] = a } catch { console.warn('Sin datos anteriores publicados.') }
  const assets = []
  for (const a of ASSETS) {
    const { yahoo, binance, frankfurter, ...meta } = a
    let got = null
    try { got = await fromYahoo(yahoo) } catch {
      try { if (binance) got = await fromBinance(binance); else if (frankfurter) got = await fromFrankfurter() } catch (e) { console.warn(`  alternativa ${a.id}: ${e.message}`) }
    }
    if (got) { assets.push({ ...meta, ...got, stale: false }); console.log(`✓ ${a.id}: ${got.candles.length} días hasta ${got.candles.at(-1)[0]} (${got.source})`) }
    else if (previous[a.id]) { assets.push({ ...previous[a.id], stale: true }); console.log(`~ ${a.id}: se mantienen los datos anteriores`) }
    else console.log(`✗ ${a.id}: sin datos`)
  }
  await mkdir('public/data', { recursive: true })
  await writeFile('public/data/markets.json', JSON.stringify({ updatedAt: new Date().toISOString(), assets }))
  console.log(`Guardados ${assets.length} activos.`)
}

main().catch(e => { console.error(e); process.exitCode = 0 })
