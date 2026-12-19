#!/usr/bin/env node
/**
 * Vigilancia de la web publicada (blindaje F5).
 *
 * Revisa desde afuera que la web responda y se vea completa. Lo corre cada 15
 * minutos el workflow .github/workflows/vigilancia.yml; si algo falla, el
 * workflow termina en error y GitHub avisa por correo.
 *
 * Uso:
 *   node scripts/vigilar.mjs                         # producción
 *   node scripts/vigilar.mjs http://localhost:4322   # una copia local (astro preview)
 *
 * Variables opcionales:
 *   VIGILAR_FORMULARIO=real   exige que la portada lleve el formulario conectado
 *                             al Worker de solicitudes (el workflow pasa aquí la
 *                             misma variable PUBLIC_FORMULARIO con la que se compila).
 *   VIGILAR_LEADS=no          no revisa el Worker de solicitudes.
 *
 * Sin dependencias: solo Node 22 (fetch nativo).
 */

const OFICIAL = 'https://consultoriaintegral365.com';
const BASE = (process.argv[2] || OFICIAL).replace(/\/+$/, '');
const LEADS = 'https://solicitudes.consultoriaintegral365.com';
const FORMULARIO = (process.env.VIGILAR_FORMULARIO || '').trim();
const REVISAR_LEADS = (process.env.VIGILAR_LEADS || '').trim() !== 'no';

/* Un fallo aislado de red no es una caída: cada dirección se intenta 3 veces. */
const INTENTOS = 3;
const ESPERA_MS = 5_000;
const TIEMPO_MS = 20_000;
/* El mapa del sitio tiene 18 páginas (2026-12-19). Menos de esto = algo se perdió. */
const MIN_PAGINAS = 15;

const resultados = [];

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

/** Pide una dirección y aplica `revisar(respuesta, texto)`, que devuelve la lista
 *  de problemas (vacía si todo está bien). Reintenta antes de darla por caída.
 *  Devuelve el cuerpo de la última respuesta ('' si no hubo). */
async function comprobar(nombre, url, revisar, { binario = false } = {}) {
  let problemas = [];
  let cuerpo = '';
  for (let intento = 1; intento <= INTENTOS; intento++) {
    try {
      const res = await fetch(url, {
        redirect: 'follow',
        signal: AbortSignal.timeout(TIEMPO_MS),
        headers: { 'user-agent': 'ci365-vigilancia/1.0', 'cache-control': 'no-cache' },
      });
      cuerpo = binario ? Buffer.from(await res.arrayBuffer()) : await res.text();
      problemas = revisar(res, cuerpo);
    } catch (e) {
      cuerpo = '';
      problemas = [`sin respuesta (${e.name === 'TimeoutError' ? `más de ${TIEMPO_MS / 1000} s` : e.message})`];
    }
    if (problemas.length === 0) break;
    if (intento < INTENTOS) await esperar(ESPERA_MS * intento);
  }
  resultados.push({ nombre, url, problemas });
  console.log(`${problemas.length ? '❌' : '✅'} ${nombre}${problemas.length ? ` — ${problemas.join('; ')}` : ''}`);
  return cuerpo;
}

const estado = (res, esperado) => (res.status === esperado ? [] : [`responde ${res.status} (se esperaba ${esperado})`]);

/** Una página de la web: completa, con su diseño dentro y con el logo. */
function paginaCompleta(res, html, esperado = 200) {
  const p = estado(res, esperado);
  if (!(res.headers.get('content-type') || '').includes('text/html')) p.push('no es HTML');
  if (!html.includes('</html>')) p.push('HTML cortado');
  if (!html.includes('<style')) p.push('sin el CSS dentro de la página');
  if (html.includes('rel="stylesheet"')) p.push('volvió a usar un archivo de estilos aparte');
  if (!html.includes('id="ci365-logo"')) p.push('sin el logo');
  if (esperado === 200 && !/<h1[\s>]/.test(html)) p.push('sin título <h1>');
  /* Una build de staging publicada por error saldría con noindex. */
  if (esperado === 200 && /<meta name="robots" content="[^"]*noindex/.test(html)) p.push('marcada noindex');
  if (esperado === 200 && (res.headers.get('x-robots-tag') || '').includes('noindex')) p.push('cabecera noindex');
  return p;
}

function tipo(esperado) {
  return (res) => {
    const p = estado(res, 200);
    const t = res.headers.get('content-type') || '';
    if (!t.includes(esperado)) p.push(`tipo ${t || 'vacío'} (se esperaba ${esperado})`);
    return p;
  };
}

/* 1. El mapa del sitio: de ahí sale la lista de páginas, así que siempre está al día. */
let paginas = [];
const local = (u) => u.replace(OFICIAL, BASE);
const direcciones = (xml) => [...String(xml).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => local(m[1]));
const indice = await comprobar('Mapa del sitio', `${BASE}/sitemap-index.xml`, (res, xml) => {
  const p = estado(res, 200);
  if (!xml.includes('<sitemap>')) p.push('sin mapas dentro');
  return p;
});
for (const mapa of direcciones(indice)) {
  const xml = await comprobar(`Mapa ${new URL(mapa).pathname}`, mapa, (res, xml) => {
    const p = estado(res, 200);
    if (!xml.includes('<url>')) p.push('sin páginas dentro');
    return p;
  });
  paginas.push(...direcciones(xml));
}
paginas = [...new Set(paginas)];
resultados.push({
  nombre: `Páginas en el mapa: ${paginas.length}`,
  url: `${BASE}/sitemap-0.xml`,
  problemas: paginas.length >= MIN_PAGINAS ? [] : [`solo ${paginas.length} (mínimo ${MIN_PAGINAS})`],
});
console.log(`${paginas.length >= MIN_PAGINAS ? '✅' : '❌'} Páginas en el mapa: ${paginas.length}`);

/* 2. Cada página. */
for (const url of paginas) {
  await comprobar(new URL(url).pathname, url, (res, html) => paginaCompleta(res, html));
}

/* 3. Lo que no está en el mapa. */
await comprobar('Página 404', `${BASE}/vigilancia-pagina-que-no-existe/`, (res, html) => paginaCompleta(res, html, 404));
await comprobar('Redirección /pt/', `${BASE}/pt/`, (res, html) => {
  const p = estado(res, 200);
  if (!html.includes('http-equiv="refresh"')) p.push('sin la redirección');
  return p;
});
await comprobar('robots.txt', `${BASE}/robots.txt`, (res, txt) => {
  const p = estado(res, 200);
  if (!txt.includes('Sitemap:')) p.push('sin la línea Sitemap');
  if (/Disallow:\s*\/\s*$/m.test(txt)) p.push('bloquea todo el sitio');
  return p;
});
await comprobar('Imagen para redes', `${BASE}/og/ci365-es.png`, tipo('image/png'), { binario: true });
await comprobar('Ícono', `${BASE}/favicon.svg`, tipo('image/svg'), { binario: true });

/* 4. El formulario conectado (solo si la web se compiló con el formulario real). */
if (FORMULARIO === 'real') {
  await comprobar('Formulario conectado', `${BASE}/`, (res, html) => {
    const p = estado(res, 200);
    if (!html.includes(LEADS.replace('https://', ''))) p.push('la portada no lleva el formulario conectado al Worker');
    return p;
  });
}

/* 5. El Worker de solicitudes responde (sin enviar ninguna solicitud). */
if (REVISAR_LEADS) {
  await comprobar('Worker de solicitudes', `${LEADS}/marca/ci365-logo-correo.png`, tipo('image/png'), { binario: true });
}

/* Resumen. */
const fallos = resultados.filter((r) => r.problemas.length);
console.log(`\n${fallos.length ? `❌ ${fallos.length} con problemas` : '✅ Todo bien'} · ${resultados.length} revisiones en ${BASE}`);

if (process.env.GITHUB_STEP_SUMMARY) {
  const { appendFileSync } = await import('node:fs');
  const filas = resultados
    .map((r) => `| ${r.problemas.length ? '❌' : '✅'} | [${r.nombre}](${r.url}) | ${r.problemas.join('; ') || '—'} |`)
    .join('\n');
  appendFileSync(
    process.env.GITHUB_STEP_SUMMARY,
    `## Vigilancia de ${BASE}\n\n${fallos.length ? `**${fallos.length} con problemas.**` : 'Todo bien.'}\n\n| | Revisión | Problema |\n|---|---|---|\n${filas}\n`,
  );
}

process.exit(fallos.length ? 1 : 0);
