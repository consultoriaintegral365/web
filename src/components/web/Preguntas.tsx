import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

export type Pregunta = { p: string; r: string; enlace?: { texto: string; href: string } };

/** Preguntas frecuentes (Accordion, S4). Las respuestas quedan en el HTML aunque
 *  estén cerradas, para buscadores y lectores. */
export default function Preguntas({ preguntas, abierta, todas = false }: { preguntas: Pregunta[]; abierta?: number; todas?: boolean }) {
  const abiertas = todas ? preguntas.map((_, i) => String(i)) : abierta !== undefined ? [String(abierta)] : [];
  return (
    <Accordion multiple defaultValue={abiertas} className="border-b border-line">
      {preguntas.map((q, i) => (
        <AccordionItem key={q.p} value={String(i)} className="border-t border-line not-last:border-b-0">
          <AccordionTrigger
            headingLevel={3}
            className="items-center gap-5 py-5 text-base font-bold text-foreground hover:no-underline lg:py-[22px] lg:text-lg [&_[data-slot=accordion-trigger-icon]]:size-[18px] [&_[data-slot=accordion-trigger-icon]]:text-muted-foreground"
          >
            {q.p}
          </AccordionTrigger>
          <AccordionContent keepMounted className="max-w-[640px] pb-5 text-[15px] leading-relaxed text-body lg:text-base [&_a]:font-semibold [&_a]:text-link">
            {q.enlace ? (
              <>
                {q.r.split(q.enlace.texto)[0]}
                <a href={q.enlace.href}>{q.enlace.texto}</a>
                {q.r.split(q.enlace.texto)[1]}
              </>
            ) : (
              q.r
            )}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
