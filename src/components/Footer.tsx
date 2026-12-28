import { MapPin } from 'lucide-react';

interface FooterProps {
  brandName: string;
  tagline: string;
  eventTitle: string;
}

const WHATSAPP_CONTACTS = [
  { display: '04129372059', wa: '584129372059' },
  { display: '04249314246', wa: '584249314246' },
];

export function Footer({ brandName, tagline, eventTitle }: FooterProps) {
  return (
    <footer className="relative border-t border-[#D4AF6A]/22 bg-[#0A0A0A]/85 px-4 pb-28 pt-10 backdrop-blur-md sm:px-6 sm:pb-24 sm:pt-12">
      <div className="mx-auto max-w-6xl">
        {/* Ornamento superior sutil en dorado */}
        <div
          aria-hidden="true"
          className="mx-auto mb-8 flex max-w-md items-center gap-3"
        >
          <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#D4AF6A]/55" />
          <span className="h-1.5 w-1.5 rotate-45 border border-[#D4AF6A]/70 bg-[#D4AF6A]/25" />
          <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#D4AF6A]/55" />
        </div>

        {/* Logo y contactos de Cobertura y Organización */}
        <div className="flex flex-col items-center gap-8 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
          {/* Logo BJL EVENTOS Studio C.A */}
          <div className="flex shrink-0 items-center justify-center">
            <img
              src="/bjl-logo.png"
              alt="Cobertura y Organización: BJL EVENTOS Studio C.A"
              loading="lazy"
              className="h-24 w-auto object-contain drop-shadow-[0_4px_16px_rgba(212,175,106,0.18)] sm:h-28"
            />
          </div>

          {/* Separador vertical en escritorio */}
          <span
            aria-hidden="true"
            className="hidden h-20 w-px bg-gradient-to-b from-transparent via-[#D4AF6A]/35 to-transparent lg:block"
          />

          {/* Datos de contacto */}
          <div className="mx-auto flex w-fit flex-col gap-5 sm:mx-0 sm:grid sm:w-full sm:grid-cols-3 sm:gap-6 lg:w-auto lg:flex-1">
            {/* Ubicación */}
            <div className="flex items-center justify-start gap-3 text-left">
              <span
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#F2D588] via-[#D4AF6A] to-[#9E7630] text-[#110C04] shadow-lg shadow-black/40"
              >
                <MapPin className="h-5 w-5" strokeWidth={2.2} />
              </span>
              <div className="text-xs leading-snug text-[#DDD7C8] sm:text-sm">
                <p>CC. La Churuata,</p>
                <p>Piso 1, Local 32.</p>
              </div>
            </div>

            {/* Instagram */}
            <div className="flex items-center justify-start gap-3 text-left">
              <span
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#F2D588] via-[#D4AF6A] to-[#9E7630] text-[#110C04] shadow-lg shadow-black/40"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="3" width="18" height="18" rx="5" ry="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
                </svg>
              </span>
              <div className="text-xs leading-snug text-[#DDD7C8] sm:text-sm">
                <p>@Eventosjlb</p>
                <p>studioca</p>
              </div>
            </div>

            {/* WhatsApp */}
            <div className="flex items-center justify-start gap-3 text-left">
              <span
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#F2D588] via-[#D4AF6A] to-[#9E7630] text-[#110C04] shadow-lg shadow-black/40"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                  fill="currentColor"
                >
                  <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.87 9.87 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm0 18.17h-.01a8.2 8.2 0 0 1-4.18-1.14l-.3-.18-3.12.82.83-3.04-.2-.31a8.18 8.18 0 0 1-1.26-4.4c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.83 2.42a8.19 8.19 0 0 1 2.41 5.83c0 4.54-3.7 8.24-8.25 8.24Zm4.52-6.17c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.16.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.38-1.72-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.35-.77-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.07s.89 2.4 1.01 2.57c.12.17 1.75 2.67 4.24 3.75.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.08.14-1.18-.06-.1-.23-.17-.48-.29Z" />
                </svg>
              </span>
              <div className="flex flex-col text-xs leading-snug sm:text-sm">
                {WHATSAPP_CONTACTS.map((contact) => (
                  <a
                    key={contact.wa}
                    href={`https://wa.me/${contact.wa}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono tracking-wide text-[#DDD7C8] transition-colors hover:text-[#F2D588]"
                  >
                    {contact.display}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Crédito de la plataforma */}
        <div className="mt-10 border-t border-[#D4AF6A]/15 pt-6 text-center">
          <p className="font-serif text-lg tracking-wide text-[#D4AF6A]">
            {brandName}
          </p>
          <p className="mt-1 text-xs text-[#787872]">
            {tagline} · {eventTitle}
          </p>
        </div>
      </div>
    </footer>
  );
}
