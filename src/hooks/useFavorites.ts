import { useCallback, useEffect, useMemo, useState } from 'react';
import type { PhotoItem } from '../types/gallery';

const STORAGE_PREFIX = 'fotoalbumdzp_favorites_v2:';
const LEGACY_PREFIX = 'fotoalbumdzp_favorites_v1:';

type FavoritesMap = Record<string, PhotoItem>;

function readStoredFavorites(eventRootId: string): FavoritesMap {
  if (typeof window === 'undefined') return {};
  const storageKey = `${STORAGE_PREFIX}${eventRootId || 'default'}`;

  try {
    const raw = window.localStorage.getItem(storageKey);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed as FavoritesMap;
      }
    }

    // Limpia sin romper si existía el formato v1 (solo IDs)
    const legacy = window.localStorage.getItem(`${LEGACY_PREFIX}${eventRootId || 'default'}`);
    if (legacy) {
      window.localStorage.removeItem(`${LEGACY_PREFIX}${eventRootId || 'default'}`);
    }
    return {};
  } catch {
    return {};
  }
}

/**
 * Persiste los favoritos del cliente (incluyendo metadatos mínimos para descargar
 * y enviar por WhatsApp aunque las fotos pertenezcan a diferentes carpetas del mismo evento).
 */
export function useFavorites(eventRootId: string) {
  const storageKey = `${STORAGE_PREFIX}${eventRootId || 'default'}`;

  const [favoritesMap, setFavoritesMap] = useState<FavoritesMap>(() =>
    readStoredFavorites(eventRootId)
  );

  useEffect(() => {
    setFavoritesMap(readStoredFavorites(eventRootId));
  }, [eventRootId]);

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(favoritesMap));
    } catch {
      // Silencioso si el almacenamiento está restringido
    }
  }, [storageKey, favoritesMap]);

  const toggleFavorite = useCallback((photo: PhotoItem): boolean => {
    let added = false;
    setFavoritesMap((prev) => {
      if (prev[photo.id]) {
        const next = { ...prev };
        delete next[photo.id];
        added = false;
        return next;
      }
      added = true;
      return { ...prev, [photo.id]: photo };
    });
    return added;
  }, []);

  const clearFavorites = useCallback(() => {
    setFavoritesMap({});
  }, []);

  const isFavorite = useCallback(
    (photoId: string) => Boolean(favoritesMap[photoId]),
    [favoritesMap]
  );

  const favoriteIds = useMemo(() => Object.keys(favoritesMap), [favoritesMap]);

  const favoritePhotos = useMemo(() => {
    const collator = new Intl.Collator('es', { numeric: true, sensitivity: 'base' });
    return Object.values(favoritesMap).sort((a, b) => collator.compare(a.code, b.code));
  }, [favoritesMap]);

  const getFavoritesCountByFolder = useCallback(
    (folderId: string) =>
      favoritePhotos.filter((photo) => photo.folderId === folderId).length,
    [favoritePhotos]
  );

  return {
    favoriteIds,
    favoritePhotos,
    favoritesCount: favoriteIds.length,
    isFavorite,
    toggleFavorite,
    clearFavorites,
    getFavoritesCountByFolder,
  };
}
