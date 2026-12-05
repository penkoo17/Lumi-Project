import { useState } from 'react';
import { ArrowRight, Award, BookOpen, CheckCircle2, Mic, PenLine, Trash2, Waves, type LucideIcon } from 'lucide-react';
import { useLearning } from '../../state/learning-context';
import { getAverageScore, getLatestAttempt, getTotalAttempts } from '../../lib/progress';
import { getGreeting } from '../../lib/utils';
import { Button } from '../../components/ui/Button';
import { Logo } from '../../components/ui/Logo';
import { OceanSurfaceBg } from '../../components/ui/OceanSurfaceBg';
import { SeaAvatar } from '../../components/ui/SeaAvatar';
import { WhaleMotif } from '../../components/ui/SeaMotifs';
import { SessionRow } from './SessionRow';

interface HomePageProps {
  onStartTopic: (input: string) => void;
  onOpenSession: (sessionId: string) => void;
  onViewHistory: () => void;
  onOpenProfile: () => void;
  onGoWrite: () => void;
  onGoVoice: () => void;
}

const RECENT_LIMIT = 5;
const FOCUS_LIMIT = 3;

const OCEAN_FACTS = [
  'Lebih dari 80% lautan di bumi belum pernah dijelajahi manusia.',
  'Gurita punya tiga jantung dan darahnya berwarna biru.',
  'Paus biru adalah hewan terbesar yang pernah hidup, lebih besar dari dinosaurus.',
  'Hiu sudah ada sebelum pohon pertama tumbuh di bumi.',
  'Penyu laut bisa kembali bertelur ke pantai tempat ia menetas.',
  'Lumba-lumba punya nama panggilan berupa siulan khas untuk saling memanggil.',
  'Ubur-ubur tidak punya otak, jantung, maupun tulang.',
];

const DAILY_FACT = OCEAN_FACTS[Math.floor(Date.now() / 86_400_000) % OCEAN_FACTS.length];

function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone,
}: {
  label: string;
  value: string;
  hint: string;
  icon: LucideIcon;
  tone: string;
}) {
  return (
    <div className="min-w-0 rounded-2xl border border-neutral-200/80 bg-white/95 px-3.5 py-3 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md hover:shadow-sky-950/5 sm:px-5 sm:py-4">
      <span className={`mb-2 grid size-7 place-items-center rounded-lg ${tone}`}>
        <Icon className="size-3.5" />
      </span>
      <p className="truncate text-[11px] text-neutral-500 sm:text-[13px]">{label}</p>
      <p className="mt-1 text-xl font-semibold tracking-tight text-[#111111] tabular-nums sm:text-2xl">{value}</p>
      <p className="mt-0.5 truncate text-[11px] text-neutral-400 sm:text-xs">{hint}</p>
    </div>
  );
}

export function HomePage({ onStartTopic, onOpenSession, onViewHistory, onOpenProfile, onGoWrite, onGoVoice }: HomePageProps) {
  const { profile, sessions, deleteSession } = useLearning();
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const average = getAverageScore(sessions);
  const totalAttempts = getTotalAttempts(sessions);

  const focusItems = sessions
    .flatMap((session) => {
      const latest = getLatestAttempt(session);
      if (!latest || latest.weakConcepts.length === 0) return [];
      return latest.recommendations.map((recommendation) => ({ recommendation, source: session.material.title }));
    })
    .slice(0, FOCUS_LIMIT);

  return (
    <div className="relative h-full overflow-hidden">
      <OceanSurfaceBg />
      <div className="relative z-10 h-full overflow-y-auto">
        <div className="mx-auto max-w-5xl px-4 pt-6 pb-28 sm:px-6 md:px-10 md:py-10">
          {/* Mobile Brand & Clickable Profile Avatar */}
          <div className="mb-6 flex items-center justify-between md:hidden">
            <Logo height={40} />
            {profile && (
              <button
                type="button"
                onClick={onOpenProfile}
                aria-label="Buka profil"
                className="flex items-center gap-2 rounded-full border border-neutral-200/80 bg-white/90 py-1 pr-1 pl-3 transition active:scale-95"
              >
                <span className="text-xs font-medium text-neutral-600">{profile.name}</span>
                <SeaAvatar avatar={profile.avatar} className="size-7" />
              </button>
            )}
          </div>

          <div className="animate-fade-up">
            <p className="text-sm font-medium text-neutral-500">
              {getGreeting()}, {profile?.name}
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#111111] sm:text-[26px]">
              Ringkasan belajarmu
            </h1>
          </div>

          <section className="animate-fade-up mt-5 grid grid-cols-2 gap-3" style={{ animationDelay: '50ms' }}>
            <button
              type="button"
              onClick={onGoWrite}
              className="group flex items-center gap-3 rounded-2xl border border-neutral-200/80 bg-white/95 p-3.5 text-left shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md hover:shadow-sky-950/5 active:scale-[0.98]"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#111111] text-white">
                <PenLine className="size-[18px]" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-[#111111]">Belajar topik baru</span>
                <span className="block truncate text-[11px] text-neutral-500">Tulis apa saja</span>
              </span>
            </button>
            <button
              type="button"
              onClick={onGoVoice}
              className="group flex items-center gap-3 rounded-2xl border border-neutral-200/80 bg-white/95 p-3.5 text-left shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md hover:shadow-sky-950/5 active:scale-[0.98]"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-sky-100 text-sky-700">
                <Mic className="size-[18px]" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-[#111111]">Ngobrol langsung</span>
                <span className="block truncate text-[11px] text-neutral-500">Pakai suara</span>
              </span>
            </button>
          </section>

          <section className="animate-fade-up mt-6 grid grid-cols-3 gap-2.5 sm:mt-8 sm:gap-4" style={{ animationDelay: '100ms' }}>
            <StatCard label="Materi dipelajari" value={String(sessions.length)} hint="topik" icon={BookOpen} tone="bg-sky-50 text-sky-600" />
            <StatCard
              label="Rata-rata nilai"
              icon={Award}
              tone="bg-amber-50 text-amber-600"
              value={average.value === null ? '–' : String(average.value)}
              hint={average.value === null ? 'Belum ada latihan' : `dari ${average.materialCount} materi`}
            />
            <StatCard label="Latihan selesai" value={String(totalAttempts)} hint="sesi latihan" icon={CheckCircle2} tone="bg-emerald-50 text-emerald-600" />
          </section>

          <section className="animate-fade-up mt-5 flex items-start gap-3 rounded-2xl border border-sky-200/70 bg-sky-50/50 px-4 py-3.5" style={{ animationDelay: '150ms' }}>
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white text-sky-600 shadow-xs">
              <Waves className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold tracking-wide text-sky-700 uppercase">Tahukah kamu?</p>
              <p className="mt-0.5 text-[13px] leading-5 text-neutral-700">{DAILY_FACT}</p>
            </div>
          </section>

          <section className="animate-fade-up mt-8 sm:mt-10" style={{ animationDelay: '200ms' }}>
            <h2 className="text-sm font-semibold text-[#111111]">Perlu diperkuat</h2>
            {focusItems.length === 0 ? (
              <div className="mt-3 rounded-2xl border border-dashed border-neutral-200 bg-white/80 px-5 py-6 text-center">
                <p className="text-xs text-neutral-500 sm:text-sm">
                  Belum ada konsep yang perlu diulang. Selesaikan latihan soal untuk melihat analisis pemahamanmu.
                </p>
              </div>
            ) : (
              <ul className="mt-3 divide-y divide-neutral-100 rounded-2xl border border-neutral-200/80 bg-white/95 shadow-xs">
                {focusItems.map(({ recommendation, source }) => (
                  <li key={recommendation.id} className="flex items-center gap-4 px-4 py-3.5">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-[#111111]">{recommendation.concept}</p>
                      <p className="mt-0.5 truncate text-[13px] text-neutral-500">Dari materi {source}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onStartTopic(recommendation.topic)}
                      className="inline-flex shrink-0 items-center gap-1 text-[13px] font-medium text-sky-600 transition hover:text-sky-700"
                    >
                      Pelajari
                      <ArrowRight className="size-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="animate-fade-up mt-8 sm:mt-10" style={{ animationDelay: '250ms' }}>
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#111111]">Lanjutkan belajar</h2>
              {sessions.length > RECENT_LIMIT && (
                <button
                  type="button"
                  onClick={onViewHistory}
                  className="text-[13px] font-medium text-neutral-500 transition hover:text-[#111111]"
                >
                  Lihat semua
                </button>
              )}
            </div>

            {sessions.length === 0 ? (
              <div className="mt-3 flex flex-col items-center rounded-2xl border border-dashed border-neutral-200 bg-white/85 px-6 py-10 text-center">
                <WhaleMotif className="w-24 text-sky-400 opacity-60" />
                <p className="mt-2 text-sm text-neutral-500">Materi yang kamu pelajari akan muncul di sini.</p>
              </div>
            ) : (
              <div className="mt-3 divide-y divide-neutral-100 overflow-hidden rounded-2xl border border-neutral-200/80 bg-white/95 shadow-xs">
                {sessions.slice(0, RECENT_LIMIT).map((session) => (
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
          </section>
        </div>
      </div>
    </div>
  );
}
