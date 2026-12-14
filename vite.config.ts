import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base relativa: la web funciona igual en GitHub Pages (/aitors-trading/) que abriendo dist/ en local.
export default defineConfig({
  base: './',
  plugins: [react()],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
} as Parameters<typeof defineConfig>[0])
