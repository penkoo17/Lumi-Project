import { cn } from '../../lib/utils';

export function ScoreBadge({ score, className }: { score: number | null; className?: string }) {
  if (score === null) {
    return (
      <span className={cn('rounded-md bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-500', className)}>
        Belum latihan
      </span>
    );
  }

  return (
    <span
      className={cn(
        'rounded-md px-2 py-0.5 text-xs font-medium tabular-nums',
        score >= 80 && 'bg-sky-50 text-sky-700',
        score >= 60 && score < 80 && 'bg-amber-50 text-amber-700',
        score < 60 && 'bg-rose-50 text-rose-700',
        className,
      )}
    >
      Nilai {score}
    </span>
  );
}
