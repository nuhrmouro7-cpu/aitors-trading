# Cambios

## 0.1.0 · 14-dic-2026
- Primera versión publicada: fases 1–3.
- Lección 0 "Antes de empezar" y explicaciones automáticas entre paréntesis para quien empieza de cero.
- Detalles técnicos de cada lección en un desplegable opcional.

## 0.2.0 · 14-dic-2026
- Menú sencillo (12 apartados) y página "Todas las secciones".
- Sin etiqueta "Simulación": se habla de "cuenta de práctica".
- Psicología: "Charla diaria" con preguntas una a una y respuestas breves.
- Lecciones paso a paso con pregunta rápida y lectura en voz alta.
- "Preguntar a Claude" abre Claude con la cuenta del usuario y la pregunta ya escrita (sin coste extra).
- Chat dentro de la web preparado pero desactivado (opcional, de pago por uso; ver CHAT_SETUP).
- Academia por temas con la psicología intercalada y charla diaria como paso fijo antes de estudiar.
- Ejercicio práctico en todas las lecciones (10 nuevos: primera operación, mover el mercado, órdenes, detectar estafas, clasificar, plan propio…).

## 0.3.0 · 14-dic-2026
- Nivel 2 «Los mercados por dentro»: 12 lecciones nuevas en 3 temas, con la psicología intercalada.
- 12 ejercicios nuevos: índice de juguete, coste de comisiones de un fondo, operar EUR/USD, reloj de mercados, riesgo correlacionado, límites de apalancamiento, ordenar la rutina y 5 de clasificar.
- La academia agrupa los temas por nivel.
- Charla de bienvenida y página «Mi programa»: la web guarda la meta, el motivo, los días y minutos de estudio, los mercados que interesan y lo que preocupa, y con eso calcula el ritmo semanal, las lecciones de cada semana, si va al día y una fecha estimada de fin. La meta se recuerda en el inicio y en la charla diaria.
- Frases de ánimo al empezar cada lección (cambian según si empieza tema, vuelve tras días sin estudiar, va al día o por detrás) y al completarla.

## 0.4.0 · 14-dic-2026
- Programa personal (charla de bienvenida) y frases de ánimo en cada lección.
- Nivel 3 «Leer gráficos»: 12 lecciones en 3 temas, con 12 ejercicios sobre gráficos de velas (construir una vela, zoom de temporalidades, tendencia o rango, ¿real o azar?, encontrar el soporte, media móvil, RSI, stop con ATR…).
- Indicadores (media, RSI, ATR) con definiciones canónicas y tests.
- Nivel 4 «Economía y noticias»: 8 lecciones en 2 temas con 8 ejercicios (inflación y poder de compra, PER de dos empresas, efectos de los tipos, escenarios…).

## 0.5.0 · 14-dic-2026
- Niveles 5 «Pensar con datos» y 6 «Tu propio plan»: curso completo con 66 lecciones.
- 9 ejercicios nuevos (monedas y ventaja, diez personas con la misma estrategia, la media "mágica" y el sobreajuste, plan en una página y carta al trader que quiero ser, que se guardan en el cuaderno…).
- Guía «Por dónde empezar» abajo a la derecha, con 5 pasos que se marcan solos (minimizable).

## 0.6.0 · 14-dic-2026
- Nuevo apartado **Mercados hoy** (`/mercados-hoy`): oro, plata, Brent, IBEX 35, S&P 500, Nasdaq 100, DAX, euro/dólar, bitcoin y ethereum con datos reales de cierre diario.
- Cada mercado se explica de un vistazo: barra de tendencia (📈/📉/↔️), medidor de "cuánto se mueve", nivel de riesgo y semáforo de 4 comprobaciones para principiantes. Nunca da un porcentaje de "recomendación de compra".
- Ficha de cada mercado: resumen en lenguaje sencillo, cambios (hoy, semana, mes, año), gráfico de velas con media de 50 sesiones, tamaño de posición orientativo para la cuenta de práctica y botón "Analízalo con Claude".
- Guía "¿Cómo empiezo?" en 5 pasos y resumen de mercados en el inicio.
- Datos: GitHub Actions los descarga cada día (Yahoo Finance; respaldo Binance y BCE/Frankfurter) en `public/data/markets.json`. Sin claves ni costes.

## 0.7.0 · 14-dic-2026
- **Simulador** (`/simulador`) con precios reales y la cuenta de práctica:
  - "Practicar con el pasado": partida vela a vela sobre un día real sin decir la fecha (Market Replay).
  - "Con el precio de hoy": operaciones al último cierre que se resuelven solas con los datos de cada día.
  - Stop obligatorio, objetivo, riesgo en % con aviso si supera el plan, costes aproximados y conversión $→€.
  - Resultado en € y en R explicado, "¿cómo te has sentido?" y guardado en el diario. "Mis resultados" con estadísticas.
- **Nota sobre 10** en las preguntas de cada lección, en los exámenes y en la evaluación inicial: etiqueta (Fatal, Mal, Regular, Bien, Muy bien, Perfecto), qué ha fallado, la respuesta correcta con su explicación y lecciones para repasar.
- **Borrar y repetir**: repetir una lección desde cero, repetir las preguntas o un examen, borrar intentos del historial, borrar y repetir la charla diaria, borrar operaciones del simulador o empezar la cuenta de práctica de cero.

## 0.7.1 · 14-dic-2026
- Portada de bienvenida al entrar ("Bienvenido a Aitors Trading… ¿Estás listo?") que se desliza hacia arriba al pulsar el botón. Una vez por visita; si ya ha empezado el curso, dice "Bienvenido de nuevo".
- La guía "Por dónde empezar" pasa a ser un botón pequeño: "¿No sabes por dónde empezar? Pincha aquí".
- Portada: salida animada más lenta (el texto se desvanece, la portada sube con forma de telón curvo y la web aparece subiendo) y se puede deslizar con el dedo hacia arriba.
- Portada en ordenador: se pasa como una diapositiva arrastrando con el ratón, con la rueda o con las flechas; efecto de telón con desenfoque y gráfico que sube.
- Portada: fondo de velas rojas y verdes que aparecen una a una (decorativas, no son datos de mercado).
- Portada: las velas se desplazan sin parar como un gráfico en directo (bucle sin saltos).
- Portada: la animación funciona aunque el ordenador tenga activado "reducir animaciones"; la dirección con ?portada la muestra otra vez.
