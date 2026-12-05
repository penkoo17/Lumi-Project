import { FishSchoolMotif, JellyfishMotif, MantaMotif, WhaleMotif } from '../../components/ui/SeaMotifs';

interface OceanBackdropProps {
  scrollTop: number;
  progress: number;
}

type RGB = [number, number, number];

function lerp(a: number, b: number, t: number): number {
  return Math.round(a + (b - a) * t);
}

function blendStops(stops: RGB[], t: number): string {
  const clamped = Math.max(0, Math.min(1, t));
  const scaled = clamped * (stops.length - 1);
  const idx = Math.min(stops.length - 2, Math.floor(scaled));
  const localT = scaled - idx;
  const [r1, g1, b1] = stops[idx];
  const [r2, g2, b2] = stops[idx + 1];
  return `rgb(${lerp(r1, r2, localT)}, ${lerp(g1, g2, localT)}, ${lerp(b1, b2, localT)})`;
}

const TOP_STOPS: RGB[] = [
  [255, 255, 255],
  [246, 251, 255],
  [235, 247, 255],
];

const BOTTOM_STOPS: RGB[] = [
  [248, 252, 255],
  [236, 248, 255],
  [220, 240, 253],
];

const BUBBLES = [
  { top: '14%', left: '5%', size: 6, delay: '0s', duration: '10s' },
  { top: '24%', left: '92%', size: 7, delay: '1.6s', duration: '12s' },
  { top: '42%', left: '8%', size: 5, delay: '3.1s', duration: '11s' },
  { top: '60%', left: '90%', size: 6, delay: '0.8s', duration: '13s' },
  { top: '78%', left: '6%', size: 7, delay: '2.4s', duration: '10.5s' },
  { top: '88%', left: '87%', size: 5, delay: '4s', duration: '11.5s' },
];

export function OceanBackdrop({ scrollTop, progress }: OceanBackdropProps) {
  const clamped = Math.max(0, Math.min(1, progress));
  const topColor = blendStops(TOP_STOPS, clamped);
  const bottomColor = blendStops(BOTTOM_STOPS, clamped);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{
        background: `linear-gradient(180deg, ${topColor} 0%, ${bottomColor} 100%)`,
      }}
    >
      {/* Layer 1: Whisper-light top sunbeams */}
      <div
        className="absolute inset-x-0 -top-12 h-80 will-change-transform"
        style={{
          opacity: Math.max(0.25, 1 - clamped * 0.7),
          transform: `translate3d(0, ${-scrollTop * 0.1}px, 0)`,
        }}
      >
        <svg viewBox="0 0 1440 320" preserveAspectRatio="none" className="animate-ocean-ray h-full w-full">
          <defs>
            <linearGradient id="whisper-ray" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#bae6fd" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#e0f2fe" stopOpacity="0" />
            </linearGradient>
          </defs>
          <polygon points="360,0 500,0 320,320 150,320" fill="url(#whisper-ray)" />
          <polygon points="680,0 820,0 920,320 710,320" fill="url(#whisper-ray)" />
          <polygon points="980,0 1100,0 1280,320 1110,320" fill="url(#whisper-ray)" />
        </svg>
      </div>

      {/* Layer 2: Delicate wave contours */}
      <div
        className="absolute inset-x-[-30px] top-[28%] will-change-transform"
        style={{
          transform: `translate3d(0, ${-scrollTop * 0.2}px, 0)`,
        }}
      >
        <svg viewBox="0 0 1440 420" fill="none" className="animate-ocean-wave-reverse w-full">
          <path
            d="M-40 120 C 280 55, 580 185, 920 115 C 1180 60, 1340 140, 1480 100"
            stroke="#7dd3fc"
            strokeOpacity="0.34"
            strokeWidth="1.25"
          />
          <path
            d="M-40 280 C 310 225, 640 340, 980 265 C 1220 215, 1360 300, 1480 260"
            stroke="#bae6fd"
            strokeOpacity="0.48"
            strokeWidth="1.25"
          />
        </svg>
      </div>

      {/* Layer 3: Subtle Parallax Sea Creatures (upper fish -> mid manta -> deep jellyfish & whale) */}
      <div
        className="absolute inset-0 will-change-transform"
        style={{
          transform: `translate3d(0, ${-scrollTop * 0.16}px, 0)`,
        }}
      >
        <div className="animate-ocean-wave absolute top-[12%] right-[5%] text-sky-600 opacity-[0.08]">
          <FishSchoolMotif className="w-24 sm:w-28" />
        </div>
        <div className="animate-ocean-wave-reverse absolute top-[44%] left-[3%] text-sky-700 opacity-[0.07]">
          <MantaMotif className="w-28 sm:w-36" />
        </div>
        <div className="animate-ocean-bubble absolute top-[72%] right-[5%] text-sky-600 opacity-[0.09]">
          <JellyfishMotif className="w-16 sm:w-20" />
        </div>
        <div className="animate-ocean-wave absolute bottom-[6%] left-[6%] text-sky-800 opacity-[0.07]">
          <WhaleMotif className="w-36 sm:w-44" />
        </div>
      </div>

      {/* Layer 4: Subtle floating pale-blue bubbles */}
      <div
        className="absolute inset-0 will-change-transform"
        style={{
          transform: `translate3d(0, ${-scrollTop * 0.34}px, 0)`,
        }}
      >
        {BUBBLES.map((bubble, idx) => (
          <span
            key={idx}
            className="animate-ocean-bubble absolute rounded-full border border-sky-200/80 bg-sky-100/45"
            style={{
              top: bubble.top,
              left: bubble.left,
              width: `${bubble.size}px`,
              height: `${bubble.size}px`,
              animationDelay: bubble.delay,
              animationDuration: bubble.duration,
            }}
          />
        ))}
      </div>
    </div>
  );
}
