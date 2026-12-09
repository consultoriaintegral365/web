import { Mail } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { IconoWhatsApp } from './IconoWhatsApp';

export type GrupoPie = { titulo: string; enlaces: { href?: string; label: string; icono?: 'whatsapp' | 'correo'; externo?: boolean }[] };

/** Pie del celular (tablero F3.1): las cuatro columnas como Accordion. */
export default function PieAcordeon({ grupos }: { grupos: GrupoPie[] }) {
  return (
    <Accordion multiple className="border-y border-line">
      {grupos.map((g) => (
        <AccordionItem key={g.titulo} value={g.titulo} className="border-line not-last:border-b">
          <AccordionTrigger headingLevel={2} className="py-3.5 text-[15px] font-bold text-foreground hover:no-underline [&_[data-slot=accordion-trigger-icon]]:size-[18px] [&_[data-slot=accordion-trigger-icon]]:text-muted-foreground">
            {g.titulo}
          </AccordionTrigger>
          <AccordionContent>
            <ul className="flex flex-col gap-1 pb-3">
              {g.enlaces.map((e) => (
                <li key={e.label}>
                  {e.href ? (
                    <a
                      href={e.href}
                      {...(e.externo ? { target: '_blank', rel: 'noopener' } : {})}
                      className="inline-flex items-center gap-2 py-1.5 text-[15px] text-body hover:text-foreground"
                    >
                      {e.icono === 'whatsapp' && <IconoWhatsApp className="size-4" />}
                      {e.icono === 'correo' && <Mail className="size-4" aria-hidden="true" />}
                      {e.label}
                    </a>
                  ) : (
                    <span className="inline-block py-1.5 text-[15px] text-body">{e.label}</span>
                  )}
                </li>
              ))}
            </ul>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
