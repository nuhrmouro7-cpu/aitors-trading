import { StartGuide } from './components/StartGuide'
import { Splash } from './components/Splash'
import { useEffect, useState, type ReactNode } from 'react'
import { NAV, ALL_ITEMS, SIMPLE_NAV } from './data/nav'
import { Icon, Logo } from './components/Icon'
import { UiHost, Modal } from './components/ui'
import { AskClaudeHost } from './components/AskClaude'
import { TutorDrawer } from './components/Tutor'
import { SearchModal } from './components/SearchModal'
import { href, match, navigate, usePath } from './lib/router'
import { setState, useStore } from './lib/store'
import { dayKey } from './lib/format'
import { Dashboard } from './pages/Dashboard'
import { ProfilePage, OnboardingPage } from './pages/Profile'
import { ProgramPage } from './pages/Program'
import { GoalsPage } from './pages/Goals'
import { SearchPage } from './pages/SearchPage'
import { AcademyPage, ModulePage, LessonPage } from './pages/Academy'
import { PsychologyPage } from './pages/Psychology'
import { ExamsPage } from './pages/Exams'
import { GlossaryPage } from './pages/Glossary'
import { TimeframesPage, StylesPage } from './pages/StylesPages'
import { MarketsPage } from './pages/Markets'
import { RiskPage } from './pages/Risk'
import { CalculatorsPage } from './pages/Calculators'
import { JournalPage } from './pages/Journal'
import { StatsPage } from './pages/Stats'
import { NotebookPage } from './pages/Notebook'
import { ProgressPage, FavoritesPage } from './pages/ProgressPage'
import { AIPage } from './pages/AI'
import { SettingsPage } from './pages/Settings'
import { DataPage } from './pages/Data'
import { IntegrationsPage, DataSourcesPage, FeatureStatusPage } from './pages/System'
import { PendingPage, NotFound, SectionsPage } from './pages/Pending'
import { MarketsTodayPage, MarketDetailPage } from './pages/MarketsToday'
import { SimulatorPage } from './pages/Simulator'

type Route = [string, (p: Record<string, string>) => ReactNode]
const ROUTES: Route[] = [
  ['/', () => <Dashboard />],
  ['/perfil', () => <ProfilePage />],
  ['/mi-programa', () => <ProgramPage />],
  ['/evaluacion-inicial', () => <OnboardingPage />],
  ['/objetivos', () => <GoalsPage />],
  ['/buscar', () => <SearchPage />],
  ['/academia', () => <AcademyPage />],
  ['/academia/modulo/:id', p => <ModulePage id={p.id} />],
  ['/academia/leccion/:id', p => <LessonPage id={p.id} />],
  ['/psicologia', () => <PsychologyPage />],
  ['/psicologia/:tab', p => <PsychologyPage tab={p.tab} />],
  ['/examenes', () => <ExamsPage />],
  ['/examenes/:tab', p => <ExamsPage tab={p.tab} />],
  ['/glosario', () => <GlossaryPage />],
  ['/temporalidades', () => <TimeframesPage />],
  ['/estilos', () => <StylesPage />],
  ['/mercados', () => <MarketsPage />],
  ['/simulador', () => <SimulatorPage />],
  ['/simulador/:tab', p => <SimulatorPage tab={p.tab} />],
  ['/mercados-hoy', () => <MarketsTodayPage />],
  ['/mercados-hoy/:id', p => <MarketDetailPage id={p.id} />],
  ['/riesgos', () => <RiskPage />],
  ['/riesgos/:tool', p => <RiskPage tool={p.tool} />],
  ['/calculadoras', () => <CalculatorsPage />],
  ['/diario', () => <JournalPage />],
  ['/estadisticas', () => <StatsPage />],
  ['/cuaderno', () => <NotebookPage />],
  ['/progreso', () => <ProgressPage />],
  ['/favoritos', () => <FavoritesPage />],
  ['/ia', () => <AIPage />],
  ['/ia/:mode', p => <AIPage mode={p.mode} />],
  ['/ajustes', () => <SettingsPage />],
  ['/datos', () => <DataPage />],
  ['/datos/copias', () => <DataPage tab="copias" />],
  ['/integraciones', () => <IntegrationsPage />],
  ['/fuentes-datos', () => <DataSourcesPage />],
  ['/estado', () => <FeatureStatusPage />],
  ['/secciones', () => <SectionsPage />],
]

function resolve(path: string): ReactNode {
  for (const [pattern, render] of ROUTES) {
    const m = match(pattern, path)
    if (m) return render(m)
  }
  const pending = ALL_ITEMS.find(i => i.path === path && i.status === 'pendiente')
  if (pending) return <PendingPage item={pending} />
  return <NotFound />
}

function useStudyTimer(path: string) {
  // Cuenta tiempo de estudio solo en lecciones y exámenes y con la pestaña visible.
  useEffect(() => {
    if (!/^\/(academia\/leccion|examenes|glosario)/.test(path)) return
    const id = setInterval(() => {
      if (document.visibilityState !== 'visible') return
      const k = dayKey()
      setState(s => ({ ...s, academy: { ...s.academy, studySeconds: { ...s.academy.studySeconds, [k]: (s.academy.studySeconds[k] ?? 0) + 15 } } }))
    }, 15000)
    return () => clearInterval(id)
  }, [path])
}

const SHORTCUTS: [string, string][] = [
  ['Ctrl / ⌘ + K', 'Abrir el buscador global'],
  ['/', 'Abrir el buscador global'],
  ['T', 'Abrir o cerrar el tutor contextual'],
  ['G y luego D', 'Ir al Dashboard'],
  ['G y luego A', 'Ir a Aitors Academy'],
  ['G y luego R', 'Ir a Gestión de riesgos'],
  ['G y luego J', 'Ir al Diario'],
  ['?', 'Mostrar esta ayuda'],
  ['Esc', 'Cerrar ventanas'],
]

export default function App() {
  const path = usePath()
  const theme = useStore(s => s.settings.theme)
  const fullMenu = useStore(s => s.settings.fullMenu ?? false)
  const name = useStore(s => s.profile.name)
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [tutorOpen, setTutorOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({})
  useStudyTimer(path)

  useEffect(() => { document.documentElement.dataset.theme = theme }, [theme])
  useEffect(() => { setMenuOpen(false); window.scrollTo(0, 0) }, [path])
  useEffect(() => {
    const item = ALL_ITEMS.find(i => i.path === path)
    document.title = (item ? item.label + ' · ' : '') + 'Aitors Trading'
  }, [path])

  useEffect(() => {
    let g = false
    let gTimer: ReturnType<typeof setTimeout> | undefined
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      const typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setSearchOpen(true); return }
      if (typing || e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key === '/') { e.preventDefault(); setSearchOpen(true) }
      else if (e.key === '?') setHelpOpen(true)
      else if (e.key.toLowerCase() === 't') setTutorOpen(o => !o)
      else if (e.key.toLowerCase() === 'g') { g = true; clearTimeout(gTimer); gTimer = setTimeout(() => (g = false), 900) }
      else if (g) {
        const map: Record<string, string> = { d: '/', a: '/academia', r: '/riesgos', j: '/diario' }
        const p = map[e.key.toLowerCase()]
        if (p) navigate(p)
        g = false
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const current = ALL_ITEMS.find(i => i.path === path)
  const group = NAV.find(g => g.items.some(i => i.path === path))
  const isActive = (p: string) => p === '/' ? path === '/' : path === p || (path.startsWith(p + '/') && !ALL_ITEMS.some(i => i.path !== p && i.path.startsWith(p) && path.startsWith(i.path)))

  return (
    <div className="app">
      <a className="sr-only" href="#contenido">Saltar al contenido</a>
      <div className={'scrim' + (menuOpen ? ' open' : '')} onClick={() => setMenuOpen(false)} />
      <nav className={'sidebar' + (menuOpen ? ' open' : '')} aria-label="Menú principal">
        <a className="brand" href={href('/')} style={{ color: 'inherit', textDecoration: 'none' }}>
          <Logo />
          <div>
            <div className="brand-name">AITORS TRADING</div>
            <div className="brand-sub">Learn. Analyze. Test. Evolve.</div>
          </div>
        </a>
        {fullMenu ? NAV.map(g => (
          <div className="nav-group" key={g.id}>
            <button className="nav-group-btn" aria-expanded={!collapsed[g.id]} onClick={() => setCollapsed(c => ({ ...c, [g.id]: !c[g.id] }))}>
              {g.label}<Icon name={collapsed[g.id] ? 'chevron' : 'chevronDown'} className="ico" />
            </button>
            {!collapsed[g.id] && g.items.map(i => (
              <a key={i.id} href={href(i.path)} className={'nav-link' + (isActive(i.path) ? ' active' : '')} aria-current={isActive(i.path) ? 'page' : undefined}>
                <Icon name={i.icon} />
                <span>{i.label}</span>
                {i.status === 'pendiente' && <span className="dot" title="Pendiente de desarrollo">pronto</span>}
              </a>
            ))}
          </div>
        )) : SIMPLE_NAV.map(g => (
          <div className="nav-group" key={g.id}>
            <div className="nav-group-btn" style={{ cursor: 'default' }}>{g.label}</div>
            {g.items.map(i => (
              <a key={i.path} href={href(i.path)} className={'nav-link' + (isActive(i.path) ? ' active' : '')} aria-current={isActive(i.path) ? 'page' : undefined}>
                <Icon name={i.icon} />
                <span>{i.label}</span>
              </a>
            ))}
          </div>
        ))}
      </nav>
      <div className="main">
        <header className="topbar">
          <button className="btn ghost icon-btn hamburger" aria-label="Abrir menú" onClick={() => setMenuOpen(true)}><Icon name="menu" /></button>
          <div className="crumbs">{group ? group.label + ' / ' : ''}<b>{current?.label ?? (path.startsWith('/academia') ? 'Aitors Academy' : '')}</b></div>
          <button className="btn sm" onClick={() => setSearchOpen(true)} aria-label="Buscar (Ctrl+K)"><Icon name="search" /><span className="hide-sm">Buscar</span><span className="kbd hide-sm">Ctrl K</span></button>
          <button className="btn sm" onClick={() => setTutorOpen(o => !o)} aria-pressed={tutorOpen}><Icon name="help" /><span className="hide-sm">Tutor</span></button>
          <button className="btn ghost icon-btn" aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'} onClick={() => setState(s => ({ ...s, settings: { ...s.settings, theme: s.settings.theme === 'dark' ? 'light' : 'dark' } }))}>
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
          </button>
          <a className="btn ghost sm hide-sm" href={href('/perfil')} aria-label="Mi perfil"><Icon name="user" />{name}</a>
        </header>
        <main className="content" id="contenido" tabIndex={-1}>{resolve(path)}</main>
        <footer className="footer">
          Aitors Trading · Plataforma educativa privada. No es asesoramiento financiero ni un servicio de inversión. El capital es de práctica.
          Tus datos se guardan solo en este navegador · <a href={href('/datos/copias')}>Copia de seguridad</a> · <button className="btn ghost sm" style={{ padding: '0 4px' }} onClick={() => setHelpOpen(true)}>Atajos de teclado</button>
        </footer>
      </div>
      {searchOpen && <SearchModal onClose={() => setSearchOpen(false)} />}
      {tutorOpen && <TutorDrawer onClose={() => setTutorOpen(false)} />}
      {helpOpen && (
        <Modal title="Atajos de teclado" onClose={() => setHelpOpen(false)}>
          <div className="table-wrap"><table><tbody>
            {SHORTCUTS.map(([k, d]) => <tr key={k}><td><span className="kbd">{k}</span></td><td>{d}</td></tr>)}
          </tbody></table></div>
        </Modal>
      )}
      <UiHost />
      <AskClaudeHost />
      <StartGuide />
      <Splash />
    </div>
  )
}
