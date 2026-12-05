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
    <div className="relative z-10 mx-auto grid w-full max-w-5xl items-center gap-7 lg:grid-cols-[1.08fr_0.92fr] lg:gap-14">
      {/* Mobile top bar */}
      <div className="flex items-center justify-between lg:hidden">
        <Logo height={28} />
        <span className="text-[11px] font-medium text-neutral-400">Gratis · Tanpa akun</span>
      </div>

      {/* Left copy & CTA */}
      <div className="animate-fade-up order-2 min-w-0 lg:order-1">
        <div className="hidden lg:block">
          <Logo height={34} />
        </div>

        <h1 className="text-center text-[30px] leading-[1.14] font-semibold tracking-tight text-[#111111] sm:text-4xl lg:mt-8 lg:text-left lg:text-[48px]">
          Belajar apa saja,{' '}
          <span className="text-sky-600">sesuai caramu.</span>
        </h1>
        <p className="mx-auto mt-3.5 max-w-md text-center text-sm leading-6 text-neutral-500 sm:text-[15px] sm:leading-7 lg:mx-0 lg:mt-5 lg:text-left">
          Pahami materi rumit lewat penjelasan yang pas dengan usia dan jenjangmu—bisa baca santai, latihan soal, atau
          ngobrol langsung bareng Hiro.
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:mt-8 lg:flex-row lg:items-center">
          <Button
            size="lg"
            onClick={onStart}
            iconRight={<ArrowRight className="size-4" />}
            className="w-full shadow-md shadow-black/10 lg:w-auto"
          >
            Mulai sekarang
          </Button>
          <span className="hidden text-xs text-neutral-400 lg:inline">Gratis · Tanpa daftar akun</span>
        </div>

        {/* Minimalist 3-column highlight strip */}
        <div className="mt-7 grid grid-cols-3 divide-x divide-neutral-200/80 rounded-2xl border border-neutral-200/80 bg-white/85 py-3 text-center backdrop-blur-sm sm:mt-9 lg:max-w-md">
          <div className="px-2">
            <p className="text-sm font-semibold text-[#111111] sm:text-[15px]">TK–Umum</p>
            <p className="mt-0.5 text-[11px] text-neutral-400">Adaptif</p>
          </div>
          <div className="px-2">
            <p className="text-sm font-semibold text-[#111111] sm:text-[15px]">Teks & Suara</p>
            <p className="mt-0.5 text-[11px] text-neutral-400">Interaktif</p>
          </div>
          <div className="px-2">
            <p className="text-sm font-semibold text-[#111111] sm:text-[15px]">100%</p>
            <p className="mt-0.5 text-[11px] text-neutral-400">Gratis</p>
          </div>
        </div>
      </div>

      {/* Right elevated visual showcase card */}
      <div
        className="animate-fade-up order-1 min-w-0 lg:order-2"
        style={{ animationDelay: '70ms' }}
      >
        <div className="relative overflow-hidden rounded-[28px] border border-sky-200/70 bg-gradient-to-b from-sky-50/90 via-white/95 to-white p-4 shadow-[0_20px_50px_-24px_rgba(14,165,233,0.28)] sm:p-6">
          {/* Subtle top status row */}
          <div className="flex items-center justify-between text-[11px] font-medium text-neutral-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-emerald-500" />
              Hiro si Hiu
            </span>
            <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] text-sky-700 ring-1 ring-sky-200/70">
              Siap nemenin belajar
            </span>
          </div>

          {/* Mascot center stage */}
          <div className="relative my-2 flex justify-center sm:my-4">
            <div className="scale-[0.76] sm:scale-95">
              <SharkMascot stage="standby" mouth="closed" />
            </div>
          </div>

          {/* Mini live-conversation preview */}
          <div className="space-y-2 rounded-2xl border border-neutral-200/70 bg-neutral-50/80 p-3 text-xs">
            <div className="flex justify-end">
              <span className="rounded-2xl rounded-br-sm bg-[#111111] px-3 py-1.5 text-[11px] font-medium text-white">
                Kenapa langit warnanya biru?
              </span>
            </div>
            <div className="flex justify-start">
              <span className="max-w-[90%] rounded-2xl rounded-bl-sm border border-neutral-200/80 bg-white px-3 py-1.5 text-[11px] leading-relaxed text-neutral-700">
                Cahaya matahari dipecah atmosfer—gelombang biru paling mudah menyebar ke segala arah!
              </span>
            </div>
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
