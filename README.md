# Sitio web de Consultoría Integral 365

Sitio institucional de CI365, en español, con una portada corta en inglés.
Publicado en <https://consultoriaintegral365.com>.

## Stack

| Pieza       | Elección                                        | Por qué                                                         |
| ----------- | ----------------------------------------------- | --------------------------------------------------------------- |
| Framework   | [Astro](https://astro.build) 7                  | HTML estático; JavaScript solo en las piezas que lo necesitan.  |
| Interacción | React 19 con componentes de shadcn (Base UI)    | Menús, acordeones y el formulario, accesibles con teclado.      |
| Estilos     | [Tailwind](https://tailwindcss.com) 4           | Tokens de marca en `src/styles/global.css`.                     |
| Tipografía  | Onest, autoalojada (`@fontsource-variable`)     | Una sola familia; sin servicios de fuentes externos.            |
| Hosting     | GitHub Pages                                    | Gratuito, TLS automático con dominio propio.                    |
| Despliegue  | GitHub Actions                                  | `.github/workflows/deploy.yml`, en cada push a `main`.          |

No hay cookies ni analítica de terceros. La única preferencia que se guarda en
el navegador es el modo claro u oscuro (`localStorage`, clave `ci-modo`).

## Desarrollo

```bash
npm install
npm run dev            # http://localhost:4321
npm run build          # genera dist/
npm run preview        # sirve dist/ localmente
npx astro check        # tipos y plantillas
```

## El formulario «Solicita tu Versión Cero»

Se decide al compilar con la variable `PUBLIC_FORMULARIO`:

| Valor   | Qué hace                                                                 |
| ------- | ------------------------------------------------------------------------ |
| (vacío) | **Apagado.** Los botones llevan a Contacto (correo y WhatsApp).          |
| `demo`  | Modo demostración para staging: no envía ni guarda nada.                 |
| `real`  | Envía al Worker de solicitudes definido en `PUBLIC_LEADS_ENDPOINT`.      |

Producción compila sin `PUBLIC_FORMULARIO`, así que el formulario está apagado
hasta que la captura real y la política de privacidad estén aprobadas. Ver
`.env.example`.

**Medición mínima por canal** (`src/lib/medicion.ts`): con `PUBLIC_MEDICION=si`
cuenta solo tres clics (Versión Cero, WhatsApp y correo), sin cookies, sin
almacenamiento en el navegador ni identificador de sesión, y respeta «No
rastrear». Apagada por defecto.

## Worker de solicitudes (`worker/`)

Recibe el formulario y la medición, los valida y los escribe en dos listas de
SharePoint con Microsoft Graph, con una app de permiso mínimo (`Sites.Selected`).
No guarda nada por sí mismo.

```bash
cd worker
npm test               # pruebas automáticas, sin credenciales
npx wrangler deploy    # despliegue
```

Los identificadores de Microsoft 365 y el secreto **no van en el repositorio**:
se cargan como secretos de Cloudflare (`npx wrangler secret put …`, ver
`worker/wrangler.toml`). `worker/m365/preparar-sharepoint.ps1` crea las listas y
concede el permiso de la app solo sobre el sitio.

## Estructura

```
src/
  config/
    site.ts            Datos de la empresa: FUENTE ÚNICA DE VERDAD
    contenido.ts       Textos compartidos entre páginas
    servicios.ts       Los siete servicios y sus fichas
    formulario.ts      Textos y opciones del formulario (es y en)
  i18n/                Idiomas, rutas por idioma y textos de interfaz (ui.ts)
  layouts/
    Base.astro         <head>, SEO, hreflang, imagen para redes, JSON-LD, cabecera y pie
    Servicio.astro     Plantilla de las páginas de servicio
    Legal.astro        Envoltorio de los documentos legales
  components/
    web/               Cabecera, pie, menús, formulario y piezas de la marca
    ejemplos/          Pantallas ilustrativas con datos de ejemplo
    ui/                Componentes de shadcn
  pages/
    index.astro, servicios/, soluciones, como-trabajamos, empresa, contacto
    terminos-de-servicio, politica-de-privacidad, 404
    en/                Portada corta y documentos legales en inglés
    pt/                Redirecciones de las antiguas páginas en portugués
public/
  CNAME                Dominio propio para GitHub Pages
  og/                  Imagen para compartir en redes (una por idioma)
  marca/               Logotipo para los datos estructurados
worker/                Worker de solicitudes y script de SharePoint
scripts/
  audit-design.mjs     Auditoría del sistema de diseño anterior; no refleja el diseño actual
```

## Tareas habituales

**Cambiar un dato de la empresa** (RUC, dirección, teléfono, correos): editar
únicamente `src/config/site.ts`. Se propaga a las páginas, al pie, a los
documentos legales y a los datos estructurados.

**Añadir una página nueva**:

1. Registrar su clave y sus slugs en `src/i18n/routes.ts`.
2. Crear los archivos `.astro` de los idiomas que se hayan declarado.
3. Pasar esa clave como `routeKey` al layout, para que el selector de idioma y
   las etiquetas `hreflang` apunten a la página equivalente.

Una ruta no está obligada a existir en todos los idiomas. El selector de idioma
se oculta cuando no hay alternativas, `hreflang`, `x-default` y el sitemap se
ajustan solos, y enlazar a una traducción que no existe **rompe la compilación**
en vez de convertirse en un 404 en producción.

> ⚠️ **Nota sobre espaciado en Astro**
> Astro elimina el espacio del salto de línea cuando este queda junto a un
> elemento o a una expresión `{…}`. Si una frase termina en salto de línea y la
> siguiente empieza por `<a`, `<strong>`, `<time>` o `{`, hay que cerrar la
> línea con `{' '}` explícito o las palabras aparecerán pegadas.

## Documentos legales

Redactados para la jurisdicción peruana: Ley N° 29733, Ley de Protección de
Datos Personales, y su Reglamento aprobado por Decreto Supremo N° 016-2024-JUS.

Además de informar a los visitantes, permiten registrar aplicaciones en
Microsoft Entra ID y tramitar la verificación de editor en Microsoft Partner
Center, que exigen URLs públicas de términos y de política de privacidad.

**No sustituyen la revisión de un abogado.** Sus URLs y su contenido no cambian
sin esa revisión.
