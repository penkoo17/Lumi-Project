import type { View } from '../../app/navigation';
import { cn } from '../../lib/utils';
import { SharkNavIcon, ShellNavIcon, WhaleNavIcon, WriteNavIcon } from '../ui/SeaMotifs';

interface MobileTabBarProps {
  view: View;
  onNavigate: (view: View) => void;
}

export function MobileTabBar({ view, onNavigate }: MobileTabBarProps) {
  if (view.name === 'session' || view.name === 'creating') return null;

  const items = [
    {
      id: 'home' as const,
      label: 'Beranda',
      Icon: WhaleNavIcon,
      active: view.name === 'home',
      onClick: () => onNavigate({ name: 'home' }),
    },
    {
      id: 'write' as const,
      label: 'Lumi Write',
      Icon: WriteNavIcon,
      active: view.name === 'write',
      onClick: () => onNavigate({ name: 'write' }),
    },
    {
      id: 'voice' as const,
      label: 'Lumi Voice',
      Icon: SharkNavIcon,
      active: view.name === 'voice',
      onClick: () => onNavigate({ name: 'voice' }),
    },
    {
      id: 'history' as const,
      label: 'Riwayat',
      Icon: ShellNavIcon,
      active: view.name === 'history',
      onClick: () => onNavigate({ name: 'history' }),
    },
  ];

  const activeIndex = items.findIndex((item) => item.active);

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-3 pb-3.5 md:hidden"
      style={{ paddingBottom: 'max(0.875rem, env(safe-area-inset-bottom))' }}
    >
      <nav
        aria-label="Navigasi utama"
        className="liquid-glass-pill pointer-events-auto relative grid w-full max-w-[366px] grid-cols-4 items-center overflow-hidden rounded-full border border-white/80 p-1.5 ring-1 ring-neutral-900/6"
      >
        {/* Top Liquid Specular Sheen */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-3 top-0 h-[1px] bg-gradient-to-r from-transparent via-white to-transparent opacity-90"
        />

        {/* Smooth Sliding Active Liquid Capsule */}
        {activeIndex >= 0 && (
          <span
            aria-hidden="true"
            className="liquid-glass-active pointer-events-none absolute top-1.5 bottom-1.5 rounded-full transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]"
            style={{
              width: 'calc((100% - 12px) / 4)',
              transform: `translateX(calc(${activeIndex} * 100%))`,
              left: '6px',
            }}
          />
        )}

        {items.map(({ id, label, Icon, active, onClick }) => (
          <button
            key={id}
            type="button"
            onClick={onClick}
            className={cn(
              'relative z-10 flex flex-col items-center justify-center gap-0.5 rounded-full px-1.5 py-2 transition-colors duration-200 active:scale-95',
              active ? 'text-white' : 'text-neutral-600 hover:text-[#111111]',
            )}
          >
            <Icon
              className={cn(
                'size-[18px] transition-transform duration-200',
                active ? 'scale-105 text-sky-300' : 'text-neutral-500',
              )}
            />
            <span className="text-[10px] font-semibold tracking-tight whitespace-nowrap leading-tight">
              {label}
            </span>
          </button>
        ))}
      </nav>
    </div>
  );
}
