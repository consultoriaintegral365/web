import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { ArrowRight, Check, Mail, Send, X } from 'lucide-react';
import { Radio } from '@base-ui/react/radio';
import { RadioGroup } from '@base-ui/react/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button, buttonVariants } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectSeparator, SelectTrigger, SelectValue } from '@/components/ui/select';
import { IconoWhatsApp } from './IconoWhatsApp';
import { cn } from '@/lib/utils';
import { site } from '@/config/site';
import { OPCION_POR_ORIGEN, type TextosFormulario } from '@/config/formulario';
import { OTRO_PAIS, PAIS_POR_DEFECTO, PAISES, paisPorZona, paisesOrdenados } from '@/config/paises';
import type { Locale } from '@/i18n/config';

/** Formulario «Solicita tu Versión Cero» (tablero F3.4): cuatro pasos,
 *  confirmación y error. Va dentro de Contacto o en la ventana emergente. */
export type PropsFormulario = {
  t: TextosFormulario;
  /** Dirección base del envío; vacía = la misma copia (modo demostración). */
  endpoint: string;
  lang: string;
  privacidad: string;
  whatsapp: string;
  correo: string;
  /** ?origen=s1…s7 del botón que lo abrió. */
  origen?: string;
  /** Solo en la ventana: muestra «Cerrar». */
  alCerrar?: () => void;
  /** El título lo pone la ventana (Dialog.Title). */
  titulo?: ReactNode;
  class?: string;
};

type Estado = 'pasos' | 'enviando' | 'hecho';
const TOTAL = 4;

export default function FormularioVersionCero({ t, endpoint, lang, privacidad, whatsapp, correo, origen, alCerrar, titulo, class: clase }: PropsFormulario) {
  const id = useId();
  const [paso, setPaso] = useState(0);
  const [estado, setEstado] = useState<Estado>('pasos');
  const [fallo, setFallo] = useState(false);
  const [aviso, setAviso] = useState('');
  const [necesidad, setNecesidad] = useState(origen ? (OPCION_POR_ORIGEN[origen] ?? '') : '');
  const [tamano, setTamano] = useState('');
  const [cuando, setCuando] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [datos, setDatos] = useState({ name: '', email: '', company: '', role: '', phone: '', website: '' });
  const [acepto, setAcepto] = useState(false);
  const [pais, setPais] = useState(PAIS_POR_DEFECTO);
  const paisElegido = useRef(false);
  const [ticket, setTicket] = useState({ numero: '', demo: false });
  const abiertoEn = useRef(Date.now());
  const titular = useRef<HTMLHeadingElement>(null);
  const primeraVez = useRef(true);

  /* Dentro de Contacto, el origen llega en la dirección (?origen=s1…). */
  useEffect(() => {
    if (origen !== undefined || alCerrar) return;
    const o = new URLSearchParams(location.search).get('origen');
    if (o && OPCION_POR_ORIGEN[o]) setNecesidad(OPCION_POR_ORIGEN[o]);
  }, []);

  /* País sugerido por la zona horaria del navegador; no envía nada. Se calcula
     tras montar para no desajustar la hidratación. */
  useEffect(() => {
    if (paisElegido.current) return;
    try {
      setPais(paisPorZona(Intl.DateTimeFormat().resolvedOptions().timeZone));
    } catch {
      /* se queda Perú */
    }
  }, []);

  /* Al cambiar de paso, el foco va al título del paso (lectores de pantalla). */
  useEffect(() => {
    if (primeraVez.current) {
      primeraVez.current = false;
      return;
    }
    titular.current?.focus();
  }, [paso, estado]);

  const cambia = (k: keyof typeof datos) => (e: React.ChangeEvent<HTMLInputElement>) => setDatos({ ...datos, [k]: e.target.value });

  const falla = (m: string) => {
    setAviso(m);
    return false;
  };
  const valido = (): boolean => {
    setAviso('');
    if (paso === 0 && !necesidad) return falla(t.eligeUna);
    if (paso === 1 && (!tamano || !cuando)) return falla(t.eligeDos);
    if (paso === 2 && mensaje.trim().length < 20) return falla(t.p3.corto);
    if (paso === 3) {
      if (!datos.name.trim() || !datos.email.trim() || !datos.company.trim()) return falla(t.p4.requerido);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(datos.email.trim())) return falla(t.p4.correoMal);
      if (pais === OTRO_PAIS && datos.phone.trim() && !/^\s*(\+|00)/.test(datos.phone)) return falla(t.p4.otroSinCodigo);
      if (!acepto) return falla(t.p4.sinAceptar);
    }
    return true;
  };

  const enviar = async () => {
    setEstado('enviando');
    setFallo(false);
    const payload = {
      need: necesidad,
      size: tamano,
      urgency: cuando,
      message: mensaje.trim(),
      name: datos.name.trim(),
      email: datos.email.trim(),
      company: datos.company.trim(),
      role: datos.role.trim(),
      phone: datos.phone.trim(),
      phoneCountry: datos.phone.trim() ? pais : '',
      website: datos.website,
      consent: true,
      /* Evidencia del consentimiento: el texto exacto que vio la persona y la versión de la política vigente. */
      consentText: `${t.p4.aceptoAntes} ${t.p4.aceptoEnlace}`,
      policyVersion: site.legalLastUpdated,
      lang,
      page: (location.pathname + location.search).slice(0, 120),
      elapsed: Date.now() - abiertoEn.current,
    };
    try {
      const res = await fetch(`${endpoint}/lead`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(String(res.status));
      const out = (await res.json()) as { ticket?: string; demo?: boolean };
      setTicket({ numero: out.ticket ?? '', demo: Boolean(out.demo) });
      setEstado('hecho');
    } catch {
      setFallo(true);
      setEstado('pasos');
    }
  };

  const siguiente = () => {
    if (!valido()) return;
    if (paso < TOTAL - 1) setPaso(paso + 1);
    else void enviar();
  };

  const opcion = t.p1.opciones.find((o) => o.valor === necesidad);
  const tituloPaso = [t.p1.titulo, t.p2.titulo, t.p3.titulo, t.p4.titulo][paso];
  const etiqueta = 'text-[13px] font-bold text-foreground';
  const campo = 'h-10 rounded-lg border-border bg-card text-[15px] md:text-[15px]';
  const idioma: Locale = lang === 'en' ? 'en' : 'es';
  const paises = paisesOrdenados(idioma);
  const rotuloPais = (v: unknown) => {
    if (v === OTRO_PAIS) return t.p4.otroCorto;
    const p = PAISES.find((x) => x.iso === v);
    return p ? `${p[idioma]} +${p.codigo}` : '';
  };

  return (
    <div className={cn('flex max-h-full flex-col overflow-hidden rounded-xl border border-border bg-card text-foreground', clase)}>
      <div className="flex shrink-0 items-center justify-between gap-4 border-b border-line px-5 py-4">
        {titulo ?? <h2 className="text-base font-bold">{t.titulo}</h2>}
        {alCerrar && (
          <button type="button" onClick={alCerrar} className="inline-flex items-center gap-1 rounded text-[13px] text-muted-foreground hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none">
            {t.cerrar}
            <X className="size-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {estado === 'hecho' ? (
        <>
          <div className="flex flex-col gap-3 overflow-y-auto px-5 pt-5 pb-6">
            <span className="grid size-9 place-items-center rounded-full bg-accent text-link" aria-hidden="true">
              <Check className="size-5" strokeWidth={2.6} />
            </span>
            <h3 ref={titular} tabIndex={-1} className="text-xl font-bold outline-none">{t.hecho.titulo}</h3>
            <p className="text-sm leading-normal text-body">
              {t.hecho.antes} <strong className="text-foreground">{datos.email.trim()}</strong> {t.hecho.despues}
            </p>
            {ticket.demo && <p className="rounded-lg bg-ej-aviso-fondo px-3 py-2 text-[13px] text-ej-aviso">{t.hecho.demo}</p>}
            <dl className="mt-1 rounded-lg border border-dashed border-border text-[13px]">
              {[
                [t.hecho.numero, ticket.numero || '—'],
                [t.hecho.resolver, opcion?.titulo ?? '—'],
                [t.hecho.empresa, datos.company.trim()],
              ].map(([a, b], i) => (
                <div key={a} className={cn('flex justify-between gap-4 px-3 py-2', i > 0 && 'border-t border-line')}>
                  <dt className="text-muted-foreground">{a}</dt>
                  <dd className="text-right font-bold">{b}</dd>
                </div>
              ))}
            </dl>
          </div>
          {alCerrar && (
            <div className="flex shrink-0 justify-end border-t border-line bg-ej-lateral px-5 py-3.5">
              <Button type="button" size="cta" onClick={alCerrar}><Check aria-hidden="true" />{t.hecho.listo}</Button>
            </div>
          )}
        </>
      ) : (
        <form
          noValidate
          className="flex min-h-0 flex-col"
          onSubmit={(e) => {
            e.preventDefault();
            siguiente();
          }}
        >
          <div className="flex flex-col gap-3 overflow-y-auto px-5 pt-4 pb-5">
            <span className="text-[11px] text-muted-foreground">{t.paso.replace('{n}', String(paso + 1)).replace('{total}', String(TOTAL))}</span>
            <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
              {[0, 1, 2, 3].map((i) => <span key={i} className={cn('h-1 rounded', i <= paso ? 'bg-primary' : 'bg-line')} />)}
            </div>
            <h3 ref={titular} tabIndex={-1} id={`${id}-t`} className="pt-1 text-lg font-bold outline-none lg:text-xl">{tituloPaso}</h3>

            {paso === 0 && (
              <RadioGroup aria-labelledby={`${id}-t`} value={necesidad} onValueChange={(v) => setNecesidad(String(v))} className="flex flex-col gap-2">
                {t.p1.opciones.map((o) => (
                  <Radio.Root
                    key={o.valor}
                    value={o.valor}
                    className="group flex w-full items-center gap-3 rounded-lg border border-border px-3.5 py-2 text-left outline-none hover:border-muted-foreground focus-visible:ring-3 focus-visible:ring-ring/50 data-checked:border-[1.5px] data-checked:border-primary data-checked:bg-accent/40"
                  >
                    <span className="grid size-4 shrink-0 place-items-center rounded-full border-[1.5px] border-foreground group-data-checked:border-primary">
                      <Radio.Indicator className="size-2 rounded-full bg-primary" />
                    </span>
                    <span className="flex flex-col">
                      <span className="text-sm font-bold">{o.titulo}</span>
                      <span className="text-xs text-muted-foreground">{o.detalle}</span>
                    </span>
                  </Radio.Root>
                ))}
              </RadioGroup>
            )}

            {paso === 1 && (
              <div className="flex flex-col gap-4">
                <Chips etiqueta={t.p2.tamano} opciones={t.p2.tamanos} valor={tamano} cambia={setTamano} id={`${id}-tam`} />
                <Chips etiqueta={t.p2.cuando} opciones={t.p2.cuandos} valor={cuando} cambia={setCuando} id={`${id}-cua`} />
              </div>
            )}

            {paso === 2 && (
              <Textarea
                aria-labelledby={`${id}-t`}
                value={mensaje}
                onChange={(e) => setMensaje(e.target.value)}
                placeholder={t.p3.ayuda}
                maxLength={1500}
                rows={6}
                className="min-h-36 rounded-lg border-border bg-card text-[15px] md:text-[15px]"
              />
            )}

            {paso === 3 && (
              <div className="grid gap-3 sm:grid-cols-2">
                {(
                  [
                    ['name', t.p4.nombre, 'name', 'text', 120],
                    ['email', t.p4.correo, 'email', 'email', 160],
                    ['company', t.p4.empresa, 'organization', 'text', 160],
                    ['role', t.p4.cargo, 'organization-title', 'text', 120],
                  ] as const
                ).map(([k, rotulo, auto, tipo, max]) => (
                  <label key={k} className="flex flex-col gap-1.5">
                    <span className={etiqueta}>{rotulo}</span>
                    <Input name={k} type={tipo} autoComplete={auto} maxLength={max} value={datos[k]} onChange={cambia(k)} className={campo} />
                  </label>
                ))}
                {/* Teléfono con selector de país (aprobado el 2026-12-17). */}
                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <span id={`${id}-tel`} className={etiqueta}>{t.p4.telefono}</span>
                  <div className="flex gap-2">
                    <Select
                      value={pais}
                      onValueChange={(v) => {
                        paisElegido.current = true;
                        setPais(String(v));
                      }}
                    >
                      <SelectTrigger aria-label={t.p4.codigoPais} className="h-10 w-[8.5rem] shrink-0 rounded-lg border-border bg-card text-[15px] data-[size=default]:h-10 sm:w-44">
                        <SelectValue className="min-w-0 truncate">{(v: unknown) => rotuloPais(v)}</SelectValue>
                      </SelectTrigger>
                      <SelectContent alignItemWithTrigger={false} align="start" className="max-h-72 min-w-56">
                        {paises.map((p) => (
                          <SelectItem key={p.iso} value={p.iso} className="py-1.5 text-[14px]">
                            {p[idioma]} <span className="text-muted-foreground">+{p.codigo}</span>
                          </SelectItem>
                        ))}
                        <SelectSeparator />
                        <SelectItem value={OTRO_PAIS} className="py-1.5 text-[14px]">{t.p4.otroPais}</SelectItem>
                      </SelectContent>
                    </Select>
                    <Input
                      name="phone"
                      type="tel"
                      autoComplete={pais === OTRO_PAIS ? 'tel' : 'tel-national'}
                      maxLength={40}
                      value={datos.phone}
                      onChange={cambia('phone')}
                      aria-labelledby={`${id}-tel`}
                      aria-describedby={pais === OTRO_PAIS ? `${id}-tel-ayuda` : undefined}
                      placeholder={pais === OTRO_PAIS ? t.p4.otroEjemplo : undefined}
                      className={cn(campo, 'min-w-0 flex-1')}
                    />
                  </div>
                  {pais === OTRO_PAIS && <span id={`${id}-tel-ayuda`} className="text-xs text-muted-foreground">{t.p4.otroAyuda}</span>}
                </div>
                {/* Trampa para bots: invisible y fuera del orden de tabulación. */}
                <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={datos.website} onChange={cambia('website')} className="absolute -left-[9999px] size-px opacity-0" />
                <div className="flex items-start gap-2.5 sm:col-span-2">
                  <Checkbox id={`${id}-acepto`} checked={acepto} onCheckedChange={(v) => setAcepto(Boolean(v))} className="mt-0.5 size-[18px] border-foreground" />
                  <label htmlFor={`${id}-acepto`} className="text-[13px] leading-snug text-body">
                    {t.p4.aceptoAntes}{' '}
                    <a href={privacidad} target="_blank" rel="noopener" className="font-semibold text-link underline underline-offset-2">{t.p4.aceptoEnlace}</a>.
                  </label>
                </div>
              </div>
            )}

            {aviso && <p role="alert" className="text-[13px] font-semibold text-destructive">{aviso}</p>}

            {fallo && (
              <div role="alert" className="flex flex-col gap-3">
                <p className="flex gap-2 rounded-lg border border-ej-aviso/40 bg-ej-aviso-fondo px-3.5 py-3 text-[13px] leading-snug text-ej-aviso">
                  <span className="font-bold" aria-hidden="true">!</span>
                  {t.error}
                </p>
                <div className="grid gap-2 sm:grid-cols-2">
                  <a href={whatsapp} target="_blank" rel="noopener" className={cn(buttonVariants({ variant: 'contorno', size: 'cta' }), 'w-full')}><IconoWhatsApp className="size-[18px]" />{t.whatsapp}</a>
                  <a href={correo} className={cn(buttonVariants({ variant: 'contorno', size: 'cta' }), 'w-full')}><Mail aria-hidden="true" />{t.correo}</a>
                </div>
              </div>
            )}
          </div>

          <div className="flex shrink-0 items-center justify-between gap-4 border-t border-line bg-ej-lateral px-5 py-3.5">
            {paso > 0 ? (
              <button type="button" onClick={() => {
                  setAviso('');
                  setPaso(paso - 1);
                }} className="rounded text-sm font-semibold text-body hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none">
                {t.atras}
              </button>
            ) : (
              <span />
            )}
            <Button type="submit" size="cta" disabled={estado === 'enviando'}>
              {paso < TOTAL - 1 ? (
                <>
                  {t.continuar}
                  <ArrowRight aria-hidden="true" />
                </>
              ) : (
                <>
                  <Send aria-hidden="true" />
                  {estado === 'enviando' ? t.enviando : t.enviar}
                </>
              )}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}

/** Opciones cortas del paso 2, en píldoras (tablero F3.4). */
function Chips({ etiqueta, opciones, valor, cambia, id }: { etiqueta: string; opciones: string[]; valor: string; cambia: (v: string) => void; id: string }) {
  return (
    <div className="flex flex-col gap-2">
      <span id={id} className="text-[13px] font-bold">{etiqueta}</span>
      <RadioGroup aria-labelledby={id} value={valor} onValueChange={(v) => cambia(String(v))} className="flex flex-wrap gap-2">
        {opciones.map((o) => (
          <Radio.Root
            key={o}
            value={o}
            className="rounded-lg border border-border px-3 py-2 text-[13px] outline-none hover:border-muted-foreground focus-visible:ring-3 focus-visible:ring-ring/50 data-checked:border-[1.5px] data-checked:border-primary data-checked:bg-accent/40 data-checked:font-bold"
          >
            {o}
          </Radio.Root>
        ))}
      </RadioGroup>
    </div>
  );
}
