# Fuentes de datos

- **Precios de mercado**: ninguno todavía. No se muestran precios, noticias ni estadísticas inventadas; las secciones que los necesitan lo dicen.
- **Previsto (fase 5)**: históricos públicos gratuitos sin clave (Binance para cripto) e importación de CSV propios.
- **Datos de ejemplo**: si se usan, se marcan siempre como ficticios.
- **Contenido**: cada lección cita sus fuentes (CNMV, ESMA, BIS, Investor.gov, artículos académicos con DOI y libros de referencia).
- **Datos del usuario**: solo en el navegador (localStorage).

## Mercados hoy (desde 0.6.0)
- `scripts/fetch-markets.mjs` se ejecuta en el workflow de despliegue (lunes a viernes 22:30 UTC y lunes a sábado 06:00 UTC, además de cada push).
- Fuente principal: Yahoo Finance (gráfico diario, 2 años). Respaldo: Binance (`data-api.binance.vision`) para cripto y Frankfurter (tipos del BCE) para euro/dólar. Si todo falla, se reutiliza el último archivo publicado y se marca como no actualizado.
- Sin claves API ni datos personales. El archivo generado no se guarda en el repositorio (`public/data/` está en `.gitignore`).
- Cálculos en `src/lib/marketStats.ts`: ratio de eficiencia de 63 sesiones (tendencia), percentil del ATR 14 en el último año (movimiento) y volatilidad anualizada de 20 días (riesgo: <15 % bajo, 15–30 % medio, ≥30 % alto).
