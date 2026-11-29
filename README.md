# Nexus Web Studio — Sitio y Panel Administrativo

Sitio corporativo y panel administrativo de **Nexus Web Studio**, agencia de desarrollo web fullstack y webapps. Aplicación en español (`lang="es"`) con sitio público, panel privado protegido mediante cookies `HttpOnly`, integración opcional con Google Sheets vía cuenta de servicio y módulo de auditoría de solo lectura con Gemini API en el servidor.

## Arquitectura implementada

- **Frontend (`src/`)**: React + TypeScript + Tailwind CSS v4 (tokens en `src/index.css`) + React Router.
  - Diseño «nocturno eléctrico»: grafito con acento azul/cian en modo noche y superficies claras con el mismo acento en modo día. Tipografías Space Grotesk (display), Plus Jakarta Sans (cuerpo) y JetBrains Mono (datos). Modo día-noche automático por hora local: día `6:00 a. m. – 5:59 p. m.`, noche `6:00 p. m. – 5:59 a. m.`.
  - Navegación pública: `Inicio`, `Proyectos web`, `Servicios`, `Precios`, `Sobre nosotros`, `Contactos` e `Ingresar / Cerrar sesión`. Las rutas heredadas `/vida-personal`, `/vida-academica`, `/vida-laboral`, `/vida-politica` e `/historia` muestran ahora páginas de agencia (Equipo, Proceso, Casos, Trayectoria y Sobre nosotros).
  - Las rutas inexistentes muestran una página 404 animada con el texto «ESTA PAGINA NO EXISTA» bajo el número, un personaje guía animado en SVG y accesos para volver al inicio, ver proyectos o contactar; respeta `prefers-reduced-motion` y marca la ruta como `noindex, nofollow`. En Vercel se sirve `public/404.html` con estado 404; en local responde el catch-all de React Router.
  - Panel privado: `/dashboard/:modulo` con barra lateral colapsable y cuatro módulos (Inicio, Proyectos web, Base de datos y Configuración). El resto de la información se consume desde el sitio público.
  - Los nombres internos de campos y pestañas de Google Sheets (`jacSummary`, `edilSummary`, `Vida académica`, etc.) se conservan por compatibilidad con los datos existentes; en la interfaz se presentan con etiquetas de agencia.
- **Backend (`server.ts` + `server/`)**: Express + TypeScript organizado por servicios (`auth`, `sheets`, `ai`, `validation`, `config`).
  - Autenticación con hash `scrypt` + token HMAC-SHA256 en cookie `HttpOnly`, `SameSite=Lax`, más verificación de origen (`Origin`) contra CSRF.
  - Almacenamiento persistente local (`data/store.json`) y fotos subidas en `data/uploads/` (JPG, PNG o WebP, máximo 5 MB).
  - Sincronización opcional con Google Sheets API v4 mediante JWT RSA-SHA256 de cuenta de servicio. La pestaña de información usa `GOOGLE_SHEETS_INFORMATION_SHEET_NAME` (por defecto `Información`) y guarda la URL pública de la foto en `B2` cuando las credenciales están configuradas.

## SEO y visibilidad

- `public/robots.txt` permite indexar el sitio público y excluye únicamente las rutas privadas o técnicas `/api`, `/dashboard`, `/panel` y `/iniciar-sesion`. Las seis páginas públicas canónicas se declaran en `sitemap.xml`.
- `public/sitemap.xml` lista las seis páginas públicas canónicas: `/`, `/proyectos-web`, `/servicios`, `/precios`, `/sobre-nosotros` y `/contactos`.
- `index.html` incluye `canonical`, Open Graph, Twitter Card, directiva `robots` y datos estructurados JSON-LD (`Organization`, `WebSite` y los cuatro servicios).
- `src/lib/seo.ts` aplica título, descripción, canonical y `noindex` según la ruta. Las rutas heredadas `/proyectos` y `/historia` apuntan como canónicas a `/proyectos-web` y `/sobre-nosotros`.
- La verificación en Google Search Console requiere el token TXT/DNS que Google entrega al propietario; no se guarda en el repositorio.
- El Perfil de Negocio de Google se crea o reclama desde la cuenta de Google del negocio con datos reales (nombre, categoría, área de servicio, teléfono y verificación). No se inventaron datos de contacto ni ubicación en el sitio.

## Estructura de Google Sheets requerida

Si conectas Google Sheets, la primera fila de la hoja debe contener exactamente estos 9 encabezados:

`id`, `section`, `category`, `title`, `period`, `detail`, `status`, `visibility`, `sort_order`

- **Caché y disponibilidad**: El backend cachea la lectura de Google Sheets por 60 segundos y respalda en `data/store.json`. Los cambios guardados en el panel se escriben de inmediato; si Google Sheets falla o no tiene credenciales, el panel reporta la incidencia sin ocultar el error y las rutas públicas continúan filtrando estrictamente `visibility === "publica"`.

## Variables de entorno del servidor

Configura estas variables en `.env` (local, ignorado por Git) o en **Settings → Secrets** del servidor (nunca subas secretos al repositorio):

- `PORT`: Puerto HTTP (por defecto `3000`).
- `APP_URL`: URL pública de la aplicación.
- `SESSION_SECRET`: Cadena aleatoria larga para firmar cookies de sesión.
- `ADMIN_USERNAME`: Usuario administrador inicial en producción.
- `ADMIN_PASSWORD_HASH`: Hash `salt:hash` generado con `scrypt` para producción (o `ADMIN_PASSWORD` en desarrollo).
- `OPENAI_API_KEY`: Clave del servidor para generar respuestas de los agentes personalizados.
- `OPENAI_MODEL`: Modelo de OpenAI para los agentes personalizados (por defecto `gpt-6-luna`).
- `GEMINI_API_KEY`: Clave del servidor para el agente **Auditor Full Stack de Nexus Web Studio** y las auditorías programadas.
- `GOOGLE_SHEETS_SPREADSHEET_ID`: ID de la hoja de cálculo.
- `GOOGLE_SHEETS_SHEET_NAME`: Nombre de la pestaña (por defecto `Registros`).
- `GOOGLE_SHEETS_INFORMATION_SHEET_NAME`: Pestaña donde se guarda la URL de la foto (por defecto `Información`).
- `GOOGLE_SHEETS_ACADEMIC_SHEET_NAME`: Pestaña de vida académica (por defecto `Vida académica`).
- `GOOGLE_SHEETS_EMPLOYMENT_SHEET_NAME`: Pestaña de vida laboral (por defecto `Vida laboral`).
- `GOOGLE_SERVICE_ACCOUNT_JSON`: Contenido JSON completo de la cuenta de servicio (opcional si usas email + llave privada).
- `GOOGLE_SERVICE_ACCOUNT_EMAIL`: Correo `client_email` de la cuenta de servicio.
- `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY`: Clave privada PEM de la cuenta de servicio (con `\n` escapados).

## Instalación y ejecución local

```bash
npm install
npm test
npm run dev
```

Para compilar y ejecutar en modo producción:

```bash
npm run build
npm start
```
