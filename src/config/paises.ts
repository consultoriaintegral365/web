/**
 * Países del selector del teléfono (aprobado por el dueño el 2026-12-17):
 * Latinoamérica más Puerto Rico, España, Canadá y Estados Unidos, en orden
 * alfabético según el idioma, y «Otro país» al final. El Worker tiene la misma
 * lista (worker/src/index.js); una prueba comprueba que coincidan.
 */
import type { Locale } from '@/i18n/config';

export type Pais = { iso: string; codigo: string; es: string; en: string };

export const PAISES: Pais[] = [
  { iso: 'AR', codigo: '54', es: 'Argentina', en: 'Argentina' },
  { iso: 'BO', codigo: '591', es: 'Bolivia', en: 'Bolivia' },
  { iso: 'BR', codigo: '55', es: 'Brasil', en: 'Brazil' },
  { iso: 'CA', codigo: '1', es: 'Canadá', en: 'Canada' },
  { iso: 'CL', codigo: '56', es: 'Chile', en: 'Chile' },
  { iso: 'CO', codigo: '57', es: 'Colombia', en: 'Colombia' },
  { iso: 'CR', codigo: '506', es: 'Costa Rica', en: 'Costa Rica' },
  { iso: 'CU', codigo: '53', es: 'Cuba', en: 'Cuba' },
  { iso: 'EC', codigo: '593', es: 'Ecuador', en: 'Ecuador' },
  { iso: 'SV', codigo: '503', es: 'El Salvador', en: 'El Salvador' },
  { iso: 'ES', codigo: '34', es: 'España', en: 'Spain' },
  { iso: 'US', codigo: '1', es: 'Estados Unidos', en: 'United States' },
  { iso: 'GT', codigo: '502', es: 'Guatemala', en: 'Guatemala' },
  { iso: 'HN', codigo: '504', es: 'Honduras', en: 'Honduras' },
  { iso: 'MX', codigo: '52', es: 'México', en: 'Mexico' },
  { iso: 'NI', codigo: '505', es: 'Nicaragua', en: 'Nicaragua' },
  { iso: 'PA', codigo: '507', es: 'Panamá', en: 'Panama' },
  { iso: 'PY', codigo: '595', es: 'Paraguay', en: 'Paraguay' },
  { iso: 'PE', codigo: '51', es: 'Perú', en: 'Peru' },
  { iso: 'PR', codigo: '1', es: 'Puerto Rico', en: 'Puerto Rico' },
  { iso: 'DO', codigo: '1', es: 'República Dominicana', en: 'Dominican Republic' },
  { iso: 'UY', codigo: '598', es: 'Uruguay', en: 'Uruguay' },
  { iso: 'VE', codigo: '58', es: 'Venezuela', en: 'Venezuela' },
];

/** Valor de la opción «Otro país»: la persona escribe su código con «+». */
export const OTRO_PAIS = 'OTRO';
export const PAIS_POR_DEFECTO = 'PE';

/** Lista ordenada alfabéticamente en el idioma de la página. */
export function paisesOrdenados(locale: Locale): Pais[] {
  return [...PAISES].sort((a, b) => a[locale].localeCompare(b[locale], locale));
}

/** País sugerido por la zona horaria del navegador. No envía nada: se calcula
 *  en el propio navegador. Si no se reconoce, Perú. */
const PAIS_POR_ZONA: Record<string, string> = {
  'America/Lima': 'PE',
  'America/Santiago': 'CL',
  'America/Punta_Arenas': 'CL',
  'Pacific/Easter': 'CL',
  'America/Bogota': 'CO',
  'America/Guayaquil': 'EC',
  'Pacific/Galapagos': 'EC',
  'America/La_Paz': 'BO',
  'America/Caracas': 'VE',
  'America/Montevideo': 'UY',
  'America/Asuncion': 'PY',
  'America/Costa_Rica': 'CR',
  'America/Havana': 'CU',
  'America/El_Salvador': 'SV',
  'America/Guatemala': 'GT',
  'America/Tegucigalpa': 'HN',
  'America/Managua': 'NI',
  'America/Panama': 'PA',
  'America/Santo_Domingo': 'DO',
  'America/Puerto_Rico': 'PR',
  'Europe/Madrid': 'ES',
  'Atlantic/Canary': 'ES',
  'Africa/Ceuta': 'ES',
};

export function paisPorZona(zona: string | undefined): string {
  if (!zona) return PAIS_POR_DEFECTO;
  if (PAIS_POR_ZONA[zona]) return PAIS_POR_ZONA[zona];
  if (zona.startsWith('America/Argentina/') || zona === 'America/Buenos_Aires') return 'AR';
  if (/^America\/(Mexico_City|Monterrey|Merida|Cancun|Chihuahua|Ciudad_Juarez|Hermosillo|Mazatlan|Tijuana|Bahia_Banderas|Matamoros|Ojinaga)$/.test(zona)) return 'MX';
  if (/^America\/(Sao_Paulo|Bahia|Fortaleza|Recife|Maceio|Belem|Manaus|Cuiaba|Campo_Grande|Porto_Velho|Boa_Vista|Rio_Branco|Araguaina|Santarem|Noronha|Eirunepe)$/.test(zona)) return 'BR';
  if (/^America\/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax|St_Johns|Regina|Moncton|Whitehorse|Iqaluit|Glace_Bay|Goose_Bay|Dawson_Creek|Swift_Current)$/.test(zona)) return 'CA';
  if (/^America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Detroit|Boise|Adak|Juneau)$/.test(zona) || zona === 'Pacific/Honolulu' || zona.startsWith('America/Indiana/') || zona.startsWith('America/Kentucky/') || zona.startsWith('America/North_Dakota/')) return 'US';
  return PAIS_POR_DEFECTO;
}
