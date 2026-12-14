import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Icon } from './Icon'
import { STATUS_LABEL, type Status } from '../data/nav'
import { setState, useStore } from '../lib/store'
import type { Favorite } from '../lib/types'

/* ---------------- Bus de notificaciones y confirmaciones ---------------- */
type Toast = { id: number; text: string; kind: 'ok' | 'error' }
type ConfirmReq = { title: string; body: ReactNode; confirm: string; danger?: boolean; typed?: string; resolve: (v: boolean) => void }
let toasts: Toast[] = []
let confirmReq: ConfirmReq | null = null
const subs = new Set<() => void>()
const emit = () => subs.forEach(s => s())
let seq = 0

export function toast(text: string, kind: 'ok' | 'error' = 'ok') {
  const t = { id: ++seq, text, kind }
  toasts = [...toasts, t]
  emit()
  setTimeout(() => { toasts = toasts.filter(x => x.id !== t.id); emit() }, 3800)
}

/** Confirmación modal. typed: palabra que hay que escribir para acciones destructivas graves. */
export function confirmDialog(opts: { title: string; body: ReactNode; confirm?: string; danger?: boolean; typed?: string }): Promise<boolean> {
  return new Promise(resolve => {
    confirmReq = { confirm: 'Confirmar', ...opts, resolve }
    emit()
  })
}

export function UiHost() {
  const [, force] = useState(0)
  useEffect(() => {
    const f = () => force(x => x + 1)
    subs.add(f)
    const onErr = (e: Event) => toast((e as CustomEvent).detail, 'error')
    window.addEventListener('aitors:save-error', onErr)
    return () => { subs.delete(f); window.removeEventListener('aitors:save-error', onErr) }
  }, [])
  const [typed, setTyped] = useState('')
  const close = (v: boolean) => { confirmReq?.resolve(v); confirmReq = null; setTyped(''); emit() }
  return (
    <>
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map(t => <div key={t.id} className={'toast ' + (t.kind === 'error' ? 'error' : '')}>{t.text}</div>)}
      </div>
      {confirmReq && (
        <Modal title={confirmReq.title} onClose={() => close(false)}>
          <div className="stack">
            <div>{confirmReq.body}</div>
            {confirmReq.typed && (
              <label className="field">Escribe <b>{confirmReq.typed}</b> para confirmar
                <input autoFocus value={typed} onChange={e => setTyped(e.target.value)} aria-label="Texto de confirmación" />
              </label>
            )}
            <div className="row" style={{ justifyContent: 'flex-end' }}>
              <button className="btn ghost" onClick={() => close(false)}>Cancelar</button>
              <button className={'btn ' + (confirmReq.danger ? 'danger' : 'primary')} disabled={!!confirmReq.typed && typed.trim().toUpperCase() !== confirmReq.typed.toUpperCase()} onClick={() => close(true)} autoFocus={!confirmReq.typed}>{confirmReq.confirm}</button>
            </div>
          </div>
        </Modal>
      )}
    </>
  )
}

/* ---------------- Modal ---------------- */
export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); onClose() } }
    window.addEventListener('keydown', onKey)
    const first = ref.current?.querySelector<HTMLElement>('[autofocus], input, button, select, textarea')
    first?.focus()
    return () => { window.removeEventListener('keydown', onKey); prev?.focus?.() }
  }, [onClose])
  return (
    <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className={'modal' + (wide ? ' wide' : '')} role="dialog" aria-modal="true" aria-label={title} ref={ref}>
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="btn ghost icon-btn" onClick={onClose} aria-label="Cerrar"><Icon name="x" /></button>
        </div>
        {children}
      </div>
    </div>
  )
}

/* ---------------- Piezas pequeñas ---------------- */
export function PageHead({ eyebrow, title, children, actions }: { eyebrow?: string; title: string; children?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="page-head">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {children && <p>{children}</p>}
      </div>
      {actions && <div className="row">{actions}</div>}
    </div>
  )
}

export function Empty({ icon = 'info', title, children, action }: { icon?: string; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="empty">
      <Icon name={icon} />
      <h3>{title}</h3>
      {children && <p className="small" style={{ maxWidth: 520, margin: '0 auto 10px' }}>{children}</p>}
      {action}
    </div>
  )
}

export function StatusBadge({ status }: { status: Status }) {
  const cls = status === 'probada' ? 'green' : status === 'implementada' || status === 'prototipo' ? 'blue' : status === 'pendiente' ? 'amber' : 'red'
  return <span className={'badge ' + cls}>{STATUS_LABEL[status]}</span>
}

export function DataBadge({ kind }: { kind: 'ficticio' | 'importado' | 'real' | 'retrasado' | 'calculado' }) {
  const map = { ficticio: ['amber', 'Datos ficticios de demostración'], importado: ['blue', 'Datos importados por el usuario'], real: ['green', 'Datos reales'], retrasado: ['amber', 'Datos retrasados'], calculado: ['blue', 'Resultado calculado con tus datos'] } as const
  const [c, t] = map[kind]
  return <span className={'badge ' + c}>{t}</span>
}

export function Progress({ value, label }: { value: number; label?: string }) {
  const v = Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0))
  return <div className="progress" role="progressbar" aria-valuenow={Math.round(v * 100)} aria-valuemin={0} aria-valuemax={100} aria-label={label}><span style={{ width: `${v * 100}%` }} /></div>
}

export function Rating({ value, max = 5, label }: { value: number; max?: number; label: string }) {
  return (
    <span className="rating" role="img" aria-label={`${label}: ${value} de ${max}`}>
      {Array.from({ length: max }, (_, i) => <i key={i} className={i < value ? 'on' : ''} />)}
    </span>
  )
}

export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: { id: T; label: string }[]; value: T; onChange: (t: T) => void }) {
  return (
    <div className="tabs" role="tablist" onKeyDown={e => {
      const i = tabs.findIndex(t => t.id === value)
      if (e.key === 'ArrowRight') onChange(tabs[(i + 1) % tabs.length].id)
      if (e.key === 'ArrowLeft') onChange(tabs[(i - 1 + tabs.length) % tabs.length].id)
    }}>
      {tabs.map(t => (
        <button key={t.id} role="tab" className="tab" aria-selected={t.id === value} tabIndex={t.id === value ? 0 : -1} onClick={() => onChange(t.id)}>{t.label}</button>
      ))}
    </div>
  )
}

/** Campo numérico con validación (acepta coma decimal). */
export function NumField({ label, value, onChange, min, max, step = 'any', suffix, hint }: {
  label: string; value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number | 'any'; suffix?: string; hint?: string
}) {
  const id = useId()
  const [text, setText] = useState(String(value).replace('.', ','))
  const [focused, setFocused] = useState(false)
  useEffect(() => { if (!focused) setText(Number.isFinite(value) ? String(value).replace('.', ',') : '') }, [value, focused])
  const parsed = Number(text.replace(/\s/g, '').replace(',', '.'))
  const invalid = text.trim() === '' || !Number.isFinite(parsed) || (min !== undefined && parsed < min) || (max !== undefined && parsed > max)
  return (
    <label className="field" htmlFor={id}>
      <span>{label}{suffix ? <span className="muted"> ({suffix})</span> : null}</span>
      <input id={id} inputMode="decimal" className={invalid ? 'invalid' : ''} value={text} aria-invalid={invalid}
        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
        onChange={e => {
          setText(e.target.value)
          const v = Number(e.target.value.replace(/\s/g, '').replace(',', '.'))
          if (e.target.value.trim() !== '' && Number.isFinite(v) && (min === undefined || v >= min) && (max === undefined || v <= max)) onChange(v)
        }} data-step={step} />
      {invalid ? <span className="field-error">{min !== undefined && max !== undefined ? `Introduce un número entre ${String(min).replace('.', ',')} y ${String(max).replace('.', ',')}.` : 'Introduce un número válido.'}</span> : hint ? <span className="xs muted">{hint}</span> : null}
    </label>
  )
}

export function Disclaimer({ compact }: { compact?: boolean }) {
  return (
    <div className={'callout warn' + (compact ? ' small' : '')} role="note">
      <p><b>Herramienta educativa.</b> Los cálculos se basan en las hipótesis indicadas y en tus datos. No son asesoramiento financiero ni garantizan resultados futuros. Todo el capital de la plataforma es ficticio.</p>
    </div>
  )
}

export function FavButton({ fav, label }: { fav: Favorite; label?: string }) {
  const favorites = useStore(s => s.favorites)
  const on = favorites.some(f => f.type === fav.type && f.id === fav.id)
  return (
    <button className={'btn sm ' + (on ? 'blue' : '')} aria-pressed={on} onClick={() => {
      setState(s => ({ ...s, favorites: on ? s.favorites.filter(f => !(f.type === fav.type && f.id === fav.id)) : [...s.favorites, fav] }))
      toast(on ? 'Quitado de favoritos' : 'Añadido a favoritos')
    }}>
      <Icon name="star" /> {label ?? (on ? 'En favoritos' : 'Favorito')}
    </button>
  )
}

export async function copyText(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true } catch {
    const ta = document.createElement('textarea')
    ta.value = text; document.body.appendChild(ta); ta.select()
    let ok = false
    try { ok = document.execCommand('copy') } catch { ok = false }
    ta.remove()
    return ok
  }
}

export function ContextMenu({ items, label = 'Más acciones' }: { items: { label: string; icon?: string; onClick: () => void; danger?: boolean }[]; label?: string }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const h = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', h); document.addEventListener('keydown', k)
    return () => { document.removeEventListener('mousedown', h); document.removeEventListener('keydown', k) }
  }, [open])
  return (
    <div style={{ position: 'relative' }} ref={ref} onClick={e => e.stopPropagation()}>
      <button className="btn ghost sm icon-btn" aria-label={label} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(o => !o)}><Icon name="more" /></button>
      {open && (
        <div className="menu" role="menu">
          {items.map(it => (
            <button key={it.label} role="menuitem" className={it.danger ? 'danger' : ''} onClick={() => { setOpen(false); it.onClick() }}>
              {it.icon && <Icon name={it.icon} />}{it.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export function download(filename: string, content: string, type = 'application/json') {
  const blob = new Blob([content], { type: type + ';charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = filename
  document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** Reduce una imagen a JPEG (máx. 1000 px) para no llenar el almacenamiento del navegador. */
export function compressImage(file: File, maxSide = 1000, quality = 0.72): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) { reject(new Error('El archivo no es una imagen.')); return }
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      const scale = Math.min(1, maxSide / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale)
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
      URL.revokeObjectURL(url)
      resolve(c.toDataURL('image/jpeg', quality))
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('No se pudo leer la imagen.')) }
    img.src = url
  })
}
