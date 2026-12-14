import type { ReactNode } from 'react'

// Renderizador Markdown mínimo y seguro (sin HTML): títulos, listas, tareas, código, negrita, enlaces http(s).
function inline(text: string, key: string): ReactNode[] {
  const out: ReactNode[] = []
  const re = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\((https?:\/\/[^)\s]+)\))/g
  let last = 0, m: RegExpExecArray | null, i = 0
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index))
    const t = m[0]
    if (t.startsWith('**')) out.push(<b key={key + i}>{t.slice(2, -2)}</b>)
    else if (t.startsWith('`')) out.push(<code key={key + i}>{t.slice(1, -1)}</code>)
    else { const label = t.slice(1, t.indexOf('](')); out.push(<a key={key + i} href={m[2]} target="_blank" rel="noopener noreferrer">{label}</a>) }
    last = m.index + t.length; i++
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

export function Markdown({ text, onToggleTask }: { text: string; onToggleTask?: (line: number) => void }) {
  const lines = text.split('\n')
  const blocks: ReactNode[] = []
  let i = 0
  while (i < lines.length) {
    const l = lines[i]
    if (l.startsWith('```')) {
      const buf: string[] = []; i++
      while (i < lines.length && !lines[i].startsWith('```')) buf.push(lines[i++])
      i++
      blocks.push(<pre key={i} style={{ background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 8, padding: 10, overflowX: 'auto' }}><code>{buf.join('\n')}</code></pre>)
      continue
    }
    const h = /^(#{1,3})\s+(.*)/.exec(l)
    if (h) { const T = (['h2', 'h3', 'h4'] as const)[h[1].length - 1]; blocks.push(<T key={i}>{inline(h[2], 'h' + i)}</T>); i++; continue }
    if (/^\s*[-*]\s+/.test(l)) {
      const items: ReactNode[] = []
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        const line = i
        const t = /^\s*[-*]\s+\[( |x|X)\]\s+(.*)/.exec(lines[i])
        if (t) items.push(<li key={i} style={{ listStyle: 'none', marginLeft: -18 }}><label className="row" style={{ gap: 8, flexWrap: 'nowrap', alignItems: 'flex-start' }}><input type="checkbox" checked={t[1] !== ' '} onChange={() => onToggleTask?.(line)} disabled={!onToggleTask} style={{ marginTop: 5 }} /><span style={t[1] !== ' ' ? { textDecoration: 'line-through', color: 'var(--text-2)' } : undefined}>{inline(t[2], 't' + i)}</span></label></li>)
        else items.push(<li key={i}>{inline(lines[i].replace(/^\s*[-*]\s+/, ''), 'l' + i)}</li>)
        i++
      }
      blocks.push(<ul key={'u' + i}>{items}</ul>)
      continue
    }
    if (!l.trim()) { i++; continue }
    const buf: string[] = []
    while (i < lines.length && lines[i].trim() && !/^(#{1,3}\s|```|\s*[-*]\s)/.test(lines[i])) buf.push(lines[i++])
    blocks.push(<p key={'p' + i} style={{ whiteSpace: 'pre-wrap' }}>{inline(buf.join('\n'), 'p' + i)}</p>)
  }
  return <div className="prose">{blocks}</div>
}
