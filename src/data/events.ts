import type { DriveFolderItem, EventConfig, PhotoItem } from '../types/gallery';

const envBrand = import.meta.env.VITE_BRAND_NAME?.trim();
const envWhatsapp = import.meta.env.VITE_WHATSAPP_NUMBER?.trim();
const envDefaultFolder = import.meta.env.VITE_GOOGLE_DRIVE_FOLDER_ID?.trim();
const envDefaultTitle = import.meta.env.VITE_DEFAULT_EVENT_TITLE?.trim();
const envDefaultDate = import.meta.env.VITE_DEFAULT_EVENT_DATE?.trim();

export const BRAND_CONFIG = {
  name: envBrand || 'FotoAlbumDzp',
  whatsappNumber: (envWhatsapp || '584120000000').replace(/\D/g, ''),
  tagline: 'Entrega Digital en Alta Resolución',
};

/**
 * Catálogo de eventos configurados.
 * Para publicar un nuevo evento sin tocar componentes:
 *   1. Agrega un objeto aquí con su `folderId` público de Google Drive, O
 *   2. Configura `VITE_GOOGLE_DRIVE_FOLDER_ID` en Vercel / `.env`, O
 *   3. Comparte directamente la URL con `?root=ID_DE_CARPETA` o `?folder=ID_DE_CARPETA`.
 */
export const EVENTS_CATALOG: EventConfig[] = [
  {
    id: 'graduacion-upel-upata-2026',
    folderId: envDefaultFolder || 'demo-graduacion-upel-upata-2026',
    title: envDefaultTitle || 'Graduación UPEL UPATA 2026',
    subtitle: 'Acto Académico y Sesión de Retratos',
    date: envDefaultDate || '18 de Julio de 2026',
    location: 'Ciudad Bolívar, Venezuela',
    brandName: BRAND_CONFIG.name,
    whatsappNumber: BRAND_CONFIG.whatsappNumber,
  },
];

export const DEFAULT_EVENT: EventConfig = EVENTS_CATALOG[0];

/**
 * Busca un evento en el catálogo por su folderId.
 */
export function findEventByFolderId(folderId: string): EventConfig | undefined {
  return EVENTS_CATALOG.find((event) => event.folderId === folderId);
}

/**
 * Datos de prueba (Mock Data): 12 fotografías de alta calidad de Unsplash
 * organizadas en 5 carpetas de ejemplo (IMG_1001 a IMG_1012). Se cargan
 * automáticamente cuando VITE_GOOGLE_DRIVE_API_KEY no está definida.
 */
interface MockPhotoSeed {
  id: string;
  code: string;
  unsplashId: string;
  width: number;
  height: number;
  size: string;
  sizeBytes: number;
  alt: string;
  folderId: string;
  folderName: string;
}

const MOCK_PHOTO_SEEDS: MockPhotoSeed[] = [
  {
    id: 'mock-1001',
    code: 'IMG_1001',
    unsplashId: 'photo-1511632765486-a01980e01a18',
    width: 1200,
    height: 800,
    size: '4.6 MB',
    sizeBytes: 4823450,
    alt: 'Graduados y amigos celebrando juntos al aire libre al atardecer',
    folderId: 'demo-titulo',
    folderName: 'TITULO',
  },
  {
    id: 'mock-1002',
    code: 'IMG_1002',
    unsplashId: 'photo-1541339907198-e08756dedf3f',
    width: 1200,
    height: 1500,
    size: '5.2 MB',
    sizeBytes: 5452595,
    alt: 'Retrato editorial de ceremonia universitaria al aire libre',
    folderId: 'demo-titulo',
    folderName: 'TITULO',
  },
  {
    id: 'mock-1003',
    code: 'IMG_1003',
    unsplashId: 'photo-1627556704290-2b1f5853ff78',
    width: 1200,
    height: 1600,
    size: '5.8 MB',
    sizeBytes: 6081740,
    alt: 'Detalle de birrete y diploma en luz cálida',
    folderId: 'demo-titulo',
    folderName: 'TITULO',
  },
  {
    id: 'mock-1004',
    code: 'IMG_1004',
    unsplashId: 'photo-1519741497674-611481863552',
    width: 1200,
    height: 800,
    size: '4.1 MB',
    sizeBytes: 4299161,
    alt: 'Brindis y celebración elegante durante la recepción',
    folderId: 'demo-misa',
    folderName: 'MISA',
  },
  {
    id: 'mock-1005',
    code: 'IMG_1005',
    unsplashId: 'photo-1523580846011-d3a5bc25702b',
    width: 1200,
    height: 900,
    size: '4.9 MB',
    sizeBytes: 5138022,
    alt: 'Estudiantes celebrando el cierre de etapa académica',
    folderId: 'demo-firma',
    folderName: 'FIRMA',
  },
  {
    id: 'mock-1006',
    code: 'IMG_1006',
    unsplashId: 'photo-1511578314322-379afb476865',
    width: 1200,
    height: 800,
    size: '4.4 MB',
    sizeBytes: 4613734,
    alt: 'Salón iluminado preparado para el evento de gala',
    folderId: 'demo-auditorio',
    folderName: 'AUDITORIO',
  },
  {
    id: 'mock-1007',
    code: 'IMG_1007',
    unsplashId: 'photo-1517457373958-b7bdd4587205',
    width: 1200,
    height: 1500,
    size: '5.5 MB',
    sizeBytes: 5767168,
    alt: 'Invitados compartiendo sonrisas durante el brindis',
    folderId: 'demo-familiares',
    folderName: 'FAMILIARES',
  },
  {
    id: 'mock-1008',
    code: 'IMG_1008',
    unsplashId: 'photo-1529156069898-49953e39b3ac',
    width: 1200,
    height: 800,
    size: '4.7 MB',
    sizeBytes: 4928307,
    alt: 'Grupo de amigos celebrando juntos al atardecer',
    folderId: 'demo-familiares',
    folderName: 'FAMILIARES',
  },
  {
    id: 'mock-1009',
    code: 'IMG_1009',
    unsplashId: 'photo-1507537297725-24a1c029d3ca',
    width: 1200,
    height: 1600,
    size: '6.1 MB',
    sizeBytes: 6396313,
    alt: 'Retrato formal con iluminación natural suave',
    folderId: 'demo-firma',
    folderName: 'FIRMA',
  },
  {
    id: 'mock-1010',
    code: 'IMG_1010',
    unsplashId: 'photo-1492684223066-81342ee5ff30',
    width: 1200,
    height: 800,
    size: '5.3 MB',
    sizeBytes: 5557452,
    alt: 'Ambiente festivo con confeti dorado y luces nocturnas',
    folderId: 'demo-auditorio',
    folderName: 'AUDITORIO',
  },
  {
    id: 'mock-1011',
    code: 'IMG_1011',
    unsplashId: 'photo-1523240795612-9a054b0db644',
    width: 1200,
    height: 900,
    size: '4.8 MB',
    sizeBytes: 5033164,
    alt: 'Momento grupal de compañerismo y alegría',
    folderId: 'demo-familiares',
    folderName: 'FAMILIARES',
  },
  {
    id: 'mock-1012',
    code: 'IMG_1012',
    unsplashId: 'photo-1501281668745-f7f57925c3b4',
    width: 1200,
    height: 1500,
    size: '5.9 MB',
    sizeBytes: 6186598,
    alt: 'Cierre de gala bajo luces cálidas en escenario principal',
    folderId: 'demo-misa',
    folderName: 'MISA',
  },
];

export const MOCK_PHOTOS: PhotoItem[] = MOCK_PHOTO_SEEDS.map((seed) => {
  const baseUrl = `https://images.unsplash.com/${seed.unsplashId}`;
  return {
    id: seed.id,
    code: seed.code,
    fileName: `${seed.code}.JPG`,
    thumbnailUrl: `${baseUrl}?auto=format&fit=crop&w=800&q=78`,
    previewUrl: `${baseUrl}?auto=format&fit=crop&w=1600&q=85`,
    originalUrl: `${baseUrl}?auto=format&fit=crop&w=2400&q=95&dl=${seed.code}.jpg`,
    size: seed.size,
    sizeBytes: seed.sizeBytes,
    mimeType: 'image/jpeg',
    width: seed.width,
    height: seed.height,
    folderId: seed.folderId,
    folderName: seed.folderName,
    alt: seed.alt,
    isMock: true,
  };
});

export const MOCK_FOLDERS: DriveFolderItem[] = [
  {
    id: 'demo-titulo',
    name: 'TITULO',
    description: 'Entrega de títulos, birretes y momentos en el podio',
    photoCount: 3,
    coverUrl: MOCK_PHOTOS.find((p) => p.id === 'mock-1001')?.thumbnailUrl,
    isMock: true,
  },
  {
    id: 'demo-misa',
    name: 'MISA',
    description: 'Misa de acción de gracias y momentos especiales de la ceremonia',
    photoCount: 2,
    coverUrl: MOCK_PHOTOS.find((p) => p.id === 'mock-1004')?.thumbnailUrl,
    isMock: true,
  },
  {
    id: 'demo-firma',
    name: 'FIRMA',
    description: 'Firma del acta y retratos oficiales de grado',
    photoCount: 2,
    coverUrl: MOCK_PHOTOS.find((p) => p.id === 'mock-1005')?.thumbnailUrl,
    isMock: true,
  },
  {
    id: 'demo-familiares',
    name: 'FAMILIARES',
    description: 'Abrazos, sonrisas y fotos grupales con seres queridos',
    photoCount: 3,
    coverUrl: MOCK_PHOTOS.find((p) => p.id === 'mock-1008')?.thumbnailUrl,
    isMock: true,
  },
  {
    id: 'demo-auditorio',
    name: 'AUDITORIO',
    description: 'Acto central, escenario principal y cierre en el auditorio',
    photoCount: 2,
    coverUrl: MOCK_PHOTOS.find((p) => p.id === 'mock-1010')?.thumbnailUrl,
    isMock: true,
  },
];

export function getMockPhotosByFolder(folderId: string): PhotoItem[] {
  if (!folderId || folderId.startsWith('demo-graduacion') || folderId === 'demo-all') {
    return MOCK_PHOTOS;
  }
  const matched = MOCK_PHOTOS.filter((photo) => photo.folderId === folderId);
  return matched.length > 0 ? matched : MOCK_PHOTOS;
}

export function getMockFolderById(folderId: string): DriveFolderItem | undefined {
  return MOCK_FOLDERS.find((folder) => folder.id === folderId);
}
