import { AlertCircle, CheckCircle2, Heart, X } from 'lucide-react';
import type { ToastMessage } from '../types/gallery';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed left-1/2 top-4 z-50 flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 flex-col items-center gap-2 sm:left-auto sm:right-5 sm:top-5 sm:translate-x-0 sm:items-end"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className={`animate-toast-in pointer-events-auto flex w-auto max-w-full items-center gap-2.5 rounded-full border px-4 py-2.5 text-xs font-medium shadow-2xl backdrop-blur-xl sm:text-sm ${
            toast.type === 'success'
              ? 'border-[#D4AF6A]/45 bg-[#161614]/95 text-[#F5F5F4]'
              : toast.type === 'error'
                ? 'border-red-500/40 bg-[#1B1212]/95 text-red-200'
                : 'border-[#2E2E2B] bg-[#161616]/95 text-[#E5E5E0]'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#D4AF6A]" />
          ) : toast.type === 'error' ? (
            <AlertCircle className="h-4 w-4 shrink-0 text-red-400" />
          ) : (
            <Heart className="h-4 w-4 shrink-0 text-[#9A9A95]" />
          )}

          <span className="truncate">{toast.message}</span>

          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            aria-label="Cerrar notificación"
            className="ml-1 rounded-full p-0.5 text-[#8C8C86] transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
