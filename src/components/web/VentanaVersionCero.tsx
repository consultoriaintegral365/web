import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import FormularioVersionCero, { type PropsFormulario } from './FormularioVersionCero';

/** Ventana emergente del formulario (tablero F3.4, «sobre cualquier página»).
 *  Se abre con cualquier enlace marcado con data-version-cero; sin JavaScript,
 *  ese enlace lleva a /contacto/. En Contacto, si el formulario ya está a la
 *  vista, solo lleva hasta él. */
type Props = Omit<PropsFormulario, 'origen' | 'alCerrar' | 'titulo' | 'class'>;

export default function VentanaVersionCero(props: Props) {
  const [abierta, setAbierta] = useState(false);
  const [origen, setOrigen] = useState<string>();
  const [vez, setVez] = useState(0);

  useEffect(() => {
    const alClic = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest<HTMLAnchorElement>('a[data-version-cero]');
      if (!a) return;
      e.preventDefault();
      window.dispatchEvent(new Event('ci:cerrar-menu'));
      const enPagina = document.getElementById('formulario');
      if (enPagina && enPagina.offsetParent !== null) {
        enPagina.scrollIntoView({ behavior: 'smooth', block: 'center' });
        enPagina.querySelector<HTMLElement>('[role="radio"]')?.focus({ preventScroll: true });
        return;
      }
      setOrigen(new URL(a.href, location.href).searchParams.get('origen') ?? undefined);
      setVez((v) => v + 1);
      setAbierta(true);
    };
    document.addEventListener('click', alClic);
    return () => document.removeEventListener('click', alClic);
  }, []);

  return (
    <Dialog open={abierta} onOpenChange={setAbierta}>
      <DialogContent
        showCloseButton={false}
        initialFocus={() => document.querySelector<HTMLElement>('[data-slot="dialog-content"] [role="radio"][aria-checked="true"], [data-slot="dialog-content"] [role="radio"]')}
        className="top-3 flex max-h-[calc(100dvh-1.5rem)] w-full max-w-[calc(100%-1.5rem)] translate-y-0 flex-col gap-0 rounded-xl bg-transparent p-0 ring-0 shadow-ej sm:top-[7vh] sm:max-h-[86vh] sm:max-w-[480px]"
      >
        <FormularioVersionCero
          key={vez}
          {...props}
          origen={origen}
          alCerrar={() => setAbierta(false)}
          titulo={<DialogTitle className="text-base font-bold text-foreground">{props.t.titulo}</DialogTitle>}
        />
      </DialogContent>
    </Dialog>
  );
}
