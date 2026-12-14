# Activar el chat con IA (unos 15 minutos)

El chat necesita dos cosas: una **clave de Anthropic** (el pago por uso de Claude) y un **pequeño servidor gratuito en Cloudflare** que guarda esa clave. La clave nunca va dentro de la web porque la web es pública.

## 1. Clave de Anthropic (pago por uso)
1. Entra en https://console.anthropic.com y crea una cuenta (es distinta de la de claude.ai).
2. En **Billing**, añade una tarjeta y carga un saldo pequeño.
3. En **Limits**, pon un **límite de gasto mensual** (por ejemplo 10 €). Si se alcanza, el chat deja de responder y no se cobra más.
4. En **API Keys → Create Key**, ponle de nombre `aitors-chat` y copia la clave (empieza por `sk-ant-`). Solo se muestra una vez.

## 2. Servidor gratuito en Cloudflare
1. Crea una cuenta gratuita en https://dash.cloudflare.com.
2. Ve a **Workers & Pages → Create → Create Worker**, llámalo `aitors-chat` y pulsa **Deploy**.
3. Pulsa **Edit code**, borra todo, pega el contenido de [`worker/aitors-chat.js`](../worker/aitors-chat.js) y pulsa **Deploy**.
4. En **Settings → Variables and Secrets**, añade dos de tipo **Secret**:
   - `ANTHROPIC_API_KEY` → la clave del paso 1.
   - `ACCESS_CODE` → una contraseña que inventéis (la usará Aitor en su navegador).
5. Copia la dirección del Worker (algo como `https://aitors-chat.TU-NOMBRE.workers.dev`).

## 3. Conectar la web
En la web: **Configuración → Chat con IA**, pega la dirección y el código de acceso, **Guardar** y **Probar conexión**. Hay que hacerlo una vez en cada navegador o móvil que se use.

## Seguridad y coste
- La clave solo vive en Cloudflare. Sin el código de acceso, el servidor no responde, y solo acepta peticiones desde la web de Aitors Trading.
- Modelo: Claude Opus 5.5 con esfuerzo bajo. Cada pregunta cuesta unos pocos céntimos. Para gastar mucho menos se puede cambiar `MODEL` a `claude-haiku-5-5` en el Worker (menos preciso).
- Para cortar el chat al momento: borra la clave en console.anthropic.com o cambia `ACCESS_CODE`.
