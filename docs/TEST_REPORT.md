# Informe de pruebas · 14-dic-2026

**Automáticas (vitest)**: 40/40 correctas en 4 archivos: cálculos de riesgo, métricas del diario, repetición espaciada, integridad del contenido (incluida la comprobación de las cifras citadas en las lecciones) y explicaciones entre paréntesis. Se ejecutan en cada publicación.

**Navegador (Chrome sin interfaz, Playwright)**, sobre la versión compilada:
- Las 54 rutas del menú más lecciones, módulos, herramientas y una ruta inexistente: todas cargan, con título y **sin errores de JavaScript**.
- Flujos: completar una lección, responder una pregunta, ver el progreso en el panel, recargar y conservar los datos, calculadora de tamaño, cambio de tema, descarga de copia de seguridad, inicio de un examen. Todos correctos.
- Revisión visual en escritorio (1366 px) y móvil (390 px).

**Errores encontrados y corregidos**: página de Favoritos entraba en un bucle de renderizado; iconos sin tamaño por defecto se veían enormes en las lecciones.

"Implementada y probada" significa: carga sin errores en el navegador y su lógica tiene pruebas automáticas o se ha probado su flujo principal.

**Sin probar todavía**: restaurar una copia en otro navegador, importación de imágenes en diario y cuaderno, Safari/iPhone.
