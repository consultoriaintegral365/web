import { useEffect, useState } from 'react';
import { Check, ChevronDown, Globe, Moon, Sun } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

type Idioma = { code: string; label: string; href: string; lang: string; actual: boolean };

interface Props {
  idiomas: Idioma[];
  rotulos: { boton: string; idioma: string; modo: string; claro: string; oscuro: string };
}

const CLAVE = 'ci-modo';

function aplicar(modo: 'claro' | 'oscuro') {
  document.documentElement.classList.toggle('dark', modo === 'oscuro');
  try {
    localStorage.setItem(CLAVE, modo);
  } catch {}
}

/** Idioma y modo claro u oscuro (Dropdown Menu, tablero F3.5). El idioma solo
 *  aparece en las páginas que existen en español e inglés (F2). */
export default function Preferencias({ idiomas, rotulos }: Props) {
  const [modo, setModo] = useState<'claro' | 'oscuro'>('claro');
  useEffect(() => {
    setModo(document.documentElement.classList.contains('dark') ? 'oscuro' : 'claro');
  }, []);
  const actual = idiomas.find((i) => i.actual);
  const conIdioma = idiomas.length > 1;
  const elegir = (m: 'claro' | 'oscuro') => {
    aplicar(m);
    setModo(m);
  };
  const fila = 'gap-2.5 px-2.5 py-2 text-[15px]';
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`${conIdioma ? actual?.code : modo === 'oscuro' ? rotulos.oscuro : rotulos.claro}, ${rotulos.boton}`}
        className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-background px-3 text-sm font-semibold text-foreground hover:bg-accent aria-expanded:bg-accent"
      >
        {conIdioma ? <Globe className="size-4" aria-hidden="true" /> : modo === 'oscuro' ? <Moon className="size-4" aria-hidden="true" /> : <Sun className="size-4" aria-hidden="true" />}
        {conIdioma ? actual?.code : modo === 'oscuro' ? rotulos.oscuro : rotulos.claro}
        <ChevronDown className="size-3.5" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" side="top" className="w-60 p-1.5">
        {conIdioma && (
          <>
            <DropdownMenuGroup>
              <DropdownMenuLabel className="text-xs font-bold tracking-wide text-muted-foreground uppercase">{rotulos.idioma}</DropdownMenuLabel>
              {idiomas.map((i) => (
                <DropdownMenuItem
                  key={i.code}
                  className={fila}
                  render={<a href={i.href} hrefLang={i.lang} lang={i.lang} />}
                >
                  <span className="flex-1">{i.label}</span>
                  {i.actual && <Check className="size-4 text-link" aria-hidden="true" />}
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
          </>
        )}
        <DropdownMenuGroup>
          <DropdownMenuLabel className="text-xs font-bold tracking-wide text-muted-foreground uppercase">{rotulos.modo}</DropdownMenuLabel>
          <DropdownMenuItem className={fila} onClick={() => elegir('claro')}>
            <Sun className="size-4 text-muted-foreground" aria-hidden="true" />
            <span className="flex-1">{rotulos.claro}</span>
            {modo === 'claro' && <Check className="size-4 text-link" aria-hidden="true" />}
          </DropdownMenuItem>
          <DropdownMenuItem className={fila} onClick={() => elegir('oscuro')}>
            <Moon className="size-4 text-muted-foreground" aria-hidden="true" />
            <span className="flex-1">{rotulos.oscuro}</span>
            {modo === 'oscuro' && <Check className="size-4 text-link" aria-hidden="true" />}
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
