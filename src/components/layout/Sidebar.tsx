import type { ReactNode } from 'react';
import { History, House, Mic, PenLine, Trash2 } from 'lucide-react';
import type { View } from '../../app/navigation';
import { useLearning } from '../../state/learning-context';
import { cn } from '../../lib/utils';
import { Logo } from '../ui/Logo';
import { SeaAvatar } from '../ui/SeaAvatar';
import { WhaleMotif } from '../ui/SeaMotifs';

interface SidebarProps {
  view: View;
  onNavigate: (view: View) => void;
}

const RECENT_LIMIT = 8;

function NavItem({
  icon,
  label,
  active,
  onClick,
}: {
  icon: ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition',
        active
          ? 'bg-white text-[#111111] shadow-xs ring-1 ring-neutral-200/90'
          : 'text-neutral-500 hover:bg-neutral-100/80 hover:text-[#111111]',
      )}
    >
      {icon}
      {label}
    </button>
  );
}

export function Sidebar({ view, onNavigate }: SidebarProps) {
  const { profile, sessions, deleteSession } = useLearning();
  const recent = sessions.slice(0, RECENT_LIMIT);
  const activeSessionId = view.name === 'session' ? view.sessionId : null;

  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-neutral-200/75 bg-white/75 backdrop-blur-xl md:flex">
      <div className="flex h-20 items-center px-5">
        <button
          type="button"
          onClick={() => onNavigate({ name: 'home' })}
          className="focus:outline-none"
          aria-label="Beranda Lumi"
        >
          <Logo height={44} />
        </button>
      </div>

      <nav className="space-y-1 px-3">
        <NavItem
          icon={<House className="size-4" />}
          label="Beranda"
          active={view.name === 'home'}
          onClick={() => onNavigate({ name: 'home' })}
        />
        <NavItem
          icon={<PenLine className="size-4" />}
          label="Lumi Write"
          active={view.name === 'write' || view.name === 'creating'}
          onClick={() => onNavigate({ name: 'write' })}
        />
        <NavItem
          icon={<Mic className="size-4" />}
          label="Lumi Voice"
          active={view.name === 'voice'}
          onClick={() => onNavigate({ name: 'voice' })}
        />
        <NavItem
          icon={<History className="size-4" />}
          label="Riwayat"
          active={view.name === 'history'}
          onClick={() => onNavigate({ name: 'history' })}
        />
      </nav>

      <div className="mt-8 min-h-0 flex-1 overflow-y-auto px-3">
        {recent.length > 0 && (
          <>
            <p className="px-3 pb-2 text-xs font-medium text-neutral-400">Terakhir dipelajari</p>
            <ul className="space-y-0.5">
              {recent.map((session) => (
                <li key={session.id} className="group flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onNavigate({ name: 'session', sessionId: session.id })}
                    title={session.material.title}
                    className={cn(
                      'min-w-0 flex-1 truncate rounded-xl px-3 py-1.5 text-left text-[13px] transition',
                      activeSessionId === session.id
                        ? 'bg-sky-50/90 font-medium text-[#111111] ring-1 ring-sky-200/80'
                        : 'text-neutral-600 hover:bg-neutral-100/80 hover:text-[#111111]',
                    )}
                  >
                    {session.material.title}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      deleteSession(session.id);
                      if (activeSessionId === session.id) onNavigate({ name: 'home' });
                    }}
                    aria-label="Hapus materi"
                    title="Hapus materi"
                    className="shrink-0 rounded-lg p-1.5 text-neutral-300 opacity-0 transition group-hover:opacity-100 hover:bg-neutral-200/70 hover:text-rose-600"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      {profile && (
        <div className="relative overflow-hidden border-t border-neutral-200/80 p-3">
          <WhaleMotif className="pointer-events-none absolute -right-3 -bottom-2 w-24 text-sky-500 opacity-[0.12]" />
          <button
            type="button"
            onClick={() => onNavigate({ name: 'profile' })}
            className={cn(
              'relative z-10 flex w-full items-center gap-3 rounded-xl p-2 text-left transition',
              view.name === 'profile'
                ? 'bg-white shadow-xs ring-1 ring-neutral-200/90'
                : 'hover:bg-neutral-100/80',
            )}
          >
            <SeaAvatar avatar={profile.avatar} className="size-9" />
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium text-[#111111]">{profile.name}</span>
              <span className="block truncate text-xs text-neutral-500">
                {profile.age} tahun
              </span>
            </span>
          </button>
        </div>
      )}
    </aside>
  );
}
