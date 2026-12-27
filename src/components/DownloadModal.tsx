import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileArchive,
  FileText,
  Folder,
  Loader2,
  Square,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  buildZipFetchUrl,
  downloadSelectionManifestTxt,
  formatTotalSize,
  normalizeOriginalUrl,
} from '../services/googleDrive';
import type { PhotoItem } from '../types/gallery';

interface DownloadModalProps {
  isOpen: boolean;
  photos: PhotoItem[];
  eventTitle: string;
  brandName: string;
  onClose: () => void;
  onToast: (message: string, type?: 'info' | 'success' | 'error') => void;
}

type ZipStatus = 'idle' | 'fetching' | 'packing' | 'done' | 'error';

function safeSlug(text: string): string {
  return (
    text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || 'fotoalbumdzp'
  );
}

/**
 * Evita colisiones de nombre si dos carpetas distintas tienen el mismo archivo (ej. IMG_0001.JPG).
 */
function uniqueFileName(photo: PhotoItem, used: Set<string>): string {
  const folderPrefix = photo.folderName ? `${safeSlug(photo.folderName)}/` : '';
  const baseName = photo.fileName || `${photo.code}.JPG`;
  let candidate = `${folderPrefix}${baseName}`;

  if (!used.has(candidate)) {
    used.add(candidate);
    return candidate;
  }

  const dotIdx = baseName.lastIndexOf('.');
  const stem = dotIdx > 0 ? baseName.slice(0, dotIdx) : baseName;
  const ext = dotIdx > 0 ? baseName.slice(dotIdx) : '.JPG';

  let counter = 2;
  while (used.has(`${folderPrefix}${stem}-${counter}${ext}`)) {
    counter += 1;
  }
  candidate = `${folderPrefix}${stem}-${counter}${ext}`;
  used.add(candidate);
  return candidate;
}

export function DownloadModal({
  isOpen,
  photos,
  eventTitle,
  brandName,
  onClose,
  onToast,
}: DownloadModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const [zipStatus, setZipStatus] = useState<ZipStatus>('idle');
  const [downloadedIds, setDownloadedIds] = useState<string[]>([]);
  const [failedIds, setFailedIds] = useState<string[]>([]);
  const [completedCount, setCompletedCount] = useState(0);
  const [packPercent, setPackPercent] = useState(0);

  const totalSize = formatTotalSize(photos);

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

  // Cancela descargas en curso si el usuario cierra el modal
  useEffect(() => {
    if (!isOpen) {
      abortRef.current?.abort();
      abortRef.current = null;
      setZipStatus('idle');
      setCompletedCount(0);
      setPackPercent(0);
    }
  }, [isOpen]);

  const markDownloaded = (id: string) => {
    setDownloadedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setFailedIds((prev) => prev.filter((item) => item !== id));
  };

  const handleDownloadZip = async () => {
    if (photos.length === 0) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setZipStatus('fetching');
    setCompletedCount(0);
    setPackPercent(0);
    setFailedIds([]);

    try {
      const { default: JSZip } = await import('jszip');
      const zip = new JSZip();
      const usedNames = new Set<string>();
      const failed: string[] = [];
      let addedCount = 0;
      let finishedCount = 0;

      // Cola con concurrencia controlada (2 descargas simultáneas)
      // para máxima velocidad sin saturar conexiones móviles.
      const queue = [...photos];
      const concurrency = Math.min(2, queue.length);

      const worker = async () => {
        while (queue.length > 0 && !controller.signal.aborted) {
          const photo = queue.shift();
          if (!photo) break;

          const zipFetchUrl = buildZipFetchUrl(photo);

          try {
            const response = await fetch(zipFetchUrl, {
              signal: controller.signal,
              mode: 'cors',
              referrerPolicy: 'no-referrer',
            });

            if (!response.ok) {
              throw new Error(`HTTP ${response.status}`);
            }

            const blob = await response.blob();
            // Verifica que Drive no devolvió una página HTML de advertencia/login
            if (blob.type.includes('text/html')) {
              throw new Error('Drive devolvió HTML en lugar de imagen');
            }

            const entryName = uniqueFileName(photo, usedNames);
            zip.file(entryName, blob);
            addedCount += 1;
            markDownloaded(photo.id);
          } catch (err) {
            if (err instanceof DOMException && err.name === 'AbortError') {
              return;
            }
            failed.push(photo.id);
            setFailedIds((prev) => (prev.includes(photo.id) ? prev : [...prev, photo.id]));
          } finally {
            finishedCount += 1;
            if (!controller.signal.aborted) {
              setCompletedCount(finishedCount);
            }
          }
        }
      };

      await Promise.all(Array.from({ length: concurrency }, () => worker()));

      if (controller.signal.aborted) {
        setZipStatus('idle');
        onToast('Descarga .ZIP cancelada', 'info');
        return;
      }

      if (addedCount === 0) {
        setZipStatus('error');
        onToast(
          'No se pudieron empaquetar las fotos. Usa los botones individuales "Bajar".',
          'error'
        );
        return;
      }

      setZipStatus('packing');
      const zipBlob = await zip.generateAsync(
        {
          type: 'blob',
          // STORE: las fotos JPG/PNG ya vienen comprimidas, así es instantáneo y sin pérdida
          compression: 'STORE',
        },
        (metadata) => {
          setPackPercent(Math.round(metadata.percent));
        }
      );

      if (controller.signal.aborted) {
        setZipStatus('idle');
        return;
      }

      const objectUrl = URL.createObjectURL(zipBlob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = `${safeSlug(brandName)}-${safeSlug(eventTitle)}-${addedCount}-fotos.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 10000);

      setZipStatus('done');
      if (failed.length > 0) {
        onToast(
          `.ZIP listo con ${addedCount} fotos (${failed.length} requieren descarga individual)`,
          'info'
        );
      } else {
        onToast(
          `.ZIP descargado con las ${addedCount} fotos en alta calidad`,
          'success'
        );
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setZipStatus('idle');
        return;
      }
      setZipStatus('error');
      onToast(
        'Error al crear el archivo .ZIP. Prueba con los botones individuales.',
        'error'
      );
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
    }
  };

  const handleStop = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setZipStatus('idle');
  };

  const handleExportTxt = () => {
    downloadSelectionManifestTxt({
      eventTitle,
      brandName,
      photos: photos.map((p) => ({ ...p, originalUrl: normalizeOriginalUrl(p) })),
    });
    onToast('Lista de códigos y enlaces descargada (.txt)', 'success');
  };

  const isWorking = zipStatus === 'fetching' || zipStatus === 'packing';
  const progressPercent =
    zipStatus === 'packing'
      ? Math.max(packPercent, 10)
      : photos.length > 0
        ? Math.round((completedCount / photos.length) * 100)
        : 0;

  return (
    <dialog
      ref={dialogRef}
      aria-label="Descargar fotografías seleccionadas"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClose={onClose}
      className="lightbox-dialog"
    >
      {isOpen && (
        <div
          className="flex h-[100dvh] w-screen items-end justify-center p-0 sm:items-center sm:p-6"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <div className="flex max-h-[88dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl border border-[#2B2B28] bg-[#121211] shadow-[0_24px_80px_rgba(0,0,0,0.85)] sm:rounded-3xl">
            {/* Encabezado */}
            <div className="flex items-start justify-between gap-4 border-b border-[#222220] px-5 py-4 sm:px-6">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-[#F5F5F4]">
                  Descargar seleccionadas
                </h2>
                <p className="mt-0.5 text-xs text-[#A3A39E]">
                  {photos.length} {photos.length === 1 ? 'foto' : 'fotos'} en resolución original
                  {totalSize ? ` · ${totalSize} aprox.` : ''}
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar ventana de descargas"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#2B2B28] bg-[#1A1A18] text-[#C4C4BC] transition-colors hover:border-[#D4AF6A]/60 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Panel principal de descarga en un solo archivo .ZIP */}
            <div className="border-b border-[#222220] bg-[#161614] px-5 py-4 sm:px-6">
              <p className="text-xs leading-relaxed text-[#9A9A95]">
                Empaquetamos todas tus fotos en máxima calidad dentro de un único archivo{' '}
                <strong className="font-medium text-[#E3C891]">.ZIP</strong> para que
                descarguen sin bloqueos en PC o celular.
              </p>

              {/* Progreso en vivo */}
              {isWorking && (
                <div className="mt-3">
                  <div className="mb-1.5 flex items-center justify-between font-mono text-[11px] text-[#E3C891]">
                    <span className="inline-flex items-center gap-1.5">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>
                        {zipStatus === 'packing'
                          ? `Creando archivo .ZIP (${packPercent}%)...`
                          : `Descargando ${completedCount} de ${photos.length} fotos...`}
                      </span>
                    </span>
                    <span className="tabular-nums">{progressPercent}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#242422]">
                    <div
                      className="h-full rounded-full bg-[#D4AF6A] transition-all duration-300"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>
              )}

              {zipStatus === 'done' && (
                <p className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>
                    Archivo .ZIP generado correctamente. Revisa tu carpeta de descargas.
                  </span>
                </p>
              )}

              {zipStatus === 'error' && (
                <p className="mt-3 flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>
                    No se pudo armar el .ZIP automáticamente. Puedes bajarlas una por una
                    debajo.
                  </span>
                </p>
              )}

              <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                {isWorking ? (
                  <button
                    type="button"
                    onClick={handleStop}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-red-500/40 bg-red-500/15 px-5 py-2.5 text-xs font-semibold text-red-200 transition-colors hover:bg-red-500/25 sm:text-sm"
                  >
                    <Square className="h-3.5 w-3.5 fill-current" />
                    <span>Cancelar</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleDownloadZip}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#F5F5F4] px-5 py-2.5 text-xs font-semibold text-[#0A0A0A] transition-all hover:bg-[#D4AF6A] active:scale-[0.98] sm:text-sm"
                  >
                    <FileArchive className="h-4 w-4" strokeWidth={2.2} />
                    <span>
                      {zipStatus === 'done'
                        ? `Descargar .ZIP de nuevo (${photos.length})`
                        : `Descargar todas en .ZIP (${photos.length})`}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleExportTxt}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#30302D] bg-[#1D1D1B] px-4 py-2.5 text-xs font-medium text-[#E5E5E0] transition-colors hover:border-[#D4AF6A]/60 hover:text-white sm:text-sm"
                >
                  <FileText className="h-4 w-4 text-[#D4AF6A]" />
                  <span>Lista (.txt)</span>
                </button>
              </div>
            </div>

            {/* Lista individual por si el usuario prefiere bajar una foto puntual */}
            <ul className="flex-1 divide-y divide-[#1E1E1C] overflow-y-auto px-5 py-2 sm:px-6">
              {photos.map((photo) => {
                const triggered = downloadedIds.includes(photo.id);
                const failed = failedIds.includes(photo.id);
                const directUrl = normalizeOriginalUrl(photo);

                return (
                  <li
                    key={photo.id}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <img
                        src={photo.thumbnailUrl}
                        alt={photo.alt}
                        loading="lazy"
                        className="h-12 w-12 shrink-0 rounded-lg border border-[#242422] object-cover object-top"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate font-mono text-xs font-medium text-[#F5F5F4] sm:text-sm">
                            {photo.code}
                          </span>
                          {triggered && (
                            <CheckCircle2
                              aria-label="Incluida en el ZIP o descargada"
                              className="h-3.5 w-3.5 shrink-0 text-emerald-400"
                            />
                          )}
                          {failed && (
                            <AlertCircle
                              aria-label="Error al incluir en el ZIP"
                              className="h-3.5 w-3.5 shrink-0 text-amber-400"
                            />
                          )}
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#8C8C86]">
                          {photo.folderName && (
                            <span className="inline-flex items-center gap-1 truncate">
                              <Folder className="h-3 w-3 text-[#D4AF6A]/70" />
                              <span className="truncate">{photo.folderName}</span>
                            </span>
                          )}
                          {photo.size && (
                            <span className="font-mono text-[#D4AF6A]/90">
                              {photo.size}
                            </span>
                          )}
                          {failed && (
                            <span className="text-amber-300">Usar botón Bajar</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <a
                      href={directUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      download={photo.fileName}
                      onClick={() => markDownloaded(photo.id)}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                        failed
                          ? 'border-amber-500/50 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
                          : triggered
                            ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
                            : 'border-[#2E2E2B] bg-[#1A1A18] text-[#F5F5F4] hover:border-[#D4AF6A]/60 hover:text-[#E3C891]'
                      }`}
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>{triggered ? 'Otra vez' : 'Bajar'}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}
    </dialog>
  );
}
