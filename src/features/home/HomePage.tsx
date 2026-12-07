import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  CheckCircle2,
  Mic,
  PenLine,
  Sparkles,
  Trash2,
  Waves,
  type LucideIcon,
} from 'lucide-react';
import { useLearning } from '../../state/learning-context';
import { getAverageScore, getLatestAttempt, getTotalAttempts } from '../../lib/progress';
import { pickRandomOceanFact } from '../../lib/suggestions';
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
    <div className="glass-card group min-w-0 rounded-2xl px-3.5 py-3.5 transition duration-200 hover:-translate-y-0.5 sm:rounded-[22px] sm:px-5 sm:py-4">
      <div className="flex items-center justify-between gap-2">
        <span className={`grid size-8 place-items-center rounded-xl ${tone}`}>
          <Icon className="size-4" />
        </span>
      </div>
      <p className="mt-3 text-2xl font-semibold tracking-tight text-[#111111] tabular-nums sm:text-[28px]">{value}</p>
      <p className="mt-0.5 truncate text-[11px] font-medium text-neutral-600 sm:text-[13px]">{label}</p>
      <p className="truncate text-[10px] text-neutral-400 sm:text-xs">{hint}</p>
    </div>
  );
}

export function HomePage({
  onStartTopic,
  onOpenSession,
  onViewHistory,
  onOpenProfile,
  onGoWrite,
  onGoVoice,
}: HomePageProps) {
  const { profile, sessions, deleteSession } = useLearning();
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [oceanFact] = useState(() => pickRandomOceanFact());
  const average = getAverageScore(sessions);
  const totalAttempts = getTotalAttempts(sessions);

  const focusItems = sessions
    .flatMap((session) => {
      const latest = getLatestAttempt(session);
      if (!latest || latest.weakConcepts.length === 0) return [];
      return latest.recommendations.map((recommendation) => ({ recommendation, source: session.material.title }));
    })
    .slice(0, FOCUS_LIMIT);

  const [todayLabel] = useState(() =>
    new Date().toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'short',
    }),
  );

  return (
    <div className="relative h-full overflow-hidden">
      <OceanSurfaceBg variant="dashboard" />
      <div className="relative z-10 h-full overflow-y-auto">
        <div className="mx-auto max-w-5xl px-4 pt-5 pb-28 sm:px-6 md:px-10 md:py-10">
          {/* Mobile Brand & Clickable Profile Avatar */}
          <div className="mb-5 flex items-center justify-between md:hidden">
            <Logo height={30} />
            {profile && (
              <button
                type="button"
                onClick={onOpenProfile}
                aria-label="Buka profil"
                className="glass-pill flex items-center gap-2 rounded-full py-1 pr-1 pl-3 transition active:scale-95"
              >
                <span className="max-w-[100px] truncate text-xs font-medium text-neutral-700">{profile.name}</span>
                <SeaAvatar avatar={profile.avatar} className="size-7" />
              </button>
            )}
          </div>

          {/* Frosted Glass Greeting Hero Banner */}
          <section className="glass-card-sky animate-fade-up relative overflow-hidden rounded-[26px] p-5 sm:p-6 lg:p-7">
            <WhaleMotif className="pointer-events-none absolute -right-6 -bottom-4 w-44 text-sky-600 opacity-[0.08] sm:w-52" />

            <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/75 px-3 py-1 text-[11px] font-medium text-sky-800 ring-1 ring-white/90 backdrop-blur-md">
                  <Sparkles className="size-3 text-sky-500" />
                  <span>{todayLabel}</span>
                </div>
                <p className="mt-3 text-sm font-medium text-neutral-600">
                  {getGreeting()}, {profile?.name}
                </p>
                <h1 className="mt-0.5 text-2xl font-semibold tracking-tight text-[#111111] sm:text-[28px]">
                  Ringkasan belajarmu
                </h1>
              </div>

              {/* Dual Glass Action Launchers */}
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:w-[410px] lg:shrink-0">
                <button
                  type="button"
                  onClick={onGoWrite}
                  className="group flex items-center gap-3 rounded-2xl bg-[#111111] p-3.5 text-left text-white shadow-md shadow-black/10 transition duration-200 hover:-translate-y-0.5 hover:bg-[#1f1f22] active:scale-[0.98]"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/14 text-sky-300 sm:size-10">
                    <PenLine className="size-4 sm:size-[18px]" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-semibold sm:text-sm">Tulis topik</span>
                    <span className="block truncate text-[11px] text-neutral-400">Lumi Write</span>
                  </span>
                  <ArrowUpRight className="hidden size-4 shrink-0 text-neutral-500 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white sm:block" />
                </button>

                <button
                  type="button"
                  onClick={onGoVoice}
                  className="glass-card group flex items-center gap-3 rounded-2xl p-3.5 text-left transition duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-sky-500/15 text-sky-600 sm:size-10">
                    <Mic className="size-4 sm:size-[18px]" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-semibold text-[#111111] sm:text-sm">
                      Ngobrol
                    </span>
                    <span className="block truncate text-[11px] text-neutral-500">Lumi Voice</span>
                  </span>
                  <ArrowUpRight className="hidden size-4 shrink-0 text-neutral-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#111111] sm:block" />
                </button>
              </div>
            </div>
          </section>

          {/* Glass Metrics + Daily Ocean Insight Bento Row */}
          <section
            className="animate-fade-up mt-4 grid grid-cols-1 gap-3 sm:mt-5 lg:grid-cols-[1.35fr_0.95fr] lg:gap-4"
            style={{ animationDelay: '70ms' }}
          >
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5">
              <StatCard
                label="Materi"
                value={String(sessions.length)}
                hint="topik dipelajari"
                icon={BookOpen}
                tone="bg-sky-500/12 text-sky-600"
              />
              <StatCard
                label="Rata-rata"
                value={average.value === null ? '–' : String(average.value)}
                hint={average.value === null ? 'belum latihan' : `${average.materialCount} materi`}
                icon={Award}
                tone="bg-amber-500/12 text-amber-600"
              />
              <StatCard
                label="Latihan"
                value={String(totalAttempts)}
                hint="sesi selesai"
                icon={CheckCircle2}
                tone="bg-emerald-500/12 text-emerald-600"
              />
            </div>

            <div className="glass-card flex flex-col justify-between gap-3 rounded-2xl p-4 sm:rounded-[22px] sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/10 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-sky-700 uppercase">
                  <Waves className="size-3.5" />
                  Tahukah kamu?
                </span>
                <span className="text-[11px] text-neutral-400">Fakta samudra</span>
              </div>
              <p className="text-[13px] leading-relaxed font-medium text-neutral-700 sm:text-sm">{oceanFact}</p>
            </div>
          </section>

          {/* Main Lower Glass Split: Lanjutkan Belajar + Perlu Diperkuat */}
          <section
            className="animate-fade-up mt-6 grid grid-cols-1 gap-6 lg:mt-7 lg:grid-cols-[1.35fr_0.95fr] lg:items-start lg:gap-5"
            style={{ animationDelay: '130ms' }}
          >
            {/* Recent Sessions */}
            <div className="min-w-0">
              <div className="flex items-center justify-between px-0.5">
                <h2 className="text-sm font-semibold text-[#111111]">Lanjutkan belajar</h2>
                {sessions.length > RECENT_LIMIT && (
                  <button
                    type="button"
                    onClick={onViewHistory}
                    className="text-xs font-medium text-sky-700 transition hover:text-sky-900"
                  >
                    Lihat semua
                  </button>
                )}
              </div>

              {sessions.length === 0 ? (
                <div className="glass-card mt-3 flex flex-col items-center rounded-[22px] px-6 py-10 text-center">
                  <WhaleMotif className="w-24 text-sky-400 opacity-60" />
                  <p className="mt-2 text-sm font-medium text-neutral-600">
                    Materi yang kamu pelajari akan muncul di sini.
                  </p>
                  <button
                    type="button"
                    onClick={onGoWrite}
                    className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-sky-600 transition hover:text-sky-800"
                  >
                    Mulai topik pertama
                    <ArrowRight className="size-3.5" />
                  </button>
                </div>
              ) : (
                <div className="glass-card mt-3 divide-y divide-neutral-200/60 overflow-hidden rounded-[22px]">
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
                            className="shrink-0 rounded-lg p-1.5 text-neutral-400 opacity-70 transition hover:bg-white/80 hover:text-rose-600 sm:opacity-0 sm:group-hover:opacity-100"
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

            {/* Focus / Weak Concepts */}
            <div className="min-w-0">
              <h2 className="px-0.5 text-sm font-semibold text-[#111111]">Perlu diperkuat</h2>
              {focusItems.length === 0 ? (
                <div className="glass-card mt-3 rounded-[22px] px-5 py-7 text-center">
                  <p className="text-xs leading-6 text-neutral-500 sm:text-[13px]">
                    Belum ada konsep yang perlu diulang. Selesaikan latihan soal untuk melihat analisis pemahamanmu.
                  </p>
                </div>
              ) : (
                <ul className="glass-card mt-3 divide-y divide-neutral-200/60 overflow-hidden rounded-[22px]">
                  {focusItems.map(({ recommendation, source }) => (
                    <li key={recommendation.id} className="flex items-center gap-3 px-4 py-3.5 transition hover:bg-white/50">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-[#111111]">{recommendation.concept}</p>
                        <p className="mt-0.5 truncate text-xs text-neutral-500">Dari {source}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onStartTopic(recommendation.topic)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-full bg-sky-500/10 px-3 py-1.5 text-xs font-semibold text-sky-700 transition hover:bg-sky-500/20"
                      >
                        Pelajari
                        <ArrowRight className="size-3" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
