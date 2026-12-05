import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { CircleAlert, CircleCheck, X } from 'lucide-react';
import { createId } from '../../lib/utils';
import { ToastContext, type ToastApi } from './toast-context';

type ToastTone = 'success' | 'error';

interface ToastItem {
  id: string;
  tone: ToastTone;
  message: string;
}

const DISMISS_AFTER_MS = 4500;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const push = useCallback(
    (tone: ToastTone, message: string) => {
      const id = createId('toast');
      setItems((prev) => [...prev.slice(-2), { id, tone, message }]);
      window.setTimeout(() => dismiss(id), DISMISS_AFTER_MS);
    },
    [dismiss],
  );

  const api = useMemo<ToastApi>(
    () => ({
      success: (message) => push('success', message),
      error: (message) => push('error', message),
    }),
    [push],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="pointer-events-none fixed inset-x-4 bottom-20 z-50 flex flex-col items-center gap-2 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:items-end">
        {items.map((item) => (
          <div
            key={item.id}
            role="status"
            className="animate-fade-up pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border border-neutral-200 bg-white px-4 py-3 shadow-lg shadow-neutral-900/5 sm:w-80"
          >
            {item.tone === 'error' ? (
              <CircleAlert className="mt-0.5 size-4 shrink-0 text-rose-500" />
            ) : (
              <CircleCheck className="mt-0.5 size-4 shrink-0 text-sky-500" />
            )}
            <p className="flex-1 text-sm text-neutral-700">{item.message}</p>
            <button
              type="button"
              onClick={() => dismiss(item.id)}
              className="text-neutral-400 transition hover:text-neutral-700"
              aria-label="Tutup"
            >
              <X className="size-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
