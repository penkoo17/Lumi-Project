import { useState } from 'react';
import { ArrowLeft, ArrowRight, Mic, PenLine, RotateCcw, Sparkles, TrendingUp } from 'lucide-react';
import { useLearning } from '../../state/learning-context';
import { Button } from '../../components/ui/Button';
import { Logo } from '../../components/ui/Logo';
import { OceanSurfaceBg } from '../../components/ui/OceanSurfaceBg';
import { SharkMascot } from '../voice/SharkMascot';
import { ProfileForm } from '../profile/ProfileForm';

const FEATURES = [
  {
    icon: PenLine,
    title: 'Lumi Write',
    text: 'Tulis topik apa saja, Lumi susun materi, latihan, dan evaluasinya.',
    tone: 'bg-sky-50 text-sky-600',
  },
  {
    icon: Mic,
    title: 'Lumi Voice',
    text: 'Ngobrol langsung dengan Hiro si hiu, serius belajar atau sekadar santai.',
    tone: 'bg-emerald-50 text-emerald-600',
  },
  {
    icon: TrendingUp,
    title: 'Belajar adaptif',
    text: 'Penjelasan menyesuaikan usia, jenjang, dan konsep yang masih kamu lemah.',
    tone: 'bg-amber-50 text-amber-600',
  },
  {
    icon: RotateCcw,
    title: 'Jelasin ulang',
    text: 'Belum paham? Minta penjelasan baru dengan gaya dan analogi berbeda.',
    tone: 'bg-violet-50 text-violet-600',
  },
] as const;

function Welcome({ onStart }: { onStart: () => void }) {
  return (
    <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
      <div className="animate-fade-up order-2 lg:order-1">
        <Logo height={34} />

        <span className="mt-8 inline-flex items-center gap-1.5 rounded-full border border-sky-200/80 bg-sky-50/80 px-3 py-1 text-xs font-medium text-sky-700">
          <Sparkles className="size-3.5" />
          Teman belajar berbasis AI
        </span>

        <h1 className="mt-4 text-3xl leading-tight font-semibold tracking-tight text-[#111111] sm:text-4xl lg:text-[44px]">
          Belajar apa saja, dengan cara yang pas buat kamu.
        </h1>
        <p className="mt-4 max-w-xl text-[15px] leading-7 text-neutral-500">
          Lumi menyesuaikan bahasa, contoh, dan alur belajar dengan usia dan jenjangmu. Bisa lewat tulisan, bisa juga
          ngobrol langsung lewat suara.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button size="lg" onClick={onStart} iconRight={<ArrowRight className="size-4" />} className="w-full sm:w-auto">
            Mulai sekarang
          </Button>
          <span className="text-xs text-neutral-400">Gratis · tanpa daftar akun · data tersimpan di perangkatmu</span>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="flex items-start gap-3 rounded-2xl border border-neutral-200/80 bg-white/90 p-4 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md hover:shadow-sky-950/5"
              >
                <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${feature.tone}`}>
                  <Icon className="size-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#111111]">{feature.title}</p>
                  <p className="mt-0.5 text-xs leading-5 text-neutral-500">{feature.text}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="animate-fade-up relative order-1 flex flex-col items-center lg:order-2" style={{ animationDelay: '80ms' }}>
        <div className="relative grid w-full max-w-md place-items-center py-20 lg:py-24">
          <span className="absolute size-[280px] rounded-full bg-sky-100/60 sm:size-[340px]" />
          <span className="absolute size-[210px] rounded-full border border-sky-200/70 bg-white/70 sm:size-[260px]" />
          <div className="relative z-10 sm:scale-110">
            <SharkMascot stage="standby" mouth="closed" />
          </div>

          <div className="absolute top-2 left-4 hidden rounded-2xl border border-neutral-200/80 bg-white/95 px-3.5 py-2.5 shadow-sm sm:block">
            <p className="text-[11px] text-neutral-400">Hiro bilang</p>
            <p className="text-xs font-medium text-[#111111]">Halo! Mau belajar apa hari ini?</p>
          </div>
          <div className="absolute right-4 bottom-2 hidden rounded-2xl border border-neutral-200/80 bg-white/95 px-3.5 py-2.5 shadow-sm sm:block">
            <p className="text-[11px] text-neutral-400">Nilai latihan</p>
            <p className="text-xs font-semibold text-emerald-600">Naik terus tiap hari</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProfileStep({ onBack }: { onBack: () => void }) {
  const { saveProfile } = useLearning();

  return (
    <div className="relative z-10 mx-auto grid w-full max-w-5xl items-start gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
      <div className="animate-fade-up lg:sticky lg:top-12">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-500 transition hover:text-[#111111]"
        >
          <ArrowLeft className="size-4" />
          Kembali
        </button>

        <div className="mt-6">
          <Logo height={30} />
        </div>
        <h1 className="mt-6 text-2xl font-semibold tracking-tight text-[#111111] sm:text-3xl">Buat profil belajar</h1>
        <p className="mt-2 max-w-sm text-sm leading-6 text-neutral-500">
          Lumi menyesuaikan bahasa, contoh, dan cara jelasin materi biar pas sama kamu.
        </p>

        <div className="mt-8 hidden items-center gap-4 rounded-2xl border border-neutral-200/80 bg-white/90 p-4 shadow-xs lg:flex">
          <div className="size-24 shrink-0 overflow-hidden rounded-full">
            <div className="origin-top-left scale-[0.5]">
              <div className="size-48">
                <SharkMascot stage="standby" mouth="closed" />
              </div>
            </div>
          </div>
          <p className="text-sm leading-6 text-neutral-600">
            Hiro siap menemanimu. Cukup isi data singkat di samping, tidak sampai satu menit.
          </p>
        </div>
      </div>

      <div
        className="animate-fade-up rounded-2xl border border-neutral-200/80 bg-white/95 p-5 shadow-xs sm:p-6 lg:p-8"
        style={{ animationDelay: '60ms' }}
      >
        <ProfileForm submitLabel="Mulai belajar" onSubmit={saveProfile} />
      </div>
    </div>
  );
}

export function OnboardingPage() {
  const [step, setStep] = useState<'welcome' | 'profile'>('welcome');

  return (
    <div className="relative flex min-h-dvh items-center overflow-hidden px-4 py-10 sm:px-8 sm:py-12 lg:py-8">
      <OceanSurfaceBg />
      {step === 'welcome' ? <Welcome onStart={() => setStep('profile')} /> : <ProfileStep onBack={() => setStep('welcome')} />}
    </div>
  );
}
