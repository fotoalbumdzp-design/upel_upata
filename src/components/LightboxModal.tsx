import {
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Heart,
  Loader2,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { normalizeOriginalUrl } from '../services/googleDrive';
import type { PhotoItem } from '../types/gallery';

interface LightboxModalProps {
  photos: PhotoItem[];
  currentIndex: number | null;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
  isFavorite: (photoId: string) => boolean;
  onToggleFavorite: (photo: PhotoItem) => void;
}

export function LightboxModal({
  photos,
  currentIndex,
  onClose,
  onNavigate,
  isFavorite,
  onToggleFavorite,
}: LightboxModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);

  const isOpen = currentIndex !== null && currentIndex >= 0 && currentIndex < photos.length;
  const currentPhoto = isOpen ? photos[currentIndex] : null;
  const selected = currentPhoto ? isFavorite(currentPhoto.id) : false;

  const [imgSrc, setImgSrc] = useState<string>('');
  const [isImageLoading, setIsImageLoading] = useState<boolean>(true);
  const [justPopped, setJustPopped] = useState<boolean>(false);

  // Sincroniza apertura/cierre usando el API nativo showModal() de <dialog>
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
      document.body.style.overflow = 'hidden';
    } else if (!isOpen && dialog.open) {
      dialog.close();
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Actualiza imagen de alta resolución al cambiar de fotografía
  useEffect(() => {
    if (!currentPhoto) return;
    setImgSrc(currentPhoto.previewUrl);
    setIsImageLoading(true);
  }, [currentPhoto]);

  // Precarga la imagen anterior y siguiente para navegación instantánea
  useEffect(() => {
    if (!isOpen || currentIndex === null || photos.length <= 1) return;
    const prevIdx = (currentIndex - 1 + photos.length) % photos.length;
    const nextIdx = (currentIndex + 1) % photos.length;

    const preloadPrev = new Image();
    preloadPrev.src = photos[prevIdx].previewUrl;
    const preloadNext = new Image();
    preloadNext.src = photos[nextIdx].previewUrl;
  }, [isOpen, currentIndex, photos]);

  // Navegación con teclado (←, →, Escape, F para favorita)
  useEffect(() => {
    if (!isOpen || currentIndex === null || !currentPhoto) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        onNavigate((currentIndex + 1) % photos.length);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onNavigate((currentIndex - 1 + photos.length) % photos.length);
      } else if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        onToggleFavorite(currentPhoto);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, currentIndex, currentPhoto, photos.length, onNavigate, onToggleFavorite]);

  const handlePrev = () => {
    if (currentIndex === null || photos.length <= 1) return;
    onNavigate((currentIndex - 1 + photos.length) % photos.length);
  };

  const handleNext = () => {
    if (currentIndex === null || photos.length <= 1) return;
    onNavigate((currentIndex + 1) % photos.length);
  };

  // Gestos swipe en dispositivos móviles
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.changedTouches[0];
    touchStartXRef.current = touch.clientX;
    touchStartYRef.current = touch.clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartXRef.current === null || touchStartYRef.current === null) return;
    const touch = e.changedTouches[0];
    const deltaX = touch.clientX - touchStartXRef.current;
    const deltaY = touch.clientY - touchStartYRef.current;

    // Solo dispara swipe horizontal si domina claramente sobre el desplazamiento vertical
    if (Math.abs(deltaX) > 48 && Math.abs(deltaX) > Math.abs(deltaY) * 1.4) {
      if (deltaX < 0) {
        handleNext();
      } else {
        handlePrev();
      }
    }

    touchStartXRef.current = null;
    touchStartYRef.current = null;
  };

  const handleFavorite = () => {
    if (!currentPhoto) return;
    setJustPopped(true);
    onToggleFavorite(currentPhoto);
    window.setTimeout(() => setJustPopped(false), 380);
  };

  const handlePreviewError = () => {
    if (!currentPhoto) return;
    if (imgSrc !== currentPhoto.thumbnailUrl) {
      setImgSrc(currentPhoto.thumbnailUrl);
      return;
    }
    if (
      currentPhoto.fallbackThumbnailUrl &&
      imgSrc !== currentPhoto.fallbackThumbnailUrl
    ) {
      setImgSrc(currentPhoto.fallbackThumbnailUrl);
      return;
    }
    setIsImageLoading(false);
  };

  return (
    <dialog
      ref={dialogRef}
      aria-label={currentPhoto ? `Visor de ${currentPhoto.code}` : 'Visor de imagen'}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClose={onClose}
      className="lightbox-dialog"
    >
      {currentPhoto && currentIndex !== null && (
        <div
          className="flex h-[100dvh] w-screen flex-col justify-between select-none"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          {/* Cabecera del visor */}
          <div className="z-20 flex items-center justify-between gap-3 border-b border-white/10 bg-black/55 px-4 py-3 backdrop-blur-md sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <span className="truncate font-mono text-sm font-medium text-[#F5F5F4] sm:text-base">
                {currentPhoto.code}
              </span>
              <span className="shrink-0 rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 font-mono text-[11px] tabular-nums text-[#C4C4BC]">
                {currentIndex + 1} / {photos.length}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleFavorite}
                aria-pressed={selected}
                aria-label={
                  selected ? 'Quitar de favoritas' : 'Agregar a favoritas'
                }
                className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-medium transition-all active:scale-95 sm:text-sm ${
                  selected
                    ? 'border-[#D4AF6A] bg-[#D4AF6A] text-[#0A0A0A]'
                    : 'border-white/20 bg-white/8 text-[#F5F5F4] hover:border-white/40 hover:bg-white/15'
                } ${justPopped ? 'animate-heart-pop' : ''}`}
              >
                {selected ? (
                  <Check className="h-4 w-4" strokeWidth={2.4} />
                ) : (
                  <Heart className="h-4 w-4" strokeWidth={1.8} />
                )}
                <span className="hidden sm:inline">
                  {selected ? 'Favorita' : 'Marcar favorita'}
                </span>
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar visor"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/8 text-[#F5F5F4] transition-colors hover:border-white/40 hover:bg-white/18 sm:h-10 sm:w-10"
              >
                <X className="h-4 w-4 sm:h-5 sm:w-5" />
              </button>
            </div>
          </div>

          {/* Área central con foto y controles swipe / flechas */}
          <div
            className="relative flex flex-1 items-center justify-center overflow-hidden px-2 py-4 sm:px-14"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onClick={(e) => {
              if (e.target === e.currentTarget) onClose();
            }}
          >
            {/* Botón Anterior */}
            {photos.length > 1 && (
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Foto anterior"
                className="absolute left-3 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/55 text-[#F5F5F4] backdrop-blur-md transition-all hover:scale-105 hover:border-[#D4AF6A]/60 hover:bg-black/80 sm:flex"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}

            {/* Indicador de carga de vista media-alta */}
            {isImageLoading && (
              <div
                aria-label="Cargando imagen en alta resolución"
                className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
              >
                <Loader2 className="h-8 w-8 animate-spin text-[#D4AF6A]" />
              </div>
            )}

            <img
              key={currentPhoto.id}
              src={imgSrc}
              alt={currentPhoto.alt}
              onLoad={() => setIsImageLoading(false)}
              onError={handlePreviewError}
              className={`max-h-[calc(100dvh-165px)] max-w-full rounded-lg object-contain shadow-2xl transition-opacity duration-300 ${
                isImageLoading ? 'opacity-40' : 'opacity-100'
              }`}
              draggable={false}
            />

            {/* Botón Siguiente */}
            {photos.length > 1 && (
              <button
                type="button"
                onClick={handleNext}
                aria-label="Siguiente foto"
                className="absolute right-3 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/55 text-[#F5F5F4] backdrop-blur-md transition-all hover:scale-105 hover:border-[#D4AF6A]/60 hover:bg-black/80 sm:flex"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </div>

          {/* Barra inferior con metadatos y botón de descarga directa */}
          <div className="z-20 border-t border-white/10 bg-black/65 px-4 pb-[max(0.875rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-md sm:px-6">
            <div className="mx-auto flex max-w-5xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-start sm:gap-0.5">
                <p className="font-mono text-xs text-[#C4C4BC] sm:text-sm">
                  {currentPhoto.fileName}
                  {currentPhoto.size ? (
                    <span className="ml-2 text-[#D4AF6A]">· {currentPhoto.size}</span>
                  ) : null}
                </p>
                <p className="text-[11px] text-[#8C8C86]">
                  Desliza o usa ← → para navegar
                </p>
              </div>

              <div className="flex items-center gap-2">
                {/* Controles táctiles compactos en móvil */}
                {photos.length > 1 && (
                  <div className="flex items-center gap-1.5 sm:hidden">
                    <button
                      type="button"
                      onClick={handlePrev}
                      aria-label="Foto anterior"
                      className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/8 text-[#F5F5F4] active:scale-95"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNext}
                      aria-label="Siguiente foto"
                      className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/8 text-[#F5F5F4] active:scale-95"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </div>
                )}

                <a
                  href={normalizeOriginalUrl(currentPhoto)}
                  target="_blank"
                  rel="noopener noreferrer"
                  download={currentPhoto.fileName}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#F5F5F4] px-5 py-3 text-xs font-semibold text-[#0A0A0A] shadow-lg transition-all hover:bg-[#D4AF6A] active:scale-[0.98] sm:flex-initial sm:py-2.5 sm:text-sm"
                >
                  <Download className="h-4 w-4 shrink-0" strokeWidth={2.2} />
                  <span>Descargar en Alta Calidad</span>
                  {currentPhoto.size && (
                    <span className="hidden rounded-full bg-black/12 px-2 py-0.5 font-mono text-[11px] tabular-nums sm:inline-block">
                      {currentPhoto.size}
                    </span>
                  )}
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
