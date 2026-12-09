/**
 * Medición mínima por canal (B2, decisión D4; E5 de la F5).
 *
 * Solo cuenta tres clics: «Solicita tu Versión Cero», WhatsApp y correo. Sin
 * cookies, sin almacenamiento en el navegador, sin identificador de sesión y sin
 * herramientas de terceros. Envía al Worker de solicitudes el nombre del clic, el
 * idioma, la ruta, los parámetros utm_* de la dirección actual y el dominio de la
 * página de origen. Respeta «No rastrear» y Global Privacy Control.
 *
 * Está APAGADA salvo que se compile con PUBLIC_MEDICION=si y PUBLIC_LEADS_ENDPOINT
 * definido. Se enciende recién con la política aprobada por el abogado (B3).
 */

const endpoint = String(import.meta.env.PUBLIC_LEADS_ENDPOINT ?? '').replace(/\/$/, '');

export const MEDICION_ACTIVA = import.meta.env.PUBLIC_MEDICION === 'si' && endpoint !== '';

type Evento = 'cta_version_cero' | 'whatsapp_click' | 'email_click';

/** Qué canal es un enlace, o null si no se mide. */
export function canal(a: Element): Evento | null {
  if (a.hasAttribute('data-version-cero')) return 'cta_version_cero';
  const href = a.getAttribute('href') ?? '';
  if (/^https:\/\/(api\.whatsapp\.com|wa\.me)\//.test(href)) return 'whatsapp_click';
  if (href.startsWith('mailto:')) return 'email_click';
  return null;
}

function noRastrear(): boolean {
  const n = navigator as Navigator & { globalPrivacyControl?: boolean };
  return n.globalPrivacyControl === true || n.doNotTrack === '1';
}

function enviar(evento: Evento) {
  const q = new URLSearchParams(location.search);
  const externo = document.referrer && !document.referrer.startsWith(location.origin) ? document.referrer : '';
  const cuerpo = JSON.stringify({
    event: evento,
    lang: document.documentElement.lang,
    path: location.pathname,
    utm_source: q.get('utm_source') ?? '',
    utm_medium: q.get('utm_medium') ?? '',
    utm_campaign: q.get('utm_campaign') ?? '',
    referrer: externo,
  });
  /* text/plain: petición simple, sin preflight. El Worker lee el cuerpo como texto. */
  const blob = new Blob([cuerpo], { type: 'text/plain' });
  if (!navigator.sendBeacon?.(`${endpoint}/event`, blob)) {
    void fetch(`${endpoint}/event`, { method: 'POST', body: blob, keepalive: true, mode: 'cors' }).catch(() => {});
  }
}

export function iniciarMedicion() {
  if (!MEDICION_ACTIVA || noRastrear()) return;
  document.addEventListener(
    'click',
    (e) => {
      const a = (e.target as Element | null)?.closest?.('a, [data-version-cero]');
      const evento = a ? canal(a) : null;
      if (evento) enviar(evento);
    },
    { capture: true }
  );
}
