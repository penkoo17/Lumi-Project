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
    <div className="relative z-10 mx-auto flex min-h-[calc(100dvh-2.5rem)] w-full max-w-5xl flex-col justify-between gap-5 lg:grid lg:min-h-0 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16">
      {/* Mobile top bar — pinned cleanly near top for even top/bottom balance */}
      <div className="flex items-center justify-between lg:hidden -mt-1">
        <Logo height={56} />
        <span className="rounded-full border border-neutral-200/80 bg-white/85 px-2.5 py-1 text-[11px] font-medium text-neutral-500">
          Gratis · Tanpa akun
        </span>
      </div>

      {/* Right elevated visual showcase card (middle on mobile, right on PC) */}
      <div
        className="animate-fade-up relative min-w-0 lg:order-2"
        style={{ animationDelay: '70ms' }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-4 hidden rounded-[36px] bg-gradient-to-tr from-sky-200/40 via-sky-100/20 to-transparent blur-2xl lg:block"
        />
        <div className="relative overflow-hidden rounded-[26px] border border-sky-200/75 bg-gradient-to-b from-sky-50/90 via-white/95 to-white p-4 shadow-[0_20px_50px_-24px_rgba(14,165,233,0.28)] sm:p-6 lg:rounded-[30px] lg:p-7">
          {/* Subtle top status row */}
          <div className="flex items-center justify-between text-[11px] font-medium text-neutral-500">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#111111]">
              <span className="size-2 rounded-full bg-emerald-500 ring-4 ring-emerald-500/15" />
              Hiro si Hiu
            </span>
            <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-medium text-sky-700 ring-1 ring-sky-200/70">
              Siap nemenin belajar
            </span>
          </div>

          {/* Mascot center stage */}
          <div className="relative my-1 flex justify-center sm:my-3 lg:my-4">
            <div className="scale-[0.76] sm:scale-95 lg:scale-100">
              <SharkMascot stage="standby" mouth="closed" />
            </div>
          </div>

          {/* Mini live-conversation preview */}
          <div className="space-y-2 rounded-2xl border border-neutral-200/70 bg-neutral-50/85 p-3 text-xs lg:p-3.5">
            <div className="flex justify-end">
              <span className="rounded-2xl rounded-br-sm bg-[#111111] px-3 py-1.5 text-[11px] font-medium text-white shadow-xs">
                Kenapa langit warnanya biru?
              </span>
            </div>
            <div className="flex justify-start">
              <span className="max-w-[92%] rounded-2xl rounded-bl-sm border border-neutral-200/80 bg-white px-3 py-1.5 text-[11px] leading-relaxed text-neutral-700 shadow-2xs">
                Cahaya matahari dipecah atmosfer—gelombang biru paling mudah menyebar ke segala arah!
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Left copy & CTA (bottom on mobile, left on PC) */}
      <div className="animate-fade-up min-w-0 lg:order-1 lg:flex lg:flex-col lg:self-stretch">
        <div className="hidden lg:block">
          <Logo height={76} />
        </div>

        <div className="lg:my-auto lg:pb-10">
        <h1 className="text-center text-[28px] leading-[1.14] font-semibold tracking-tight text-[#111111] sm:text-4xl lg:text-left lg:text-[52px] lg:leading-[1.1]">
          Belajar apa saja,{' '}
          <span className="text-sky-600">sesuai caramu.</span>
        </h1>

        <div className="mt-5 flex flex-col gap-3 sm:mt-7 lg:mt-8 lg:flex-row lg:items-center lg:gap-4">
          <Button
            size="lg"
            onClick={onStart}
            iconRight={<ArrowRight className="size-4" />}
            className="w-full rounded-2xl shadow-md shadow-black/10 lg:w-auto lg:px-7"
          >
            Mulai sekarang
          </Button>
          <span className="hidden text-xs font-medium text-neutral-400 lg:inline">Gratis · Tanpa daftar akun</span>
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
            <Logo height={40} />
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
    <div className="relative flex min-h-dvh w-full items-center justify-center overflow-x-hidden px-4 py-5 sm:px-8 lg:py-10">
      <OceanSurfaceBg />
      {step === 'welcome' ? <Welcome onStart={() => setStep('profile')} /> : <ProfileStep onBack={() => setStep('welcome')} />}
    </div>
  );
}
