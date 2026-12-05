import { ArrowUpRight, BookOpen, Compass, Cpu, GitCompareArrows, PenLine, Sparkles } from 'lucide-react';
import { useLearning } from '../../state/learning-context';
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

const LEARNING_ANGLES = [
  {
    icon: Compass,
    tag: 'Mulai dari nol',
    title: 'Pahami fondasi konsep',
    prompt: 'Ajarin dasar pemrograman Python dari nol sampai bisa bikin program kecil',
  },
  {
    icon: GitCompareArrows,
    tag: 'Bandingkan',
    title: 'Bedakan dua konsep mirip',
    prompt: 'Apa bedanya RAM, ROM, dan SSD beserta contoh penggunaannya?',
  },
  {
    icon: Cpu,
    tag: 'Bedah alur',
    title: 'Lihat cara kerjanya',
    prompt: 'Gimana cara kerja internet dari klik link sampai halaman tampil?',
  },
  {
    icon: Sparkles,
    tag: 'Langkah hitung',
    title: 'Latihan rumus & logika',
    prompt: 'Jelasin konsep persamaan linear satu variabel dengan contoh langkah demi langkah',
  },
] as const;

export function WritePage({ draft, onStartTopic, onOpenSession, onOpenProfile }: WritePageProps) {
  const { profile, sessions } = useLearning();
  const latestSession = sessions[0] ?? null;

  return (
    <div className="relative h-full overflow-hidden">
      <OceanSurfaceBg />
      <div className="relative z-10 flex h-full flex-col overflow-y-auto">
        <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 pt-6 pb-28 sm:px-6 md:px-10 md:py-10">
          {/* Mobile Brand & Profile Bar */}
          <div className="mb-6 flex items-center justify-between md:hidden">
            <Logo height={28} />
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

          {/* Hero Composer Area */}
          <div className="animate-fade-up relative">
            <MantaMotif className="pointer-events-none absolute -top-8 right-2 hidden w-28 text-sky-500 opacity-[0.1] sm:block" />

            <div className="inline-flex items-center gap-2 rounded-full border border-sky-200/80 bg-sky-50/75 px-3 py-1 text-xs font-medium text-sky-700">
              <PenLine className="size-3.5" />
              Lumi Write
            </div>

            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-[#111111] sm:text-[28px]">
              Apa yang ingin kamu pelajari hari ini?
            </h1>
            <p className="mt-1.5 max-w-xl text-sm leading-6 text-neutral-500">
              Tulis bebas pakai bahasamu sendiri—boleh satu kata, pertanyaan acak, atau materi yang lagi bikin bingung.
            </p>

            <div className="mt-6">
              <TopicComposer initialValue={draft} onSubmit={onStartTopic} />
            </div>
          </div>

          {/* 4 Interactive Prompt-Angle Bento Cards */}
          <section className="animate-fade-up mt-8" style={{ animationDelay: '70ms' }}>
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold tracking-wide text-neutral-400 uppercase">
                Atau mulai dari sudut pandang ini
              </h2>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {LEARNING_ANGLES.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.tag}
                    type="button"
                    onClick={() => onStartTopic(item.prompt)}
                    className="group flex flex-col justify-between rounded-2xl border border-neutral-200/80 bg-white/92 p-4 text-left shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-sky-300/90 hover:bg-white hover:shadow-md hover:shadow-sky-950/5 active:scale-[0.99]"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-sky-50 px-2.5 py-1 text-[11px] font-semibold text-sky-700">
                          <Icon className="size-3.5" />
                          {item.tag}
                        </span>
                        <ArrowUpRight className="size-4 text-neutral-300 transition duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#111111]" />
                      </div>
                      <h3 className="mt-2.5 text-sm font-semibold text-[#111111]">{item.title}</h3>
                      <p className="mt-1 line-clamp-2 text-xs leading-5 text-neutral-500">{item.prompt}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Quick Continue */}
          {latestSession && (
            <div className="animate-fade-up mt-6" style={{ animationDelay: '130ms' }}>
              <button
                type="button"
                onClick={() => onOpenSession(latestSession.id)}
                className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-neutral-200/80 bg-white/90 px-4 py-3 text-left transition hover:border-sky-300 hover:bg-white active:scale-[0.99]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-neutral-100 text-[#111111]">
                    <BookOpen className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-neutral-400">Terakhir dibuka</p>
                    <p className="truncate text-sm font-medium text-[#111111]">{latestSession.material.title}</p>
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
