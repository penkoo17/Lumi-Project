import { cn } from '../../lib/utils';

export function Logo({ className, height = 28 }: { className?: string; height?: number }) {
  return (
    <img
      src="./lumi-logo.png"
      alt="Lumi"
      style={{ height: `${height}px` }}
      className={cn('w-auto select-none object-contain', className)}
    />
  );
}
