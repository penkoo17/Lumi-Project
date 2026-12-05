import { useState } from 'react';
import { Search, Trash2 } from 'lucide-react';
import { useLearning } from '../../state/learning-context';
import { getLatestAttempt } from '../../lib/progress';
import { Button } from '../../components/ui/Button';
import { OceanSurfaceBg } from '../../components/ui/OceanSurfaceBg';
import { SeaAvatar } from '../../components/ui/SeaAvatar';
import { JellyfishMotif } from '../../components/ui/SeaMotifs';
import { SessionRow } from '../home/SessionRow';

interface HistoryPageProps {
  onOpenSession: (sessionId: string) => void;
  onOpenProfile: () => void;
}

export function HistoryPage({ onOpenSession, onOpenProfile }: HistoryPageProps) {
  const { profile, sessions, deleteSession, clearSessions } = useLearning();
  const [query, setQuery] = useState('');
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [filter, setFilter] = useState<'all' | 'practiced' | 'unpracticed'>('all');

  const keyword = query.trim().toLowerCase();
  const byKeyword = keyword
    ? sessions.filter(
        (session) =>
          session.material.title.toLowerCase().includes(keyword) ||
          session.material.summary.toLowerCase().includes(keyword),
      )
    : sessions;
  const practicedCount = sessions.filter((session) => getLatestAttempt(session)).length;
  const filtered = byKeyword.filter((session) => {
    if (filter === 'all') return true;
    const practiced = Boolean(getLatestAttempt(session));
    return filter === 'practiced' ? practiced : !practiced;
  });

  return (
    <div className="relative h-full overflow-hidden">
      <OceanSurfaceBg />
      <div className="relative z-10 h-full overflow-y-auto">
        <div className="mx-auto max-w-5xl px-4 pt-6 pb-28 sm:px-6 md:px-10 md:py-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-[#111111]">Riwayat belajar</h1>
              <div className="mt-1 flex items-center gap-3">
                <p className="text-sm text-neutral-500">{sessions.length} materi tersimpan</p>
                {sessions.length > 0 && (
                  confirmClearAll ? (
                    <span className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          clearSessions();
                          setConfirmClearAll(false);
                        }}
                        className="text-xs font-semibold text-rose-600 hover:text-rose-700"
                      >
                        Ya, hapus semua
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmClearAll(false)}
                        className="text-xs text-neutral-400 hover:text-neutral-700"
                      >
                        Batal
                      </button>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmClearAll(true)}
                      className="text-xs font-medium text-rose-500 transition hover:text-rose-700"
                    >
                      Hapus semua
                    </button>
                  )
                )}
              </div>
              </div>
              {profile && (
                <button
                  type="button"
                  onClick={onOpenProfile}
                  aria-label="Buka profil"
                  className="shrink-0 rounded-full transition active:scale-95 md:hidden"
                >
                  <SeaAvatar avatar={profile.avatar} className="size-8" />
                </button>
              )}
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-neutral-400" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari materi"
                className="h-10 w-full rounded-xl border border-neutral-200 bg-white/95 pr-3 pl-9 text-base transition placeholder:text-neutral-400 focus:border-sky-400 focus:ring-4 focus:ring-sky-100 focus:outline-none sm:h-9 sm:rounded-lg sm:text-sm"
              />
            </div>
          </div>

          {sessions.length > 0 && (
            <div className="animate-fade-up mt-5 flex flex-wrap gap-2">
              {([
                { id: 'all', label: 'Semua', count: sessions.length },
                { id: 'practiced', label: 'Sudah dilatih', count: practicedCount },
                { id: 'unpracticed', label: 'Belum dilatih', count: sessions.length - practicedCount },
              ] as const).map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setFilter(chip.id)}
                  aria-pressed={filter === chip.id}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition active:scale-95 ${
                    filter === chip.id
                      ? 'border-[#111111] bg-[#111111] text-white'
                      : 'border-neutral-200 bg-white/90 text-neutral-600 hover:border-sky-300'
                  }`}
                >
                  {chip.label}
                  <span className={filter === chip.id ? 'text-white/70' : 'text-neutral-400'}>{chip.count}</span>
                </button>
              ))}
            </div>
          )}

          {filtered.length === 0 ? (
            <div className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-neutral-200 bg-white/85 px-6 py-12 text-center">
              <JellyfishMotif className="w-14 text-sky-400 opacity-60" />
              <p className="mt-2 text-sm text-neutral-500">
                {sessions.length === 0 ? 'Belum ada materi yang dipelajari.' : 'Tidak ada materi yang cocok.'}
              </p>
            </div>
          ) : (
            <div className="animate-fade-up mt-4 divide-y divide-neutral-100 overflow-hidden rounded-2xl border border-neutral-200/80 bg-white/95 shadow-xs sm:mt-5">
              {filtered.map((session) => (
                <SessionRow
                  key={session.id}
                  session={session}
                  onOpen={onOpenSession}
                  actions={
                    pendingDelete === session.id ? (
                      <div className="flex shrink-0 items-center gap-1">
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => {
                            deleteSession(session.id);
                            setPendingDelete(null);
                          }}
                        >
                          Hapus
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => setPendingDelete(null)}>
                          Batal
                        </Button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setPendingDelete(session.id)}
                        className="shrink-0 rounded-md p-1.5 text-neutral-400 opacity-70 transition hover:bg-neutral-100 hover:text-rose-600 sm:opacity-0 sm:group-hover:opacity-100"
                        aria-label="Hapus materi"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    )
                  }
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
