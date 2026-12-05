import { FishSchoolMotif, WhaleMotif } from './SeaMotifs';

export function OceanSurfaceBg() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-white"
    >
      {/* Subtle pale sky-blue top sheen */}
      <div
        className="absolute inset-x-0 top-0 h-60"
        style={{
          background:
            'radial-gradient(ellipse at 50% -20%, rgba(186, 230, 253, 0.38) 0%, rgba(224, 242, 254, 0.12) 52%, transparent 78%)',
        }}
      />

      {/* Whisper-thin drifting fish school in upper right */}
      <div className="animate-ocean-wave-reverse absolute top-14 right-[7%] hidden opacity-[0.14] text-sky-600 sm:block">
        <FishSchoolMotif className="w-24" />
      </div>

      {/* Whisper-thin graceful whale silhouette near bottom left */}
      <div className="animate-ocean-wave absolute bottom-10 left-[5%] opacity-[0.11] text-sky-700">
        <WhaleMotif className="w-36 sm:w-44" />
      </div>

      {/* Delicate bottom wave contour */}
      <svg
        viewBox="0 0 1440 160"
        preserveAspectRatio="none"
        className="animate-ocean-wave absolute inset-x-[-24px] bottom-0 h-28 w-[calc(100%+48px)] opacity-65"
      >
        <path
          d="M0 92 C 320 44, 640 136, 980 84 C 1200 50, 1340 98, 1440 78 L1440 160 L0 160 Z"
          fill="#e0f2fe"
          fillOpacity="0.48"
        />
        <path
          d="M0 116 C 300 78, 620 148, 960 106 C 1180 78, 1330 118, 1440 102"
          fill="none"
          stroke="#bae6fd"
          strokeOpacity="0.55"
          strokeWidth="1.2"
        />
      </svg>
    </div>
  );
}
