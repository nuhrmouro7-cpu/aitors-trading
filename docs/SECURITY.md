# Seguridad y privacidad

- Sin claves API en el código ni en la web. Sin conexión a brókers ni a cuentas reales. No se piden credenciales bancarias.
- El repositorio es público (requisito de GitHub Pages gratuito) pero solo contiene código. Los datos personales nunca salen del navegador salvo que el usuario descargue una copia.
- La web lleva `noindex, nofollow` para no aparecer en buscadores. Quien tenga el enlace puede abrirla, pero no ve los datos de otra persona.
- El texto del usuario se muestra sin interpretar HTML (renderizador Markdown propio y limitado).
- Restaurar una copia valida la estructura antes de sustituir nada y pide confirmación.
- Mejora opcional: Cloudflare Access gratuito para exigir inicio de sesión con correo.
