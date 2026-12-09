import { ICONOS_SERVICIOS } from '@/config/iconos-servicios';

/** Ícono de servicio de la identidad (brand/iconos/servicios), en el color del texto. */
export function IconoServicio({ id, className = 'size-[22px]' }: { id: string; className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: ICONOS_SERVICIOS[id] ?? '' }}
    />
  );
}
