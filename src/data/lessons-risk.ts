import type { Lesson } from './types'

const THARP = { name: 'Tharp, V. K. (2008). Van Tharp\'s Definitive Guide to Position Sizing. International Institute of Trading Mastery.', note: 'Origen del uso de múltiplos de R y del SQN.' }
const VINCE = { name: 'Vince, R. (1990). Portfolio Management Formulas. John Wiley & Sons.', note: 'Fracción fija y riesgo de ruina.' }
const KELLY = { name: 'Kelly, J. L. (1956). A New Interpretation of Information Rate. Bell System Technical Journal, 35(4), 917–926.', url: 'https://doi.org/10.1002/j.1538-7305.1956.tb03809.x' }
const CALC = { name: 'Fórmulas implementadas en el motor de riesgo de Aitors Trading (src/lib/risk.ts), con tests automáticos de casos conocidos.' }

export const RISK_LESSONS: Lesson[] = [
  {
    id: 'riesgo-por-operacion',
    module: 'riesgo',
    title: 'Riesgo por operación: la regla del 1 %',
    minutes: 12,
    objective: 'Entender por qué se arriesga un porcentaje pequeño y fijo del capital en cada operación.',
    simple: [
      'El riesgo de una operación es lo que pierdes si el precio toca tu stop. No es lo que inviertes, es lo que puedes perder.',
      'Muchos traders profesionales arriesgan entre el 0,5 % y el 2 % de su capital por operación. Con un 1 %, necesitarías 10 pérdidas seguidas para perder cerca del 10 % de la cuenta. Con un 10 %, 10 pérdidas seguidas te dejarían con un 35 % de lo que tenías.',
      'Arriesgar poco no es ser cobarde: es lo que te permite sobrevivir a las rachas malas, que siempre llegan, y seguir aprendiendo.',
    ],
    technical: [
      'Con riesgo fraccional fijo r, tras k pérdidas el capital es C·(1−r)^k. Para r = 1 % y k = 10: 0,99^10 ≈ 0,904 → −9,6 %.',
      'Definimos 1 R como el importe arriesgado en una operación. Expresar resultados en R permite comparar operaciones de distinto tamaño y activo.',
      'El criterio de Kelly da la fracción que maximiza el crecimiento logarítmico, pero es muy sensible a errores en la estimación de la ventaja; en la práctica se usan fracciones muy inferiores.',
    ],
    example: { title: '10.000 € de capital virtual', body: ['Riesgo del 1 % → 100 € por operación = 1 R.', 'Si una operación gana 250 €, el resultado es +2,5 R. Si pierde 100 €, −1 R.'] },
    exercise: 'streak',
    mistakes: ['Confundir el importe invertido con el riesgo.', 'Arriesgar más en las operaciones "que lo tienen claro".', 'Calcular el riesgo sin incluir comisiones.'],
    summary: ['Riesgo = pérdida si salta el stop.', 'Riesgo fijo y pequeño (0,5–2 %) para sobrevivir a rachas.', '1 R = importe arriesgado; mide resultados en R.'],
    glossary: ['r-multiplo', 'stop-loss', 'drawdown'],
    questions: [
      { id: 'q-r1-1', type: 'num', prompt: 'Con 10.000 € y un riesgo del 1 %, ¿cuántos euros es 1 R?', answer: 100, tolerance: 0.01, unit: '€', explanation: '10.000 × 1 % = 100 €.', difficulty: 1 },
      { id: 'q-r1-2', type: 'mc', prompt: 'El riesgo de una operación es…', options: ['El dinero que inviertes en ella', 'Lo que pierdes si el precio toca el stop', 'El margen que bloquea el bróker', 'El beneficio que esperas'], answer: 1, explanation: 'Riesgo = distancia al stop × tamaño (+ costes). El importe invertido o el margen son otra cosa.', difficulty: 1 },
      { id: 'q-r1-3', type: 'num', prompt: 'Si una operación con 1 R = 100 € gana 250 €, ¿cuántos R son?', answer: 2.5, tolerance: 0.01, unit: 'R', explanation: '250 / 100 = 2,5 R.', difficulty: 1 },
      { id: 'q-r1-4', type: 'tf', prompt: 'Arriesgando el 1 % por operación, 10 pérdidas seguidas suponen perder exactamente el 10 % del capital.', answer: false, explanation: 'Como el 1 % se calcula sobre el capital que queda, se pierde algo menos: 1 − 0,99¹⁰ ≈ 9,6 %.', difficulty: 2 },
    ],
    sources: [THARP, KELLY, CALC],
  },
  {
    id: 'tamano-posicion',
    module: 'riesgo',
    title: 'Cómo calcular el tamaño de la posición',
    minutes: 14,
    objective: 'Calcular cuántas unidades comprar o vender para que, si salta el stop, pierdas exactamente el riesgo planificado.',
    simple: [
      'El orden correcto es: primero decides dónde está el stop (donde tu idea deja de ser válida), luego cuánto quieres arriesgar, y al final calculas el tamaño. Nunca al revés.',
      'Fórmula: tamaño = riesgo en € / (distancia al stop × valor de cada punto). En acciones, cada punto vale 1 € por acción (si cotiza en euros).',
      'Si el stop está lejos, el tamaño será pequeño; si está cerca, será mayor. Así el riesgo en euros siempre es el mismo.',
    ],
    technical: [
      'Unidades = (C · r) / (|entrada − stop| · valor_punto). Se redondea hacia abajo al tamaño mínimo negociable para no superar el riesgo.',
      'Valor nocional = unidades · precio · valor_punto. Apalancamiento implícito = nocional / capital. Un stop muy ajustado puede exigir un nocional muy grande: comprueba el margen.',
      'Variante por volatilidad: stop = k · ATR. Normaliza el riesgo entre activos con distinta volatilidad.',
    ],
    example: { title: 'Acción a 100 € con stop en 98 €', body: ['Capital 10.000 €, riesgo 1 % = 100 €. Distancia al stop = 2 €.', 'Tamaño = 100 / 2 = 50 acciones. Nocional = 5.000 €. Si salta el stop pierdes 100 € (más costes).'] },
    exercise: 'position-size',
    mistakes: ['Decidir primero cuántas acciones comprar y luego poner el stop donde "quepa".', 'Olvidar el valor por punto en futuros o CFD.', 'Redondear hacia arriba.'],
    summary: ['Stop → riesgo → tamaño, en ese orden.', 'Tamaño = riesgo / (distancia × valor punto).', 'Redondea siempre hacia abajo.'],
    glossary: ['tamano-de-posicion', 'valor-nocional', 'atr'],
    questions: [
      { id: 'q-r2-1', type: 'num', prompt: 'Capital 10.000 €, riesgo 1 %, entrada 50 €, stop 48 €. ¿Cuántas acciones?', answer: 50, tolerance: 0, unit: 'acciones', explanation: 'Riesgo 100 € / distancia 2 € = 50 acciones.', difficulty: 1 },
      { id: 'q-r2-2', type: 'mc', prompt: '¿Qué se decide primero?', options: ['El número de acciones', 'La ubicación del stop según el análisis', 'El apalancamiento', 'El objetivo de beneficio mensual'], answer: 1, explanation: 'El stop sale del análisis (dónde se invalida la idea); el tamaño se deriva de él.', difficulty: 1 },
      { id: 'q-r2-3', type: 'num', prompt: 'Capital 5.000 €, riesgo 2 %, entrada 20 €, stop 19,50 €. ¿Cuántas acciones?', answer: 200, tolerance: 0, unit: 'acciones', explanation: 'Riesgo 100 € / 0,50 € = 200 acciones.', difficulty: 2 },
      { id: 'q-r2-4', type: 'tf', prompt: 'Si el stop está más lejos, para arriesgar lo mismo hay que reducir el tamaño.', answer: true, explanation: 'Tamaño y distancia al stop son inversamente proporcionales para un riesgo fijo.', difficulty: 1 },
    ],
    sources: [THARP, VINCE, CALC],
  },
  {
    id: 'ratio-beneficio-riesgo',
    module: 'riesgo',
    title: 'Ratio beneficio/riesgo y tasa de acierto',
    minutes: 12,
    objective: 'Relacionar el ratio beneficio/riesgo con la tasa de acierto mínima necesaria para no perder.',
    simple: [
      'El ratio beneficio/riesgo (R:R) compara lo que puedes ganar con lo que puedes perder. Si arriesgas 1 para ganar 2, el ratio es 2.',
      'Cuanto mayor es el ratio, menos veces necesitas acertar. Con ratio 1 necesitas acertar más del 50 %; con ratio 2, más del 33 %; con ratio 3, más del 25 %.',
      'Cuidado: un ratio alto suele significar que el objetivo está más lejos y se alcanza menos veces. Ratio y acierto van juntos; ninguno por separado dice si una estrategia es buena.',
    ],
    technical: [
      'Acierto de equilibrio = 1 / (1 + RR). Con costes por operación c (en unidades de precio), el ratio neto es (beneficio − c) / (riesgo + c).',
      'La esperanza es E = p·RR − (1 − p) en R, y será positiva solo si p > 1/(1+RR).',
    ],
    example: { title: 'Compra en 100, stop en 95, objetivo en 110', body: ['Riesgo 5, beneficio 10 → RR = 2. Acierto mínimo = 1/3 ≈ 33,3 %.', 'Con 0,5 de coste: RR neto = 9,5 / 5,5 ≈ 1,73 → acierto mínimo ≈ 36,7 %.'] },
    exercise: 'rr',
    mistakes: ['Buscar solo ratios muy altos sin comprobar cuántas veces se alcanzan.', 'Ignorar los costes en el ratio.', 'Mover el objetivo durante la operación sin motivo del plan.'],
    summary: ['RR = beneficio / riesgo.', 'Acierto mínimo = 1 / (1 + RR).', 'Ratio y acierto se evalúan juntos y netos de costes.'],
    glossary: ['ratio-beneficio-riesgo', 'tasa-de-acierto', 'esperanza-matematica'],
    questions: [
      { id: 'q-r3-1', type: 'num', prompt: 'Con un ratio de 3, ¿cuál es la tasa de acierto mínima para no perder (en %)?', answer: 25, tolerance: 0.1, unit: '%', explanation: '1 / (1 + 3) = 0,25 = 25 %.', difficulty: 1 },
      { id: 'q-r3-2', type: 'mc', prompt: 'Venta en 50, stop en 52, objetivo en 46. ¿Ratio?', options: ['1', '2', '3', '0,5'], answer: 1, explanation: 'Riesgo 2, beneficio 4 → ratio 2.', difficulty: 1 },
      { id: 'q-r3-3', type: 'tf', prompt: 'Una estrategia con ratio 5 es siempre mejor que una con ratio 1,5.', answer: false, explanation: 'Depende de la tasa de acierto: un ratio 5 que solo se alcanza el 10 % de las veces pierde dinero.', difficulty: 2 },
    ],
    sources: [THARP, CALC],
  },
  {
    id: 'drawdown-recuperacion',
    module: 'riesgo',
    title: 'Drawdown, rachas y la matemática de la recuperación',
    minutes: 13,
    objective: 'Comprender por qué las pérdidas grandes son tan difíciles de recuperar.',
    simple: [
      'El drawdown es cuánto ha caído tu cuenta desde su punto más alto. Si llegaste a 12.000 € y ahora tienes 9.000 €, tu drawdown es del 25 %.',
      'Recuperar no es simétrico: si pierdes un 50 %, necesitas ganar un 100 % para volver al inicio. Si pierdes un 20 %, necesitas un 25 %.',
      'Por eso la prioridad número uno es no sufrir pérdidas grandes. Es mucho más fácil evitar un 50 % de caída que recuperarlo.',
    ],
    technical: [
      'Ganancia necesaria = d / (1 − d), donde d es la pérdida en fracción. Crece de forma no lineal y tiende a infinito cuando d → 100 %.',
      'Drawdown máximo = máx_t (pico_t − capital_t) / pico_t. En backtests y diario se mide también en R.',
    ],
    example: { title: 'Tabla rápida', body: ['−10 % → +11,1 %', '−25 % → +33,3 %', '−50 % → +100 %', '−75 % → +300 %'] },
    exercise: 'recovery',
    mistakes: ['Pensar que una pérdida del 30 % se recupera con un 30 %.', 'Aumentar el riesgo durante un drawdown para salir antes.'],
    summary: ['Drawdown = caída desde máximos.', 'Recuperación = d / (1 − d).', 'Evitar pérdidas grandes es prioritario.'],
    glossary: ['drawdown', 'racha'],
    questions: [
      { id: 'q-r4-1', type: 'num', prompt: 'Tras perder un 50 %, ¿qué porcentaje hay que ganar para volver al capital inicial?', answer: 100, tolerance: 0.1, unit: '%', explanation: '0,5 / (1 − 0,5) = 1 = 100 %.', difficulty: 1 },
      { id: 'q-r4-2', type: 'num', prompt: 'Tras perder un 20 %, ¿qué porcentaje hay que ganar?', answer: 25, tolerance: 0.1, unit: '%', explanation: '0,2 / 0,8 = 0,25 = 25 %.', difficulty: 1 },
      { id: 'q-r4-3', type: 'mc', prompt: 'Máximo 12.000 €, capital actual 9.000 €. ¿Drawdown?', options: ['3 %', '25 %', '33 %', '75 %'], answer: 1, explanation: '(12.000 − 9.000) / 12.000 = 25 %.', difficulty: 1 },
    ],
    sources: [VINCE, CALC],
  },
  {
    id: 'esperanza-matematica',
    module: 'riesgo',
    title: 'Esperanza matemática: qué hace rentable (o no) una estrategia',
    minutes: 13,
    objective: 'Calcular la esperanza por operación y entender por qué es la métrica central.',
    simple: [
      'La esperanza matemática responde a: "de media, ¿cuánto gano o pierdo por operación si repito esto muchas veces?".',
      'Se calcula combinando cuántas veces aciertas, cuánto ganas cuando aciertas y cuánto pierdes cuando fallas. Una estrategia puede acertar poco y ser positiva, o acertar mucho y ser negativa.',
      'La esperanza se estima con datos, nunca con intuición, y necesita muchas operaciones para ser fiable.',
    ],
    technical: [
      'E[R] = p·G − (1 − p)·P − c, con p = acierto, G = ganancia media en R, P = pérdida media en R y c = costes por operación en R.',
      'La incertidumbre de la estimación cae con √n: con 30 operaciones el error típico de la media sigue siendo grande. Usa intervalos de confianza (Quant Lab, fase 5).',
    ],
    example: { title: 'Dos estrategias', body: ['A: 70 % de acierto, gana 0,5 R, pierde 1,5 R → 0,35 − 0,45 = −0,10 R.', 'B: 35 % de acierto, gana 2,5 R, pierde 1 R → 0,875 − 0,65 = +0,225 R.'] },
    exercise: 'expectancy',
    mistakes: ['Juzgar una estrategia solo por su tasa de acierto.', 'Calcular la esperanza con 10 operaciones y darla por buena.', 'Olvidar los costes.'],
    summary: ['E = p·G − (1−p)·P − costes.', 'Acierto alto no implica esperanza positiva.', 'Hace falta una muestra grande.'],
    glossary: ['esperanza-matematica', 'tasa-de-acierto', 'profit-factor'],
    questions: [
      { id: 'q-r5-1', type: 'num', prompt: 'Acierto 50 %, ganancia media 1,5 R, pérdida media 1 R, sin costes. ¿Esperanza en R?', answer: 0.25, tolerance: 0.01, unit: 'R', explanation: '0,5 × 1,5 − 0,5 × 1 = 0,25 R.', difficulty: 1 },
      { id: 'q-r5-2', type: 'tf', prompt: 'Una estrategia con un 80 % de acierto siempre tiene esperanza positiva.', answer: false, explanation: 'Si las pérdidas son muy grandes frente a las ganancias, la esperanza puede ser negativa.', difficulty: 1 },
      { id: 'q-r5-3', type: 'num', prompt: 'Acierto 40 %, gana 2 R, pierde 1 R, costes 0,1 R por operación. ¿Esperanza neta en R?', answer: 0.1, tolerance: 0.01, unit: 'R', explanation: '0,4 × 2 − 0,6 × 1 − 0,1 = 0,1 R.', difficulty: 2 },
    ],
    sources: [THARP, CALC],
  },
]
