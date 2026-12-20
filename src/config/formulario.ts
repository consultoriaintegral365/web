/**
 * Formulario «Solicita tu Versión Cero» (F5.5). Textos en español: tanda 4 de
 * la F2 y los mensajes del formulario anterior que la tanda dejó «sin cambios».
 * Textos en inglés: propuestos en la F5.5 para la portada corta /en/.
 *
 * El envío usa el mismo contrato que el Worker de leads de la rama
 * `captura-leads` (POST /lead con need, size, urgency, message, name, email,
 * company, role, phone, phoneCountry, website, consent, lang, page, elapsed; responde
 * { ticket, demo? }).
 */
import type { Locale } from '@/i18n/config';
import { localizedPath } from '@/i18n/utils';
import { site, whatsappUrl } from '@/config/site';

export type Modo = 'demo' | 'real' | 'apagado';

/** demo: staging responde sin guardar nada · real: Worker de leads · apagado: los
 *  botones llevan a /contacto/ y el formulario no se muestra (E2). */
const modoPedido = import.meta.env.PUBLIC_FORMULARIO;
export const MODO_FORMULARIO: Modo = modoPedido === 'demo' || modoPedido === 'real' ? modoPedido : 'apagado';

/** Dirección del envío: en demo, la misma copia de pruebas (/lead). */
export const ENDPOINT_FORMULARIO =
  MODO_FORMULARIO === 'real' ? String(import.meta.env.PUBLIC_LEADS_ENDPOINT ?? '').replace(/\/$/, '') : '';

export type Opcion = { valor: string; titulo: string; detalle: string };

export type TextosFormulario = {
  titulo: string;
  cerrar: string;
  /** «{n}» y «{total}» se reemplazan. */
  paso: string;
  atras: string;
  continuar: string;
  enviar: string;
  enviando: string;
  eligeUna: string;
  /** Paso 2: dos grupos (tamaño y plazo). */
  eligeDos: string;
  p1: { titulo: string; opciones: Opcion[] };
  p2: { titulo: string; tamano: string; tamanos: string[]; cuando: string; cuandos: string[] };
  p3: { titulo: string; ayuda: string; corto: string };
  p4: {
    titulo: string;
    nombre: string;
    correo: string;
    empresa: string;
    cargo: string;
    telefono: string;
    /** Selector de país del teléfono (aprobado el 2026-12-17). */
    codigoPais: string;
    otroPais: string;
    otroCorto: string;
    otroEjemplo: string;
    otroAyuda: string;
    otroSinCodigo: string;
    aceptoAntes: string;
    aceptoEnlace: string;
    requerido: string;
    correoMal: string;
    sinAceptar: string;
  };
  hecho: {
    titulo: string;
    antes: string;
    despues: string;
    numero: string;
    resolver: string;
    empresa: string;
    listo: string;
    demo: string;
  };
  error: string;
  whatsapp: string;
  correo: string;
  mensajeWhatsapp: string;
};

export const TEXTOS_FORMULARIO: Record<Locale, TextosFormulario> = {
  es: {
    titulo: 'Solicita tu Versión Cero',
    cerrar: 'Cerrar',
    paso: 'Paso {n} de {total}',
    atras: 'Atrás',
    continuar: 'Continuar',
    enviar: 'Enviar mi solicitud',
    enviando: 'Enviando…',
    eligeUna: 'Elige una opción.',
    eligeDos: 'Elige el tamaño de tu empresa y cuándo lo necesitas.',
    p1: {
      titulo: '¿Qué te gustaría resolver?',
      opciones: [
        { valor: 'sistema', titulo: 'Un sistema para mi operación', detalle: 'Software a medida' },
        { valor: 'escalar', titulo: 'Escalar lo que ya tengo', detalle: 'Excel, Access o una aplicación que se quedó corta' },
        { valor: 'tareas', titulo: 'Dejar de hacer tareas repetitivas', detalle: 'Robots y Microsoft 365' },
        { valor: 'numeros', titulo: 'Ver mis números claros', detalle: 'Inteligencia de negocios' },
        { valor: 'documentos', titulo: 'Leer documentos o responder consultas', detalle: 'IA' },
        { valor: 'sap', titulo: 'Conectar SAP con mis otros sistemas', detalle: 'Integración' },
        { valor: 'no-claro', titulo: 'Aún no lo tengo claro', detalle: 'Lo definimos juntos en una primera conversación' },
      ],
    },
    p2: {
      titulo: 'Cuéntanos de tu empresa',
      tamano: 'Tamaño',
      tamanos: ['1–10 personas', '11–50', '51–200', 'Más de 200'],
      cuando: '¿Cuándo lo necesitas?',
      cuandos: ['Este mes', 'En 1 a 3 meses', 'Estoy explorando'],
    },
    p3: {
      titulo: 'Cuéntanos qué está pasando',
      ayuda: '¿Qué proceso, reporte o tarea te quita tiempo hoy? ¿Qué te gustaría que cambie?',
      corto: 'Cuéntanos un poco más (mínimo 20 caracteres).',
    },
    p4: {
      titulo: '¿Dónde te escribimos?',
      nombre: 'Nombre',
      correo: 'Correo de trabajo',
      empresa: 'Empresa',
      cargo: 'Cargo (opcional)',
      telefono: 'WhatsApp o teléfono (opcional)',
      codigoPais: 'Código de país',
      otroPais: 'Otro país',
      otroCorto: 'Otro',
      otroEjemplo: 'Ej.: +49 30 1234567',
      otroAyuda: 'Escribe tu número con el código de tu país.',
      otroSinCodigo: 'Agrega el código de tu país, empezando por +.',
      aceptoAntes: 'Acepto que Consultoría Integral 365 trate estos datos para responder a mi solicitud, según la',
      aceptoEnlace: 'Política de Privacidad',
      requerido: 'Completa tu nombre, tu correo de trabajo y tu empresa.',
      correoMal: 'Revisa cómo escribiste tu correo de trabajo.',
      sinAceptar: 'Necesitamos tu aceptación para continuar.',
    },
    hecho: {
      titulo: 'Recibimos tu solicitud.',
      antes: 'Te escribiremos a',
      despues: 'para conversar y evaluar tu caso para verificar su viabilidad y hacerlo posible.',
      numero: 'Número de solicitud',
      resolver: 'Qué quieres resolver',
      empresa: 'Empresa',
      listo: 'Listo',
      demo: 'Modo demostración: es una prueba. No se envió ningún correo ni se guardó ningún dato.',
    },
    error: 'No pudimos enviar tu solicitud. Escríbenos por correo o por WhatsApp y la atendemos igual.',
    whatsapp: 'Escribir por WhatsApp',
    correo: 'Escribir un correo',
    mensajeWhatsapp: 'Hola, quiero solicitar mi Versión Cero. Lo que hoy se nos complica es: ',
  },
  en: {
    titulo: 'Request your Versión Cero',
    cerrar: 'Close',
    paso: 'Step {n} of {total}',
    atras: 'Back',
    continuar: 'Continue',
    enviar: 'Send my request',
    enviando: 'Sending…',
    eligeUna: 'Choose an option.',
    eligeDos: 'Choose your company size and when you need it.',
    p1: {
      titulo: 'What would you like to solve?',
      opciones: [
        { valor: 'sistema', titulo: 'A system for my operation', detalle: 'Custom software' },
        { valor: 'escalar', titulo: 'Scale what I already have', detalle: 'Excel, Access or an app that fell short' },
        { valor: 'tareas', titulo: 'Stop doing repetitive tasks', detalle: 'Robots and Microsoft 365' },
        { valor: 'numeros', titulo: 'See my numbers clearly', detalle: 'Business intelligence' },
        { valor: 'documentos', titulo: 'Read documents or answer questions', detalle: 'AI' },
        { valor: 'sap', titulo: 'Connect SAP with my other systems', detalle: 'Integration' },
        { valor: 'no-claro', titulo: 'I am not sure yet', detalle: 'We define it together in a first conversation' },
      ],
    },
    p2: {
      titulo: 'Tell us about your company',
      tamano: 'Size',
      tamanos: ['1–10 people', '11–50', '51–200', 'Over 200'],
      cuando: 'When do you need it?',
      cuandos: ['This month', 'In 1 to 3 months', 'I am exploring'],
    },
    p3: {
      titulo: 'Tell us what is going on',
      ayuda: 'Which process, report or task takes up your time today? What would you like to change?',
      corto: 'Tell us a little more (at least 20 characters).',
    },
    p4: {
      titulo: 'Where do we write to you?',
      nombre: 'Name',
      correo: 'Work email',
      empresa: 'Company',
      cargo: 'Role (optional)',
      telefono: 'WhatsApp or phone (optional)',
      codigoPais: 'Country code',
      otroPais: 'Other country',
      otroCorto: 'Other',
      otroEjemplo: 'E.g. +49 30 1234567',
      otroAyuda: 'Write your number with your country code.',
      otroSinCodigo: 'Add your country code, starting with +.',
      aceptoAntes: 'I agree that Consultoría Integral 365 processes this data to respond to my request, as set out in the',
      aceptoEnlace: 'Privacy Policy',
      requerido: 'Please fill in your name, work email and company.',
      correoMal: 'Please check your email address.',
      sinAceptar: 'We need your agreement to continue.',
    },
    hecho: {
      titulo: 'We received your request.',
      antes: 'We will write to',
      despues: 'to discuss your case, check its feasibility and work out how to make it possible.',
      numero: 'Request number',
      resolver: 'What you want to solve',
      empresa: 'Company',
      listo: 'Done',
      demo: 'Demo mode: this is a test. No email was sent and no data was saved.',
    },
    error: 'We could not send your request. Write to us by email or WhatsApp and we will handle it all the same.',
    whatsapp: 'Write on WhatsApp',
    correo: 'Write an email',
    mensajeWhatsapp: 'Hello, I would like to request my Versión Cero. What we are struggling with today is: ',
  },
};

/** El botón de cada servicio preselecciona su respuesta del paso 1 (?origen=s1…s7). */
export const OPCION_POR_ORIGEN: Record<string, string> = {
  s1: 'sistema',
  s2: 'escalar',
  s3: 'tareas',
  s4: 'tareas',
  s5: 'numeros',
  s6: 'documentos',
  s7: 'sap',
};

/** Lo que reciben el formulario y su ventana en cada idioma. */
export function propsFormulario(locale: Locale) {
  const t = TEXTOS_FORMULARIO[locale];
  return {
    t,
    endpoint: ENDPOINT_FORMULARIO,
    lang: locale,
    privacidad: localizedPath('privacy', locale),
    whatsapp: whatsappUrl(t.mensajeWhatsapp),
    correo: `mailto:${site.email.general}`,
  };
}
