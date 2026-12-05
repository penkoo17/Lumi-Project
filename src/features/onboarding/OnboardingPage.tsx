import { useLearning } from '../../state/learning-context';
import { Logo } from '../../components/ui/Logo';
import { OceanSurfaceBg } from '../../components/ui/OceanSurfaceBg';
import { ProfileForm } from '../profile/ProfileForm';

export function OnboardingPage() {
  const { saveProfile } = useLearning();

  return (
    <div className="relative flex min-h-dvh items-center justify-center overflow-hidden px-4 py-10 sm:px-6 sm:py-12">
      <OceanSurfaceBg />
      <div className="relative z-10 w-full max-w-lg">
        <Logo height={34} />
        <h1 className="mt-8 text-2xl font-semibold tracking-tight text-[#111111] sm:mt-10">Buat profil belajar</h1>
        <p className="mt-2 text-sm leading-6 text-neutral-500">
          Lumi menyesuaikan bahasa, contoh, dan cara jelasin materi biar pas sama kamu.
        </p>
        <div className="mt-6 rounded-2xl border border-neutral-200/80 bg-white/95 p-5 shadow-xs sm:mt-8 sm:p-6">
          <ProfileForm submitLabel="Mulai belajar" onSubmit={saveProfile} />
        </div>
      </div>
    </div>
  );
}
