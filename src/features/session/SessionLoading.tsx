import { LoaderCircle, X } from 'lucide-react';
import { OceanSurfaceBg } from '../../components/ui/OceanSurfaceBg';

interface SessionLoadingProps {
  input: string;
  onCancel?: () => void;
}

export function SessionLoading({ input, onCancel }: SessionLoadingProps) {
  return (
    <div className="relative h-full overflow-hidden">
      <OceanSurfaceBg />
      <div className="relative z-10 h-full overflow-y-auto">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 md:px-10 md:py-10">
          <div className="flex items-center justify-between gap-3">
            <div className="glass-pill inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold text-sky-700">
              <LoaderCircle className="size-3.5 animate-spin text-sky-500" />
              Menyusun materi untukmu...
            </div>
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-neutral-600 transition hover:text-[#111111]"
              >
                <X className="size-3.5" />
                Batal
              </button>
            )}
          </div>

          <p className="mt-4 line-clamp-2 text-xl font-semibold tracking-tight text-[#111111] sm:text-2xl">{input}</p>

          <div className="mt-7 animate-pulse grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="glass-card space-y-3 rounded-[26px] p-6 lg:col-span-7">
              <div className="h-4 w-32 rounded-full bg-sky-100" />
              <div className="h-4 w-11/12 rounded bg-neutral-200/70" />
              <div className="h-3 w-full rounded bg-neutral-100" />
              <div className="h-3 w-5/6 rounded bg-neutral-100" />
            </div>
            <div className="glass-card-sky space-y-3 rounded-[26px] p-6 lg:col-span-5">
              <div className="h-4 w-28 rounded-full bg-white/80" />
              <div className="h-3 w-full rounded bg-sky-100/80" />
              <div className="h-3 w-4/5 rounded bg-sky-100/80" />
            </div>
            <div className="glass-card space-y-3 rounded-[24px] p-6 lg:col-span-6">
              <div className="h-4 w-36 rounded bg-neutral-200/70" />
              <div className="h-3 w-full rounded bg-neutral-100" />
              <div className="h-3 w-10/12 rounded bg-neutral-100" />
            </div>
            <div className="glass-card space-y-3 rounded-[24px] p-6 lg:col-span-6">
              <div className="h-4 w-36 rounded bg-neutral-200/70" />
              <div className="h-3 w-full rounded bg-neutral-100" />
              <div className="h-3 w-9/12 rounded bg-neutral-100" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
