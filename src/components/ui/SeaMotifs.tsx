import { cn } from '../../lib/utils';

interface MotifProps {
  className?: string;
}

/** Minimalist graceful whale silhouette */
export function WhaleMotif({ className }: MotifProps) {
  return (
    <svg viewBox="0 0 180 88" fill="none" aria-hidden="true" className={cn('select-none', className)}>
      <path
        d="M156 46c0-16.5-18.5-28-44-28-23 0-40.5 10.5-55 21.5-10.5 8-20.5 11-31 8.5 3.5-6.5 3-14.5-3.5-20-1.5 8-6.5 14-15.5 16.5 7 3.5 13 9.5 15.5 17.5 9.5-3.5 19-1.5 29.5 3.5C68 73 89.5 76 114 73c24-3 42-13.5 42-27Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M104 61c15 2 32-1.5 43-10"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeOpacity="0.55"
      />
      <circle cx="136" cy="41" r="2" fill="currentColor" />
      <path
        d="M128 10l2 5 5 2-5 2-2 5-2-5-5-2 5-2 2-5Z"
        fill="currentColor"
        fillOpacity="0.65"
      />
    </svg>
  );
}

/** Minimalist gliding manta ray line art */
export function MantaMotif({ className }: MotifProps) {
  return (
    <svg viewBox="0 0 140 90" fill="none" aria-hidden="true" className={cn('select-none', className)}>
      <path
        d="M72 14c10 12 28 20 52 22-18 8-32 20-40 36-5-8-12-12-20-12s-15 4-20 12C36 56 22 44 4 36c24-2 42-10 52-22 4 4 12 4 16 0Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M64 60c-2 11-9 19-20 25"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Minimalist delicate jellyfish line art */
export function JellyfishMotif({ className }: MotifProps) {
  return (
    <svg viewBox="0 0 88 120" fill="none" aria-hidden="true" className={cn('select-none', className)}>
      <path
        d="M16 46c0-17.7 12.5-30 28-30s28 12.3 28 30c-7-4-14-4-20 0-5.5-3.5-10.5-3.5-16 0-6-4-13-4-20 0Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M28 49c-3 15 4 27 0 43M40 48c-2 18 5 32 1 52M52 48c2 16-4 30 0 46M62 49c3 13-3 24 1 37"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeOpacity="0.75"
      />
    </svg>
  );
}

/** Tiny schooling fish trio */
export function FishSchoolMotif({ className }: MotifProps) {
  return (
    <svg viewBox="0 0 110 56" fill="none" aria-hidden="true" className={cn('select-none', className)}>
      <path
        d="M34 16c8-6 19-6 26 0-7 6-18 6-26 0Zm0 0l-8-5v10l8-5Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M66 28c7-5 16-5 22 0-6 5-15 5-22 0Zm0 0l-7-4.5v9L66 28Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M22 39c6-4.5 14-4.5 19 0-5 4.5-13 4.5-19 0Zm0 0l-6-4v8l6-4Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Custom tab icons (20x20 crisp line-art) */
export function WhaleNavIcon({ className }: MotifProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M21 12.5c0-4.2-4.2-7-10-7-4.8 0-8.2 2.4-10.5 5.2 2.2 1 3.8 2.8 4.5 5 2.4-1 5-.8 7.5.3 5-0.2 8.5-1.6 8.5-3.5Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.5 10.7L2 8.2M4.5 10.7L2.2 13"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="16.8" cy="11.2" r="1" fill="currentColor" />
    </svg>
  );
}

export function ShellNavIcon({ className }: MotifProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M12 4C7.2 4 3.5 7.6 3.5 12.2c0 3 1.8 5.6 4.5 6.8l2.2 1h3.6l2.2-1c2.7-1.2 4.5-3.8 4.5-6.8C20.5 7.6 16.8 4 12 4Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 4v16M12 19.5L7.5 6.2M12 19.5l4.5-13.3"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function StarfishNavIcon({ className }: MotifProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M12 3.2l2.3 5.2 5.6.6-4.2 3.8 1.2 5.5L12 15.5l-4.9 2.8 1.2-5.5-4.2-3.8 5.6-.6L12 3.2Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="1" fill="currentColor" />
    </svg>
  );
}

export function SharkNavIcon({ className }: MotifProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M5 17.5c2.5-7 7.5-11.5 13-12-2 4-2 8-0.5 12H5Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M3 19.5c2.5-1.2 5.5-1.2 8 0s5.5 1.2 8 0 3-0.8 2-0.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function WriteNavIcon({ className }: MotifProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M15.8 4.2a2.4 2.4 0 0 1 3.4 3.4L8.5 18.3l-4.3.9.9-4.3L15.8 4.2Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M13.8 6.2l3.4 3.4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
