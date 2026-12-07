import { useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Brain,
  Compass,
  Cpu,
  GitCompareArrows,
  Globe,
  PenLine,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import { useLearning } from '../../state/learning-context';
import { pickRandomWriteSuggestions, type WriteSuggestion } from '../../lib/suggestions';
import { Logo } from '../../components/ui/Logo';
import { OceanSurfaceBg } from '../../components/ui/OceanSurfaceBg';
import { SeaAvatar } from '../../components/ui/SeaAvatar';
import { MantaMotif } from '../../components/ui/SeaMotifs';
import { TopicComposer } from '../home/TopicComposer';

interface WritePageProps {
  draft: string;
  onStartTopic: (input: string) => void;
  onOpenSession: (sessionId: string) => void;
  onOpenProfile: () => void;
}

const TONE_STYLES: Record<
  WriteSuggestion['tone'],
  { card: string; badge: string; iconBg: string }
> = {
  sky: {
    card: 'from-sky-50/90 via-white/85 to-white/75 hover:border-sky-300',
    badge: 'text-sky-700',
    iconBg: 'bg-sky-500/12 text-sky-600',
  },
  emerald: {
    card: 'from-emerald-50/85 via-white/85 to-white/75 hover:border-emerald-300',
    badge: 'text-emerald-700',
    iconBg: 'bg-emerald-500/12 text-emerald-600',
  },
  amber: {
    card: 'from-amber-50/85 via-white/85 to-white/75 hover:border-amber-300',
    badge: 'text-amber-700',
    iconBg: 'bg-amber-500/12 text-amber-600',
  },
  violet: {
    card: 'from-violet-50/85 via-white/85 to-white/75 hover:border-violet-300',
    badge: 'text-violet-700',
    iconBg: 'bg-violet-500/12 text-violet-600',
  },
  rose: {
    card: 'from-rose-50/85 via-white/85 to-white/75 hover:border-rose-300',
    badge: 'text-rose-700',
    iconBg: 'bg-rose-500/12 text-rose-600',
  },
  cyan: {
    card: 'from-cyan-50/85 via-white/85 to-white/75 hover:border-cyan-300',
    badge: 'text-cyan-700',
    iconBg: 'bg-cyan-500/12 text-cyan-600',
  },
};

function SuggestionIcon({ name }: { name: WriteSuggestion['icon'] }) {
  switch (name) {
    case 'compass':
      return <Compass className="size-4" />;
    case 'compare':
      return <GitCompareArrows className="size-4" />;
    case 'cpu':
      return <Cpu className="size-4" />;
    case 'globe':
      return <Globe className="size-4" />;
    case 'brain':
      return <Brain className="size-4" />;
    case 'sparkles':
    default:
      return <Sparkles className="size-4" />;
  }
}

export function WritePage({ draft, onStartTopic, onOpenSession, onOpenProfile }: WritePageProps) {
  const { profile, sessions } = useLearning();
  const [suggestions, setSuggestions] = useState<WriteSuggestion[]>(() =>
    pickRandomWriteSuggestions(profile?.educationLevel, 4),
  );
  const latestSession = sessions[0] ?? null;

  const reshuffleSuggestions = () => {
    setSuggestions((prev) =>
      pickRandomWriteSuggestions(
        profile?.educationLevel,
        4,
        prev.map((item) => item.id),
      ),
    );
  };

  return (
    <div className="relative h-full overflow-hidden">
      <OceanSurfaceBg />
      <div className="relative z-10 flex h-full flex-col overflow-y-auto">
        <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 pt-5 pb-28 sm:px-6 md:px-10 md:py-10">
          {/* Mobile Brand & Profile Bar */}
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

          {/* Elevated Glass Hero Composer Card */}
          <section className="glass-card-sky animate-fade-up relative overflow-hidden rounded-[26px] p-5 sm:p-7">
            <MantaMotif className="pointer-events-none absolute -top-4 -right-4 w-32 text-sky-500 opacity-[0.11] sm:w-40" />

            <div className="relative z-10">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 text-[11px] font-semibold text-sky-700 ring-1 ring-white shadow-2xs backdrop-blur-md">
                <PenLine className="size-3" />
                Lumi Write
              </div>

              <h1 className="mt-3 text-2xl leading-tight font-semibold tracking-tight text-[#111111] sm:text-[30px]">
                Mau kupas topik apa hari ini?
              </h1>
              <p className="mt-1.5 max-w-xl text-[13px] leading-5 text-neutral-600 sm:text-sm sm:leading-6">
                Tulis bebas pakai bahasamu sendiri—Lumi langsung susun penjelasan bento, contoh, dan latihan soalnya.
              </p>

              <div className="mt-5">
                <TopicComposer initialValue={draft} onSubmit={onStartTopic} />
              </div>
            </div>
          </section>

          {/* Dynamic 2x2 Mobile / 4-Col Desktop Suggestion Bento Cards */}
          <section className="animate-fade-up mt-6 sm:mt-8" style={{ animationDelay: '70ms' }}>
            <div className="flex items-center justify-between gap-3 px-0.5">
              <h2 className="text-xs font-semibold tracking-wide text-neutral-500 uppercase">
                Saran topik buat kamu
              </h2>
              <button
                type="button"
                onClick={reshuffleSuggestions}
                className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold text-neutral-600 transition hover:text-[#111111] active:scale-95"
              >
                <Shuffle className="size-3 text-sky-600" />
                Acak ide
              </button>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2.5 sm:gap-3.5 lg:grid-cols-4">
              {suggestions.map((item) => {
                const style = TONE_STYLES[item.tone];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onStartTopic(item.prompt)}
                    className={`group flex min-w-0 flex-col justify-between rounded-[22px] border border-white/85 bg-gradient-to-br p-3.5 text-left shadow-[0_8px_24px_-12px_rgba(15,23,42,0.08)] ring-1 ring-neutral-200/70 backdrop-blur-xl transition duration-200 hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] sm:p-4 ${style.card}`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1.5">
                        <span className={`grid size-8 shrink-0 place-items-center rounded-xl ${style.iconBg}`}>
                          <SuggestionIcon name={item.icon} />
                        </span>
                        <ArrowUpRight className="size-4 shrink-0 text-neutral-300 transition duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#111111]" />
                      </div>
                      <p className={`mt-2.5 text-[10px] font-semibold tracking-wide uppercase ${style.badge}`}>
                        {item.tag}
                      </p>
                      <h3 className="mt-1 line-clamp-2 text-[13px] leading-snug font-semibold text-[#111111] sm:text-sm">
                        {item.title}
                      </h3>
                    </div>
                    <p className="mt-2 hidden line-clamp-2 text-xs leading-5 text-neutral-500 sm:block">
                      {item.prompt}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Quick Continue Glass Bar */}
          {latestSession && (
            <div className="animate-fade-up mt-5 sm:mt-6" style={{ animationDelay: '130ms' }}>
              <button
                type="button"
                onClick={() => onOpenSession(latestSession.id)}
                className="glass-card group flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left transition hover:-translate-y-0.5 active:scale-[0.99]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#111111] text-sky-300">
                    <BookOpen className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-neutral-400">Lanjut materi terakhir</p>
                    <p className="truncate text-sm font-semibold text-[#111111]">{latestSession.material.title}</p>
                  </div>
                </div>
                <ArrowUpRight className="size-4 shrink-0 text-neutral-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#111111]" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
