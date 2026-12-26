import { Check, Copy, Download, MessageCircle, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { buildWhatsAppSelectionUrl } from '../services/googleDrive';

interface FavoritesBarProps {
  selectedCodes: string[];
  brandName: string;
  eventTitle: string;
  whatsappNumber: string;
  onCopyCodes: () => void;
  onOpenDownload: () => void;
  onClearFavorites: () => void;
  onViewFavorites: () => void;
}

export function FavoritesBar({
  selectedCodes,
  brandName,
  eventTitle,
  whatsappNumber,
  onCopyCodes,
  onOpenDownload,
  onClearFavorites,
  onViewFavorites,
}: FavoritesBarProps) {
  const count = selectedCodes.length;
  const [confirmClear, setConfirmClear] = useState(false);
  const [copiedJustNow, setCopiedJustNow] = useState(false);

  useEffect(() => {
    if (!confirmClear) return;
    const timer = window.setTimeout(() => setConfirmClear(false), 3200);
    return () => window.clearTimeout(timer);
  }, [confirmClear]);

  if (count === 0) return null;

  const whatsappUrl = buildWhatsAppSelectionUrl({
    whatsappNumber,
    brandName,
    eventTitle,
    selectedCodes,
  });

  const handleCopy = () => {
    onCopyCodes();
    setCopiedJustNow(true);
    window.setTimeout(() => setCopiedJustNow(false), 1800);
  };

  const handleClearClick = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    setConfirmClear(false);
    onClearFavorites();
  };

  return (
    <aside
      aria-label="Selección de fotografías favoritas"
      className="animate-float-up fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-40 w-[calc(100%-1.5rem)] max-w-3xl rounded-2xl border border-[#D4AF6A]/40 bg-[#141414]/95 p-3 shadow-[0_16px_48px_rgba(0,0,0,0.75)] backdrop-blur-xl sm:rounded-full sm:py-2.5 sm:pl-5 sm:pr-2.5"
    >
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        {/* Resumen de selección */}
        <div className="flex items-center justify-between gap-2 sm:justify-start">
          <button
            type="button"
            onClick={onViewFavorites}
            className="group inline-flex items-center gap-2.5 rounded-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF6A]"
          >
            <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-[#D4AF6A] px-2 font-mono text-xs font-bold tabular-nums text-[#0A0A0A]">
              {count}
            </span>
            <span className="text-xs font-medium text-[#F5F5F4] transition-colors group-hover:text-[#E3C891] sm:text-sm">
              {count === 1 ? 'foto seleccionada' : 'fotos seleccionadas'}
            </span>
          </button>

          {/* Limpiar con doble toque para evitar borrado accidental */}
          <button
            type="button"
            onClick={handleClearClick}
            title={confirmClear ? 'Toca otra vez para vaciar selección' : 'Limpiar selección'}
            aria-label={confirmClear ? 'Confirmar vaciar selección' : 'Limpiar selección'}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors sm:order-last ${
              confirmClear
                ? 'bg-red-500/20 text-red-300'
                : 'text-[#8C8C86] hover:bg-white/8 hover:text-[#E5E5E0]'
            }`}
          >
            <Trash2 className="h-3.5 w-3.5" />
            {confirmClear && <span>¿Vaciar?</span>}
          </button>
        </div>

        {/* Acciones: Descargar seleccionadas + Copiar códigos + Enviar por WhatsApp */}
        <div className="grid grid-cols-3 gap-1.5 sm:flex sm:items-center sm:gap-2">
          <button
            type="button"
            onClick={onOpenDownload}
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#F5F5F4] px-3 py-2.5 text-xs font-semibold text-[#0A0A0A] transition-all hover:bg-[#D4AF6A] active:scale-95 sm:px-4 sm:py-2"
          >
            <Download className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} />
            <span className="truncate">Descargar</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#30302D] bg-[#1E1E1E] px-3 py-2.5 text-xs font-medium text-[#F5F5F4] transition-colors hover:border-[#D4AF6A]/60 hover:bg-[#262624] active:scale-95 sm:px-3.5 sm:py-2"
          >
            {copiedJustNow ? (
              <Check className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
            ) : (
              <Copy className="h-3.5 w-3.5 shrink-0 text-[#D4AF6A]" />
            )}
            <span className="truncate">{copiedJustNow ? 'Copiados' : 'Copiar'}</span>
          </button>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#25D366] px-3 py-2.5 text-xs font-semibold text-[#06210F] shadow-sm transition-all hover:bg-[#2FE272] active:scale-[0.98] sm:px-4 sm:py-2"
          >
            <MessageCircle className="h-4 w-4 shrink-0" strokeWidth={2.2} />
            <span className="truncate">WhatsApp</span>
          </a>
        </div>
      </div>
    </aside>
  );
}
