import type { Lesson } from './types'

const CNMV = { name: 'CNMV — Portal del inversor (guías y fichas para principiantes).', url: 'https://www.cnmv.es' }

// Lección 0: vocabulario mínimo para que las lecciones de psicología y riesgo se entiendan desde cero.
export const INTRO_LESSONS: Lesson[] = [
  {
    id: 'ini-palabras-basicas',
    module: 'inicio',
    title: 'Antes de empezar: las palabras que vas a oír',
    minutes: 10,
    objective: 'Conocer el vocabulario mínimo para seguir el curso sin perderte: operación, comprar y vender, bróker, stop, objetivo, R y cuenta de práctica.',
    simple: [
      'Hacer trading es comprar algo (una acción, una moneda, el oro…) para venderlo más tarde a otro precio. Cada vez que entras y sales es una operación. Si vendes más caro de lo que compraste, ganas; si vendes más barato, pierdes.',
      'También se puede ganar cuando el precio baja: se llama "ir corto" y lo veremos más adelante. Comprar esperando que suba se llama "ir largo".',
      'El bróker es la empresa que te deja operar, igual que un banco te deja tener una cuenta. Tú le das la orden y él la ejecuta en el mercado.',
      'El stop (o stop loss) es el precio al que decides salir si las cosas van mal, para que la pérdida no sea mayor de lo que aceptaste. El objetivo (take profit) es el precio al que recoges la ganancia. Los dos se deciden antes de entrar, con la cabeza fría.',
      'Una "R" es lo que arriesgas en una operación. Si estás dispuesto a perder 100 € y ganas 200 €, has ganado 2 R. Hablar en R en lugar de euros permite comparar operaciones de distinto tamaño.',
      'En el gráfico verás "velas": cada rectángulo resume lo que hizo el precio en un periodo (un minuto, una hora, un día). Verde si terminó más alto de lo que empezó, rojo si terminó más bajo. No hace falta más por ahora.',
      'Todo lo que hagas aquí es con la cuenta de práctica: dinero ficticio (los 10.000 € del panel) para aprender sin arriesgar nada real.',
    ],
    technical: [
      'El orden del curso es intencionado: primero psicología y gestión del riesgo, después el funcionamiento de los mercados y, más tarde, el análisis. La mayoría de errores de quien empieza no vienen de no saber leer un gráfico, sino de arriesgar demasiado y operar por impulso.',
      'Cada término nuevo aparece en el glosario (menú Academia → Glosario) y en la parte final de cada lección.',
    ],
    example: {
      title: 'Una operación de principio a fin',
      body: [
        'Aitor compra una acción a 50 €. Decide antes de entrar que, si baja a 48 €, sale (stop): arriesga 2 € por acción. Pone el objetivo en 54 €: puede ganar 4 €.',
        'Si toca 48 €, pierde 1 R. Si toca 54 €, gana 2 R, porque gana el doble de lo que arriesgaba.',
      ],
    },
    exercise: 'first-trade',
    mistakes: [
      'Entrar en una operación sin haber decidido antes dónde salir si sale mal.',
      'Pensar que hace falta entender todos los términos antes de empezar: se aprenden poco a poco, con la práctica.',
    ],
    summary: [
      'Operación = entrar y salir. Ir largo = ganar si sube; ir corto = ganar si baja.',
      'Stop = salida si va mal; objetivo = salida si va bien. Se deciden antes de entrar.',
      '1 R = lo que arriesgas en una operación.',
      'Aquí todo es con la cuenta de práctica: no hay dinero real en juego.',
    ],
    glossary: ['trading', 'broker', 'posicion-larga', 'posicion-corta', 'stop-loss', 'take-profit', 'r-multiplo'],
    questions: [
      { id: 'q-ini-1', type: 'mc', prompt: '¿Qué es el stop (stop loss)?', options: ['El precio al que recoges la ganancia', 'El precio al que sales si la operación va mal', 'La comisión del bróker', 'El momento en que cierra el mercado'], answer: 1, explanation: 'El stop limita la pérdida: es la salida que decides de antemano por si la operación va en tu contra.', difficulty: 1 },
      { id: 'q-ini-2', type: 'mc', prompt: 'Arriesgas 50 € en una operación y ganas 150 €. ¿Cuántas R has ganado?', options: ['1 R', '2 R', '3 R', '150 R'], answer: 2, explanation: '150 € entre los 50 € que arriesgabas = 3 R.', difficulty: 1 },
      { id: 'q-ini-3', type: 'tf', prompt: 'Ir corto significa ganar si el precio baja.', answer: true, explanation: 'Ir largo gana si sube; ir corto gana si baja.', difficulty: 1 },
    ],
    sources: [CNMV],
  },
]
