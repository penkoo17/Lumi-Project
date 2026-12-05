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
    <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-6 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
      {/* Mobile-only top logo */}
      <div className="flex items-center justify-between lg:hidden">
        <Logo height={28} />
        <span className="inline-flex items-center gap-1 rounded-full border border-sky-200/80 bg-sky-50/80 px-2.5 py-1 text-[11px] font-medium text-sky-700">
          <Sparkles className="size-3" />
          AI Belajar
        </span>
      </div>

      <div className="animate-fade-up order-2 lg:order-1">
        <div className="hidden lg:block">
          <Logo height={34} />
          <span className="mt-8 inline-flex items-center gap-1.5 rounded-full border border-sky-200/80 bg-sky-50/80 px-3 py-1 text-xs font-medium text-sky-700">
            <Sparkles className="size-3.5" />
            Teman belajar berbasis AI
          </span>
        </div>

        <h1 className="text-center text-[26px] leading-tight font-semibold tracking-tight text-[#111111] sm:text-4xl lg:mt-4 lg:text-left lg:text-[44px]">
          Belajar apa saja, dengan cara yang pas buat kamu.
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-center text-sm leading-6 text-neutral-500 sm:text-[15px] sm:leading-7 lg:mx-0 lg:mt-4 lg:text-left">
          Lumi menyesuaikan bahasa, contoh, dan alur belajar dengan usia dan jenjangmu. Bisa lewat tulisan, bisa juga
          ngobrol langsung lewat suara.
        </p>

        <div className="mt-6 flex flex-col items-center gap-2.5 sm:mt-8 sm:flex-row lg:items-center">
          <Button size="lg" onClick={onStart} iconRight={<ArrowRight className="size-4" />} className="w-full sm:w-auto">
            Mulai sekarang
          </Button>
          <span className="text-center text-[11px] text-neutral-400 sm:text-xs lg:text-left">
            Gratis · tanpa daftar akun · tersimpan di perangkatmu
          </span>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-2.5 sm:mt-10 sm:grid-cols-2 sm:gap-3">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="flex items-start gap-3 rounded-2xl border border-neutral-200/80 bg-white/90 p-3.5 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md hover:shadow-sky-950/5 sm:p-4"
              >
                <span className={`grid size-8 shrink-0 place-items-center rounded-xl sm:size-9 ${feature.tone}`}>
                  <Icon className="size-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold text-[#111111] sm:text-sm">{feature.title}</p>
                  <p className="mt-0.5 text-xs leading-5 text-neutral-500">{feature.text}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="animate-fade-up relative order-1 flex flex-col items-center lg:order-2" style={{ animationDelay: '80ms' }}>
        <div className="relative grid w-full max-w-md place-items-center py-2 sm:py-10 lg:py-24">
          <span className="absolute size-44 rounded-full bg-sky-100/60 sm:size-[300px] lg:size-[340px]" />
          <span className="absolute size-36 rounded-full border border-sky-200/70 bg-white/70 sm:size-[230px] lg:size-[260px]" />
          <div className="relative z-10 scale-[0.78] sm:scale-100 lg:scale-110">
            <SharkMascot stage="standby" mouth="closed" />
          </div>

          <div className="absolute top-2 left-4 hidden rounded-2xl border border-neutral-200/80 bg-white/95 px-3.5 py-2.5 shadow-sm lg:block">
            <p className="text-[11px] text-neutral-400">Hiro bilang</p>
            <p className="text-xs font-medium text-[#111111]">Halo! Mau belajar apa hari ini?</p>
          </div>
          <div className="absolute right-4 bottom-2 hidden rounded-2xl border border-neutral-200/80 bg-white/95 px-3.5 py-2.5 shadow-sm lg:block">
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
    <div className="relative z-10 mx-auto grid w-full max-w-5xl items-start gap-5 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
      <div className="animate-fade-up lg:sticky lg:top-12">
        <div className="flex items-center justify-between lg:block">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200/80 bg-white/90 px-3 py-1.5 text-xs font-medium text-neutral-600 transition hover:text-[#111111] lg:border-0 lg:bg-transparent lg:p-0 lg:text-sm"
          >
            <ArrowLeft className="size-3.5 lg:size-4" />
            Kembali
          </button>

          <div className="lg:mt-6">
            <Logo height={26} />
          </div>
        </div>

        <h1 className="mt-4 text-xl font-semibold tracking-tight text-[#111111] sm:text-2xl lg:mt-6 lg:text-3xl">
          Buat profil belajar
        </h1>
        <p className="mt-1.5 max-w-sm text-xs leading-5 text-neutral-500 sm:text-sm sm:leading-6">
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
        className="animate-fade-up rounded-2xl border border-neutral-200/80 bg-white/95 p-4 shadow-xs sm:p-6 lg:p-8"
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
