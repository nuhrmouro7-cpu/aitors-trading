# Guía de instalación

Requisitos: Node 22.

```bash
npm ci
npm run dev      # desarrollo en http://localhost:5173
npx vitest run   # pruebas
npm run build    # genera dist/
```

**Publicar**: cada `push` a `main` ejecuta las pruebas, compila y publica en GitHub Pages (Ajustes del repositorio → Pages → Source: GitHub Actions).

**Copias de seguridad**: en la web, *Datos → Copias de seguridad*. El archivo `.json` se puede restaurar en otro navegador u ordenador.
