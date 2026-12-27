import {
  getMockFolderById,
  getMockPhotosByFolder,
  MOCK_FOLDERS,
} from '../data/events';
import type {
  DriveFolderItem,
  FoldersResult,
  GalleryResult,
  PhotoItem,
} from '../types/gallery';

const DRIVE_API_BASE = 'https://www.googleapis.com/drive/v3/files';
const FOLDER_MIME_TYPE = 'application/vnd.google-apps.folder';

interface DriveFileResponse {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  thumbnailLink?: string;
  createdTime?: string;
  imageMediaMetadata?: {
    width?: number;
    height?: number;
    rotation?: number;
  };
}

interface DriveListResponse {
  nextPageToken?: string;
  files?: DriveFileResponse[];
  error?: {
    code?: number;
    message?: string;
  };
}

interface DriveFolderMetaResponse {
  name?: string;
  error?: {
    code?: number;
    message?: string;
  };
}

interface AppsScriptFoldersResponse {
  parentFolderName?: string;
  rootPhotoCount?: number;
  folders?: DriveFolderItem[];
  error?: string;
}

interface AppsScriptPhotoPayload {
  id: string;
  code?: string;
  fileName?: string;
  mimeType?: string;
  sizeBytes?: number;
  thumbnailUrl?: string;
  fallbackThumbnailUrl?: string;
  previewUrl?: string;
  originalUrl?: string;
  createdTime?: string;
  folderId?: string;
  folderName?: string;
}

interface AppsScriptPhotosResponse {
  folderName?: string;
  photos?: AppsScriptPhotoPayload[];
  error?: string;
}

/**
 * Obtiene la URL del Web App de Google Apps Script (NO requiere Google Cloud Console ni API Key).
 */
export function getAppsScriptUrl(): string {
  const raw = import.meta.env.VITE_APPS_SCRIPT_URL?.trim() ?? '';
  if (!raw || !raw.startsWith('http')) {
    return '';
  }
  return raw;
}

/**
 * Obtiene la API Key pública configurada en las variables de entorno de Vite/Vercel (opcional).
 */
export function getGoogleDriveApiKey(): string {
  const raw = import.meta.env.VITE_GOOGLE_DRIVE_API_KEY?.trim() ?? '';
  if (!raw || raw.includes('TU_API_KEY') || raw.includes('YOUR_API_KEY')) {
    return '';
  }
  return raw;
}

/**
 * Extrae el ID limpio por si el usuario pega una URL completa de Google Drive.
 */
export function sanitizeFolderId(input: string): string {
  const match = input.match(/\/folders\/([a-zA-Z0-9_-]+)/);
  if (match?.[1]) {
    return match[1];
  }
  return input.replace(/[^a-zA-Z0-9_-]/g, '');
}

/**
 * Lee los parámetros de navegación en la URL:
 *  - ?root=ID_EVENTO    → Carpeta raíz que contiene subcarpetas del evento
 *  - ?folder=ID_CARPETA → Subcarpeta (álbum) abierta directamente
 */
export function resolveRouteParams(defaultRootFolderId: string): {
  rootFolderId: string;
  activeFolderId: string | null;
  rootFromUrl: boolean;
} {
  const envFolder = import.meta.env.VITE_GOOGLE_DRIVE_FOLDER_ID?.trim();
  const baseRoot = envFolder ? sanitizeFolderId(envFolder) : defaultRootFolderId;

  if (typeof window === 'undefined') {
    return { rootFolderId: baseRoot, activeFolderId: null, rootFromUrl: false };
  }

  const params = new URLSearchParams(window.location.search);
  const urlRoot = params.get('root')?.trim();
  const urlFolder = params.get('folder')?.trim();

  const rootFolderId = urlRoot ? sanitizeFolderId(urlRoot) : baseRoot;
  const activeFolderId = urlFolder ? sanitizeFolderId(urlFolder) : null;

  return {
    rootFolderId,
    activeFolderId,
    rootFromUrl: Boolean(urlRoot),
  };
}

/**
 * Construye una URL compartible para una carpeta específica o la vista de carpetas.
 */
export function buildGalleryRouteUrl(params: {
  rootFolderId: string;
  defaultRootId: string;
  folderId: string | null;
  rootFromUrl: boolean;
}): string {
  const url = new URL(window.location.href);
  url.search = '';

  if (params.rootFromUrl && params.rootFolderId !== params.defaultRootId) {
    url.searchParams.set('root', params.rootFolderId);
  }

  if (params.folderId) {
    url.searchParams.set('folder', params.folderId);
  }

  return url.pathname + url.search;
}

/**
 * Verifica si existe alguna conexión real a Google Drive (Apps Script o API Key).
 */
export function isGoogleDriveConfigured(folderId: string): boolean {
  const hasBackend = Boolean(getAppsScriptUrl() || getGoogleDriveApiKey());
  return Boolean(hasBackend && folderId && !folderId.startsWith('demo-'));
}

/**
 * Formatea bytes a un tamaño legible (KB, MB, GB).
 */
export function formatFileSize(bytes?: string | number): string | undefined {
  if (bytes === undefined || bytes === null || bytes === '') return undefined;
  const value = typeof bytes === 'string' ? Number(bytes) : bytes;
  if (!Number.isFinite(value) || value <= 0) return undefined;

  const units = ['B', 'KB', 'MB', 'GB'];
  let unitIndex = 0;
  let size = value;

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex += 1;
  }

  return `${size >= 10 || unitIndex === 0 ? size.toFixed(0) : size.toFixed(1)} ${units[unitIndex]}`;
}

/**
 * Suma y formatea el peso total aproximado de una lista de fotografías.
 */
export function formatTotalSize(photos: PhotoItem[]): string | undefined {
  const totalBytes = photos.reduce((acc, p) => acc + (p.sizeBytes ?? 0), 0);
  if (totalBytes <= 0) return undefined;
  return formatFileSize(totalBytes);
}

/**
 * Limpia la extensión del archivo para mostrar un código estilo cámara (ej. IMG_1024.JPG -> IMG_1024).
 */
export function extractPhotoCode(fileName: string): string {
  return fileName.replace(/\.[^/.]+$/, '').trim() || fileName;
}

/**
 * Construye una URL de miniatura optimizada usando el parámetro de tamaño de Google Drive (=w800 / =w1600).
 */
function buildSizedDriveImageUrl(
  fileId: string,
  width: number,
  thumbnailLink?: string
): string {
  if (thumbnailLink) {
    if (/=s\d+(-[a-zA-Z0-9]+)?$/.test(thumbnailLink)) {
      return thumbnailLink.replace(/=s\d+(-[a-zA-Z0-9]+)?$/, `=w${width}`);
    }
    if (/=w\d+(-[a-zA-Z0-9]+)?$/.test(thumbnailLink)) {
      return thumbnailLink.replace(/=w\d+(-[a-zA-Z0-9]+)?$/, `=w${width}`);
    }
  }
  return `https://drive.google.com/thumbnail?id=${encodeURIComponent(fileId)}&sz=w${width}`;
}

/**
 * URL de descarga directa del archivo original en alta resolución sin compresión.
 * Usa drive.usercontent.google.com porque devuelve 200 OK con CORS (*) y evita
 * el bloqueo de redirecciones/popups en descargas múltiples y empaquetado ZIP.
 */
export function buildOriginalDownloadUrl(fileId: string): string {
  return `https://drive.usercontent.google.com/download?id=${encodeURIComponent(fileId)}&export=download&confirm=t`;
}

/**
 * Normaliza cualquier URL antigua `drive.google.com/uc?export=download&id=...`
 * (incluso si ya estaba guardada en localStorage) hacia la URL directa de descarga.
 */
export function normalizeOriginalUrl(photo: PhotoItem): string {
  const url = photo.originalUrl;
  const ucMatch = url.match(/drive\.google\.com\/uc\?.*?\bid=([a-zA-Z0-9_-]+)/);
  if (ucMatch?.[1]) {
    return buildOriginalDownloadUrl(ucMatch[1]);
  }
  return url;
}

/**
 * URL compatible con fetch() CORS en el navegador para empaquetar el archivo .ZIP.
 * `drive.usercontent.google.com` envía `Cross-Origin-Resource-Policy: same-site`,
 * lo que bloquea fetch() desde otros dominios. En cambio, `lh3.googleusercontent.com/d/ID=s0`
 * devuelve resolución original completa (=s0) con `Access-Control-Allow-Origin: *` y sin CORP.
 */
export function buildZipFetchUrl(photo: PhotoItem): string {
  if (photo.isMock) {
    return photo.originalUrl;
  }
  const fromUrl =
    photo.originalUrl.match(/[?&]id=([a-zA-Z0-9_-]+)/)?.[1] ??
    photo.thumbnailUrl.match(/[?&]id=([a-zA-Z0-9_-]+)/)?.[1];
  const fileId = fromUrl || photo.id;

  if (fileId && !fileId.startsWith('mock-')) {
    return `https://lh3.googleusercontent.com/d/${encodeURIComponent(fileId)}=s0`;
  }
  return normalizeOriginalUrl(photo);
}

/**
 * Transforma un archivo de la API de Google Drive v3 en un PhotoItem optimizado.
 */
function mapDriveFileToPhoto(
  file: DriveFileResponse,
  meta?: { folderId?: string; folderName?: string }
): PhotoItem {
  const code = extractPhotoCode(file.name);
  const sizeBytes = file.size ? Number(file.size) : undefined;
  const rotation = file.imageMediaMetadata?.rotation ?? 0;
  const rawWidth = file.imageMediaMetadata?.width;
  const rawHeight = file.imageMediaMetadata?.height;

  const isRotated = rotation === 1 || rotation === 3 || rotation === 90 || rotation === 270;
  const width = isRotated ? rawHeight : rawWidth;
  const height = isRotated ? rawWidth : rawHeight;

  const canonicalThumb800 = `https://drive.google.com/thumbnail?id=${encodeURIComponent(file.id)}&sz=w800`;

  return {
    id: file.id,
    code,
    fileName: file.name,
    thumbnailUrl: buildSizedDriveImageUrl(file.id, 800, file.thumbnailLink),
    fallbackThumbnailUrl: canonicalThumb800,
    previewUrl: buildSizedDriveImageUrl(file.id, 1600, file.thumbnailLink),
    originalUrl: buildOriginalDownloadUrl(file.id),
    size: formatFileSize(sizeBytes),
    sizeBytes: Number.isFinite(sizeBytes) ? sizeBytes : undefined,
    mimeType: file.mimeType,
    width,
    height,
    createdTime: file.createdTime,
    folderId: meta?.folderId,
    folderName: meta?.folderName,
    alt: `Fotografía ${code}`,
    isMock: false,
  };
}

/**
 * Transforma un registro devuelto por Google Apps Script en PhotoItem.
 */
function mapAppsScriptPhoto(
  item: AppsScriptPhotoPayload,
  fallbackFolder?: { folderId?: string; folderName?: string }
): PhotoItem {
  const fileName = item.fileName || `${item.code || item.id}.JPG`;
  const code = item.code || extractPhotoCode(fileName);
  const canonicalThumb = `https://drive.google.com/thumbnail?id=${encodeURIComponent(item.id)}&sz=w800`;

  return {
    id: item.id,
    code,
    fileName,
    thumbnailUrl: item.thumbnailUrl || canonicalThumb,
    fallbackThumbnailUrl: item.fallbackThumbnailUrl || canonicalThumb,
    previewUrl:
      item.previewUrl ||
      `https://drive.google.com/thumbnail?id=${encodeURIComponent(item.id)}&sz=w1600`,
    originalUrl: item.originalUrl
      ? normalizeOriginalUrl({
          id: item.id,
          code,
          fileName,
          thumbnailUrl: canonicalThumb,
          previewUrl: canonicalThumb,
          originalUrl: item.originalUrl,
          alt: code,
        })
      : buildOriginalDownloadUrl(item.id),
    size: formatFileSize(item.sizeBytes),
    sizeBytes: item.sizeBytes,
    mimeType: item.mimeType || 'image/jpeg',
    createdTime: item.createdTime,
    folderId: item.folderId || fallbackFolder?.folderId,
    folderName: item.folderName || fallbackFolder?.folderName,
    alt: `Fotografía ${code}`,
    isMock: false,
  };
}

/**
 * Consulta el nombre de una carpeta en Drive usando API Key v3.
 */
async function fetchFolderName(
  folderId: string,
  apiKey: string,
  signal?: AbortSignal
): Promise<string | undefined> {
  try {
    const url = new URL(`${DRIVE_API_BASE}/${encodeURIComponent(folderId)}`);
    url.searchParams.set('fields', 'name');
    url.searchParams.set('supportsAllDrives', 'true');
    url.searchParams.set('key', apiKey);

    const response = await fetch(url.toString(), { signal });
    if (!response.ok) return undefined;

    const data = (await response.json()) as DriveFolderMetaResponse;
    return data.name?.trim() || undefined;
  } catch {
    return undefined;
  }
}

/**
 * Obtiene portada y conteo de imágenes de una carpeta usando API Key v3.
 */
async function fetchFolderPreviewStats(
  folderId: string,
  apiKey: string,
  signal?: AbortSignal
): Promise<{ coverUrl?: string; fallbackCoverUrl?: string; count: number }> {
  try {
    const safeId = folderId.replace(/'/g, "\\'");
    const url = new URL(DRIVE_API_BASE);
    url.searchParams.set(
      'q',
      `'${safeId}' in parents and mimeType contains 'image/' and trashed = false`
    );
    url.searchParams.set('fields', 'files(id,thumbnailLink)');
    url.searchParams.set('orderBy', 'name');
    url.searchParams.set('pageSize', '200');
    url.searchParams.set('supportsAllDrives', 'true');
    url.searchParams.set('includeItemsFromAllDrives', 'true');
    url.searchParams.set('key', apiKey);

    const response = await fetch(url.toString(), { signal });
    if (!response.ok) return { count: 0 };

    const data = (await response.json()) as DriveListResponse;
    const files = data.files ?? [];
    const first = files[0];

    return {
      count: files.length,
      coverUrl: first
        ? buildSizedDriveImageUrl(first.id, 800, first.thumbnailLink)
        : undefined,
      fallbackCoverUrl: first
        ? `https://drive.google.com/thumbnail?id=${encodeURIComponent(first.id)}&sz=w800`
        : undefined,
    };
  } catch {
    return { count: 0 };
  }
}

/**
 * Lista las subcarpetas de Google Drive dentro de la carpeta raíz del evento.
 * Prioridad:
 *  1. Google Apps Script (VITE_APPS_SCRIPT_URL) — NO requiere Google Cloud Console
 *  2. Google Drive API v3 (VITE_GOOGLE_DRIVE_API_KEY)
 *  3. Modo demostración (5 carpetas y 12 fotos Unsplash)
 */
export async function fetchEventFolders(
  parentFolderId: string,
  options?: { forceMock?: boolean; signal?: AbortSignal }
): Promise<FoldersResult> {
  const appsScriptUrl = getAppsScriptUrl();
  const apiKey = getGoogleDriveApiKey();

  if (
    options?.forceMock ||
    (!appsScriptUrl && !apiKey) ||
    !parentFolderId ||
    parentFolderId.startsWith('demo-')
  ) {
    await new Promise((resolve) => setTimeout(resolve, 320));
    return {
      folders: MOCK_FOLDERS,
      rootPhotoCount: 0,
      source: 'mock',
    };
  }

  // Opción 1: Google Apps Script (sin Google Cloud Console)
  if (appsScriptUrl) {
    try {
      const url = new URL(appsScriptUrl);
      url.searchParams.set('action', 'folders');
      url.searchParams.set('folderId', parentFolderId);

      const response = await fetch(url.toString(), { signal: options?.signal });
      const data = (await response.json()) as AppsScriptFoldersResponse;

      if (!response.ok || data.error) {
        throw new Error(
          data.error ||
            `No se pudo leer la carpeta desde Apps Script (HTTP ${response.status}).`
        );
      }

      return {
        folders: data.folders ?? [],
        rootPhotoCount: data.rootPhotoCount ?? 0,
        source: 'google-drive',
        parentFolderName: data.parentFolderName,
      };
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        throw error;
      }
      const message =
        error instanceof Error
          ? error.message
          : 'Error inesperado al conectar con Google Apps Script.';
      return {
        folders: MOCK_FOLDERS,
        rootPhotoCount: 0,
        source: 'mock',
        error: message,
      };
    }
  }

  // Opción 2: Google Drive API v3 con API Key
  try {
    const safeParentId = parentFolderId.replace(/'/g, "\\'");
    const allFolders: DriveFileResponse[] = [];
    let pageToken: string | undefined;

    const parentNamePromise = fetchFolderName(parentFolderId, apiKey, options?.signal);
    const rootPreviewPromise = fetchFolderPreviewStats(
      parentFolderId,
      apiKey,
      options?.signal
    );

    do {
      const url = new URL(DRIVE_API_BASE);
      url.searchParams.set(
        'q',
        `'${safeParentId}' in parents and mimeType = '${FOLDER_MIME_TYPE}' and trashed = false`
      );
      url.searchParams.set('fields', 'nextPageToken,files(id,name,createdTime)');
      url.searchParams.set('orderBy', 'name');
      url.searchParams.set('pageSize', '100');
      url.searchParams.set('supportsAllDrives', 'true');
      url.searchParams.set('includeItemsFromAllDrives', 'true');
      url.searchParams.set('key', apiKey);
      if (pageToken) {
        url.searchParams.set('pageToken', pageToken);
      }

      const response = await fetch(url.toString(), { signal: options?.signal });
      const data = (await response.json()) as DriveListResponse;

      if (!response.ok || data.error) {
        throw new Error(
          data.error?.message ||
            `No se pudieron leer las carpetas de Google Drive (HTTP ${response.status}). Verifica que la carpeta sea pública.`
        );
      }

      if (data.files?.length) {
        allFolders.push(...data.files);
      }

      pageToken = data.nextPageToken;
    } while (pageToken && allFolders.length < 200);

    const [parentFolderName, rootStats] = await Promise.all([
      parentNamePromise,
      rootPreviewPromise,
    ]);

    const collator = new Intl.Collator('es', { numeric: true, sensitivity: 'base' });
    const sortedFolders = allFolders.sort((a, b) => collator.compare(a.name, b.name));

    const statsList = await Promise.all(
      sortedFolders.map((folder) =>
        fetchFolderPreviewStats(folder.id, apiKey, options?.signal)
      )
    );

    const enrichedFolders: DriveFolderItem[] = sortedFolders.map((folder, index) => ({
      id: folder.id,
      name: folder.name,
      createdTime: folder.createdTime,
      photoCount: statsList[index]?.count ?? 0,
      coverUrl: statsList[index]?.coverUrl,
      fallbackCoverUrl: statsList[index]?.fallbackCoverUrl,
      isMock: false,
    }));

    if (enrichedFolders.length > 0 && rootStats.count > 0) {
      enrichedFolders.unshift({
        id: parentFolderId,
        name: 'Fotos Principales',
        description: 'Imágenes ubicadas en la carpeta principal',
        photoCount: rootStats.count,
        coverUrl: rootStats.coverUrl,
        fallbackCoverUrl: rootStats.fallbackCoverUrl,
        isRootPhotos: true,
        isMock: false,
      });
    }

    return {
      folders: enrichedFolders,
      rootPhotoCount: rootStats.count,
      source: 'google-drive',
      parentFolderName,
    };
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }
    const message =
      error instanceof Error
        ? error.message
        : 'Error inesperado al leer las carpetas de Google Drive.';
    return {
      folders: MOCK_FOLDERS,
      rootPhotoCount: 0,
      source: 'mock',
      error: message,
    };
  }
}

/**
 * Obtiene todas las imágenes de una carpeta pública de Google Drive.
 * Prioridad:
 *  1. Google Apps Script (VITE_APPS_SCRIPT_URL) — NO requiere Google Cloud Console
 *  2. Google Drive API v3 (VITE_GOOGLE_DRIVE_API_KEY)
 *  3. Modo demostración
 */
export async function fetchGalleryPhotos(
  folderId: string,
  options?: { folderName?: string; forceMock?: boolean; signal?: AbortSignal }
): Promise<GalleryResult> {
  const appsScriptUrl = getAppsScriptUrl();
  const apiKey = getGoogleDriveApiKey();

  if (
    options?.forceMock ||
    (!appsScriptUrl && !apiKey) ||
    !folderId ||
    folderId.startsWith('demo-')
  ) {
    await new Promise((resolve) => setTimeout(resolve, 360));
    const mockFolder = getMockFolderById(folderId);
    return {
      photos: getMockPhotosByFolder(folderId),
      source: 'mock',
      folderName: mockFolder?.name ?? options?.folderName,
    };
  }

  // Opción 1: Google Apps Script (sin Google Cloud Console)
  if (appsScriptUrl) {
    try {
      const url = new URL(appsScriptUrl);
      url.searchParams.set('action', 'photos');
      url.searchParams.set('folderId', folderId);

      const response = await fetch(url.toString(), { signal: options?.signal });
      const data = (await response.json()) as AppsScriptPhotosResponse;

      if (!response.ok || data.error) {
        throw new Error(
          data.error ||
            `No se pudieron leer las fotos desde Apps Script (HTTP ${response.status}).`
        );
      }

      const folderName = data.folderName ?? options?.folderName;
      const photos = (data.photos ?? []).map((item) =>
        mapAppsScriptPhoto(item, { folderId, folderName })
      );

      return {
        photos,
        source: 'google-drive',
        folderName,
      };
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        throw error;
      }
      const message =
        error instanceof Error
          ? error.message
          : 'Error inesperado al conectar con Google Apps Script.';
      return {
        photos: getMockPhotosByFolder(folderId),
        source: 'mock',
        error: message,
      };
    }
  }

  // Opción 2: Google Drive API v3 con API Key
  try {
    const allFiles: DriveFileResponse[] = [];
    let pageToken: string | undefined;

    const folderNamePromise = options?.folderName
      ? Promise.resolve(options.folderName)
      : fetchFolderName(folderId, apiKey, options?.signal);

    const safeFolderId = folderId.replace(/'/g, "\\'");

    do {
      const url = new URL(DRIVE_API_BASE);
      url.searchParams.set(
        'q',
        `'${safeFolderId}' in parents and mimeType contains 'image/' and trashed = false`
      );
      url.searchParams.set(
        'fields',
        'nextPageToken,files(id,name,mimeType,size,thumbnailLink,createdTime,imageMediaMetadata(width,height,rotation))'
      );
      url.searchParams.set('orderBy', 'name');
      url.searchParams.set('pageSize', '100');
      url.searchParams.set('supportsAllDrives', 'true');
      url.searchParams.set('includeItemsFromAllDrives', 'true');
      url.searchParams.set('key', apiKey);
      if (pageToken) {
        url.searchParams.set('pageToken', pageToken);
      }

      const response = await fetch(url.toString(), { signal: options?.signal });
      const data = (await response.json()) as DriveListResponse;

      if (!response.ok || data.error) {
        throw new Error(
          data.error?.message ||
            `No se pudo leer la carpeta de Google Drive (HTTP ${response.status}). Verifica que sea pública.`
        );
      }

      if (data.files?.length) {
        allFiles.push(...data.files);
      }

      pageToken = data.nextPageToken;
    } while (pageToken && allFiles.length < 1000);

    const folderName = await folderNamePromise;

    const collator = new Intl.Collator('es', { numeric: true, sensitivity: 'base' });
    const photos = allFiles
      .map((file) => mapDriveFileToPhoto(file, { folderId, folderName }))
      .sort((a, b) => collator.compare(a.code, b.code));

    return {
      photos,
      source: 'google-drive',
      folderName,
    };
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }
    const message =
      error instanceof Error
        ? error.message
        : 'Error inesperado al conectar con Google Drive.';
    return {
      photos: getMockPhotosByFolder(folderId),
      source: 'mock',
      error: message,
    };
  }
}

/**
 * Dispara la descarga de una fotografía individual sin sacar al usuario de la galería.
 */
export function triggerSingleDownload(photo: PhotoItem): void {
  const link = document.createElement('a');
  link.href = photo.originalUrl;
  link.download = photo.fileName;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Genera y descarga un archivo .txt con la lista de códigos y enlaces directos
 * de descarga original de las fotos seleccionadas.
 */
export function downloadSelectionManifestTxt(params: {
  eventTitle: string;
  brandName: string;
  photos: PhotoItem[];
}): void {
  const { eventTitle, brandName, photos } = params;
  const lines = [
    `${brandName} — ${eventTitle}`,
    `Fotos seleccionadas (${photos.length})`,
    `Fecha: ${new Date().toLocaleDateString('es-VE')}`,
    '',
    'Códigos:',
    photos.map((p) => p.code).join(', '),
    '',
    'Enlaces de descarga en alta resolución:',
    ...photos.map(
      (p) =>
        `${p.code}${p.folderName ? ` [${p.folderName}]` : ''}${p.size ? ` (${p.size})` : ''}: ${p.originalUrl}`
    ),
  ];

  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  const objectUrl = URL.createObjectURL(blob);
  const safeName = eventTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = `seleccion-${safeName || 'fotoalbumdzp'}.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
}

/**
 * Construye el enlace de WhatsApp prellenado con el evento y los códigos seleccionados.
 */
export function buildWhatsAppSelectionUrl(params: {
  whatsappNumber: string;
  brandName: string;
  eventTitle: string;
  selectedCodes: string[];
}): string {
  const { whatsappNumber, brandName, eventTitle, selectedCodes } = params;
  const cleanPhone = whatsappNumber.replace(/\D/g, '');
  const codesText = selectedCodes.join(', ');
  const message = `Hola ${brandName}, mis fotos seleccionadas para imprimir de ${eventTitle} son: ${codesText}`;
  const encoded = encodeURIComponent(message);
  return cleanPhone
    ? `https://wa.me/${cleanPhone}?text=${encoded}`
    : `https://wa.me/?text=${encoded}`;
}
