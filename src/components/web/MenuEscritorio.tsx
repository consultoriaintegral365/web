import { ArrowRight } from 'lucide-react';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from '@/components/ui/navigation-menu';
import { cn } from '@/lib/utils';
import { IconoServicio } from './IconoServicio';

export type Enlace = { href: string; label: string; id?: string };

interface Props {
  servicios: Enlace[];
  soluciones: Enlace;
  enlaces: Enlace[];
  rotulos: { servicios: string; menu: string };
  actual?: string;
}

const item = 'h-10 px-3 text-base font-medium text-foreground hover:bg-accent focus:bg-accent data-open:bg-accent data-popup-open:bg-accent';

/** Cabecera de computadora (Navigation Menu, F4.3): «Soluciones propias» es la
 *  última línea dentro de «Servicios», separada por una línea. */
export default function MenuEscritorio({ servicios, soluciones, enlaces, rotulos, actual }: Props) {
  return (
    <NavigationMenu aria-label={rotulos.menu}>
      <NavigationMenuList className="gap-1">
        <NavigationMenuItem>
          <NavigationMenuTrigger className={item}>{rotulos.servicios}</NavigationMenuTrigger>
          <NavigationMenuContent className="w-[22rem] p-2">
            <ul className="flex flex-col">
              {servicios.map((s) => (
                <li key={s.href}>
                  <NavigationMenuLink
                    href={s.href}
                    aria-current={actual === s.href ? 'page' : undefined}
                    className="gap-3 rounded-lg px-2.5 py-2.5 text-[15px] font-semibold text-foreground hover:bg-accent focus:bg-accent"
                  >
                    <IconoServicio id={s.id ?? ''} className="size-[22px] shrink-0" />
                    {s.label}
                  </NavigationMenuLink>
                </li>
              ))}
              <li role="separator" className="mx-2.5 my-1.5 h-px bg-line" />
              <li>
                <NavigationMenuLink
                  href={soluciones.href}
                  className="justify-between rounded-lg px-2.5 py-2.5 text-[15px] font-bold text-link hover:bg-accent focus:bg-accent"
                >
                  {soluciones.label}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </NavigationMenuLink>
              </li>
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        {enlaces.map((e) => (
          <NavigationMenuItem key={e.href}>
            <NavigationMenuLink
              href={e.href}
              aria-current={actual === e.href ? 'page' : undefined}
              className={cn(navigationMenuTriggerStyle(), item)}
            >
              {e.label}
            </NavigationMenuLink>
          </NavigationMenuItem>
        ))}
      </NavigationMenuList>
    </NavigationMenu>
  );
}
