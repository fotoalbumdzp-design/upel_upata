import { ArrowUpRight, Folder, Heart, Images } from 'lucide-react';
import { useState } from 'react';
import type { DriveFolderItem } from '../types/gallery';

interface FoldersGridProps {
  folders: DriveFolderItem[];
  isLoading: boolean;
  getFavoritesCountByFolder: (folderId: string) => number;
  onSelectFolder: (folder: DriveFolderItem) => void;
}

interface FolderCardProps {
  folder: DriveFolderItem;
  favoriteCount: number;
  onSelect: (folder: DriveFolderItem) => void;
}

function FolderCard({ folder, favoriteCount, onSelect }: FolderCardProps) {
  const [imgSrc, setImgSrc] = useState(folder.coverUrl);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  const handleImageError = () => {
    if (folder.fallbackCoverUrl && imgSrc !== folder.fallbackCoverUrl) {
      setImgSrc(folder.fallbackCoverUrl);
      return;
    }
    setHasError(true);
    setIsLoaded(true);
  };

  const photoCountLabel =
    folder.photoCount === undefined
      ? 'Ver galería'
      : folder.photoCount === 1
        ? '1 foto'
        : `${folder.photoCount} fotos`;

  return (
    <button
      type="button"
      onClick={() => onSelect(folder)}
      className="group flex w-full flex-col overflow-hidden rounded-2xl border border-[#222220] bg-[#141414] text-left transition-all duration-300 hover:-translate-y-0.5 hover:border-[#D4AF6A]/60 hover:shadow-[0_20px_50px_rgba(0,0,0,0.65)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF6A]"
    >
      {/* Portada cinematográfica de la carpeta */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#181816]">
        {imgSrc && !hasError ? (
          <>
            {!isLoaded && (
              <div aria-hidden="true" className="skeleton-shimmer absolute inset-0" />
            )}
            <img
              src={imgSrc}
              alt={`Portada de la carpeta ${folder.name}`}
              loading="lazy"
              decoding="async"
              onLoad={() => setIsLoaded(true)}
              onError={handleImageError}
              className={`h-full w-full object-cover object-top transition-all duration-500 ease-out group-hover:scale-[1.05] ${
                isLoaded ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </>
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#1C1C19] to-[#111110] text-[#D4AF6A]/60">
            <Folder className="h-12 w-12" strokeWidth={1.2} />
          </div>
        )}

        {/* Degradado editorial inferior */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent"
        />

        {/* Insignia de favoritas dentro de esta carpeta */}
        {favoriteCount > 0 && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#D4AF6A] px-2.5 py-1 text-[11px] font-semibold text-[#0A0A0A] shadow-lg">
            <Heart className="h-3 w-3 fill-current" />
            <span className="tabular-nums">{favoriteCount}</span>
          </span>
        )}

        {/* Icono discreto de abrir */}
        <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/45 text-white backdrop-blur-md transition-all duration-200 group-hover:border-[#D4AF6A] group-hover:bg-[#D4AF6A] group-hover:text-[#0A0A0A]">
          <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
        </span>

        {/* Contador inferior sobre la portada */}
        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 font-mono text-[11px] text-[#F5F5F4] backdrop-blur-sm">
          <Images className="h-3 w-3 text-[#D4AF6A]" />
          <span className="tabular-nums">{photoCountLabel}</span>
        </span>
      </div>

      {/* Información de la carpeta */}
      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <div className="flex items-center gap-2 text-[#D4AF6A]/85">
            <Folder className="h-3.5 w-3.5 shrink-0" strokeWidth={1.7} />
            <span className="text-[10px] font-medium uppercase tracking-[0.2em]">
              {folder.isRootPhotos ? 'Raíz' : 'Álbum'}
            </span>
          </div>
          <h2 className="mt-1.5 font-serif text-xl font-semibold leading-snug text-[#F5F5F4] transition-colors group-hover:text-[#E3C891] sm:text-2xl">
            {folder.name}
          </h2>
          {folder.description && (
            <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#9A9A95]">
              {folder.description}
            </p>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[#222220] pt-3 text-xs font-medium text-[#A8A8A2] transition-colors group-hover:text-[#F5F5F4]">
          <span>Abrir carpeta</span>
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>
      </div>
    </button>
  );
}

export function FoldersGrid({
  folders,
  isLoading,
  getFavoritesCountByFolder,
  onSelectFolder,
}: FoldersGridProps) {
  if (isLoading) {
    return (
      <section
        id="carpetas"
        aria-label="Cargando carpetas de Google Drive"
        className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="overflow-hidden rounded-2xl border border-[#1E1E1E] bg-[#141414]"
            >
              <div className="skeleton-shimmer aspect-[4/3] w-full" />
              <div className="space-y-2.5 p-5">
                <div className="skeleton-shimmer h-3 w-16 rounded" />
                <div className="skeleton-shimmer h-6 w-3/4 rounded" />
                <div className="skeleton-shimmer h-3 w-full rounded" />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (folders.length === 0) {
    return (
      <section
        id="carpetas"
        className="mx-auto flex min-h-[42vh] max-w-7xl flex-col items-center justify-center px-6 py-16 text-center"
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#2A2A2A] bg-[#141414] text-[#D4AF6A]">
          <Folder className="h-6 w-6" strokeWidth={1.6} />
        </div>
        <h2 className="mt-5 font-serif text-2xl font-medium text-[#F5F5F4] sm:text-3xl">
          Esta carpeta aún no tiene álbumes
        </h2>
        <p className="mt-2 max-w-md text-xs leading-relaxed text-[#9A9A95] sm:text-sm">
          Crea subcarpetas dentro de tu carpeta principal de Google Drive o verifica que
          el permiso esté configurado como &ldquo;Cualquier persona con el enlace&rdquo;.
        </p>
      </section>
    );
  }

  return (
    <section
      id="carpetas"
      aria-label="Carpetas de fotografías del evento"
      className="mx-auto max-w-7xl px-4 pb-32 pt-6 sm:px-6 sm:pb-36 sm:pt-8 lg:px-8"
    >
      <div className="mb-5 flex items-baseline justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-[#F5F5F4] sm:text-3xl">
            Álbumes del evento
          </h2>
          <p className="mt-0.5 text-xs text-[#9A9A95] sm:text-sm">
            Elige una carpeta para explorar sus fotografías y seleccionar tus favoritas.
          </p>
        </div>
        <span className="shrink-0 font-mono text-xs tabular-nums text-[#8C8C86]">
          {folders.length} {folders.length === 1 ? 'carpeta' : 'carpetas'}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
        {folders.map((folder) => (
          <FolderCard
            key={folder.id}
            folder={folder}
            favoriteCount={getFavoritesCountByFolder(folder.id)}
            onSelect={onSelectFolder}
          />
        ))}
      </div>
    </section>
  );
}
