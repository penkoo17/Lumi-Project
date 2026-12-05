import { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useLearning } from '../../state/learning-context';
import { Button } from '../../components/ui/Button';
import { Logo } from '../../components/ui/Logo';
import { OceanSurfaceBg } from '../../components/ui/OceanSurfaceBg';
import { SharkMascot } from '../voice/SharkMascot';
import { ProfileForm } from '../profile/ProfileForm';

function Welcome({ onStart }: { onStart: () => void }) {
  return (
    <div className="relative z-10 mx-auto grid w-full max-w-5xl items-center gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
      {/* Mobile centered logo */}
      <div className="flex justify-center lg:hidden">
        <Logo height={30} />
      </div>

      {/* Left copy (below mascot on mobile) */}
      <div className="animate-fade-up order-2 min-w-0 text-center lg:order-1 lg:text-left">
        <div className="hidden lg:block">
          <Logo height={34} />
        </div>

        <h1 className="text-[28px] leading-[1.18] font-semibold tracking-tight text-[#111111] sm:text-4xl lg:mt-8 lg:text-[46px]">
          Belajar apa saja, dengan cara yang pas buat kamu.
        </h1>
        <p className="mx-auto mt-3.5 max-w-md text-sm leading-6 text-neutral-500 sm:text-[15px] sm:leading-7 lg:mx-0 lg:mt-5">
          Lumi menyesuaikan bahasa, contoh, dan alur belajar sesuai usia dan jenjangmu—lewat tulisan maupun ngobrol
          langsung.
        </p>

        <div className="mt-7 flex flex-col items-center gap-3 sm:mt-9 lg:flex-row lg:items-center">
          <Button
            size="lg"
            onClick={onStart}
            iconRight={<ArrowRight className="size-4" />}
            className="w-full max-w-xs sm:w-auto"
          >
            Mulai sekarang
          </Button>
          <span className="text-xs text-neutral-400">Gratis · Tanpa daftar akun</span>
        </div>
      </div>

      {/* Right mascot (top center on mobile) */}
      <div
        className="animate-fade-up relative order-1 flex min-w-0 justify-center lg:order-2"
        style={{ animationDelay: '70ms' }}
      >
        <div className="relative grid place-items-center py-2 sm:py-6 lg:py-16">
          <span className="absolute size-44 rounded-full bg-sky-100/65 sm:size-64 lg:size-80" />
          <span className="absolute size-36 rounded-full border border-sky-200/70 bg-white/80 sm:size-52 lg:size-64" />
          <div className="relative z-10 scale-[0.76] sm:scale-95 lg:scale-110">
            <SharkMascot stage="standby" mouth="closed" />
          </div>

          <div className="absolute top-2 -left-4 hidden rounded-2xl border border-neutral-200/80 bg-white/95 px-3.5 py-2.5 shadow-sm lg:block">
            <p className="text-[11px] text-neutral-400">Hiro bilang</p>
            <p className="text-xs font-medium text-[#111111]">Halo! Mau belajar apa hari ini?</p>
          </div>
          <div className="absolute -right-2 bottom-2 hidden rounded-2xl border border-neutral-200/80 bg-white/95 px-3.5 py-2.5 shadow-sm lg:block">
            <p className="text-[11px] text-neutral-400">Belajar adaptif</p>
            <p className="text-xs font-semibold text-sky-600">Sesuai gaya belajarmu</p>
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
      <div className="animate-fade-up min-w-0 lg:sticky lg:top-12">
        <div className="flex items-center justify-between gap-3 lg:block">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-neutral-200/80 bg-white/90 px-3 py-1.5 text-xs font-medium text-neutral-600 transition hover:text-[#111111] lg:border-0 lg:bg-transparent lg:p-0 lg:text-sm"
          >
            <ArrowLeft className="size-3.5 lg:size-4" />
            Kembali
          </button>

          <div className="shrink-0 lg:mt-6">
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
        className="animate-fade-up min-w-0 overflow-hidden rounded-2xl border border-neutral-200/80 bg-white/95 p-4 shadow-xs sm:p-6 lg:p-8"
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
    <div className="relative flex min-h-dvh w-full items-center justify-center overflow-x-hidden px-4 py-8 sm:px-8 lg:py-10">
      <OceanSurfaceBg />
      {step === 'welcome' ? <Welcome onStart={() => setStep('profile')} /> : <ProfileStep onBack={() => setStep('welcome')} />}
    </div>
  );
}
