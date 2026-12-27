import { useCallback, useEffect, useMemo, useState } from 'react';
import { DownloadModal } from './components/DownloadModal';
import { FavoritesBar } from './components/FavoritesBar';
import { FoldersGrid } from './components/FoldersGrid';
import { GalleryGrid } from './components/GalleryGrid';
import { Header } from './components/Header';
import { LightboxModal } from './components/LightboxModal';
import { LuxuryGoldBackground } from './components/LuxuryGoldBackground';
import { ToastContainer } from './components/ToastContainer';
import {
  BRAND_CONFIG,
  DEFAULT_EVENT,
  findEventByFolderId,
} from './data/events';
import { useFavorites } from './hooks/useFavorites';
import { useToast } from './hooks/useToast';
import {
  buildGalleryRouteUrl,
  fetchEventFolders,
  fetchGalleryPhotos,
  resolveRouteParams,
} from './services/googleDrive';
import type {
  DriveFolderItem,
  EventConfig,
  FilterMode,
  GallerySource,
  PhotoItem,
} from './types/gallery';

const PREFERRED_FOLDER_ORDER = ['TITULO', 'MISA', 'FIRMA', 'FAMILIARES', 'AUDITORIO'];

function sortFoldersPreferredOrder(list: DriveFolderItem[]): DriveFolderItem[] {
  const rank = (name: string) => {
    const normalized = name
      .toUpperCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
    const exactIdx = PREFERRED_FOLDER_ORDER.indexOf(normalized);
    if (exactIdx !== -1) return exactIdx;
    const partialIdx = PREFERRED_FOLDER_ORDER.findIndex((key) =>
      normalized.includes(key)
    );
    return partialIdx !== -1 ? partialIdx : PREFERRED_FOLDER_ORDER.length;
  };

  return [...list].sort((a, b) => {
    const diff = rank(a.name) - rank(b.name);
    if (diff !== 0) return diff;
    return a.name.localeCompare(b.name, 'es', { numeric: true, sensitivity: 'base' });
  });
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Continúa al fallback tradicional
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function App() {
  const initialRoute = useMemo(
    () => resolveRouteParams(DEFAULT_EVENT.folderId),
    []
  );

  const [rootFolderId] = useState<string>(initialRoute.rootFolderId);
  const [rootFromUrl] = useState<boolean>(initialRoute.rootFromUrl);
  const [activeFolderId, setActiveFolderId] = useState<string | null>(
    initialRoute.activeFolderId
  );
  const [activeFolderName, setActiveFolderName] = useState<string | undefined>();

  const baseEvent = useMemo<EventConfig>(() => {
    const catalogMatch = findEventByFolderId(rootFolderId);
    if (catalogMatch) return catalogMatch;
    return {
      ...DEFAULT_EVENT,
      id: rootFolderId,
      folderId: rootFolderId,
      title: rootFromUrl ? 'Galería de Evento' : DEFAULT_EVENT.title,
      subtitle: rootFromUrl ? 'Entrega Fotográfica' : DEFAULT_EVENT.subtitle,
    };
  }, [rootFolderId, rootFromUrl]);

  const [event, setEvent] = useState<EventConfig>(baseEvent);
  const [folders, setFolders] = useState<DriveFolderItem[]>([]);
  const [isLoadingFolders, setIsLoadingFolders] = useState<boolean>(true);
  const [canReturnToFolders, setCanReturnToFolders] = useState<boolean>(true);

  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [source, setSource] = useState<GallerySource>('mock');
  const [driveError, setDriveError] = useState<string | undefined>();
  const [isLoadingPhotos, setIsLoadingPhotos] = useState<boolean>(false);

  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [isDownloadModalOpen, setIsDownloadModalOpen] = useState<boolean>(false);

  const viewMode: 'folders' | 'gallery' = activeFolderId ? 'gallery' : 'folders';

  // Favoritos compartidos entre todas las carpetas del mismo evento raíz
  const {
    favoriteIds,
    favoritePhotos,
    favoritesCount,
    isFavorite,
    toggleFavorite,
    clearFavorites,
    getFavoritesCountByFolder,
  } = useFavorites(rootFolderId);

  const { toasts, showToast, dismissToast } = useToast();

  // Sincroniza navegación con los botones Atrás / Adelante del navegador
  useEffect(() => {
    const handlePopState = () => {
      const next = resolveRouteParams(DEFAULT_EVENT.folderId);
      setActiveFolderId(next.activeFolderId);
      setFilterMode('all');
      setSearchQuery('');
      setLightboxIndex(null);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // 1. Carga las subcarpetas de la carpeta raíz del evento
  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadFolders() {
      setIsLoadingFolders(true);
      setDriveError(undefined);

      try {
        const result = await fetchEventFolders(rootFolderId, {
          signal: controller.signal,
        });

        if (!active) return;

        setFolders(sortFoldersPreferredOrder(result.folders));
        setSource(result.source);
        setDriveError(result.error);

        if (result.parentFolderName && rootFromUrl && !findEventByFolderId(rootFolderId)) {
          setEvent((prev) => ({ ...prev, title: result.parentFolderName! }));
        } else {
          setEvent(baseEvent);
        }

        // Si la carpeta raíz NO tiene subcarpetas pero sí fotos directas, abre la galería directamente
        if (!initialRoute.activeFolderId && result.folders.length === 0 && result.rootPhotoCount > 0) {
          setCanReturnToFolders(false);
          setActiveFolderId(rootFolderId);
        } else {
          setCanReturnToFolders(result.folders.length > 0);
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (!active) return;
        setDriveError('No fue posible leer las carpetas de Google Drive.');
      } finally {
        if (active) setIsLoadingFolders(false);
      }
    }

    loadFolders();

    return () => {
      active = false;
      controller.abort();
    };
  }, [rootFolderId, rootFromUrl, baseEvent, initialRoute.activeFolderId]);

  // 2. Carga las fotografías cuando el usuario abre una carpeta específica
  useEffect(() => {
    if (!activeFolderId) {
      setPhotos([]);
      setIsLoadingPhotos(false);
      return;
    }

    const controller = new AbortController();
    let active = true;

    const matchedFolder = folders.find((f) => f.id === activeFolderId);

    async function loadPhotos() {
      setIsLoadingPhotos(true);
      setDriveError(undefined);

      try {
        const result = await fetchGalleryPhotos(activeFolderId!, {
          folderName: matchedFolder?.name,
          signal: controller.signal,
        });

        if (!active) return;

        setPhotos(result.photos);
        setSource(result.source);
        setDriveError(result.error);
        setActiveFolderName(result.folderName ?? matchedFolder?.name);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (!active) return;
        setDriveError('No fue posible cargar las fotografías de esta carpeta.');
      } finally {
        if (active) setIsLoadingPhotos(false);
      }
    }

    loadPhotos();

    return () => {
      active = false;
      controller.abort();
    };
  }, [activeFolderId, folders]);

  // Actualiza el <title> de la pestaña
  useEffect(() => {
    document.title =
      viewMode === 'gallery' && activeFolderName
        ? `${activeFolderName} · ${event.title} | ${BRAND_CONFIG.name}`
        : `${event.title} | ${BRAND_CONFIG.name}`;
  }, [viewMode, activeFolderName, event.title]);

  const handleSelectFolder = useCallback(
    (folder: DriveFolderItem) => {
      setActiveFolderId(folder.id);
      setActiveFolderName(folder.name);
      setFilterMode('all');
      setSearchQuery('');
      setLightboxIndex(null);

      const nextUrl = buildGalleryRouteUrl({
        rootFolderId,
        defaultRootId: DEFAULT_EVENT.folderId,
        folderId: folder.id,
        rootFromUrl,
      });
      window.history.pushState({ folderId: folder.id }, '', nextUrl);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [rootFolderId, rootFromUrl]
  );

  const handleBackToFolders = useCallback(() => {
    setActiveFolderId(null);
    setActiveFolderName(undefined);
    setFilterMode('all');
    setSearchQuery('');
    setLightboxIndex(null);

    const nextUrl = buildGalleryRouteUrl({
      rootFolderId,
      defaultRootId: DEFAULT_EVENT.folderId,
      folderId: null,
      rootFromUrl,
    });
    window.history.pushState({}, '', nextUrl);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [rootFolderId, rootFromUrl]);

  // Fotos visibles en la galería actual:
  // En pestaña "Favoritas" muestra todas las favoritas del evento (incluso de otras carpetas!)
  const visiblePhotos = useMemo(() => {
    const baseList = filterMode === 'favorites' ? favoritePhotos : photos;
    const query = searchQuery.trim().toLowerCase();

    if (!query) return baseList;

    return baseList.filter(
      (photo) =>
        photo.code.toLowerCase().includes(query) ||
        photo.fileName.toLowerCase().includes(query) ||
        photo.folderName?.toLowerCase().includes(query)
    );
  }, [filterMode, favoritePhotos, photos, searchQuery]);

  const selectedCodes = useMemo(
    () => favoritePhotos.map((p) => p.code),
    [favoritePhotos]
  );

  const handleToggleFavorite = useCallback(
    (photo: PhotoItem) => {
      const willAdd = !isFavorite(photo.id);
      toggleFavorite(photo);
      showToast(
        willAdd
          ? `Agregada a favoritas · ${photo.code}`
          : `Eliminada de favoritas · ${photo.code}`,
        willAdd ? 'success' : 'info'
      );
    },
    [isFavorite, toggleFavorite, showToast]
  );

  const handleCopyCodes = useCallback(async () => {
    if (selectedCodes.length === 0) return;
    const text = selectedCodes.join(', ');
    const ok = await copyTextToClipboard(text);
    if (ok) {
      showToast(`Códigos copiados (${selectedCodes.length})`, 'success');
    } else {
      showToast('No se pudieron copiar los códigos', 'error');
    }
  }, [selectedCodes, showToast]);

  const handleClearFavorites = useCallback(() => {
    clearFavorites();
    setFilterMode('all');
    setIsDownloadModalOpen(false);
    showToast('Selección de favoritas vaciada', 'info');
  }, [clearFavorites, showToast]);

  const handleResetFilters = useCallback(() => {
    setFilterMode('all');
    setSearchQuery('');
  }, []);

  const handleViewFavorites = useCallback(() => {
    // Si el usuario está en la página de carpetas, abre la galería en modo Favoritas
    if (viewMode === 'folders') {
      const fallbackFolderId = folders[0]?.id ?? rootFolderId;
      setActiveFolderId(fallbackFolderId);
      setActiveFolderName(folders[0]?.name);
      setFilterMode('favorites');
      setSearchQuery('');
      return;
    }
    setFilterMode('favorites');
    setSearchQuery('');
    document.getElementById('galeria')?.scrollIntoView({ behavior: 'smooth' });
  }, [viewMode, folders, rootFolderId]);

  useEffect(() => {
    if (lightboxIndex !== null && lightboxIndex >= visiblePhotos.length) {
      setLightboxIndex(visiblePhotos.length > 0 ? visiblePhotos.length - 1 : null);
    }
  }, [lightboxIndex, visiblePhotos.length]);

  const isLoading = viewMode === 'folders' ? isLoadingFolders : isLoadingPhotos;
  const activeFavoritesCount = filterMode === 'favorites' ? favoriteIds.length : favoritesCount;

  return (
    <div className="relative min-h-screen bg-transparent text-[#F5F5F4]">
      <LuxuryGoldBackground variant="page" />
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      <Header
        event={event}
        viewMode={viewMode}
        folders={folders}
        activeFolderId={activeFolderId}
        activeFolderName={activeFolderName}
        canReturnToFolders={canReturnToFolders}
        onBackToFolders={handleBackToFolders}
        onSelectFolder={handleSelectFolder}
        getFavoritesCountByFolder={getFavoritesCountByFolder}
        totalPhotos={photos.length}
        totalFolders={folders.length}
        favoritesCount={activeFavoritesCount}
        filterMode={filterMode}
        onFilterChange={setFilterMode}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        source={source}
        driveError={driveError}
        isLoading={isLoading}
      />

      <main>
        {viewMode === 'folders' ? (
          <FoldersGrid
            folders={folders}
            isLoading={isLoadingFolders}
            getFavoritesCountByFolder={getFavoritesCountByFolder}
            onSelectFolder={handleSelectFolder}
          />
        ) : (
          <GalleryGrid
            photos={visiblePhotos}
            isLoading={isLoadingPhotos}
            filterMode={filterMode}
            searchQuery={searchQuery}
            isFavorite={isFavorite}
            onToggleFavorite={handleToggleFavorite}
            onOpenLightbox={setLightboxIndex}
            onResetFilters={handleResetFilters}
          />
        )}
      </main>

      <footer className="relative border-t border-[#D4AF6A]/18 bg-[#0A0A0A]/80 px-4 py-10 text-center backdrop-blur-md sm:px-6">
        <p className="font-serif text-lg tracking-wide text-[#D4AF6A]">
          {BRAND_CONFIG.name}
        </p>
        <p className="mt-1 text-xs text-[#787872]">
          {BRAND_CONFIG.tagline} · {event.title}
        </p>
      </footer>

      <FavoritesBar
        selectedCodes={selectedCodes}
        brandName={BRAND_CONFIG.name}
        eventTitle={event.title}
        whatsappNumber={event.whatsappNumber}
        onCopyCodes={handleCopyCodes}
        onOpenDownload={() => setIsDownloadModalOpen(true)}
        onClearFavorites={handleClearFavorites}
        onViewFavorites={handleViewFavorites}
      />

      <DownloadModal
        isOpen={isDownloadModalOpen}
        photos={favoritePhotos}
        eventTitle={event.title}
        brandName={BRAND_CONFIG.name}
        onClose={() => setIsDownloadModalOpen(false)}
        onToast={showToast}
      />

      <LightboxModal
        photos={visiblePhotos}
        currentIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={setLightboxIndex}
        isFavorite={isFavorite}
        onToggleFavorite={handleToggleFavorite}
      />
    </div>
  );
}

export default App;
