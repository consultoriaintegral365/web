import type { RouteKey } from '../i18n/routes';

/**
 * Los 7 servicios, en el orden de la F2 (docs/B4.11-F2-ARQUITECTURA.md).
 * `menu`: nombre en la cabecera y en el menú del celular (arquitectura de la F2).
 * `pie`: nombre en el pie (tablero F3.1).
 * Los nombres no llevan herramientas (decisión del dueño, 2026-12-08).
 */
export const SERVICIOS: { key: RouteKey; menu: string; pie: string }[] = [
  { key: 'software-a-medida', menu: 'Software a medida', pie: 'Software a medida' },
  { key: 'modernizacion-de-sistemas', menu: 'Modernización de sistemas', pie: 'Modernización de sistemas' },
  { key: 'automatizacion-microsoft-365', menu: 'Automatización con Microsoft 365', pie: 'Automatización con Microsoft 365' },
  { key: 'automatizacion-rpa', menu: 'Automatización con robots (RPA)', pie: 'Robots (RPA)' },
  { key: 'inteligencia-de-negocios', menu: 'Inteligencia de negocios', pie: 'Inteligencia de negocios' },
  { key: 'inteligencia-artificial', menu: 'IA y agentes', pie: 'IA y agentes' },
  { key: 'integracion-de-sistemas', menu: 'Integración de sistemas', pie: 'Integración de sistemas' },
];
