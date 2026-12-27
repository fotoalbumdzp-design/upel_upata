import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  Camera,
  FolderOpen,
  Heart,
  Home,
  Images,
  MapPin,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import type {
  DriveFolderItem,
  EventConfig,
  FilterMode,
  GallerySource,
} from '../types/gallery';
import { LuxuryGoldBackground } from './LuxuryGoldBackground';

interface HeaderProps {
  event: EventConfig;
  viewMode: 'folders' | 'gallery';
  folders: DriveFolderItem[];
  activeFolderId: string | null;
  activeFolderName?: string;
  canReturnToFolders: boolean;
  onBackToFolders: () => void;
  onSelectFolder: (folder: DriveFolderItem) => void;
  getFavoritesCountByFolder: (folderId: string) => number;
  totalPhotos: number;
  totalFolders: number;
  favoritesCount: number;
  filterMode: FilterMode;
  onFilterChange: (mode: FilterMode) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  source: GallerySource;
  driveError?: string;
  isLoading: boolean;
}

export function Header({
  event,
  viewMode,
  folders,
  activeFolderId,
  activeFolderName,
  canReturnToFolders,
  onBackToFolders,
  onSelectFolder,
  getFavoritesCountByFolder,
  totalPhotos,
  totalFolders,
  favoritesCount,
  filterMode,
  onFilterChange,
  searchQuery,
  onSearchChange,
  source,
  driveError,
  isLoading,
}: HeaderProps) {
  const isFoldersView = viewMode === 'folders';

  return (
    <>
      <header className="relative overflow-hidden border-b border-[#D4AF6A]/20 bg-[#0A0A0A]">
        {/* Fondo negro mate + franjas doradas metálicas diagonales */}
        <LuxuryGoldBackground variant="hero" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 pb-8 pt-4 sm:px-6 sm:pb-12 sm:pt-5 lg:px-8">
          {/* Barra superior de marca + atajos rápidos a cada página/carpeta */}
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={canReturnToFolders ? onBackToFolders : undefined}
                className="group inline-flex shrink-0 items-center gap-2.5 rounded-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF6A]"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D4AF6A]/50 bg-black/60 text-[#E6C574] shadow-lg backdrop-blur-sm transition-colors group-hover:border-[#E6C574] group-hover:bg-[#1C170F]">
                  <Camera className="h-4 w-4" strokeWidth={1.6} />
                </span>
                <div className="flex flex-col leading-none">
                  <span className="font-serif text-xl font-semibold tracking-wide text-[#F5F5F4] sm:text-2xl">
                    {event.brandName}
                  </span>
                  <span className="mt-0.5 text-[10px] uppercase tracking-[0.22em] text-[#C8B282]">
                    Galería Privada
                  </span>
                </div>
              </button>

              {/* Indicador discreto en móvil (en escritorio se mueve a la derecha) */}
              <div
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium tracking-wide backdrop-blur-md lg:hidden ${
                  source === 'google-drive'
                    ? 'border-emerald-400/35 bg-black/65 text-emerald-300'
                    : 'border-[#D4AF6A]/45 bg-black/65 text-[#F0D388]'
                }`}
              >
                <Sparkles className="h-3 w-3 shrink-0" />
                <span>{source === 'google-drive' ? 'Drive HD' : 'Modo Demo'}</span>
              </div>
            </div>

            {/* Atajos de navegación superior: Inicio + TITULO + MISA + FIRMA + FAMILIARES + AUDITORIO */}
            <div className="flex items-center gap-3">
              {folders.length > 0 && (
                <nav
                  aria-label="Atajos de carpetas del evento"
                  className="no-scrollbar flex max-w-full items-center gap-1.5 overflow-x-auto rounded-full border border-[#D4AF6A]/28 bg-black/65 p-1 shadow-[0_8px_32px_rgba(0,0,0,0.45)] backdrop-blur-xl"
                >
                  <button
                    type="button"
                    onClick={onBackToFolders}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.12em] transition-all duration-200 ${
                      isFoldersView
                        ? 'bg-gradient-to-r from-[#C8963E] via-[#F2D588] to-[#C8963E] text-[#110C04] shadow-sm'
                        : 'text-[#D6D2C7] hover:bg-white/10 hover:text-[#F5DFA0]'
                    }`}
                  >
                    <Home className="h-3 w-3" strokeWidth={2.2} />
                    <span className="hidden sm:inline">Inicio</span>
                  </button>

                  {folders.map((folder) => {
                    const isActive = !isFoldersView && activeFolderId === folder.id;
                    const favInFolder = getFavoritesCountByFolder(folder.id);

                    return (
                      <button
                        key={folder.id}
                        type="button"
                        onClick={() => onSelectFolder(folder)}
                        aria-current={isActive ? 'page' : undefined}
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] transition-all duration-200 ${
                          isActive
                            ? 'bg-gradient-to-r from-[#C8963E] via-[#F2D588] to-[#C8963E] text-[#110C04] shadow-sm'
                            : 'text-[#E5E0D3] hover:bg-[#D4AF6A]/15 hover:text-[#F5DFA0]'
                        }`}
                      >
                        <span className="whitespace-nowrap">{folder.name}</span>
                        {favInFolder > 0 && (
                          <span
                            className={`inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1 font-mono text-[9px] font-bold tabular-nums ${
                              isActive
                                ? 'bg-black/20 text-[#110C04]'
                                : 'bg-[#D4AF6A] text-[#0A0A0A]'
                            }`}
                          >
                            {favInFolder}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </nav>
              )}

              {/* Indicador discreto de origen en escritorio */}
              <div
                className={`hidden shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium tracking-wide backdrop-blur-md lg:inline-flex ${
                  source === 'google-drive'
                    ? 'border-emerald-400/35 bg-black/65 text-emerald-300'
                    : 'border-[#D4AF6A]/45 bg-black/65 text-[#F0D388]'
                }`}
                title={
                  source === 'google-drive'
                    ? 'Conectado a Google Drive'
                    : 'Mostrando galería de demostración'
                }
              >
                <Sparkles className="h-3 w-3 shrink-0" />
                <span>{source === 'google-drive' ? 'Drive HD' : 'Modo Demo'}</span>
              </div>
            </div>
          </div>

          {/* Título editorial del evento o de la carpeta abierta */}
          <div className="mt-9 max-w-2xl sm:mt-12">
            {!isFoldersView && canReturnToFolders && (
              <div className="mb-4 flex flex-wrap items-center gap-2 text-xs text-[#C7C2B5]">
                <button
                  type="button"
                  onClick={onBackToFolders}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF6A]/35 bg-black/60 px-3 py-1.5 text-xs font-medium text-[#F0D388] backdrop-blur-sm transition-colors hover:border-[#F0D388] hover:bg-black/80"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Volver a carpetas</span>
                </button>
                <span className="text-[#6E6758]">/</span>
                <span className="truncate text-[#DDD7C8]">{event.title}</span>
              </div>
            )}

            {event.subtitle && isFoldersView && (
              <p className="mb-2.5 text-xs font-medium uppercase tracking-[0.26em] text-[#E6C574]">
                {event.subtitle}
              </p>
            )}

            <h1 className="font-serif text-4xl font-semibold leading-[1.06] tracking-tight text-[#F8F6F0] drop-shadow-[0_2px_18px_rgba(0,0,0,0.65)] sm:text-5xl lg:text-6xl">
              {!isFoldersView && activeFolderName ? activeFolderName : event.title}
            </h1>

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#CFC9BA] sm:text-sm">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-[#E6C574]" />
                <span>{event.date}</span>
              </span>

              {event.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#E6C574]" />
                  <span>{event.location}</span>
                </span>
              )}

              {isFoldersView ? (
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <FolderOpen className="h-3.5 w-3.5 text-[#E6C574]" />
                  <span>
                    {isLoading
                      ? 'Cargando carpetas...'
                      : `${totalFolders} ${totalFolders === 1 ? 'carpeta' : 'carpetas'}`}
                  </span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Images className="h-3.5 w-3.5 text-[#E6C574]" />
                  <span>
                    {isLoading
                      ? 'Cargando fotos...'
                      : `${totalPhotos} ${totalPhotos === 1 ? 'fotografía' : 'fotografías'}`}
                  </span>
                </span>
              )}

              {isFoldersView && favoritesCount > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF6A]/40 bg-[#D4AF6A]/18 px-2.5 py-0.5 text-xs font-medium text-[#F5DFA0] backdrop-blur-sm">
                  <Heart className="h-3 w-3 fill-current" />
                  <span className="tabular-nums">
                    {favoritesCount} {favoritesCount === 1 ? 'favorita' : 'favoritas'}
                  </span>
                </span>
              )}
            </div>

            <p className="mt-4 max-w-xl text-xs leading-relaxed text-[#B5AFA0] sm:text-sm">
              {isFoldersView
                ? 'Explora las carpetas del evento, marca tus favoritas entre distintos álbumes y descárgalas todas juntas en .ZIP o envíalas por WhatsApp.'
                : 'Visualización rápida para móvil. Toca el corazón para elegir tus fotos de impresión o abre cualquier imagen para descargarla en máxima resolución.'}
            </p>
          </div>

          {/* Aviso no intrusivo si falló la conexión con Drive */}
          {driveError && (
            <div
              role="alert"
              className="mt-6 flex items-start gap-2.5 rounded-xl border border-amber-500/35 bg-black/70 px-4 py-3 text-xs text-amber-200 backdrop-blur-md sm:text-sm"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <div>
                <p className="font-medium text-amber-100">
                  No se pudo conectar con la carpeta de Google Drive
                </p>
                <p className="mt-0.5 text-amber-200/85">
                  {driveError} Mostrando las fotografías de ejemplo temporalmente.
                </p>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Barra fija de filtros y buscador por código (solo dentro de la galería de fotos) */}
      {!isFoldersView && (
        <nav
          aria-label="Filtros y búsqueda de galería"
          className="sticky top-0 z-30 border-b border-[#D4AF6A]/18 bg-[#0D0D0C]/90 backdrop-blur-xl"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            {/* Pestañas rápidas: Todas | Favoritas (N) */}
            <div
              role="tablist"
              aria-label="Filtrar fotografías"
              className="inline-flex w-full items-center gap-1 rounded-full border border-[#2B261C] bg-[#141311] p-1 sm:w-auto"
            >
              <button
                type="button"
                role="tab"
                aria-selected={filterMode === 'all'}
                onClick={() => onFilterChange('all')}
                className={`flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-all duration-200 sm:flex-initial sm:text-sm ${
                  filterMode === 'all'
                    ? 'bg-[#F5F5F4] text-[#0A0A0A] shadow-sm'
                    : 'text-[#A3A3A3] hover:text-[#F5F5F4]'
                }`}
              >
                <span>Todas</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] tabular-nums ${
                    filterMode === 'all'
                      ? 'bg-[#0A0A0A]/12 text-[#0A0A0A]'
                      : 'bg-[#222222] text-[#9A9A95]'
                  }`}
                >
                  {totalPhotos}
                </span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={filterMode === 'favorites'}
                onClick={() => onFilterChange('favorites')}
                className={`flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-all duration-200 sm:flex-initial sm:text-sm ${
                  filterMode === 'favorites'
                    ? 'bg-gradient-to-r from-[#C8963E] via-[#F2D588] to-[#C8963E] text-[#110C04] shadow-sm'
                    : 'text-[#A3A3A3] hover:text-[#F5F5F4]'
                }`}
              >
                <Heart
                  className={`h-3.5 w-3.5 ${
                    filterMode === 'favorites' || favoritesCount > 0 ? 'fill-current' : ''
                  } ${
                    filterMode !== 'favorites' && favoritesCount > 0 ? 'text-[#D4AF6A]' : ''
                  }`}
                />
                <span>Favoritas</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] tabular-nums ${
                    filterMode === 'favorites'
                      ? 'bg-black/18 text-[#110C04]'
                      : 'bg-[#222222] text-[#9A9A95]'
                  }`}
                >
                  {favoritesCount}
                </span>
              </button>
            </div>

            {/* Buscador por código de archivo */}
            <div className="relative w-full sm:w-72 md:w-80">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C7E61]"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Buscar código (ej. IMG_7091)"
                aria-label="Buscar fotografía por código de archivo"
                autoComplete="off"
                spellCheck={false}
                className="w-full rounded-full border border-[#2B261C] bg-[#141311] py-2 pl-10 pr-9 font-mono text-xs text-[#F5F5F4] transition-colors placeholder:font-sans placeholder:text-[#787266] focus:border-[#D4AF6A]/65 focus:bg-[#191713] focus:outline-none sm:text-sm"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Limpiar búsqueda"
                  className="absolute right-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-[#8C8C86] transition-colors hover:bg-[#262626] hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </nav>
      )}
    </>
  );
}
