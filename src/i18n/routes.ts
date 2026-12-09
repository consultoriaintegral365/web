import type { Locale } from './config';

/**
 * Mapa de rutas: clave de página → slug en cada idioma (arquitectura de la F2).
 *
 * Una página puede existir solo en algunos idiomas: basta con omitir los demás.
 * El selector de idioma, `hreflang` y el mapa del sitio se ajustan solos.
 * Todas las direcciones terminan en barra (ver utils.ts).
 */
export const ROUTES = {
  home: { es: '', en: '' },
  services: { es: 'servicios' },
  'software-a-medida': { es: 'servicios/software-a-medida' },
  'modernizacion-de-sistemas': { es: 'servicios/modernizacion-de-sistemas' },
  'automatizacion-microsoft-365': { es: 'servicios/automatizacion-microsoft-365' },
  'automatizacion-rpa': { es: 'servicios/automatizacion-rpa' },
  'inteligencia-de-negocios': { es: 'servicios/inteligencia-de-negocios' },
  'inteligencia-artificial': { es: 'servicios/inteligencia-artificial' },
  'integracion-de-sistemas': { es: 'servicios/integracion-de-sistemas' },
  solutions: { es: 'soluciones' },
  method: { es: 'como-trabajamos' },
  company: { es: 'empresa' },
  contact: { es: 'contacto' },
  terms: { es: 'terminos-de-servicio', en: 'terms-of-service' },
  privacy: { es: 'politica-de-privacidad', en: 'privacy-policy' },
} as const satisfies Record<string, Partial<Record<Locale, string>>>;

export type RouteKey = keyof typeof ROUTES;
