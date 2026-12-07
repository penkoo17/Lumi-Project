import { FishSchoolMotif, WhaleMotif } from './SeaMotifs';

interface OceanSurfaceBgProps {
  variant?: 'default' | 'dashboard' | 'voice';
}

export function OceanSurfaceBg({ variant = 'default' }: OceanSurfaceBgProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[#f8fafd]"
    >
      {/* Ambient soft ocean glass mesh */}
      <div
        className="absolute -top-28 left-1/2 h-[340px] w-[680px] -translate-x-1/2 rounded-full blur-3xl"
        style={{
          background:
            variant === 'voice'
              ? 'radial-gradient(circle, rgba(125, 211, 252, 0.36) 0%, rgba(196, 181, 253, 0.16) 48%, transparent 74%)'
              : 'radial-gradient(circle, rgba(125, 211, 252, 0.34) 0%, rgba(224, 242, 254, 0.18) 52%, transparent 76%)',
        }}
      />

      <div
        className="absolute top-[28%] -left-24 h-72 w-72 rounded-full blur-3xl sm:h-96 sm:w-96"
        style={{
          background:
            variant === 'dashboard'
              ? 'radial-gradient(circle, rgba(186, 230, 253, 0.45) 0%, rgba(165, 243, 252, 0.18) 55%, transparent 75%)'
              : 'radial-gradient(circle, rgba(224, 242, 254, 0.42) 0%, transparent 72%)',
        }}
      />

      <div
        className="absolute right-[-10%] bottom-[12%] h-72 w-72 rounded-full blur-3xl sm:h-96 sm:w-96"
        style={{
          background:
            variant === 'dashboard'
              ? 'radial-gradient(circle, rgba(167, 243, 208, 0.26) 0%, rgba(186, 230, 253, 0.28) 52%, transparent 75%)'
              : variant === 'voice'
                ? 'radial-gradient(circle, rgba(153, 246, 228, 0.26) 0%, rgba(186, 230, 253, 0.24) 50%, transparent 74%)'
                : 'radial-gradient(circle, rgba(186, 230, 253, 0.32) 0%, transparent 74%)',
        }}
      />

      {/* Whisper-thin drifting fish school in upper right */}
      <div className="animate-ocean-wave-reverse absolute top-14 right-[7%] hidden text-sky-600 opacity-[0.12] sm:block">
        <FishSchoolMotif className="w-24" />
      </div>

      {/* Whisper-thin graceful whale silhouette near bottom left */}
      <div className="animate-ocean-wave absolute bottom-10 left-[5%] text-sky-700 opacity-[0.09]">
        <WhaleMotif className="w-36 sm:w-44" />
      </div>

      {/* Delicate bottom wave contour */}
      <svg
        viewBox="0 0 1440 160"
        preserveAspectRatio="none"
        className="animate-ocean-wave absolute inset-x-[-24px] bottom-0 h-28 w-[calc(100%+48px)] opacity-60"
      >
        <path
          d="M0 92 C 320 44, 640 136, 980 84 C 1200 50, 1340 98, 1440 78 L1440 160 L0 160 Z"
          fill="#e0f2fe"
          fillOpacity="0.46"
        />
        <path
          d="M0 116 C 300 78, 620 148, 960 106 C 1180 78, 1330 118, 1440 102"
          fill="none"
          stroke="#bae6fd"
          strokeOpacity="0.55"
          strokeWidth="1.2"
        />
      </svg>

      {/* Tactile fine grain texture */}
      <div className="grain-overlay absolute inset-0" />
    </div>
  );
}
