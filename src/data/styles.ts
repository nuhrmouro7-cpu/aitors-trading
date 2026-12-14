import type { Level } from './markets'

export interface Timeframe { id: string; label: string; candle: string; usedBy: string; noise: Level; screen: string; note: string }

export const TIMEFRAMES: Timeframe[] = [
  { id: '1m', label: '1 minuto', candle: '1 vela = 1 min · 1 día ≈ 1.440 velas (24 h)', usedBy: 'Scalping', noise: 5, screen: 'Pantalla constante', note: 'Muy afectado por el spread y el ruido. Los costes pesan mucho en proporción al movimiento.' },
  { id: '3m', label: '3 minutos', candle: '1 vela = 3 min', usedBy: 'Scalping', noise: 5, screen: 'Pantalla constante', note: 'Algo menos de ruido que 1 m; mismos problemas de costes.' },
  { id: '5m', label: '5 minutos', candle: '1 vela = 5 min', usedBy: 'Scalping y day trading', noise: 4, screen: 'Sesiones de varias horas', note: 'Muy usado intradía para ejecutar entradas.' },
  { id: '15m', label: '15 minutos', candle: '1 vela = 15 min', usedBy: 'Day trading', noise: 4, screen: 'Sesiones de 1–3 h', note: 'Equilibrio entre detalle intradía y menos ruido.' },
  { id: '30m', label: '30 minutos', candle: '1 vela = 30 min', usedBy: 'Day trading', noise: 3, screen: 'Revisiones cada hora', note: 'Estructura intradía más clara.' },
  { id: '1h', label: '1 hora', candle: '1 vela = 1 h', usedBy: 'Day trading y swing', noise: 3, screen: 'Revisiones varias veces al día', note: 'Útil para contexto intradía y entradas swing.' },
  { id: '4h', label: '4 horas', candle: '1 vela = 4 h', usedBy: 'Swing trading', noise: 2, screen: '2–3 revisiones diarias', note: 'Compatible con un trabajo a tiempo completo.' },
  { id: '1d', label: 'Diario', candle: '1 vela = 1 sesión', usedBy: 'Swing y position', noise: 2, screen: '1 revisión al día', note: 'Datos gratuitos abundantes; ideal para aprender y backtesting.' },
  { id: '1w', label: 'Semanal', candle: '1 vela = 1 semana', usedBy: 'Position e inversión', noise: 1, screen: '1 revisión semanal', note: 'Tendencias de fondo; pocas operaciones.' },
  { id: '1M', label: 'Mensual', candle: '1 vela = 1 mes', usedBy: 'Inversión a largo plazo', noise: 1, screen: 'Revisión mensual', note: 'Contexto histórico amplio.' },
]

export interface Style {
  id: string; name: string; horizon: string; timeframes: string
  difficulty: Level; time: Level; frequency: Level; costs: Level; psych: Level
  hoursPerWeek: number // mínimo orientativo
  pros: string[]; cons: string[]; conditions: string; tech: string
}

export const STYLES: Style[] = [
  { id: 'scalping', name: 'Scalping', horizon: 'Segundos a minutos', timeframes: '1m–5m', difficulty: 5, time: 5, frequency: 5, costs: 5, psych: 5, hoursPerWeek: 20,
    pros: ['Muchas observaciones para medir resultados', 'Poca exposición a eventos nocturnos'], cons: ['Costes enormes en proporción al beneficio', 'Exigencia psicológica muy alta', 'Necesita ejecución rápida y barata'], conditions: 'Mercados muy líquidos con spreads mínimos.', tech: 'Plataforma rápida, datos en tiempo real (a menudo de pago), conexión estable.' },
  { id: 'day', name: 'Day trading', horizon: 'Minutos a horas (cierra en el día)', timeframes: '5m–1h', difficulty: 4, time: 4, frequency: 4, costs: 4, psych: 4, hoursPerWeek: 15,
    pros: ['Sin riesgo de gaps nocturnos', 'Feedback rápido'], cons: ['Mucho tiempo de pantalla', 'Riesgo de overtrading', 'Costes relevantes'], conditions: 'Activos con volatilidad intradía suficiente y liquidez.', tech: 'Datos intradía, plataforma con órdenes avanzadas.' },
  { id: 'swing', name: 'Swing trading', horizon: 'Días a semanas', timeframes: '4h–Diario', difficulty: 3, time: 2, frequency: 2, costs: 2, psych: 3, hoursPerWeek: 5,
    pros: ['Compatible con un trabajo', 'Costes menores en proporción', 'Datos diarios gratuitos para practicar'], cons: ['Gaps nocturnos y de fin de semana', 'Financiación en derivados', 'Menos operaciones para evaluar'], conditions: 'Mercados con tendencias o rangos de varios días.', tech: 'Datos diarios; alertas.' },
  { id: 'position', name: 'Position trading', horizon: 'Semanas a meses', timeframes: 'Diario–Semanal', difficulty: 3, time: 1, frequency: 1, costs: 1, psych: 3, hoursPerWeek: 3,
    pros: ['Poco tiempo de pantalla', 'Costes bajos'], cons: ['Drawdowns largos', 'Requiere mucha paciencia', 'Muy pocas operaciones al año'], conditions: 'Tendencias de fondo.', tech: 'Datos diarios/semanales.' },
  { id: 'inversion', name: 'Inversión a largo plazo', horizon: 'Años', timeframes: 'Semanal–Mensual', difficulty: 2, time: 1, frequency: 1, costs: 1, psych: 2, hoursPerWeek: 1,
    pros: ['Costes mínimos', 'Se beneficia de la prima de riesgo a largo plazo', 'Baja dedicación'], cons: ['Caídas grandes temporales', 'Resultados lentos'], conditions: 'Horizonte largo y diversificación.', tech: 'Bróker con fondos o ETFs de bajo coste.' },
  { id: 'algo', name: 'Trading algorítmico', horizon: 'Cualquiera', timeframes: 'Cualquiera', difficulty: 5, time: 4, frequency: 3, costs: 3, psych: 3, hoursPerWeek: 10,
    pros: ['Elimina la ejecución emocional', 'Reglas 100 % objetivas y comprobables'], cons: ['Riesgo de sobreajuste', 'Requiere programación y mantenimiento', 'Fallos técnicos'], conditions: 'Depende de la estrategia programada.', tech: 'Programación, datos limpios, entorno de backtesting y ejecución.' },
  { id: 'quant', name: 'Trading cuantitativo', horizon: 'Cualquiera', timeframes: 'Cualquiera', difficulty: 5, time: 4, frequency: 3, costs: 3, psych: 2, hoursPerWeek: 10,
    pros: ['Decisiones basadas en evidencia estadística', 'Investigación reproducible'], cons: ['Exige estadística y programación', 'Fácil engañarse con el ruido'], conditions: 'Requiere muestras grandes de datos.', tech: 'Python/estadística, datos históricos de calidad.' },
]
