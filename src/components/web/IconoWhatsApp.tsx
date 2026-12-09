/** Ícono de WhatsApp de los tableros de la F3 (Lucide no lo trae). */
export function IconoWhatsApp({ className = 'size-[18px]' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 20l1.3-3.9A8 8 0 1 1 8 18.7z" />
      <path d="M9.2 9.3c.3 1.9 1.7 3.6 3.6 4.4l1.1-1.1 1.9.9v1.4c-3.8.2-7.2-3-7.3-6.8h1.4l.8 1.9z" strokeWidth={1.3} />
    </svg>
  );
}
