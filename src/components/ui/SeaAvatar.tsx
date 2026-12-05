import type { SeaAvatarId } from '../../types';
import { cn } from '../../lib/utils';

const SEA_AVATARS: ReadonlyArray<{ id: SeaAvatarId; label: string; bg: string }> = [
  { id: 'whale', label: 'Paus', bg: 'bg-sky-50' },
  { id: 'penguin', label: 'Penguin', bg: 'bg-neutral-100' },
  { id: 'octopus', label: 'Gurita', bg: 'bg-sky-50' },
  { id: 'turtle', label: 'Penyu', bg: 'bg-emerald-50/70' },
  { id: 'jellyfish', label: 'Ubur-ubur', bg: 'bg-sky-50' },
  { id: 'dolphin', label: 'Lumba-lumba', bg: 'bg-sky-50' },
  { id: 'pufferfish', label: 'Buntal', bg: 'bg-amber-50' },
  { id: 'seal', label: 'Anjing Laut', bg: 'bg-slate-50' },
  { id: 'crab', label: 'Kepiting', bg: 'bg-rose-50' },
  { id: 'starfish', label: 'Bintang Laut', bg: 'bg-sky-50' },
  { id: 'clownfish', label: 'Nemo', bg: 'bg-orange-50' },
  { id: 'otter', label: 'Berang-berang', bg: 'bg-amber-50' },
];

export const DEFAULT_AVATAR: SeaAvatarId = 'whale';

function renderCreature(id: SeaAvatarId) {
  switch (id) {
    case 'whale':
      return (
        <svg viewBox="0 0 64 64" fill="none" className="size-full">
          <path d="M31 15c0-4 3-7 6-7M31 15c0-4-3-7-6-7" stroke="#38bdf8" strokeWidth="2.4" strokeLinecap="round" />
          <path
            d="M52 36c0 9.5-8.5 14-20.5 14C20 50 13 44 13 35.5c0-8.5 7.5-15.5 19-15.5 12 0 20 6.5 20 16Z"
            fill="#0284c7"
          />
          <path d="M14 38c-4.5-1.5-8-5-9-9 4 0 7.5 2 9.5 4.5C13 35 13 36.5 14 38Z" fill="#0369a1" />
          <path d="M13 40c-4 1.5-7 4-7.5 7.5 3.5-0.5 6.5-2.5 8.5-5L13 40Z" fill="#38bdf8" />
          <path d="M24 49.5c8 0.8 18-1.5 24-7.5-4.5-2-10-2.5-15.5-2-5.5 0.5-9.5 3.5-8.5 9.5Z" fill="#e0f2fe" />
          <circle cx="42" cy="33" r="2.3" fill="#111111" />
          <circle cx="42.8" cy="32.2" r="0.8" fill="#ffffff" />
          <circle cx="38" cy="37" r="2" fill="#fda4af" fillOpacity="0.7" />
          <path d="M44 37.5c1.5 1.2 3.5 1.2 5 0" stroke="#111111" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'penguin':
      return (
        <svg viewBox="0 0 64 64" fill="none" className="size-full">
          <ellipse cx="32" cy="35" rx="17" ry="19" fill="#18181b" />
          <ellipse cx="32" cy="39" rx="11.5" ry="13.5" fill="#ffffff" />
          <path d="M15 34c-3.5 4-4 9-1.5 12 2-1.5 3.5-4.5 3.5-8.5" fill="#18181b" />
          <path d="M49 34c3.5 4 4 9 1.5 12-2-1.5-3.5-4.5-3.5-8.5" fill="#18181b" />
          <circle cx="25.5" cy="29" r="2.2" fill="#111111" />
          <circle cx="38.5" cy="29" r="2.2" fill="#111111" />
          <circle cx="26.2" cy="28.3" r="0.8" fill="#ffffff" />
          <circle cx="39.2" cy="28.3" r="0.8" fill="#ffffff" />
          <path d="M29 33l3 4 3-4h-6Z" fill="#fbbf24" />
          <circle cx="22" cy="33" r="2" fill="#fda4af" fillOpacity="0.65" />
          <circle cx="42" cy="33" r="2" fill="#fda4af" fillOpacity="0.65" />
          <path d="M22 39c6.5 3 13.5 3 20 0" stroke="#38bdf8" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      );
    case 'octopus':
      return (
        <svg viewBox="0 0 64 64" fill="none" className="size-full">
          <path
            d="M18 39c-3 5-5 10-2 12s6-2 7-7M26 42c-1 5.5 0 10 3 10s4-4.5 3-10M38 42c1 5.5 0 10-3 10s-4-4.5-3-10M46 39c3 5 5 10 2 12s-6-2-7-7"
            stroke="#0ea5e9"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <circle cx="32" cy="29" r="15.5" fill="#38bdf8" />
          <circle cx="26" cy="29" r="2.2" fill="#111111" />
          <circle cx="38" cy="29" r="2.2" fill="#111111" />
          <circle cx="26.8" cy="28.2" r="0.8" fill="#ffffff" />
          <circle cx="38.8" cy="28.2" r="0.8" fill="#ffffff" />
          <circle cx="22.5" cy="33" r="2" fill="#fda4af" fillOpacity="0.7" />
          <circle cx="41.5" cy="33" r="2" fill="#fda4af" fillOpacity="0.7" />
          <path d="M29 33.5c1.5 1.8 4.5 1.8 6 0" stroke="#111111" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
    case 'turtle':
      return (
        <svg viewBox="0 0 64 64" fill="none" className="size-full">
          <ellipse cx="19" cy="43" rx="6" ry="3.5" transform="rotate(-20 19 43)" fill="#38bdf8" />
          <ellipse cx="45" cy="43" rx="6" ry="3.5" transform="rotate(20 45 43)" fill="#38bdf8" />
          <circle cx="49" cy="31" r="7.5" fill="#7dd3fc" />
          <path d="M13 38c0-11 8.5-18 19-18s18 7 18 18H13Z" fill="#0f766e" />
          <path d="M21 38c0-6.5 4.8-11 11-11s10.5 4.5 10.5 11" stroke="#99f6e4" strokeWidth="2" strokeLinecap="round" />
          <path d="M12 38h39" stroke="#115e59" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="51.5" cy="29.5" r="1.8" fill="#111111" />
          <circle cx="52.1" cy="28.9" r="0.6" fill="#ffffff" />
          <path d="M51 34c1.2 0.8 2.5 0.8 3.5 0" stroke="#111111" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case 'jellyfish':
      return (
        <svg viewBox="0 0 64 64" fill="none" className="size-full">
          <path
            d="M22 36c-1.5 6 2 11 0 16M29 37c-1 6.5 2.5 11.5 0.5 17M36 37c1 6.5-2.5 11.5-0.5 17M42 36c1.5 6-2 11 0 16"
            stroke="#7dd3fc"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M14 34c0-10.5 8-18 18-18s18 7.5 18 18c-4.5-2.5-9-2.5-12 0-3.5-2.5-8.5-2.5-12 0-3-2.5-7.5-2.5-12 0Z"
            fill="#bae6fd"
            stroke="#38bdf8"
            strokeWidth="2"
          />
          <circle cx="26.5" cy="27" r="2" fill="#111111" />
          <circle cx="37.5" cy="27" r="2" fill="#111111" />
          <circle cx="23" cy="30" r="1.8" fill="#fda4af" fillOpacity="0.7" />
          <circle cx="41" cy="30" r="1.8" fill="#fda4af" fillOpacity="0.7" />
          <path d="M29.5 30.5c1.2 1.3 3.8 1.3 5 0" stroke="#111111" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'dolphin':
      return (
        <svg viewBox="0 0 64 64" fill="none" className="size-full">
          <path
            d="M52 38c-1.5-12-9-20-21-20-9.5 0-16.5 5.5-19 14-3 1-5 3.5-5.5 6.5 3.5-0.5 6.5-0.2 9 1.5 3 5 9.5 8 17.5 8 9 0 15.5-3.5 19-10Z"
            fill="#38bdf8"
          />
          <path d="M31 18c1-4 4-6.5 7.5-6.5-1.5 3-1 6-0.5 7.5L31 18Z" fill="#0284c7" />
          <path d="M23 44.5c7 2 16 1 22.5-4.5-5-1.5-11.5-1.5-17.5 0.5-3 1-4.5 2.5-5 4Z" fill="#e0f2fe" />
          <circle cx="41" cy="31" r="2.1" fill="#111111" />
          <circle cx="41.7" cy="30.3" r="0.7" fill="#ffffff" />
          <circle cx="37" cy="34.5" r="1.8" fill="#fda4af" fillOpacity="0.65" />
          <path d="M44 35.5c2 1 4 0.8 5.5-0.5" stroke="#111111" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'pufferfish':
      return (
        <svg viewBox="0 0 64 64" fill="none" className="size-full">
          <path d="M32 7l3 7h-6l3-7ZM13 15l8 3-4 5-4-8ZM51 15l-8 3 4 5 4-8ZM6 33l8-3v7l-8-4ZM58 33l-8-3v7l8-4ZM15 50l5-6 3 5-8 1ZM49 50l-5-6-3 5 8 1Z" fill="#f59e0b" />
          <circle cx="32" cy="33" r="21" fill="#fde68a" />
          <ellipse cx="32" cy="42" rx="13" ry="9" fill="#fffbeb" />
          <path d="M9 36c-4-2-6-6-5-9 4 0 8 2 9 5l-4 4ZM55 36c4-2 6-6 5-9-4 0-8 2-9 5l4 4Z" fill="#fbbf24" />
          <circle cx="24" cy="30" r="4" fill="#111111" /><circle cx="40" cy="30" r="4" fill="#111111" /><circle cx="25.1" cy="28.8" r="1.5" fill="#ffffff" /><circle cx="41.1" cy="28.8" r="1.5" fill="#ffffff" /><circle cx="23" cy="31.3" r="0.6" fill="#ffffff" /><circle cx="39" cy="31.3" r="0.6" fill="#ffffff" />
          <ellipse cx="17" cy="38" rx="3" ry="2" fill="#fda4af" fillOpacity="0.8" /><ellipse cx="47" cy="38" rx="3" ry="2" fill="#fda4af" fillOpacity="0.8" />
          <ellipse cx="32" cy="38" rx="3" ry="2.6" fill="#f97316" />
        </svg>
      );
    case 'seal':
      return (
        <svg viewBox="0 0 64 64" fill="none" className="size-full">
          <ellipse cx="14" cy="49" rx="9" ry="4.5" transform="rotate(-25 14 49)" fill="#94a3b8" />
          <ellipse cx="50" cy="49" rx="9" ry="4.5" transform="rotate(25 50 49)" fill="#94a3b8" />
          <ellipse cx="32" cy="36" rx="20" ry="22" fill="#cbd5e1" />
          <ellipse cx="32" cy="43" rx="14" ry="12" fill="#f8fafc" />
          <circle cx="23" cy="32" r="3.8" fill="#111111" /><circle cx="41" cy="32" r="3.8" fill="#111111" /><circle cx="24.1" cy="30.8" r="1.4" fill="#ffffff" /><circle cx="42.1" cy="30.8" r="1.4" fill="#ffffff" /><circle cx="22" cy="33.3" r="0.6" fill="#ffffff" /><circle cx="40" cy="33.3" r="0.6" fill="#ffffff" />
          <ellipse cx="16.5" cy="39" rx="3" ry="2" fill="#fda4af" fillOpacity="0.8" /><ellipse cx="47.5" cy="39" rx="3" ry="2" fill="#fda4af" fillOpacity="0.8" />
          <ellipse cx="32" cy="38.5" rx="3.6" ry="2.6" fill="#334155" />
          <path d="M32 41c0 2-2 3.4-3.6 2.6M32 41c0 2 2 3.4 3.6 2.6" stroke="#334155" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M20 40l-9-1.5M20 43l-8 2M44 40l9-1.5M44 43l8 2" stroke="#64748b" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    case 'crab':
      return (
        <svg viewBox="0 0 64 64" fill="none" className="size-full">
          <path d="M16 44l-6 8M24 48l-3 8M48 44l6 8M40 48l3 8" stroke="#f43f5e" strokeWidth="3.4" strokeLinecap="round" />
          <circle cx="11" cy="24" r="8" fill="#fb7185" />
          <path d="M11 16l-1.5 6 5-1.5Z" fill="#fecdd3" />
          <circle cx="53" cy="24" r="8" fill="#fb7185" />
          <path d="M53 16l1.5 6-5-1.5Z" fill="#fecdd3" />
          <path d="M15 31l7 3M49 31l-7 3" stroke="#f43f5e" strokeWidth="3.4" strokeLinecap="round" />
          <path d="M24 26v-6M40 26v-6" stroke="#f43f5e" strokeWidth="2.4" strokeLinecap="round" />
          <ellipse cx="32" cy="40" rx="20" ry="14.5" fill="#fb7185" />
          <circle cx="24" cy="19" r="5" fill="#ffffff" stroke="#f43f5e" strokeWidth="1.6" />
          <circle cx="40" cy="19" r="5" fill="#ffffff" stroke="#f43f5e" strokeWidth="1.6" />
          <circle cx="24.4" cy="19.4" r="2.6" fill="#111111" /><circle cx="40.4" cy="19.4" r="2.6" fill="#111111" />
          <circle cx="25.2" cy="18.4" r="0.9" fill="#ffffff" /><circle cx="41.2" cy="18.4" r="0.9" fill="#ffffff" />
          <ellipse cx="19" cy="41" rx="3" ry="2" fill="#fda4af" fillOpacity="0.8" /><ellipse cx="45" cy="41" rx="3" ry="2" fill="#fda4af" fillOpacity="0.8" />
          <path d="M29 40c1 2.2 5 2.2 6 0" stroke="#111111" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'starfish':
      return (
        <svg viewBox="0 0 64 64" fill="none" className="size-full">
          <polygon points="32.0,6.0 39.6,22.5 57.7,24.7 44.4,37.0 47.9,54.8 32.0,46.0 16.1,54.8 19.6,37.0 6.3,24.7 24.4,22.5" fill="#fbbf24" stroke="#fbbf24" strokeWidth="5" strokeLinejoin="round" />
          <circle cx="32" cy="14" r="1.4" fill="#f59e0b" /><circle cx="14" cy="27" r="1.4" fill="#f59e0b" /><circle cx="50" cy="27" r="1.4" fill="#f59e0b" /><circle cx="21" cy="49" r="1.4" fill="#f59e0b" /><circle cx="43" cy="49" r="1.4" fill="#f59e0b" />
          <circle cx="26" cy="33" r="3.2" fill="#111111" /><circle cx="38" cy="33" r="3.2" fill="#111111" /><circle cx="27.1" cy="31.8" r="1.2" fill="#ffffff" /><circle cx="39.1" cy="31.8" r="1.2" fill="#ffffff" /><circle cx="25" cy="34.3" r="0.6" fill="#ffffff" /><circle cx="37" cy="34.3" r="0.6" fill="#ffffff" />
          <ellipse cx="21" cy="39" rx="3" ry="2" fill="#fda4af" fillOpacity="0.8" /><ellipse cx="43" cy="39" rx="3" ry="2" fill="#fda4af" fillOpacity="0.8" />
          <path d="M29 38.5c1 2.2 5 2.2 6 0" stroke="#111111" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'clownfish':
      return (
        <svg viewBox="0 0 64 64" fill="none" className="size-full">
          <path d="M50 32c6-8 10-9 12-7-1 4-1 10 0 14-2 2-6 1-12-7Z" fill="#fb923c" />
          <path d="M22 16c4-7 14-7 20 0-6-1-14-1-20 0Z" fill="#f97316" />
          <ellipse cx="29" cy="34" rx="23" ry="17" fill="#fb923c" />
          <path d="M20 18.5c-3 9-3 20 0 29 3 .8 5-.4 6-1.8-3-8.6-3-17.2 0-25.4-1.2-1.7-3.6-2.3-6-1.8ZM40 18.5c-2.2 9-2.2 20 0 29 2.6-.5 4.4-2 5.2-3.4-2-7.6-2-15.6 0-23.4-1.2-1.5-3-2.2-5.2-2.2Z" fill="#ffffff" />
          <path d="M20 18.5c-3 9-3 20 0 29M40 18.5c-2.2 9-2.2 20 0 29" stroke="#111111" strokeOpacity="0.55" strokeWidth="1.4" />
          <path d="M26 49c2 5 8 6 11 4-1-3-3-5-6-5l-5 1Z" fill="#f97316" />
          <circle cx="12" cy="31" r="3.4" fill="#111111" /><circle cx="22" cy="31" r="3.4" fill="#111111" /><circle cx="13.1" cy="29.8" r="1.3" fill="#ffffff" /><circle cx="23.1" cy="29.8" r="1.3" fill="#ffffff" /><circle cx="11" cy="32.3" r="0.6" fill="#ffffff" /><circle cx="21" cy="32.3" r="0.6" fill="#ffffff" />
          <ellipse cx="8" cy="39" rx="2.8" ry="1.9" fill="#fda4af" fillOpacity="0.85" />
          <path d="M9 41c1 2 4 2 5 0" stroke="#111111" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'otter':
      return (
        <svg viewBox="0 0 64 64" fill="none" className="size-full">
          <circle cx="15" cy="20" r="6" fill="#92400e" />
          <circle cx="49" cy="20" r="6" fill="#92400e" />
          <circle cx="15" cy="20" r="2.8" fill="#fcd9b0" />
          <circle cx="49" cy="20" r="2.8" fill="#fcd9b0" />
          <ellipse cx="32" cy="36" rx="22" ry="20" fill="#b45309" />
          <ellipse cx="32" cy="42" rx="14.5" ry="11.5" fill="#fde7c3" />
          <circle cx="22" cy="32" r="3.6" fill="#111111" /><circle cx="42" cy="32" r="3.6" fill="#111111" /><circle cx="23.1" cy="30.8" r="1.4" fill="#ffffff" /><circle cx="43.1" cy="30.8" r="1.4" fill="#ffffff" /><circle cx="21" cy="33.3" r="0.6" fill="#ffffff" /><circle cx="41" cy="33.3" r="0.6" fill="#ffffff" />
          <ellipse cx="15.5" cy="39" rx="3" ry="2" fill="#fda4af" fillOpacity="0.8" /><ellipse cx="48.5" cy="39" rx="3" ry="2" fill="#fda4af" fillOpacity="0.8" />
          <ellipse cx="32" cy="38" rx="3.4" ry="2.4" fill="#3f2a14" />
          <path d="M32 40.5v2.2M32 42.7c-1.6 1.6-3.6 1.4-4.2.2M32 42.7c1.6 1.6 3.6 1.4 4.2.2" stroke="#3f2a14" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M23 43l-6 1M41 43l6 1" stroke="#92400e" strokeWidth="1.1" strokeLinecap="round" />
        </svg>
      );
  }
}

export function SeaAvatar({
  avatar = DEFAULT_AVATAR,
  className,
}: {
  avatar?: SeaAvatarId;
  className?: string;
}) {
  const meta = SEA_AVATARS.find((item) => item.id === avatar) ?? SEA_AVATARS[0];
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full ring-1 ring-neutral-200/80',
        meta.bg,
        className,
      )}
    >
      {renderCreature(meta.id)}
    </span>
  );
}

interface SeaAvatarPickerProps {
  value: SeaAvatarId;
  onChange: (avatar: SeaAvatarId) => void;
}

export function SeaAvatarPicker({ value, onChange }: SeaAvatarPickerProps) {
  return (
    <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 sm:gap-2.5">
      {SEA_AVATARS.map((item) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            className={cn(
              'flex min-w-0 flex-col items-center gap-1 rounded-2xl border p-2 transition active:scale-95 sm:gap-1.5 sm:p-2.5',
              active
                ? 'border-[#111111] bg-sky-50/70 ring-1 ring-[#111111]'
                : 'border-neutral-200/80 bg-white hover:border-sky-300 hover:bg-neutral-50',
            )}
          >
            <SeaAvatar avatar={item.id} className="size-9 sm:size-11" />
            <span
              className={cn(
                'max-w-full truncate text-[10px] font-medium sm:text-[11px]',
                active ? 'text-[#111111]' : 'text-neutral-500',
              )}
            >
              {item.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
