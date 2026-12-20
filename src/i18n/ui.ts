import type { Locale } from './config';

/**
 * Textos de la plantilla (cabecera, pie, menús), por idioma.
 *
 * Fuente: docs/B4.11-F2-TEXTOS.md y los tableros de la F3 (aprobados). Los
 * marcados «rótulo técnico» (lectores de pantalla, selector) los aprobó el
 * dueño con la F5.1 el 2026-12-09.
 * El contenido legal largo vive en cada página .astro, no aquí.
 */
export const ui = {
  es: {
    meta: {
      homeTitle: 'Consultoría Integral 365 · Software y automatización en Perú',
      homeDescription:
        'Software a medida, automatización, Power Platform, Power BI e IA para empresas en Perú. Ves tu primera versión funcionando antes de invertir.',
      notFoundTitle: 'Página no encontrada — Consultoría Integral 365',
      termsTitle: 'Términos de Servicio',
      termsDescription:
        'Términos y condiciones que rigen el uso del sitio web y los servicios de Consultoría Integral 365.',
      privacyTitle: 'Política de Privacidad',
      privacyDescription: 'Cómo Consultoría Integral 365 recopila, usa y protege los datos personales.',
    },
    nav: {
      services: 'Servicios',
      method: 'Cómo trabajamos',
      company: 'Empresa',
      contact: 'Contacto',
      solutions: 'Soluciones propias',
      cta: 'Solicita tu Versión Cero',
      home: 'Inicio',
      skipToContent: 'Saltar al contenido principal',
      openMenu: 'Abrir el menú', // rótulo técnico, aprobado 2026-12-09
      closeMenu: 'Cerrar el menú', // rótulo técnico, aprobado 2026-12-09
      mainNav: 'Menú principal', // rótulo técnico, aprobado 2026-12-09
    },
    prefs: {
      label: 'Idioma y modo', // rótulo técnico, aprobado 2026-12-09
      language: 'Idioma',
      mode: 'Modo',
      light: 'Claro',
      dark: 'Oscuro',
    },
    footer: {
      tagline: 'Software, automatización e inteligencia artificial para empresas en Perú.',
      services: 'Servicios',
      company: 'Empresa',
      legal: 'Legales',
      contact: 'Contacto',
      whatsapp: 'WhatsApp',
      email: 'Correo',
      place: 'Lima, Perú',
      legalLine: 'Consultoría Integral 365 E.I.R.L. · RUC 20610886770 · Lima, Perú',
      /* Aviso de marcas (A14 de la B3, borrador prudente aplicado el 2026-12-20). */
      marcas:
        'Microsoft, Microsoft 365, Power BI, Power Platform, Power Apps, Power Automate, SharePoint, Excel, Access y Teams son marcas de Microsoft Corporation. SAP y SAP S/4HANA son marcas de SAP SE. WhatsApp es marca de WhatsApp LLC. Todas pertenecen a sus titulares y se mencionan solo para indicar compatibilidad; Consultoría Integral 365 no está afiliada a ellas ni cuenta con su respaldo.',
    },
    legal: {
      lastUpdated: 'Última actualización',
      backHome: 'Volver al inicio',
    },
  },
  en: {
    meta: {
      homeTitle: 'Consultoría Integral 365 · Software and automation in Peru',
      homeDescription:
        'Custom software, automation, business intelligence and AI for companies in Peru. You see your first version working before you invest.',
      notFoundTitle: 'Page not found — Consultoría Integral 365',
      termsTitle: 'Terms of Service',
      termsDescription:
        'Terms and conditions governing the use of the Consultoría Integral 365 website and services.',
      privacyTitle: 'Privacy Policy',
      privacyDescription: 'How Consultoría Integral 365 collects, uses and protects personal data.',
    },
    nav: {
      cta: 'Contact us',
      spanish: 'Español',
      skipToContent: 'Skip to main content',
      openMenu: 'Open menu', // rótulo técnico, aprobado 2026-12-09
      closeMenu: 'Close menu', // rótulo técnico, aprobado 2026-12-09
      mainNav: 'Main menu', // rótulo técnico, aprobado 2026-12-09
    },
    prefs: {
      label: 'Language and mode', // rótulo técnico, aprobado 2026-12-09
      language: 'Language', // rótulo técnico, aprobado 2026-12-09
      mode: 'Mode', // rótulo técnico, aprobado 2026-12-09
      light: 'Light', // rótulo técnico, aprobado 2026-12-09
      dark: 'Dark', // rótulo técnico, aprobado 2026-12-09
    },
    footer: {
      legalLine: 'Consultoría Integral 365 E.I.R.L. · RUC 20610886770 · Lima, Peru',
      marcas:
        'Microsoft, Microsoft 365, Power BI, Power Platform, Power Apps, Power Automate, SharePoint, Excel, Access and Teams are trademarks of Microsoft Corporation. SAP and SAP S/4HANA are trademarks of SAP SE. WhatsApp is a trademark of WhatsApp LLC. All belong to their respective owners and are mentioned only to indicate compatibility; Consultoría Integral 365 is not affiliated with or endorsed by them.',
    },
    legal: {
      lastUpdated: 'Last updated',
      backHome: 'Back to home',
    },
  },
} as const satisfies Record<Locale, unknown>;

export function t<L extends Locale>(locale: L): (typeof ui)[L] {
  return ui[locale];
}
