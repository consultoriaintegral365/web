/** Idiomas de la web: español en la raíz y la portada corta en inglés (/en/).
 *  El portugués se retiró en la F2 (A2): sus 3 direcciones antiguas son páginas
 *  mínimas que llevan al español (src/pages/pt/). */
export const LOCALES = ['es', 'en'] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'es';

/** Metadatos por idioma: etiqueta del selector y código para <html lang> / hreflang. */
export const LOCALE_META: Record<Locale, { label: string; nativeName: string; htmlLang: string; ogLocale: string }> = {
  es: { label: 'ES', nativeName: 'Español', htmlLang: 'es-PE', ogLocale: 'es_PE' },
  en: { label: 'EN', nativeName: 'English', htmlLang: 'en-US', ogLocale: 'en_US' },
};

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}
