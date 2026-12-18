import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import worker, { newTicket, whatsapp, telefono, NECESIDADES, PAISES } from '../src/index.js';

const env = {
  TENANT_ID: 'tenant',
  CLIENT_ID: 'client',
  CLIENT_SECRET: 'secret',
  SITE_ID: 'site',
  LEADS_LIST_ID: 'leads',
  EVENTS_LIST_ID: 'events',
  ALLOWED_ORIGINS: 'https://consultoriaintegral365.com,https://staging.consultoriaintegral365.com',
  TEST_ORIGINS: 'https://staging.consultoriaintegral365.com',
};

const ORIGIN = 'https://consultoriaintegral365.com';
const STAGING = 'https://staging.consultoriaintegral365.com';
const TICKET = /^VC-\d{4}-[23456789ABCDEFGHJKMNPQRSTVWXYZ]{4}$/;

/** Simula Entra ID y Graph. `existing` = ya hay una solicitud de esa empresa. */
function mockGraph({ existing = false, fail = false } = {}) {
  const calls = [];
  globalThis.fetch = async (url, init = {}) => {
    const u = String(url);
    calls.push({ url: u, method: init.method || 'GET', body: init.body });
    if (u.includes('login.microsoftonline.com')) {
      return new Response(JSON.stringify({ access_token: 'tok', expires_in: 3600 }), { status: 200 });
    }
    if (u.includes('/items?')) {
      return new Response(JSON.stringify({ value: existing ? [{ id: '1' }] : [] }), { status: 200 });
    }
    if (u.includes('/items')) {
      return fail ? new Response('boom', { status: 500 }) : new Response('{}', { status: 201 });
    }
    return new Response('?', { status: 404 });
  };
  return calls;
}

/* Datos ficticios. */
const goodLead = {
  need: 'tareas',
  size: '11–50',
  urgency: 'Este mes',
  message: 'Aprobamos compras por correo y se pierden solicitudes.',
  name: 'Ana Pérez',
  email: 'Ana@Empresa-Ejemplo.pe',
  company: 'Empresa Ejemplo',
  role: 'Gerente',
  phone: '',
  website: '',
  consent: true,
  consentText: 'Acepto que Consultoría Integral 365 trate estos datos para responder a mi solicitud, según la Política de Privacidad',
  policyVersion: '2026-12-18',
  lang: 'es',
  page: '/contacto/',
  elapsed: 30000,
};

const post = (path, body, origin = ORIGIN, type = 'application/json') =>
  worker.fetch(
    new Request('https://leads.example.workers.dev' + path, {
      method: 'POST',
      headers: { 'content-type': type, Origin: origin },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }),
    env
  );

const leadWrite = (calls) => calls.find((c) => c.method === 'POST' && c.url.endsWith('/lists/leads/items'));

test('el número de solicitud es VC-año-4 caracteres y no es correlativo', () => {
  const a = newTicket(new Date('2026-12-09T12:00:00Z'));
  assert.match(a, /^VC-2026-/);
  const muchos = new Set(Array.from({ length: 200 }, () => newTicket()));
  for (const t of muchos) assert.match(t, TICKET);
  assert.ok(muchos.size > 190, 'los números no se repiten');
});

test('guarda una solicitud válida y devuelve el mismo número que queda en SharePoint', async () => {
  const calls = mockGraph();
  const res = await post('/lead', goodLead);
  assert.equal(res.status, 200);
  const out = await res.json();
  assert.match(out.ticket, TICKET);
  assert.equal(res.headers.get('access-control-allow-origin'), ORIGIN);
  const fields = JSON.parse(leadWrite(calls).body).fields;
  assert.equal(fields.Title, out.ticket);
  assert.equal(fields.Email, 'ana@empresa-ejemplo.pe');
  assert.equal(fields.Dominio, 'empresa-ejemplo.pe');
  assert.equal(fields.Estado, 'Nuevo');
  assert.equal(fields.Necesidad, 'tareas');
  assert.equal(fields.Pagina, '/contacto/');
  assert.match(fields.Consentimiento, /^\d{4}-\d{2}-\d{2}T/);
  assert.match(fields.TextoConsentimiento, /^Acepto que Consultoría Integral 365/);
  assert.equal(fields.VersionPolitica, '2026-12-18');
  assert.equal('UtmSource' in fields, false, 'la solicitud no guarda datos de campaña');
});

test('lo que llega desde staging queda como Prueba (D3)', async () => {
  const calls = mockGraph({ existing: true });
  const res = await post('/lead', goodLead, STAGING);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('access-control-allow-origin'), STAGING);
  assert.equal(JSON.parse(leadWrite(calls).body).fields.Estado, 'Prueba');
});

test('marca la empresa repetida, pero la guarda igual (D5)', async () => {
  const calls = mockGraph({ existing: true });
  const res = await post('/lead', goodLead);
  assert.equal(res.status, 200);
  assert.equal(JSON.parse(leadWrite(calls).body).fields.Estado, 'Revisar: empresa repetida');
});

test('un correo personal no cuenta como empresa', async () => {
  const calls = mockGraph({ existing: true });
  const res = await post('/lead', { ...goodLead, email: 'ana@gmail.com' });
  assert.equal(res.status, 200);
  const fields = JSON.parse(leadWrite(calls).body).fields;
  assert.equal(fields.Dominio, '');
  assert.equal(fields.Estado, 'Nuevo');
});

test('rechaza datos incompletos o sin consentimiento', async () => {
  mockGraph();
  assert.equal((await post('/lead', { ...goodLead, consent: false })).status, 422);
  assert.equal((await post('/lead', { ...goodLead, email: 'no-es-correo' })).status, 422);
  assert.equal((await post('/lead', { ...goodLead, message: 'corto' })).status, 422);
  assert.equal((await post('/lead', { ...goodLead, company: '' })).status, 422);
  assert.equal((await post('/lead', '{no json')).status, 400);
  assert.equal((await post('/lead', 'null')).status, 400);
  assert.equal((await post('/lead', 'x'.repeat(9000))).status, 400);
});

test('el campo trampa y el envío instantáneo no se guardan', async () => {
  const calls = mockGraph();
  const a = await post('/lead', { ...goodLead, website: 'http://spam' });
  const b = await post('/lead', { ...goodLead, elapsed: 500 });
  assert.equal(a.status, 200);
  assert.equal(b.status, 200);
  assert.match((await a.json()).ticket, TICKET);
  assert.equal(calls.filter((c) => c.url.includes('/items')).length, 0);
});

test('orígenes no permitidos reciben 403, también localhost', async () => {
  mockGraph();
  assert.equal((await post('/lead', goodLead, 'https://malo.example')).status, 403);
  assert.equal((await post('/lead', goodLead, 'http://localhost:4321')).status, 403);
  assert.equal((await post('/event', '{}', 'https://malo.example')).status, 403);
});

test('si Graph falla, responde 502 sin filtrar detalles', async () => {
  mockGraph({ fail: true });
  const res = await post('/lead', goodLead);
  assert.equal(res.status, 502);
  assert.deepEqual(await res.json(), { error: 'upstream' });
});

test('medición mínima (D4): acepta los tres clics por canal y descarta el resto', async () => {
  const calls = mockGraph();
  for (const event of ['cta_version_cero', 'whatsapp_click', 'email_click', 'page_view', 'form_open', 'hack']) {
    const res = await post('/event', JSON.stringify({ event, lang: 'es', path: '/' }), ORIGIN, 'text/plain');
    assert.equal(res.status, 204);
  }
  const writes = calls.filter((c) => c.method === 'POST' && c.url.endsWith('/lists/events/items'));
  assert.deepEqual(writes.map((w) => JSON.parse(w.body).fields.Title), ['cta_version_cero', 'whatsapp_click', 'email_click']);
});

test('un evento no guarda sesión, campaña ni página de origen', async () => {
  const calls = mockGraph();
  await post(
    '/event',
    JSON.stringify({
      event: 'whatsapp_click',
      sid: 'abc',
      lang: 'es',
      path: '/servicios/',
      utm_source: 'linkedin',
      referrer: 'https://www.google.com/search?q=algo+privado',
      data: { x: 1 },
    }),
    STAGING,
    'text/plain'
  );
  const fields = JSON.parse(calls.find((c) => c.url.endsWith('/lists/events/items')).body).fields;
  assert.equal('Referrer' in fields, false);
  assert.equal('UtmSource' in fields, false);
  assert.equal('UtmMedium' in fields, false);
  assert.equal('UtmCampaign' in fields, false);
  assert.equal(fields.Entorno, 'Prueba');
  assert.equal('Sesion' in fields, false);
  assert.equal('Datos' in fields, false);
});

test('si Graph falla, la medición responde 204 igual', async () => {
  mockGraph({ fail: true });
  const res = await post('/event', JSON.stringify({ event: 'email_click' }), ORIGIN, 'text/plain');
  assert.equal(res.status, 204);
});

test('preflight CORS y métodos no permitidos', async () => {
  const ok = await worker.fetch(new Request('https://x/lead', { method: 'OPTIONS', headers: { Origin: ORIGIN } }), env);
  assert.equal(ok.status, 204);
  assert.equal(ok.headers.get('access-control-allow-origin'), ORIGIN);
  const malo = await worker.fetch(new Request('https://x/lead', { method: 'OPTIONS', headers: { Origin: 'https://malo.example' } }), env);
  assert.equal(malo.status, 403);
  assert.equal((await worker.fetch(new Request('https://x/lead'), env)).status, 404);
});

test('límite de envíos: 429 en solicitudes y 204 silencioso en medición', async () => {
  const calls = mockGraph();
  const lleno = { ...env, LIMITE: { limit: async () => ({ success: false }) } };
  const req = (path, body) =>
    worker.fetch(
      new Request('https://x' + path, { method: 'POST', headers: { Origin: ORIGIN, 'CF-Connecting-IP': '203.0.113.7' }, body: JSON.stringify(body) }),
      lleno
    );
  const a = await req('/lead', goodLead);
  assert.equal(a.status, 429);
  assert.equal(a.headers.get('access-control-allow-origin'), ORIGIN);
  assert.equal((await req('/event', { event: 'email_click' })).status, 204);
  assert.equal(calls.filter((c) => c.url.includes('/items')).length, 0);
});

test('el límite usa la IP y la ruta como clave, y si falla deja pasar', async () => {
  mockGraph();
  const claves = [];
  const conLimite = { ...env, LIMITE: { limit: async ({ key }) => (claves.push(key), { success: true }) } };
  const roto = { ...env, LIMITE: { limit: async () => { throw new Error('caído'); } } };
  const pedir = (e) =>
    worker.fetch(
      new Request('https://x/lead', { method: 'POST', headers: { Origin: ORIGIN, 'CF-Connecting-IP': '203.0.113.7' }, body: JSON.stringify(goodLead) }),
      e
    );
  assert.equal((await pedir(conLimite)).status, 200);
  assert.deepEqual(claves, ['lead:203.0.113.7']);
  assert.equal((await pedir(roto)).status, 200);
});

test('WhatsApp: deja el número listo para wa.me solo cuando es claro', () => {
  assert.equal(whatsapp('987 654 321'), '51987654321');
  assert.equal(whatsapp('987-654-321'), '51987654321');
  assert.equal(whatsapp('+51 987 654 321'), '51987654321');
  assert.equal(whatsapp('51987654321'), '51987654321');
  assert.equal(whatsapp('0051 987654321'), '51987654321');
  assert.equal(whatsapp('+1 (415) 555-0100'), '14155550100');
  assert.equal(whatsapp('(01) 555-1234'), '', 'un fijo de Lima no es WhatsApp');
  assert.equal(whatsapp('12345'), '');
  assert.equal(whatsapp(''), '');
  assert.equal(whatsapp(undefined), '');
});

test('la solicitud guarda el teléfono tal cual y el WhatsApp normalizado', async () => {
  const calls = mockGraph();
  await post('/lead', { ...goodLead, phone: '987 654 321' });
  const fields = JSON.parse(leadWrite(calls).body).fields;
  assert.equal(fields.Telefono, '987 654 321');
  assert.equal(fields.WhatsApp, '51987654321');
});

test('la necesidad se guarda también con su nombre legible, en el idioma del cliente', async () => {
  let calls = mockGraph();
  await post('/lead', goodLead);
  assert.equal(JSON.parse(leadWrite(calls).body).fields.NecesidadTexto, 'Dejar de hacer tareas repetitivas');
  calls = mockGraph();
  await post('/lead', { ...goodLead, lang: 'en' });
  assert.equal(JSON.parse(leadWrite(calls).body).fields.NecesidadTexto, 'Stop doing repetitive tasks');
  calls = mockGraph();
  await post('/lead', { ...goodLead, need: 'otra' });
  assert.equal(JSON.parse(leadWrite(calls).body).fields.NecesidadTexto, 'otra');
});

test('los nombres de las necesidades coinciden con el formulario de la web', () => {
  const ts = readFileSync(new URL('../../src/config/formulario.ts', import.meta.url), 'utf8');
  const pares = [...ts.matchAll(/\{ valor: '([^']+)', titulo: '([^']+)'/g)].map((m) => [m[1], m[2]]);
  assert.equal(pares.length, 14, 'siete opciones en español y siete en inglés');
  const es = Object.fromEntries(pares.slice(0, 7));
  const en = Object.fromEntries(pares.slice(7));
  assert.deepEqual(es, NECESIDADES.es);
  assert.deepEqual(en, NECESIDADES.en);
});

test('teléfono con país: código, WhatsApp y nombre del país', () => {
  assert.deepEqual(telefono('987 654 321', 'PE'), { Telefono: '+51 987 654 321', WhatsApp: '51987654321', PaisTelefono: 'Perú' });
  assert.deepEqual(telefono('(01) 555-1234', 'PE'), { Telefono: '+51 (01) 555-1234', WhatsApp: '', PaisTelefono: 'Perú' }, 'un fijo de Lima no es WhatsApp');
  assert.equal(telefono('300 123 4567', 'CO').WhatsApp, '573001234567');
  assert.equal(telefono('9 8765 4321', 'CL').WhatsApp, '56987654321');
  assert.equal(telefono('099 123 456', 'UY').WhatsApp, '59899123456', 'se quita el 0 del prefijo nacional');
  assert.equal(telefono('11 2345 6789', 'AR').WhatsApp, '5491123456789', 'Argentina lleva el 9 de celular');
  assert.equal(telefono('9 11 2345 6789', 'AR').WhatsApp, '5491123456789');
  assert.equal(telefono('612 34 56 78', 'ES').WhatsApp, '34612345678');
  assert.equal(telefono('(415) 555-0100', 'US').WhatsApp, '14155550100');
  assert.equal(telefono('55 1234 5678', 'MX').WhatsApp, '525512345678');
  assert.deepEqual(telefono('+34 612 345 678', 'PE'), { Telefono: '+34 612 345 678', WhatsApp: '34612345678', PaisTelefono: 'Perú' }, 'el «+» escrito manda');
  assert.deepEqual(telefono('+49 30 1234567', 'OTRO'), { Telefono: '+49 30 1234567', WhatsApp: '49301234567', PaisTelefono: 'Otro' });
  assert.equal(telefono('30 1234567', 'OTRO').WhatsApp, '', 'Otro país sin «+» no se adivina');
  assert.deepEqual(telefono('987654321', undefined), { Telefono: '987654321', WhatsApp: '51987654321', PaisTelefono: '' }, 'formulario anterior');
  assert.deepEqual(telefono('', 'PE'), { Telefono: '', WhatsApp: '', PaisTelefono: '' });
  assert.equal(telefono('987654321', 'XX').PaisTelefono, '', 'un país desconocido no se inventa');
});

test('la solicitud guarda el país del teléfono', async () => {
  const calls = mockGraph();
  await post('/lead', { ...goodLead, phone: '300 123 4567', phoneCountry: 'CO' });
  const f = JSON.parse(leadWrite(calls).body).fields;
  assert.equal(f.Telefono, '+57 300 123 4567');
  assert.equal(f.WhatsApp, '573001234567');
  assert.equal(f.PaisTelefono, 'Colombia');
});

test('los países coinciden con el selector de la web', () => {
  const ts = readFileSync(new URL('../../src/config/paises.ts', import.meta.url), 'utf8');
  const web = Object.fromEntries([...ts.matchAll(/\{ iso: '([A-Z]{2})', codigo: '(\d+)', es: '([^']+)'/g)].map((m) => [m[1], [m[3], m[2]]]));
  assert.equal(Object.keys(web).length, 23);
  assert.deepEqual(web, PAISES);
});

test('los datos se guardan sin HTML ni caracteres de control', async () => {
  const calls = mockGraph();
  await post('/lead', { ...goodLead, name: '<b>Ana</b>\u0007', company: 'A & B <script>x</script>', message: 'Si el monto > 5000 lo aprueba gerencia.\nSegunda línea.' });
  const f = JSON.parse(leadWrite(calls).body).fields;
  assert.equal(f.Nombre, '‹b›Ana‹/b›');
  assert.equal(f.Empresa, 'A & B ‹script›x‹/script›');
  assert.equal(f.Mensaje, 'Si el monto › 5000 lo aprueba gerencia.\nSegunda línea.');
});

test('sirve el logo de los correos, igual al de la web', async () => {
  const res = await worker.fetch(new Request('https://x/marca/ci365-logo-correo.png'), env);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('content-type'), 'image/png');
  const servido = Buffer.from(await res.arrayBuffer());
  assert.ok(servido.equals(readFileSync(new URL('../../public/marca/ci365-logo-correo.png', import.meta.url))));
  assert.equal((await worker.fetch(new Request('https://x/otra.png'), env)).status, 404);
});
