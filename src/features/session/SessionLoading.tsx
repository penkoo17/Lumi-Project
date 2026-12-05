import { LoaderCircle } from 'lucide-react';
import { OceanSurfaceBg } from '../../components/ui/OceanSurfaceBg';

const SKELETON_BLOCKS = 4;

export function SessionLoading({ input }: { input: string }) {
  return (
    <div className="relative h-full overflow-hidden">
      <OceanSurfaceBg />
      <div className="relative z-10 h-full overflow-y-auto">
        <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 md:px-10 md:py-12">
          <div className="flex items-center gap-2 text-sm text-sky-700">
            <LoaderCircle className="size-4 animate-spin text-sky-500" />
            Menyusun materi...
          </div>
          <p className="mt-3 line-clamp-2 text-xl font-semibold tracking-tight text-slate-900">{input}</p>

          <div className="mt-10 animate-pulse space-y-6">
            {Array.from({ length: SKELETON_BLOCKS }, (_, index) => (
              <div key={index} className="space-y-3 rounded-2xl border border-sky-200/60 bg-white/80 p-6">
                <div className="h-4 w-40 rounded bg-sky-100" />
                <div className="h-3 rounded bg-slate-100" />
                <div className="h-3 w-11/12 rounded bg-slate-100" />
                <div className="h-3 w-4/6 rounded bg-slate-100" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
