import { Check, Heart, ImageOff, SearchX } from 'lucide-react';
import { useState } from 'react';
import type { FilterMode, PhotoItem } from '../types/gallery';

interface GalleryGridProps {
  photos: PhotoItem[];
  isLoading: boolean;
  filterMode: FilterMode;
  searchQuery: string;
  isFavorite: (photoId: string) => boolean;
  onToggleFavorite: (photo: PhotoItem) => void;
  onOpenLightbox: (index: number) => void;
  onResetFilters: () => void;
}

const SKELETON_RATIOS = [
  'aspect-[3/2]',
  'aspect-[4/5]',
  'aspect-[3/4]',
  'aspect-[3/2]',
  'aspect-[4/3]',
  'aspect-[4/5]',
  'aspect-[3/2]',
  'aspect-[3/4]',
  'aspect-[3/2]',
  'aspect-[4/3]',
  'aspect-[4/5]',
  'aspect-[3/2]',
];

interface GalleryCardProps {
  photo: PhotoItem;
  index: number;
  selected: boolean;
  onToggleFavorite: (photo: PhotoItem) => void;
  onOpenLightbox: (index: number) => void;
}

function GalleryCard({
  photo,
  index,
  selected,
  onToggleFavorite,
  onOpenLightbox,
}: GalleryCardProps) {
  const [imgSrc, setImgSrc] = useState(photo.thumbnailUrl);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [justPopped, setJustPopped] = useState(false);

  const [naturalRatio, setNaturalRatio] = useState<string | null>(
    photo.width && photo.height ? `${photo.width} / ${photo.height}` : null
  );

  // Usa la relación de aspecto real de cada foto (si aún no se conoce, inicia en 4/5
  // y se ajusta al cargar para mostrar la fotografía completa sin recortar rostros)
  const aspectRatio = naturalRatio ?? '4 / 5';

  const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    if (img.naturalWidth > 0 && img.naturalHeight > 0) {
      setNaturalRatio(`${img.naturalWidth} / ${img.naturalHeight}`);
    }
    setIsLoaded(true);
  };

  const handleImageError = () => {
    if (photo.fallbackThumbnailUrl && imgSrc !== photo.fallbackThumbnailUrl) {
      setImgSrc(photo.fallbackThumbnailUrl);
      return;
    }
    setHasError(true);
    setIsLoaded(true);
  };

  const handleFavoriteClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setJustPopped(true);
    onToggleFavorite(photo);
    window.setTimeout(() => setJustPopped(false), 380);
  };

  return (
    <article
      className={`group relative mb-3 break-inside-avoid overflow-hidden rounded-xl border bg-[#141414] transition-all duration-300 sm:mb-4 sm:rounded-2xl ${
        selected
          ? 'border-[#D4AF6A]/70 ring-1 ring-[#D4AF6A]/40'
          : 'border-[#202020] hover:border-[#3A3A36]'
      }`}
    >
      <div
        role="button"
        tabIndex={0}
        onClick={() => onOpenLightbox(index)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenLightbox(index);
          }
        }}
        aria-label={`Abrir fotografía ${photo.code} en pantalla completa`}
        style={{ aspectRatio }}
        className="relative w-full cursor-zoom-in overflow-hidden bg-[#141414] focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#D4AF6A]"
      >
        {/* Skeleton mientras descarga la miniatura */}
        {!isLoaded && (
          <div
            aria-hidden="true"
            className="skeleton-shimmer absolute inset-0"
          />
        )}

        {hasError ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#141414] p-4 text-center text-[#787872]">
            <ImageOff className="h-6 w-6 opacity-60" />
            <span className="font-mono text-[11px]">{photo.code}</span>
          </div>
        ) : (
          <img
            src={imgSrc}
            alt={photo.alt}
            loading="lazy"
            decoding="async"
            onLoad={handleImageLoad}
            onError={handleImageError}
            className={`h-full w-full object-contain transition-all duration-500 ease-out group-hover:scale-[1.03] ${
              isLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}

        {/* Degradado inferior sutil para mantener legibilidad del código */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/75 via-black/30 to-transparent"
        />

        {/* Botón superior derecho: corazón / check de favorita */}
        <button
          type="button"
          onClick={handleFavoriteClick}
          aria-pressed={selected}
          aria-label={
            selected
              ? `Quitar ${photo.code} de favoritas`
              : `Marcar ${photo.code} como favorita`
          }
          className={`absolute right-2.5 top-2.5 z-10 flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF6A] active:scale-90 sm:h-10 sm:w-10 ${
            selected
              ? 'border-[#D4AF6A] bg-[#D4AF6A] text-[#0A0A0A] shadow-lg shadow-black/40'
              : 'border-white/20 bg-black/45 text-white hover:border-white/45 hover:bg-black/70'
          } ${justPopped ? 'animate-heart-pop' : ''}`}
        >
          {selected ? (
            <Check className="h-4 w-4 sm:h-[18px] sm:w-[18px]" strokeWidth={2.6} />
          ) : (
            <Heart className="h-4 w-4 sm:h-[18px] sm:w-[18px]" strokeWidth={1.8} />
          )}
        </button>

        {/* Etiqueta discreta con código de la fotografía */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 px-2.5 pb-2.5 sm:px-3 sm:pb-3">
          <span
            className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 font-mono text-[11px] font-medium tracking-tight backdrop-blur-sm transition-colors ${
              selected
                ? 'bg-[#D4AF6A]/90 text-[#0A0A0A]'
                : 'bg-black/55 text-[#F5F5F4]'
            }`}
          >
            {photo.code}
          </span>

          {photo.size && (
            <span className="hidden rounded-md bg-black/50 px-1.5 py-0.5 font-mono text-[10px] text-[#D6D3D1] backdrop-blur-sm transition-opacity duration-200 sm:inline-block sm:opacity-0 sm:group-hover:opacity-100">
              {photo.size}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

export function GalleryGrid({
  photos,
  isLoading,
  filterMode,
  searchQuery,
  isFavorite,
  onToggleFavorite,
  onOpenLightbox,
  onResetFilters,
}: GalleryGridProps) {
  if (isLoading) {
    return (
      <section
        id="galeria"
        aria-label="Cargando galería de fotografías"
        className="mx-auto max-w-7xl px-3 py-6 sm:px-6 sm:py-8 lg:px-8"
      >
        <div className="columns-2 gap-3 sm:gap-4 md:columns-3 lg:columns-4">
          {SKELETON_RATIOS.map((ratio, idx) => (
            <div
              key={idx}
              className={`skeleton-shimmer mb-3 w-full break-inside-avoid rounded-xl border border-[#1E1E1E] sm:mb-4 sm:rounded-2xl ${ratio}`}
            />
          ))}
        </div>
      </section>
    );
  }

  if (photos.length === 0) {
    const isFavoritesEmpty = filterMode === 'favorites' && !searchQuery;
    return (
      <section
        id="galeria"
        className="mx-auto flex min-h-[46vh] max-w-7xl flex-col items-center justify-center px-6 py-16 text-center"
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#2A2A2A] bg-[#141414] text-[#D4AF6A]">
          {isFavoritesEmpty ? (
            <Heart className="h-6 w-6" strokeWidth={1.6} />
          ) : (
            <SearchX className="h-6 w-6" strokeWidth={1.6} />
          )}
        </div>

        <h2 className="mt-5 font-serif text-2xl font-medium text-[#F5F5F4] sm:text-3xl">
          {isFavoritesEmpty
            ? 'Aún no has seleccionado favoritas'
            : 'Sin resultados para tu búsqueda'}
        </h2>

        <p className="mt-2 max-w-md text-xs leading-relaxed text-[#9A9A95] sm:text-sm">
          {isFavoritesEmpty
            ? 'Toca el botón de corazón en tus fotografías preferidas para armar tu selección de impresión y enviarla por WhatsApp.'
            : `No encontramos fotografías que coincidan con "${searchQuery}". Prueba con otro código como IMG_1004.`}
        </p>

        <button
          type="button"
          onClick={onResetFilters}
          className="mt-6 rounded-full border border-[#D4AF6A]/45 bg-[#141414] px-5 py-2.5 text-xs font-medium text-[#E3C891] transition-colors hover:border-[#D4AF6A] hover:bg-[#1E1E1E] sm:text-sm"
        >
          Ver todas las fotografías
        </button>
      </section>
    );
  }

  return (
    <section
      id="galeria"
      aria-label="Galería fotográfica"
      className="mx-auto max-w-7xl px-3 pb-32 pt-5 sm:px-6 sm:pb-36 sm:pt-7 lg:px-8"
    >
      <div className="columns-2 gap-3 sm:gap-4 md:columns-3 lg:columns-4">
        {photos.map((photo, index) => (
          <GalleryCard
            key={photo.id}
            photo={photo}
            index={index}
            selected={isFavorite(photo.id)}
            onToggleFavorite={onToggleFavorite}
            onOpenLightbox={onOpenLightbox}
          />
        ))}
      </div>
    </section>
  );
}
