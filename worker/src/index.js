/**
 * ci365-leads: tubería delgada entre la web y el Microsoft 365 de CI365 (B2).
 *
 * Recibe la solicitud «Solicita tu Versión Cero» y la medición mínima por canal,
 * las valida y las escribe en dos listas de SharePoint con Microsoft Graph. No
 * guarda nada por sí mismo: si mañana se reemplaza por otro servicio, la web solo
 * necesita otra URL, porque el contrato (POST /lead, POST /event) es el mismo.
 *
 * Configuración (docs privados: guía de la B2):
 *   ALLOWED_ORIGINS, TEST_ORIGINS        ← variables públicas, en wrangler.toml
 *   TENANT_ID, CLIENT_ID, SITE_ID,
 *   LEADS_LIST_ID, EVENTS_LIST_ID        ← secretos de Cloudflare (D1: no van en el
 *   CLIENT_SECRET                           repositorio, que es público)
 *   LIMITE                               ← límite de envíos por IP (wrangler.toml)
 */

import { LOGO_PNG } from './logo.js';

const GRAPH = 'https://graph.microsoft.com/v1.0';

/** Medición mínima (D4): solo clics por canal. Los envíos ya se cuentan en la
 *  lista de solicitudes. Cualquier otro nombre se descarta. */
export const EVENTS = new Set(['cta_version_cero', 'whatsapp_click', 'email_click']);

/** Nombre legible de cada opción de «¿Qué te gustaría resolver?», para los correos
 *  (B2.2). Debe coincidir con src/config/formulario.ts; una prueba lo comprueba. */
export const NECESIDADES = {
  es: {
    sistema: 'Un sistema para mi operación',
    escalar: 'Escalar lo que ya tengo',
    tareas: 'Dejar de hacer tareas repetitivas',
    numeros: 'Ver mis números claros',
    documentos: 'Leer documentos o responder consultas',
    sap: 'Conectar SAP con mis otros sistemas',
    'no-claro': 'Aún no lo tengo claro',
  },
  en: {
    sistema: 'A system for my operation',
    escalar: 'Scale what I already have',
    tareas: 'Stop doing repetitive tasks',
    numeros: 'See my numbers clearly',
    documentos: 'Read documents or answer questions',
    sap: 'Connect SAP with my other systems',
    'no-claro': 'I am not sure yet',
  },
};

/** Dominios de correo personal: no sirven para detectar «misma empresa». */
const FREE_MAIL = new Set([
  'gmail.com', 'googlemail.com', 'hotmail.com', 'hotmail.es', 'outlook.com', 'outlook.es',
  'live.com', 'yahoo.com', 'yahoo.es', 'icloud.com', 'me.com', 'proton.me', 'protonmail.com',
  'msn.com',
]);

/** Sin 0/O, 1/I/L ni U: se puede dictar por teléfono sin confusiones. */
const ALFABETO = '23456789ABCDEFGHJKMNPQRSTVWXYZ';

let tokenCache = { value: '', exp: 0 };

/** Texto limpio: sin caracteres de control y con < y > cambiados por ‹ y ›, para
 *  que nadie pueda meter HTML en los correos que arma Power Automate (B2.6). */
const text = (v, max) =>
  typeof v === 'string'
    ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').replace(/</g, '‹').replace(/>/g, '›').trim().slice(0, max)
    : '';

const lista = (v) => (v || '').split(',').map((s) => s.trim()).filter(Boolean);

function allowedOrigin(request, env) {
  const origin = request.headers.get('Origin') || '';
  return lista(env.ALLOWED_ORIGINS).includes(origin) ? origin : '';
}

/** Límite de envíos por IP y ruta (binding de Cloudflare). Si no está
 *  configurado, no limita; si falla, deja pasar para no perder solicitudes. */
async function dentroDelLimite(request, env, ruta) {
  if (!env.LIMITE) return true;
  const ip = request.headers.get('CF-Connecting-IP') || 'sin-ip';
  try {
    const { success } = await env.LIMITE.limit({ key: `${ruta}:${ip}` });
    return success;
  } catch {
    return true;
  }
}

/** D3: lo que llega desde staging se guarda, pero marcado como prueba. */
const esPrueba = (origin, env) => lista(env.TEST_ORIGINS).includes(origin);

function corsHeaders(origin) {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'content-type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function json(body, status, origin) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', ...(origin ? corsHeaders(origin) : {}) },
  });
}

async function graphToken(env) {
  if (tokenCache.value && Date.now() < tokenCache.exp) return tokenCache.value;
  const res = await fetch(`https://login.microsoftonline.com/${env.TENANT_ID}/oauth2/v2.0/token`, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: env.CLIENT_ID,
      client_secret: env.CLIENT_SECRET,
      scope: 'https://graph.microsoft.com/.default',
      grant_type: 'client_credentials',
    }),
  });
  if (!res.ok) throw new Error(`token ${res.status}`);
  const data = await res.json();
  tokenCache = { value: data.access_token, exp: Date.now() + (data.expires_in - 120) * 1000 };
  return tokenCache.value;
}

async function createItem(env, listId, fields) {
  const token = await graphToken(env);
  const res = await fetch(`${GRAPH}/sites/${env.SITE_ID}/lists/${listId}/items`, {
    method: 'POST',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify({ fields }),
  });
  if (!res.ok) throw new Error(`graph ${res.status}`);
}

/** ¿Ya hay una solicitud de esta empresa? Solo marca para revisar (D5). */
async function companySeen(env, domain) {
  if (!domain) return false;
  const token = await graphToken(env);
  const url =
    `${GRAPH}/sites/${env.SITE_ID}/lists/${env.LEADS_LIST_ID}/items` +
    `?$filter=${encodeURIComponent(`fields/Dominio eq '${domain}'`)}&$top=1&$select=id`;
  const res = await fetch(url, {
    headers: { authorization: `Bearer ${token}`, Prefer: 'HonorNonIndexedQueriesWarningMayFailRandomly' },
  });
  if (!res.ok) return false;
  const data = await res.json();
  return Array.isArray(data.value) && data.value.length > 0;
}

/**
 * Número de WhatsApp listo para un enlace wa.me (solo dígitos, con código de
 * país), o '' si no se puede saber. El formulario pide «WhatsApp o teléfono» en
 * texto libre. Un celular peruano de 9 dígitos que empieza en 9 recibe el 51; un
 * número con «+» o «00» se respeta; un fijo o algo dudoso queda vacío (y el
 * teléfono original se guarda igual en Telefono).
 */
export function whatsapp(v) {
  const crudo = text(v, 40);
  const internacional = /^\s*(\+|00)/.test(crudo);
  let d = crudo.replace(/\D/g, '');
  if (crudo.trim().startsWith('00')) d = d.slice(2);
  if (internacional) return d.length >= 8 && d.length <= 15 ? d : '';
  if (d.length === 9 && d.startsWith('9')) return '51' + d;
  if (d.length === 11 && d.startsWith('519')) return d;
  return '';
}

/** Países del selector del teléfono, con el nombre que ve el dueño en SharePoint.
 *  Debe coincidir con src/config/paises.ts; una prueba lo comprueba. */
export const PAISES = {
  AR: ['Argentina', '54'], BO: ['Bolivia', '591'], BR: ['Brasil', '55'], CA: ['Canadá', '1'],
  CL: ['Chile', '56'], CO: ['Colombia', '57'], CR: ['Costa Rica', '506'], CU: ['Cuba', '53'],
  EC: ['Ecuador', '593'], SV: ['El Salvador', '503'], ES: ['España', '34'], US: ['Estados Unidos', '1'],
  GT: ['Guatemala', '502'], HN: ['Honduras', '504'], MX: ['México', '52'], NI: ['Nicaragua', '505'],
  PA: ['Panamá', '507'], PY: ['Paraguay', '595'], PE: ['Perú', '51'], PR: ['Puerto Rico', '1'],
  DO: ['República Dominicana', '1'], UY: ['Uruguay', '598'], VE: ['Venezuela', '58'],
};

/**
 * Teléfono con el país del selector (aprobado el 2026-12-17). Devuelve las tres
 * columnas: Telefono con su código, WhatsApp listo para wa.me y PaisTelefono.
 * - Si la persona escribió «+» o «00», se respeta lo que escribió.
 * - Si eligió un país, se le antepone su código y se quitan los ceros iniciales
 *   (prefijo nacional). En Perú solo un celular (9 dígitos que empiezan en 9) es
 *   WhatsApp. En Argentina, WhatsApp exige un 9 delante de los celulares.
 * - «Otro país» exige el «+»; sin país (formulario anterior) se usa whatsapp().
 */
export function telefono(phone, pais) {
  const crudo = text(phone, 40);
  if (!crudo) return { Telefono: '', WhatsApp: '', PaisTelefono: '' };
  const iso = text(pais, 5).toUpperCase();
  const internacional = /^\s*(\+|00)/.test(crudo);
  if (iso === 'OTRO') return { Telefono: crudo, WhatsApp: internacional ? whatsapp(crudo) : '', PaisTelefono: 'Otro' };
  const conocido = PAISES[iso];
  if (!conocido) return { Telefono: crudo, WhatsApp: whatsapp(crudo), PaisTelefono: '' };
  const [nombre, codigo] = conocido;
  if (internacional) return { Telefono: crudo, WhatsApp: whatsapp(crudo), PaisTelefono: nombre };
  let d = crudo.replace(/\D/g, '').replace(/^0+/, '');
  let wa = '';
  if (iso === 'PE') wa = d.length === 9 && d.startsWith('9') ? codigo + d : '';
  else {
    if (iso === 'AR' && d.length === 10 && !d.startsWith('9')) d = '9' + d;
    const total = codigo + d;
    wa = d.length >= 6 && total.length <= 15 ? total : '';
  }
  return { Telefono: `+${codigo} ${crudo}`, WhatsApp: wa, PaisTelefono: nombre };
}

/** D2: VC-<año>-<4 caracteres al azar>. No deja ver cuántas solicitudes hay. */
export function newTicket(now = new Date()) {
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  const code = Array.from(bytes, (b) => ALFABETO[b % ALFABETO.length]).join('');
  return `VC-${now.getUTCFullYear()}-${code}`;
}

async function readJson(request, limit) {
  const raw = await request.text();
  if (raw.length > limit) throw new Error('too large');
  return JSON.parse(raw);
}

async function handleLead(request, env, origin) {
  let b;
  try {
    b = await readJson(request, 8000);
  } catch {
    return json({ error: 'bad request' }, 400, origin);
  }
  if (!b || typeof b !== 'object') return json({ error: 'bad request' }, 400, origin);

  const email = text(b.email, 160).toLowerCase();
  const lead = {
    Nombre: text(b.name, 120),
    Email: email,
    Empresa: text(b.company, 160),
    Cargo: text(b.role, 120),
    ...telefono(b.phone, b.phoneCountry),
    Necesidad: text(b.need, 40),
    NecesidadTexto: (NECESIDADES[text(b.lang, 2) === 'en' ? 'en' : 'es'] || {})[text(b.need, 40)] || text(b.need, 40),
    Tamano: text(b.size, 40),
    Urgencia: text(b.urgency, 40),
    Mensaje: text(b.message, 1500),
  };

  const valid =
    b.consent === true &&
    lead.Nombre && lead.Empresa && lead.Mensaje.length >= 20 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
  if (!valid) return json({ error: 'invalid' }, 422, origin);

  /* Trampa para bots: campo oculto relleno o envío demasiado rápido. Se responde
     «ok» para no dar pistas, pero no se guarda nada. */
  const elapsed = Number(b.elapsed) || 0;
  if (text(b.website, 50) || elapsed < 4000) return json({ ticket: newTicket() }, 200, origin);

  const domain = email.split('@')[1] || '';
  const corporate = /^[a-z0-9.-]+$/.test(domain) && !FREE_MAIL.has(domain) ? domain : '';
  const ticket = newTicket();
  const prueba = esPrueba(origin, env);

  try {
    const repeated = await companySeen(env, corporate);
    await createItem(env, env.LEADS_LIST_ID, {
      Title: ticket,
      ...lead,
      Idioma: text(b.lang, 10),
      Pagina: text(b.page, 120),
      Dominio: corporate,
      Estado: prueba ? 'Prueba' : repeated ? 'Revisar: empresa repetida' : 'Nuevo',
      Consentimiento: new Date().toISOString(),
      TextoConsentimiento: text(b.consentText, 600),
      VersionPolitica: text(b.policyVersion, 40),
    });
  } catch (err) {
    console.error('lead', err && err.message);
    return json({ error: 'upstream' }, 502, origin);
  }
  return json({ ticket }, 200, origin);
}

async function handleEvent(request, env, origin) {
  try {
    const b = await readJson(request, 1000);
    const event = text(b && b.event, 40);
    if (EVENTS.has(event)) {
      await createItem(env, env.EVENTS_LIST_ID, {
        Title: event,
        Idioma: text(b.lang, 10),
        Ruta: text(b.path, 120),
        Entorno: esPrueba(origin, env) ? 'Prueba' : 'Producción',
      });
    }
  } catch (err) {
    console.error('event', err && err.message);
  }
  /* La medición nunca devuelve error al visitante. */
  return new Response(null, { status: 204, headers: origin ? corsHeaders(origin) : {} });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    /* Logo de los correos: lo único que el Worker sirve por GET. */
    if (url.pathname === '/marca/ci365-logo-correo.png' && (request.method === 'GET' || request.method === 'HEAD')) {
      const png = Uint8Array.from(atob(LOGO_PNG), (c) => c.charCodeAt(0));
      return new Response(request.method === 'HEAD' ? null : png, {
        headers: { 'content-type': 'image/png', 'cache-control': 'public, max-age=86400', 'x-content-type-options': 'nosniff' },
      });
    }
    const origin = allowedOrigin(request, env);

    if (request.method === 'OPTIONS') {
      return origin ? new Response(null, { status: 204, headers: corsHeaders(origin) }) : new Response(null, { status: 403 });
    }
    if (request.method !== 'POST') return new Response('Not found', { status: 404 });
    if (!origin) return json({ error: 'forbidden' }, 403, '');

    if (url.pathname === '/lead') {
      if (!(await dentroDelLimite(request, env, 'lead'))) return json({ error: 'too many' }, 429, origin);
      return handleLead(request, env, origin);
    }
    if (url.pathname === '/event') {
      /* La medición nunca devuelve error: si se pasa del límite, se descarta en silencio. */
      if (!(await dentroDelLimite(request, env, 'event'))) return new Response(null, { status: 204, headers: corsHeaders(origin) });
      return handleEvent(request, env, origin);
    }
    return new Response('Not found', { status: 404 });
  },
};
