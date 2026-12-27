# FotoAlbumDzp — Galería Fotográfica (Google Drive + Vercel)

Aplicación web moderna, minimalista y Mobile-First para la entrega profesional de galerías fotográficas de eventos y sesiones (**Graduación UPEL UPATA 2026**). Organiza los álbumes automáticamente por **carpetas de Google Drive**, carga miniaturas ligeras (`=w800`) bajo demanda y permite descargar las fotos originales o la selección completa en máxima resolución.

---

## Características principales

- **Página por carpetas de Google Drive**: detecta automáticamente las subcarpetas del evento (`Acto Académico`, `Retratos Oficiales`, etc.), muestra sus portadas y conteo de fotos, y permite compartir enlaces directos con `?folder=ID_DE_CARPETA` o `?root=ID_EVENTO`.
- **Carga ultrarrápida**: diseño tipo *Masonry* responsivo (2 columnas en móvil, 3 en tablet, 4 en escritorio) con miniaturas ligeras y *skeleton loaders*.
- **Selector de favoritas entre carpetas**: guardado automático en `localStorage` para todo el evento (las fotos marcadas en distintos álbumes se acumulan en una sola selección), filtro rápido `Todas` | `Favoritas (N)` y buscador por código (`IMG_1004`).
- **Descarga de seleccionadas**: botón **Descargar** en la barra flotante que abre un panel con descarga automática secuencial, progreso en tiempo real, botones individuales por foto (ideal en móvil) y exportación de lista `.txt` con enlaces directos.
- **Envío por WhatsApp y copia de códigos**: barra flotante inferior con mensaje prellenado hacia WhatsApp y botón para copiar la lista exacta de códigos seleccionados.
- **Visor a pantalla completa (Lightbox)**: navegación con flechas, teclado (`←` / `→` / `Esc` / `F`) y gestos *swipe* en móvil, con botón **Descargar en Alta Calidad** y peso del archivo.
- **Modo demostración automático**: si no se configura `VITE_GOOGLE_DRIVE_API_KEY`, carga automáticamente 5 carpetas y 12 fotos de ejemplo (`IMG_1001` a `IMG_1012`) de Unsplash.

---

## Desarrollo local

```bash
npm install
npm run dev
```

Para compilar para producción:

```bash
npm run build
npm run preview
```

---

## 1. Cómo obtener y configurar la API Key gratuita de Google Drive

1. Entra a [Google Cloud Console](https://console.cloud.google.com/) e inicia sesión con tu cuenta de Google.
2. Crea un proyecto nuevo (por ejemplo: `FotoAlbumDzp-Galerias`).
3. En el menú lateral ve a **APIs y servicios → Biblioteca**, busca **Google Drive API** y haz clic en **Habilitar**.
4. Ve a **APIs y servicios → Credenciales → Crear credenciales → Clave de API**.
5. *(Recomendado por seguridad)* Haz clic en **Editar clave de API**:
   - En **Restricciones de aplicaciones**, selecciona **Sitios web (HTTP referrers)** y agrega tu dominio de Vercel (ej. `https://tu-proyecto.vercel.app/*`) y `http://localhost:5173/*` para pruebas locales.
   - En **Restricciones de API**, elige **Restringir clave** y selecciona únicamente **Google Drive API**.
6. Copia la clave generada (`AIzaSy...`).
7. Crea un archivo `.env` en la raíz del proyecto (puedes copiar `.env.example`) y pega tus datos:
   ```env
   VITE_GOOGLE_DRIVE_API_KEY=AIzaSy_TU_CLAVE_AQUI
   VITE_GOOGLE_DRIVE_FOLDER_ID=ID_DE_LA_CARPETA_PRINCIPAL_DE_DRIVE
   VITE_WHATSAPP_NUMBER=584121234567
   VITE_DEFAULT_EVENT_TITLE=Graduación UPEL UPATA 2026
   VITE_DEFAULT_EVENT_DATE=18 de Julio de 2026
   ```
8. Reinicia `npm run dev` para que Vite tome la nueva configuración.

> **Importante:** La carpeta principal del evento (y sus subcarpetas) deben tener el permiso **"Cualquier persona con el enlace → Lector"** para que la API pública pueda listarlas y permitir la descarga sin pedir inicio de sesión.

---

## 2. Variables de entorno en Vercel

Al importar tu repositorio en [Vercel](https://vercel.com/) (framework detectado automáticamente: **Vite**), agrega estas variables en **Settings → Environment Variables**:

| Variable | Obligatoria | Descripción | Ejemplo |
| :--- | :---: | :--- | :--- |
| `VITE_GOOGLE_DRIVE_API_KEY` | Sí (para Drive) | Clave pública de Google Drive API v3 | `AIzaSy...` |
| `VITE_GOOGLE_DRIVE_FOLDER_ID` | Opcional | ID de la carpeta raíz del evento | `1AbCdEfGhIjKlMnOp...` |
| `VITE_WHATSAPP_NUMBER` | Sí | Número de WhatsApp con código de país (sin `+` ni espacios) | `584121234567` |
| `VITE_BRAND_NAME` | Opcional | Nombre comercial mostrado en la cabecera | `FotoAlbumDzp` |
| `VITE_DEFAULT_EVENT_TITLE` | Opcional | Título del evento por defecto | `Graduación UPEL UPATA 2026` |
| `VITE_DEFAULT_EVENT_DATE` | Opcional | Fecha mostrada en el encabezado | `18 de Julio de 2026` |

El archivo `.env` está en `.gitignore` para evitar subir tu clave al repositorio.

---

## 3. Cómo organizar y compartir carpetas de Drive

El ID de la carpeta es la parte final de su enlace en Google Drive:

```text
https://drive.google.com/drive/folders/1AbCdEfGhIjKlMnOpQrStUvWxYz
                                       └──────────── ID ───────────┘
```

- **Evento completo con subcarpetas:** sube una carpeta principal (ej. `Graduación UPEL UPATA 2026`) y dentro crea subcarpetas (`TITULO`, `MISA`, `FIRMA`, `FAMILIARES`, `AUDITORIO`, etc.). Comparte la URL base o `https://tu-galeria.vercel.app/?root=ID_CARPETA_PRINCIPAL`.
- **Un álbum específico:** comparte directamente `https://tu-galeria.vercel.app/?folder=ID_DE_SUBCARPETA`.
- **Carpeta plana (sin subcarpetas):** si la carpeta solo contiene imágenes sueltas, la app abre directamente la galería fotográfica.

---

## Estructura del proyecto

```text
src/
├── components/
│   ├── Header.tsx          # Hero editorial, breadcrumbs, filtros y buscador
│   ├── FoldersGrid.tsx     # Página de carpetas/álbumes de Google Drive
│   ├── GalleryGrid.tsx     # Cuadrícula Masonry lazy-load con skeleton loaders
│   ├── LightboxModal.tsx   # Visor <dialog> con swipe, teclado y descarga original
│   ├── DownloadModal.tsx   # Panel de descarga de favoritas + exportación .txt
│   ├── FavoritesBar.tsx    # Barra flotante con Descargar, Copiar y WhatsApp
│   └── ToastContainer.tsx  # Notificaciones toast animadas
├── data/
│   └── events.ts           # Graduación UPEL UPATA 2026 + 5 carpetas y 12 fotos demo
├── hooks/
│   ├── useFavorites.ts     # Persistencia en localStorage compartida por evento
│   └── useToast.ts         # Gestión de notificaciones toast
├── services/
│   └── googleDrive.ts      # Cliente Google Drive API v3 (carpetas + fotos + descargas)
└── types/
    └── gallery.ts          # Tipos TypeScript del dominio
```
