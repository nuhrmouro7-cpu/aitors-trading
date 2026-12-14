# Estado de funcionalidades

Generado a partir de `src/data/nav.ts` (la misma fuente que usa la página "Estado" de la web).

## General

| Sección | Ruta | Estado | Fase | Qué incluirá / qué falta |
|---|---|---|---|---|
| Dashboard | `#/` | Implementada y probada |  |  |
| Mi perfil | `#/perfil` | Implementada y probada |  |  |
| Mis objetivos | `#/objetivos` | Implementada y probada |  |  |
| Buscador global | `#/buscar` | Implementada y probada |  |  |

## Formación

| Sección | Ruta | Estado | Fase | Qué incluirá / qué falta |
|---|---|---|---|---|
| Aitors Academy | `#/academia` | Implementada y probada |  |  |
| Conceptos fundamentales | `#/academia/modulo/fundamentos` | Implementada y probada |  |  |
| Psicología y disciplina | `#/psicologia` | Implementada y probada |  |  |
| Análisis técnico | `#/academia/modulo/tecnico` | Pendiente de desarrollo | 3 | Nivel 3 completo: velas, estructura, indicadores con fórmulas canónicas y metodologías interpretativas con su nivel de evidencia. · Redacción de contenido y gráficos con datos históricos (fase 5). |
| Análisis fundamental | `#/academia/modulo/fundamental` | Pendiente de desarrollo | 3 | Nivel 4: macroeconomía, bancos centrales y valoración de empresas con fuentes oficiales. · Redacción de contenido. |
| Operativa de mercados | `#/operativa` | Pendiente de desarrollo | 3 | Entorno práctico de órdenes (mercado, limitada, stop, trailing), sesiones de Londres, Nueva York y Asia, gaps y noticias, con capital ficticio. · Motor de órdenes del simulador (fase 6). Las lecciones básicas de órdenes ya están en Fundamentos. |
| Temporalidades | `#/temporalidades` | Implementada, pendiente de pruebas |  |  |
| Estilos de trading | `#/estilos` | Implementada, pendiente de pruebas |  |  |
| Copy trading | `#/copy-trading` | Pendiente de desarrollo | 3 | Módulo educativo completo y evaluador de perfiles de traders (drawdown, consistencia, martingala, sesgo de supervivencia) basado en copy-trading-pro. · Redacción de contenido y portar el evaluador a la web. |
| Exámenes interactivos | `#/examenes` | Implementada y probada |  |  |
| Glosario financiero | `#/glosario` | Implementada y probada |  |  |

## Mercados

| Sección | Ruta | Estado | Fase | Qué incluirá / qué falta |
|---|---|---|---|---|
| Explorador de mercados | `#/mercados` | Implementada, pendiente de pruebas |  |  |
| Explorador de activos | `#/mercados/activos` | Pendiente de desarrollo | 5 | Fichas por activo concreto (BTC, EUR/USD, S&P 500…) con datos históricos, volatilidad y costes. · Integración de datos históricos gratuitos e importación CSV. |
| Comparador de activos | `#/mercados/comparador` | Pendiente de desarrollo | 5 | Cuestionario educativo de perfil y comparación de volatilidad, costes, correlaciones y temporalidad (asset-selection-pro). · Datos históricos para calcular métricas reales. |
| Gráficos financieros | `#/graficos` | Pendiente de desarrollo | 5 | Velas, volumen, indicadores, dibujo de niveles y etiqueta obligatoria del origen de los datos (real, retrasado, ficticio, importado). · Biblioteca de gráficos (Lightweight Charts, gratuita) y fuentes de datos. |
| Calendario económico | `#/calendario` | Pendiente de desarrollo | 5 | Eventos de bancos centrales, inflación y empleo con fuente, fecha y enlace. · Fuente gratuita fiable con condiciones de uso compatibles (en estudio). No se inventarán eventos. |
| Noticias financieras | `#/noticias` | Pendiente de desarrollo | 5 | Titular, fuente, fecha, enlace original y contexto educativo. · Fuente de noticias gratuita con licencia compatible. No se inventarán noticias. |
| Lista de seguimiento | `#/seguimiento` | Pendiente de desarrollo | 5 | Activos favoritos con último precio disponible, fecha y retraso. · Fuente de precios. |

## Laboratorio

| Sección | Ruta | Estado | Fase | Qué incluirá / qué falta |
|---|---|---|---|---|
| Aitors Quant Lab | `#/quant-lab` | Pendiente de desarrollo | 5 | Búsqueda de situaciones históricas comparables, frecuencias con intervalos de confianza, control de solapamiento y referencia base (quantitative-research-pro). · Datos históricos e importación CSV con validación. |
| Laboratorio de experimentos | `#/experimentos` | Pendiente de desarrollo | 5 | Experimentos con pregunta, hipótesis, metodología, resultados (también negativos) e historial de cambios. · Motor estadístico del Quant Lab. |
| Constructor de estrategias | `#/estrategias` | Pendiente de desarrollo | 5 | Reglas objetivas de entrada, salida, invalidación y riesgo, con versiones (strategy-development-pro). · Modelo de reglas compartido con el backtesting. |
| Backtesting | `#/backtesting` | Pendiente de desarrollo | 5 | Motor sin sesgo de anticipación, costes, walk-forward, Monte Carlo y métricas completas (backtesting-pro). · Datos históricos y constructor de estrategias. |
| Investigación histórica | `#/investigacion` | Pendiente de desarrollo | 5 | Estudios de estacionalidad, rachas y comportamiento tras movimientos extremos. · Datos históricos. |
| Análisis de probabilidades | `#/probabilidades` | Pendiente de desarrollo | 5 | Frecuencias condicionales con intervalos de confianza y referencia base. · Datos históricos. |
| Simulaciones Monte Carlo | `#/riesgos/ruina` | Implementada y probada |  |  |
| Comparador de estrategias | `#/comparador-estrategias` | Pendiente de desarrollo | 5 | Comparación de métricas y curvas entre estrategias y frente a una referencia. · Backtesting. |

## Práctica

| Sección | Ruta | Estado | Fase | Qué incluirá / qué falta |
|---|---|---|---|---|
| Simulador de trading | `#/simulador` | Pendiente de desarrollo | 6 | Cuenta de paper trading con balance, patrimonio, margen, stops, objetivos, costes e historial. · Fuente de precios (histórica o importada). |
| Market Replay | `#/market-replay` | Pendiente de desarrollo | 6 | Reproducción vela a vela sin ver el futuro, operaciones simuladas, anotaciones, modo aleatorio e informe final. · Datos históricos y motor de gráficos. |
| Entrenador de gráficos | `#/entrenador` | Pendiente de desarrollo | 6 | Ejercicios de lectura de gráficos sin mostrar el resultado hasta completarlos. · Datos históricos y herramienta de dibujo. |
| Simulador de copy trading | `#/copy-simulador` | Pendiente de desarrollo | 6 | Asignaciones ficticias a perfiles de traders y análisis de consecuencias. · Evaluador de copy trading. |
| Gestión de riesgos | `#/riesgos` | Implementada y probada |  |  |
| Calculadoras financieras | `#/calculadoras` | Implementada y probada |  |  |

## Espacio personal

| Sección | Ruta | Estado | Fase | Qué incluirá / qué falta |
|---|---|---|---|---|
| Diario inteligente | `#/diario` | Implementada y probada |  |  |
| Cuaderno personal | `#/cuaderno` | Implementada y probada |  |  |
| Mis estrategias | `#/mis-estrategias` | Pendiente de desarrollo | 5 | Biblioteca de estrategias propias con versiones y resultados. · Constructor de estrategias. |
| Mis investigaciones | `#/mis-investigaciones` | Pendiente de desarrollo | 5 | Historial de experimentos y estudios. · Laboratorio de experimentos. |
| Mis estadísticas | `#/estadisticas` | Implementada y probada |  |  |
| Mi progreso | `#/progreso` | Implementada y probada |  |  |
| Mis favoritos | `#/favoritos` | Implementada y probada |  |  |

## Inteligencia artificial

| Sección | Ruta | Estado | Fase | Qué incluirá / qué falta |
|---|---|---|---|---|
| Aitors AI | `#/ia` | Prototipo funcional |  |  |
| Tutor contextual | `#/ia/tutor` | Prototipo funcional |  |  |
| Investigador financiero | `#/ia/investigador` | Prototipo funcional |  |  |
| Programador de indicadores | `#/ia/programador` | Prototipo funcional |  |  |
| Evaluador de estrategias | `#/ia/evaluador` | Prototipo funcional |  |  |
| Analista del rendimiento | `#/ia/analista` | Prototipo funcional |  |  |

## Sistema

| Sección | Ruta | Estado | Fase | Qué incluirá / qué falta |
|---|---|---|---|---|
| Configuración | `#/ajustes` | Implementada y probada |  |  |
| Integraciones | `#/integraciones` | Implementada, pendiente de pruebas |  |  |
| Fuentes de datos | `#/fuentes-datos` | Implementada, pendiente de pruebas |  |  |
| Exportación e importación | `#/datos` | Implementada y probada |  |  |
| Copias de seguridad | `#/datos/copias` | Implementada y probada |  |  |
| Estado de funcionalidades | `#/estado` | Implementada y probada |  |  |


- 0.7.0: Simulador y Market Replay (`/simulador`) → probada. Nota sobre 10 en preguntas y exámenes. Borrar y repetir lecciones, exámenes, charla y operaciones.
