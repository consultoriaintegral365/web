import type { RouteKey } from '../i18n/routes';

/**
 * Textos aprobados que se repiten en varias páginas (docs/B4.11-F2-TEXTOS.md,
 * tandas 1 y 2): las siete tarjetas de servicio y las seis frases de
 * «¿Te suena familiar?». Se escriben una sola vez para que no se separen.
 */
export const TARJETAS_SERVICIOS: { key: RouteKey; nombre: string; linea: string }[] = [
  { key: 'software-a-medida', nombre: 'Software a medida', linea: 'Sistemas hechos para cómo trabaja tu empresa, cuando lo estándar no alcanza.' },
  { key: 'modernizacion-de-sistemas', nombre: 'Modernización de sistemas', linea: 'Escalamos lo que ya tienes (Excel, Access o una aplicación que se quedó corta) a una plataforma propia, sin perder lo que funciona.' },
  { key: 'automatizacion-microsoft-365', nombre: 'Automatización con Microsoft 365', linea: 'Aplicaciones, aprobaciones y tareas automáticas con el Microsoft 365 que ya pagas.' },
  { key: 'automatizacion-rpa', nombre: 'Automatización con robots (RPA)', linea: 'Un robot hace por tu equipo las tareas repetitivas: reportes para T-Registro, consulta del tipo de cambio, facturas y conciliaciones.' },
  { key: 'inteligencia-de-negocios', nombre: 'Inteligencia de negocios', linea: 'Tus números al día, en un solo lugar y fáciles de entender.' },
  { key: 'inteligencia-artificial', nombre: 'Inteligencia artificial y agentes', linea: 'Asistentes que leen documentos y responden consultas, siempre con una persona que supervisa.' },
  { key: 'integracion-de-sistemas', nombre: 'Integración de sistemas', linea: 'Conectamos SAP con los archivos de tus bancos y de SUNAT, y automatizamos lo que hoy tu equipo digita a mano.' },
];

export const DOLORES: { frase: string; servicio: string; key: RouteKey }[] = [
  { frase: 'Todo vive en Excel y nadie sabe cuál es la última versión.', servicio: 'Software a medida', key: 'software-a-medida' },
  { frase: 'Nuestra aplicación ya no da para más.', servicio: 'Modernización de sistemas', key: 'modernizacion-de-sistemas' },
  { frase: 'Aprobar una compra toma días.', servicio: 'Automatización con Microsoft 365', key: 'automatizacion-microsoft-365' },
  { frase: 'Mi equipo digita lo mismo en SAP todos los días.', servicio: 'Robots (RPA)', key: 'automatizacion-rpa' },
  { frase: 'Mis reportes viven en Excel.', servicio: 'Inteligencia de negocios', key: 'inteligencia-de-negocios' },
  { frase: 'Reviso documentos y contratos a mano.', servicio: 'Inteligencia artificial y agentes', key: 'inteligencia-artificial' },
];

/** Mensaje de WhatsApp del cierre (tanda 1). */
export const MENSAJE_WHATSAPP = 'Hola, quiero solicitar mi Versión Cero. Lo que hoy se nos complica es: ';

/** Clases de titulares compartidas por las páginas (tableros F3). */
export const H2 = 'text-[30px] leading-[1.1] font-bold tracking-[-0.02em] text-foreground lg:text-[40px]';
export const LEAD = 'text-[15px] leading-[1.55] text-body lg:text-[17px]';
