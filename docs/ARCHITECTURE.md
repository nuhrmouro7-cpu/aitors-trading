# Arquitectura

- **Web estática**: Vite + React 19 + TypeScript. Sin servidor ni base de datos. Se publica en GitHub Pages con `.github/workflows/deploy.yml`.
- **Rutas con almohadilla** (`#/academia`), para que funcione en GitHub Pages y abriendo el archivo localmente.
- **Estado**: un único documento JSON versionado en `localStorage` (`aitors-trading:v1`), en `src/lib/store.ts`. Se valida y migra al cargar, se guarda con retardo de 250 ms y se sincroniza entre pestañas.
- **Cálculos** puros y con pruebas en `src/lib/` (`risk.ts`, `journal.ts`, `srs.ts`, `selectors.ts`).
- **Contenido** en `src/data/` (lecciones, glosario, mercados, navegación con el estado de cada sección). `plain.ts` añade las explicaciones entre paréntesis.
- **Gráficos** SVG propios (`src/components/Chart.tsx`). Lightweight Charts llegará en la fase 5.
- **Claude**: sin API ni claves. La web prepara la pregunta con el contexto autorizado, la copia y abre claude.ai (`src/lib/claude.ts`).
