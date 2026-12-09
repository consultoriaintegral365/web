interface ImportMetaEnv {
  /** demo | real | (vacío = apagado). Ver src/config/formulario.ts. */
  readonly PUBLIC_FORMULARIO?: string;
  /** URL del Worker de leads, sin barra final (solo en modo real). */
  readonly PUBLIC_LEADS_ENDPOINT?: string;
  /** si = medición mínima por canal encendida (B2, D4). Vacío = apagada. */
  readonly PUBLIC_MEDICION?: string;
}
interface ImportMeta {
  readonly env: ImportMetaEnv;
}
