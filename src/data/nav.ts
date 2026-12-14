// Mapa completo de navegación (especificación §06). Cada ruta declara su estado real (§42).

export type Status = 'probada' | 'implementada' | 'prototipo' | 'pendiente' | 'bloqueada'

export const STATUS_LABEL: Record<Status, string> = {
  probada: 'Implementada y probada',
  implementada: 'Implementada, pendiente de pruebas',
  prototipo: 'Prototipo funcional',
  pendiente: 'Pendiente de desarrollo',
  bloqueada: 'Bloqueada por limitaciones técnicas',
}

export interface NavItem {
  id: string
  label: string
  path: string
  icon: string
  status: Status
  phase?: number
  plan?: string // qué incluirá (para secciones pendientes)
  needs?: string // qué falta para construirla
  keywords?: string
}

export interface NavGroup { id: string; label: string; items: NavItem[] }

export const NAV: NavGroup[] = [
  { id: 'general', label: 'General', items: [
    { id: 'dashboard', label: 'Dashboard', path: '/', icon: 'grid', status: 'probada', keywords: 'inicio panel resumen' },
    { id: 'programa', label: 'Mi programa', path: '/mi-programa', icon: 'calendar', status: 'probada', keywords: 'plan metas horario charla de bienvenida' },
    { id: 'perfil', label: 'Mi perfil', path: '/perfil', icon: 'user', status: 'probada', keywords: 'evaluación inicial nivel' },
    { id: 'objetivos', label: 'Mis objetivos', path: '/objetivos', icon: 'target', status: 'probada', keywords: 'metas diarias semanales' },
    { id: 'buscar', label: 'Buscador global', path: '/buscar', icon: 'search', status: 'probada' },
  ] },
  { id: 'formacion', label: 'Formación', items: [
    { id: 'academia', label: 'Aitors Academy', path: '/academia', icon: 'cap', status: 'probada', keywords: 'lecciones temario cursos' },
    { id: 'conceptos', label: 'Conceptos fundamentales', path: '/academia/modulo/fundamentos', icon: 'book', status: 'probada' },
    { id: 'psicologia', label: 'Psicología y disciplina', path: '/psicologia', icon: 'brain', status: 'probada', keywords: 'emociones chequeo checklist impulsos plan' },
    { id: 'tecnico', label: 'Leer gráficos (análisis técnico)', path: '/academia/modulo/tecnico', icon: 'candles', status: 'probada', keywords: 'velas soportes resistencias medias rsi macd atr' },
    { id: 'fundamental', label: 'Economía y noticias (análisis fundamental)', path: '/academia/modulo/fundamental', icon: 'globe', status: 'probada', keywords: 'inflación tipos bancos centrales PIB empleo resultados PER calendario' },
    { id: 'operativa', label: 'Operativa de mercados', path: '/operativa', icon: 'order', status: 'pendiente', phase: 3, plan: 'Entorno práctico de órdenes (mercado, limitada, stop, trailing), sesiones de Londres, Nueva York y Asia, gaps y noticias, con capital ficticio.', needs: 'Motor de órdenes del simulador (fase 6). Las lecciones básicas de órdenes ya están en Fundamentos.' },
    { id: 'temporalidades', label: 'Temporalidades', path: '/temporalidades', icon: 'clock', status: 'implementada', keywords: 'timeframe minuto hora diario' },
    { id: 'estilos', label: 'Estilos de trading', path: '/estilos', icon: 'layers', status: 'implementada', keywords: 'scalping day swing position comparador' },
    { id: 'copy', label: 'Copy trading', path: '/copy-trading', icon: 'users', status: 'pendiente', phase: 3, plan: 'Módulo educativo completo y evaluador de perfiles de traders (drawdown, consistencia, martingala, sesgo de supervivencia) basado en copy-trading-pro.', needs: 'Redacción de contenido y portar el evaluador a la web.' },
    { id: 'examenes', label: 'Exámenes interactivos', path: '/examenes', icon: 'check', status: 'probada', keywords: 'test evaluación repaso tarjetas memoria' },
    { id: 'glosario', label: 'Glosario financiero', path: '/glosario', icon: 'list', status: 'probada' },
  ] },
  { id: 'mercados', label: 'Mercados', items: [
    { id: 'explorador', label: 'Explorador de mercados', path: '/mercados', icon: 'compass', status: 'implementada', keywords: 'acciones forex cripto bonos etf fichas' },
    { id: 'activos', label: 'Explorador de activos', path: '/mercados/activos', icon: 'coins', status: 'pendiente', phase: 5, plan: 'Fichas por activo concreto (BTC, EUR/USD, S&P 500…) con datos históricos, volatilidad y costes.', needs: 'Integración de datos históricos gratuitos e importación CSV.' },
    { id: 'comparador', label: 'Comparador de activos', path: '/mercados/comparador', icon: 'compare', status: 'pendiente', phase: 5, plan: 'Cuestionario educativo de perfil y comparación de volatilidad, costes, correlaciones y temporalidad (asset-selection-pro).', needs: 'Datos históricos para calcular métricas reales.' },
    { id: 'graficos', label: 'Gráficos financieros', path: '/graficos', icon: 'chart', status: 'pendiente', phase: 5, plan: 'Velas, volumen, indicadores, dibujo de niveles y etiqueta obligatoria del origen de los datos (real, retrasado, ficticio, importado).', needs: 'Biblioteca de gráficos (Lightweight Charts, gratuita) y fuentes de datos.' },
    { id: 'calendario', label: 'Calendario económico', path: '/calendario', icon: 'calendar', status: 'pendiente', phase: 5, plan: 'Eventos de bancos centrales, inflación y empleo con fuente, fecha y enlace.', needs: 'Fuente gratuita fiable con condiciones de uso compatibles (en estudio). No se inventarán eventos.' },
    { id: 'noticias', label: 'Noticias financieras', path: '/noticias', icon: 'news', status: 'pendiente', phase: 5, plan: 'Titular, fuente, fecha, enlace original y contexto educativo.', needs: 'Fuente de noticias gratuita con licencia compatible. No se inventarán noticias.' },
    { id: 'seguimiento', label: 'Lista de seguimiento', path: '/seguimiento', icon: 'eye', status: 'pendiente', phase: 5, plan: 'Activos favoritos con último precio disponible, fecha y retraso.', needs: 'Fuente de precios.' },
  ] },
  { id: 'laboratorio', label: 'Laboratorio', items: [
    { id: 'quant', label: 'Aitors Quant Lab', path: '/quant-lab', icon: 'flask', status: 'pendiente', phase: 5, plan: 'Búsqueda de situaciones históricas comparables, frecuencias con intervalos de confianza, control de solapamiento y referencia base (quantitative-research-pro).', needs: 'Datos históricos e importación CSV con validación.' },
    { id: 'experimentos', label: 'Laboratorio de experimentos', path: '/experimentos', icon: 'beaker', status: 'pendiente', phase: 5, plan: 'Experimentos con pregunta, hipótesis, metodología, resultados (también negativos) e historial de cambios.', needs: 'Motor estadístico del Quant Lab.' },
    { id: 'constructor', label: 'Constructor de estrategias', path: '/estrategias', icon: 'puzzle', status: 'pendiente', phase: 5, plan: 'Reglas objetivas de entrada, salida, invalidación y riesgo, con versiones (strategy-development-pro).', needs: 'Modelo de reglas compartido con el backtesting.' },
    { id: 'backtesting', label: 'Backtesting', path: '/backtesting', icon: 'rewind', status: 'pendiente', phase: 5, plan: 'Motor sin sesgo de anticipación, costes, walk-forward, Monte Carlo y métricas completas (backtesting-pro).', needs: 'Datos históricos y constructor de estrategias.' },
    { id: 'investigacion', label: 'Investigación histórica', path: '/investigacion', icon: 'history', status: 'pendiente', phase: 5, plan: 'Estudios de estacionalidad, rachas y comportamiento tras movimientos extremos.', needs: 'Datos históricos.' },
    { id: 'probabilidades', label: 'Análisis de probabilidades', path: '/probabilidades', icon: 'dice', status: 'pendiente', phase: 5, plan: 'Frecuencias condicionales con intervalos de confianza y referencia base.', needs: 'Datos históricos.' },
    { id: 'montecarlo', label: 'Simulaciones Monte Carlo', path: '/riesgos/ruina', icon: 'spark', status: 'probada', keywords: 'ruina simulación' },
    { id: 'comparador-estr', label: 'Comparador de estrategias', path: '/comparador-estrategias', icon: 'compare', status: 'pendiente', phase: 5, plan: 'Comparación de métricas y curvas entre estrategias y frente a una referencia.', needs: 'Backtesting.' },
  ] },
  { id: 'practica', label: 'Práctica', items: [
    { id: 'mercados-hoy', label: 'Mercados hoy', path: '/mercados-hoy', icon: 'chart', status: 'probada', keywords: 'oro bitcoin ibex precios datos reales hoy' },
    { id: 'simulador', label: 'Simulador de trading', path: '/simulador', icon: 'play', status: 'pendiente', phase: 6, plan: 'Cuenta de paper trading con balance, patrimonio, margen, stops, objetivos, costes e historial.', needs: 'Fuente de precios (histórica o importada).' },
    { id: 'replay', label: 'Market Replay', path: '/market-replay', icon: 'replay', status: 'pendiente', phase: 6, plan: 'Reproducción vela a vela sin ver el futuro, operaciones simuladas, anotaciones, modo aleatorio e informe final.', needs: 'Datos históricos y motor de gráficos.' },
    { id: 'entrenador', label: 'Entrenador de gráficos', path: '/entrenador', icon: 'pen', status: 'pendiente', phase: 6, plan: 'Ejercicios de lectura de gráficos sin mostrar el resultado hasta completarlos.', needs: 'Datos históricos y herramienta de dibujo.' },
    { id: 'copy-sim', label: 'Simulador de copy trading', path: '/copy-simulador', icon: 'users', status: 'pendiente', phase: 6, plan: 'Asignaciones ficticias a perfiles de traders y análisis de consecuencias.', needs: 'Evaluador de copy trading.' },
    { id: 'riesgos', label: 'Gestión de riesgos', path: '/riesgos', icon: 'shield', status: 'probada', keywords: 'tamaño posición ruina rachas apalancamiento margen drawdown' },
    { id: 'calculadoras', label: 'Calculadoras financieras', path: '/calculadoras', icon: 'calc', status: 'probada', keywords: 'pip lote spread margen' },
  ] },
  { id: 'personal', label: 'Espacio personal', items: [
    { id: 'diario', label: 'Diario inteligente', path: '/diario', icon: 'journal', status: 'probada', keywords: 'operaciones registro' },
    { id: 'cuaderno', label: 'Cuaderno personal', path: '/cuaderno', icon: 'notebook', status: 'probada', keywords: 'apuntes notas' },
    { id: 'mis-estrategias', label: 'Mis estrategias', path: '/mis-estrategias', icon: 'puzzle', status: 'pendiente', phase: 5, plan: 'Biblioteca de estrategias propias con versiones y resultados.', needs: 'Constructor de estrategias.' },
    { id: 'mis-investigaciones', label: 'Mis investigaciones', path: '/mis-investigaciones', icon: 'beaker', status: 'pendiente', phase: 5, plan: 'Historial de experimentos y estudios.', needs: 'Laboratorio de experimentos.' },
    { id: 'estadisticas', label: 'Mis estadísticas', path: '/estadisticas', icon: 'bars', status: 'probada', keywords: 'rendimiento métricas R' },
    { id: 'progreso', label: 'Mi progreso', path: '/progreso', icon: 'trend', status: 'probada', keywords: 'informe semanal' },
    { id: 'favoritos', label: 'Mis favoritos', path: '/favoritos', icon: 'star', status: 'probada' },
  ] },
  { id: 'ia', label: 'Inteligencia artificial', items: [
    { id: 'ai', label: 'Aitors AI', path: '/ia', icon: 'ai', status: 'prototipo', keywords: 'claude asistente preguntar' },
    { id: 'tutor', label: 'Tutor contextual', path: '/ia/tutor', icon: 'help', status: 'prototipo' },
    { id: 'investigador', label: 'Investigador financiero', path: '/ia/investigador', icon: 'search', status: 'prototipo' },
    { id: 'programador', label: 'Programador de indicadores', path: '/ia/programador', icon: 'code', status: 'prototipo' },
    { id: 'evaluador', label: 'Evaluador de estrategias', path: '/ia/evaluador', icon: 'check', status: 'prototipo' },
    { id: 'analista', label: 'Analista del rendimiento', path: '/ia/analista', icon: 'bars', status: 'prototipo' },
  ] },
  { id: 'sistema', label: 'Sistema', items: [
    { id: 'ajustes', label: 'Configuración', path: '/ajustes', icon: 'gear', status: 'probada', keywords: 'tema claro oscuro capital reiniciar' },
    { id: 'integraciones', label: 'Integraciones', path: '/integraciones', icon: 'plug', status: 'implementada' },
    { id: 'fuentes', label: 'Fuentes de datos', path: '/fuentes-datos', icon: 'database', status: 'implementada' },
    { id: 'exportar', label: 'Exportación e importación', path: '/datos', icon: 'download', status: 'probada' },
    { id: 'copias', label: 'Copias de seguridad', path: '/datos/copias', icon: 'save', status: 'probada' },
    { id: 'estado', label: 'Estado de funcionalidades', path: '/estado', icon: 'status', status: 'probada' },
  ] },
]

export const ALL_ITEMS: NavItem[] = NAV.flatMap(g => g.items)
export function itemByPath(path: string): NavItem | undefined {
  return ALL_ITEMS.find(i => i.path === path)
}

/** Menú sencillo por defecto: solo lo que se usa a diario (petición del usuario: "demasiados apartados"). */
export const SIMPLE_NAV: { id: string; label: string; items: { label: string; path: string; icon: string }[] }[] = [
  { id: 's-aprender', label: 'Aprender', items: [
    { label: 'Inicio', path: '/', icon: 'grid' },
    { label: 'Mi programa', path: '/mi-programa', icon: 'calendar' },
    { label: 'Academia', path: '/academia', icon: 'cap' },
    { label: 'Psicología', path: '/psicologia', icon: 'brain' },
    { label: 'Exámenes y repaso', path: '/examenes', icon: 'check' },
    { label: 'Glosario', path: '/glosario', icon: 'list' },
  ] },
  { id: 's-practicar', label: 'Practicar', items: [
    { label: 'Mercados hoy', path: '/mercados-hoy', icon: 'chart' },
    { label: 'Gestión de riesgos', path: '/riesgos', icon: 'shield' },
    { label: 'Calculadoras', path: '/calculadoras', icon: 'calc' },
    { label: 'Diario', path: '/diario', icon: 'journal' },
    { label: 'Cuaderno', path: '/cuaderno', icon: 'notebook' },
  ] },
  { id: 's-tu', label: 'Tú', items: [
    { label: 'Mi progreso', path: '/progreso', icon: 'target' },
    { label: 'Preguntar a la IA', path: '/ia', icon: 'ai' },
    { label: 'Todas las secciones', path: '/secciones', icon: 'layers' },
  ] },
]
