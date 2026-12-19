import { useEffect, useState } from 'react';
import { ArrowRight, ChevronDown, Menu, Rocket, X } from 'lucide-react';
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { IconoWhatsApp } from './IconoWhatsApp';
import type { Enlace } from './MenuEscritorio';

interface Props {
  servicios: Enlace[];
  soluciones: Enlace;
  enlaces: Enlace[];
  cta: Enlace;
  whatsapp: Enlace;
  inicio: string;
  /** El logo es el símbolo SVG de la página (LogoSimbolo.astro); aquí solo su nombre. */
  logo: { alt: string };
  rotulos: { servicios: string; abrir: string; cerrar: string; menu: string };
  pieLegal: string;
}

/** Menú del celular (Sheet, tablero F3.1 «Menú abierto»): los 7 servicios a la
 *  vista bajo «Servicios», «Soluciones propias» al final de esa lista, y los
 *  dos botones del mismo ancho. */
export default function MenuCelular({ servicios, soluciones, enlaces, cta, whatsapp, inicio, logo, rotulos, pieLegal }: Props) {
  const [abierto, setAbierto] = useState(true);
  const [visible, setVisible] = useState(false);
  /* «Solicita tu Versión Cero» abre el formulario y cierra el menú. */
  useEffect(() => {
    const cerrar = () => setVisible(false);
    window.addEventListener('ci:cerrar-menu', cerrar);
    return () => window.removeEventListener('ci:cerrar-menu', cerrar);
  }, []);
  return (
    <Sheet open={visible} onOpenChange={setVisible}>
      <SheetTrigger
        aria-label={rotulos.abrir}
        className="-mr-2 inline-flex size-11 items-center justify-center rounded-lg text-foreground hover:bg-accent"
      >
        <Menu className="size-[26px]" aria-hidden="true" />
      </SheetTrigger>
      <SheetContent side="right" showCloseButton={false} className="w-full gap-0 overflow-y-auto border-l-0 bg-background p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-md">
        <SheetTitle className="sr-only">{rotulos.menu}</SheetTitle>
        <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
          <a href={inicio} className="block">
            <svg role="img" aria-label={logo.alt} viewBox="0 0 241.36 25.5" width={190} height={20} className="h-[17px] w-auto">
              <use href="#ci365-logo" />
            </svg>
          </a>
          <SheetClose aria-label={rotulos.cerrar} className="-mr-2 inline-flex size-11 items-center justify-center rounded-lg text-foreground hover:bg-accent">
            <X className="size-[26px]" aria-hidden="true" />
          </SheetClose>
        </div>
        <nav aria-label={rotulos.menu} className="flex flex-col px-5 pt-2 pb-7">
          <button
            type="button"
            aria-expanded={abierto}
            onClick={() => setAbierto(!abierto)}
            className={cn('flex items-center justify-between py-4 text-left text-lg font-bold text-foreground', abierto && 'border-b border-line')}
          >
            {rotulos.servicios}
            <ChevronDown className={cn('size-5 text-muted-foreground transition-transform', abierto && 'rotate-180')} aria-hidden="true" />
          </button>
          {abierto && (
            <ul className="my-2.5 flex flex-col border-l-[3px] border-primary py-1.5 pl-4">
              {servicios.map((s) => (
                <li key={s.href}>
                  <a href={s.href} className="block py-2.5 text-base text-body hover:text-foreground">
                    {s.label}
                  </a>
                </li>
              ))}
              <li role="separator" className="my-2 h-px bg-line" />
              <li>
                <a href={soluciones.href} className="flex items-center justify-between py-2.5 text-base font-bold text-link">
                  {soluciones.label}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </a>
              </li>
            </ul>
          )}
          {enlaces.map((e) => (
            <a key={e.href} href={e.href} className="border-t border-line py-4 text-lg font-bold text-foreground">
              {e.label}
            </a>
          ))}
          <div className="mt-5 flex flex-col gap-2.5">
            <a href={cta.href} data-version-cero className={cn(buttonVariants({ size: 'cta-lg' }), 'w-full')}>
              <Rocket aria-hidden="true" />
              {cta.label}
            </a>
            <a href={whatsapp.href} target="_blank" rel="noopener" className={cn(buttonVariants({ variant: 'contorno', size: 'cta-lg' }), 'w-full')}>
              <IconoWhatsApp />
              {whatsapp.label}
            </a>
          </div>
          <p className="mt-6 text-xs text-muted-foreground">{pieLegal}</p>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
