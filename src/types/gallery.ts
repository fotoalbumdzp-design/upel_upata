/// <reference types="vite/client" />

export interface PhotoItem {
  id: string;
  /** Código corto estilo cámara mostrado al cliente (ej. IMG_1024) */
  code: string;
  /** Nombre completo del archivo original (ej. IMG_1024.JPG) */
  fileName: string;
  /** Miniatura optimizada para carga rápida en móvil (=w800) */
  thumbnailUrl: string;
  /** Miniatura de respaldo en caso de fallo de thumbnailLink */
  fallbackThumbnailUrl?: string;
  /** Vista media-alta para el visor Lightbox (=w1600) */
  previewUrl: string;
  /** Descarga directa del archivo original en máxima resolución sin compresión */
  originalUrl: string;
  /** Peso legible del archivo (ej. "4.8 MB") */
  size?: string;
  /** Peso en bytes devuelto por la API de Google Drive */
  sizeBytes?: number;
  /** Tipo MIME (ej. "image/jpeg") */
  mimeType?: string;
  /** Dimensiones originales para evitar saltos de layout (CLS) */
  width?: number;
  height?: number;
  /** Fecha de creación en formato ISO */
  createdTime?: string;
  /** ID de la carpeta de origen */
  folderId?: string;
  /** Nombre legible de la carpeta de origen */
  folderName?: string;
  /** Descripción accesible */
  alt: string;
  /** Indica si proviene de datos de demostración */
  isMock?: boolean;
}

export interface DriveFolderItem {
  id: string;
  name: string;
  description?: string;
  photoCount?: number;
  coverUrl?: string;
  fallbackCoverUrl?: string;
  createdTime?: string;
  /** Indica la carpeta virtual para imágenes ubicadas directamente en la raíz */
  isRootPhotos?: boolean;
  isMock?: boolean;
}

export interface EventConfig {
  id: string;
  folderId: string;
  title: string;
  subtitle?: string;
  date: string;
  location?: string;
  brandName: string;
  whatsappNumber: string;
  coverUrl?: string;
}

export type GallerySource = 'google-drive' | 'mock';

export interface GalleryResult {
  photos: PhotoItem[];
  source: GallerySource;
  folderName?: string;
  error?: string;
}

export interface FoldersResult {
  folders: DriveFolderItem[];
  rootPhotoCount: number;
  source: GallerySource;
  parentFolderName?: string;
  error?: string;
}

export type FilterMode = 'all' | 'favorites';

export interface ToastMessage {
  id: string;
  message: string;
  type: 'info' | 'success' | 'error';
}
