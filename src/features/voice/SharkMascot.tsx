import { useEffect, useState } from 'react';
import { cn } from '../../lib/utils';

export type VoiceStage = 'standby' | 'listening' | 'thinking' | 'speaking';
export type MouthFrame = 'closed' | 'half' | 'wide';

export type MascotPersona = 'hiro' | 'nala';

interface SharkMascotProps {
  persona?: MascotPersona;
  stage: VoiceStage;
  mouth: MouthFrame;
  onClick?: () => void;
}

export function SharkMascot({ persona = 'hiro', stage, mouth, onClick }: SharkMascotProps) {
  const palette =
    persona === 'nala'
      ? { body: '#5eead4', fin: '#2dd4bf', tail: '#0d9488', dorsal: '#14b8a6', gill: '#0f766e' }
      : { body: '#38bdf8', fin: '#0ea5e9', tail: '#0284c7', dorsal: '#0ea5e9', gill: '#0369a1' };
  const [blinking, setBlinking] = useState(false);

  useEffect(() => {
    let blinkTimeout: number | undefined;
    const interval = window.setInterval(() => {
      setBlinking(true);
      blinkTimeout = window.setTimeout(() => setBlinking(false), 150);
    }, 3200);

    return () => {
      window.clearInterval(interval);
      if (blinkTimeout) window.clearTimeout(blinkTimeout);
    };
  }, []);

  const isTalkingOpen = stage === 'speaking' && mouth !== 'closed';
  const isWide = stage === 'speaking' && mouth === 'wide';
  const isThinking = stage === 'thinking';
  const isListening = stage === 'listening';
  const isIdle = stage === 'standby';

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Maskot Hiu ${persona === 'nala' ? 'Nala' : 'Hiro'}`}
      className="group relative flex items-center justify-center focus:outline-none"
    >
      {/* Ambient Aura Rings */}
      <span
        className={cn(
          'pointer-events-none absolute size-56 rounded-full transition-all duration-500 sm:size-64',
          isListening && 'animate-ping bg-sky-200/35',
          stage === 'speaking' && 'scale-105 bg-sky-100/60',
          isThinking && 'animate-pulse bg-sky-100/50',
          isIdle && 'bg-sky-50/70',
        )}
        style={{ animationDuration: isListening ? '2.2s' : undefined }}
      />
      <span
        className={cn(
          'pointer-events-none absolute size-48 rounded-full border transition-all duration-300 sm:size-56',
          isListening
            ? 'border-sky-300/80 bg-white/85 shadow-[0_12px_40px_rgba(14,165,233,0.14)]'
            : stage === 'speaking'
              ? 'border-sky-300/70 bg-white/95 shadow-[0_14px_44px_rgba(14,165,233,0.16)]'
              : 'border-neutral-200/80 bg-white/90 shadow-sm',
        )}
      />

      {/* Idle tiny floating ambient bubble */}
      {isIdle && (
        <span
          aria-hidden="true"
          className="animate-ocean-bubble pointer-events-none absolute top-3 right-8 size-2.5 rounded-full border border-sky-300/80 bg-sky-100/60"
        />
      )}

      {/* Thinking Bubbles */}
      {isThinking && (
        <div className="pointer-events-none absolute -top-2 right-5 z-20 flex items-end gap-1.5">
          <span className="size-2 animate-bounce rounded-full bg-sky-300" style={{ animationDelay: '0ms' }} />
          <span className="size-3 animate-bounce rounded-full bg-sky-400" style={{ animationDelay: '160ms' }} />
          <span className="grid size-6 animate-bounce place-items-center rounded-full bg-[#111111] text-[10px] font-bold text-sky-300" style={{ animationDelay: '320ms' }}>
            ?
          </span>
        </div>
      )}

      {/* PNGTuber Shark Character with distinct Idle, Listening, Thinking, and Speaking frames */}
      <div
        className={cn(
          'relative z-10 size-44 transition-transform duration-100 select-none sm:size-52',
          isIdle && 'animate-shark-idle',
          isListening && '-rotate-2 scale-[1.03]',
          isThinking && 'animate-shark-think',
          isTalkingOpen && !isWide && '-translate-y-1.5 scale-[1.02]',
          isWide && '-translate-y-3 scale-[1.05]',
        )}
      >
        <svg viewBox="0 0 220 220" fill="none" className="size-full drop-shadow-sm">
          {/* Tail Fin with gentle idle/speaking wag */}
          <g
            className={cn(
              'origin-[172px_145px] transition-transform duration-150',
              isIdle && 'animate-shark-tail',
              isTalkingOpen && 'rotate-6',
              isWide && 'rotate-12',
            )}
          >
            <path
              d="M168 142c14-12 28-14 34-6-4 9-11 16-20 19 8 4 14 11 16 19-10 4-23-1-32-13l2-19Z"
              fill={palette.tail}
              stroke="#111111"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
          </g>

          {/* Top Dorsal Fin */}
          <path
            d="M92 42c6-18 22-26 34-24-4 12-3 22 2 30L92 42Z"
            fill={palette.dorsal}
            stroke="#111111"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />

          {/* Left Flipper (normal vs excited vs resting) */}
          <path
            d={
              isWide
                ? 'M44 124c-18 0-30 10-28 20 10 4 24-1 34-10l-6-10Z'
                : isListening
                  ? 'M44 128c-16 4-26 14-24 23 10 3 23-4 32-14l-8-9Z'
                  : 'M44 132c-16 8-25 20-21 28 10 2 23-6 31-17l-10-11Z'
            }
            fill={palette.body}
            stroke="#111111"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />

          {/* Right Flipper (raised to chin when thinking!) */}
          {!isThinking && (
            <path
              d={
                isWide
                  ? 'M172 124c18 0 30 10 28 20-10 4-24-1-34-10l6-10Z'
                  : isListening
                    ? 'M172 128c16 4 26 14 24 23-10 3-23-4-32-14l8-9Z'
                    : 'M172 132c16 8 25 20 21 28-10 2-23-6-31-17l10-11Z'
              }
              fill={palette.body}
              stroke="#111111"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
          )}

          {/* Chubby Shark Head & Body */}
          <path
            d="M108 38c-40 0-68 29-68 69 0 36 25 63 68 63s68-27 68-63c0-40-28-69-68-69Z"
            fill={palette.body}
            stroke="#111111"
            strokeWidth="3.4"
          />

          {/* Crisp White Shark Belly Patch */}
          <path
            d="M58 118c0-18 21-30 50-30s50 12 50 30c0 29-20 49-50 49s-50-20-50-49Z"
            fill="#ffffff"
          />

          {/* Cute Little Gills */}
          <path
            d="M52 102c-2 4-2 8 0 12M57 104c-1.5 3.5-1.5 7 0 10.5"
            stroke={palette.gill}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M164 102c2 4 2 8 0 12M159 104c1.5 3.5 1.5 7 0 10.5"
            stroke={palette.gill}
            strokeWidth="2.4"
            strokeLinecap="round"
          />

          {/* Nala: sanggul rapi */}
          {persona === 'nala' && (
            <g transform="translate(-20 2)">
              <circle cx="98" cy="30" r="15" fill="#6b4f6e" stroke="#111111" strokeWidth="3" />
              <path d="M88 26c6-4 14-4 20 0M89 33c6-3 13-3 19 0" stroke="#4a3550" strokeWidth="2" strokeLinecap="round" />
              <path d="M70 52c10-12 26-17 42-14-10 5-17 12-20 20-8-2-16-4-22-6Z" fill="#6b4f6e" stroke="#111111" strokeWidth="2.6" strokeLinejoin="round" />
            </g>
          )}

          {/* Rosy Cheeks */}
          <ellipse
            cx="68"
            cy="106"
            rx="7.5"
            ry="4.5"
            fill="#fda4af"
            fillOpacity={isWide ? 0.9 : 0.72}
          />
          <ellipse
            cx="148"
            cy="106"
            rx="7.5"
            ry="4.5"
            fill="#fda4af"
            fillOpacity={isWide ? 0.9 : 0.72}
          />

          {/* Eyebrows — Expressive Mimik per State! */}
          {isThinking ? (
            <>
              {/* One eyebrow knitted down, one raised high ("hmm...") */}
              <path d="M70 76c5 3 11 4 17 2" stroke="#111111" strokeWidth="2.6" strokeLinecap="round" />
              <path d="M129 73c6-5 13-5 18 0" stroke="#111111" strokeWidth="2.6" strokeLinecap="round" />
            </>
          ) : isListening ? (
            <>
              {/* Eager raised brows */}
              <path d="M71 75c5-4 11-4 16 0" stroke="#111111" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M129 75c5-4 11-4 16 0" stroke="#111111" strokeWidth="2.4" strokeLinecap="round" />
            </>
          ) : isWide ? (
            <>
              {/* Excited host brows */}
              <path d="M70 74c5-5 12-5 17-1" stroke="#111111" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M129 73c5-4 12-4 17 1" stroke="#111111" strokeWidth="2.5" strokeLinecap="round" />
            </>
          ) : null}

          {/* Eyes (Blink / Thinking looking up-right / Happy wide speaking / Listening / Normal) */}
          {blinking ? (
            <>
              <path d="M72 91c4 3 10 3 14 0" stroke="#111111" strokeWidth="3.2" strokeLinecap="round" />
              <path d="M130 91c4 3 10 3 14 0" stroke="#111111" strokeWidth="3.2" strokeLinecap="round" />
            </>
          ) : isWide ? (
            /* Cheerful excited smiling eyes (^ ^) on wide voice peaks */
            <>
              <path d="M71 92c4-6 12-6 16 0" stroke="#111111" strokeWidth="3.4" strokeLinecap="round" />
              <path d="M129 92c4-6 12-6 16 0" stroke="#111111" strokeWidth="3.4" strokeLinecap="round" />
            </>
          ) : isThinking ? (
            /* Eyes glancing up-right toward the thought bubbles */
            <>
              <circle cx="82" cy="86" r="6.5" fill="#111111" />
              <circle cx="84.5" cy="83.5" r="2.3" fill="#ffffff" />
              <circle cx="140" cy="86" r="6.5" fill="#111111" />
              <circle cx="142.5" cy="83.5" r="2.3" fill="#ffffff" />
            </>
          ) : (
            <>
              <circle cx="79" cy="90" r={isListening ? 7.6 : 6.8} fill="#111111" />
              <circle cx="81.5" cy="87.5" r="2.5" fill="#ffffff" />
              <circle cx="76.8" cy="92.5" r="1.1" fill="#ffffff" />

              <circle cx="137" cy="90" r={isListening ? 7.6 : 6.8} fill="#111111" />
              <circle cx="139.5" cy="87.5" r="2.5" fill="#ffffff" />
              <circle cx="134.8" cy="92.5" r="1.1" fill="#ffffff" />
            </>
          )}

          {/* Nala: kacamata khas ibu-ibu, bulu mata, anting mutiara */}
          {persona === 'nala' && (
            <g>
              <path d="M70 80l-5-5M74 78l-3-6M148 80l5-5M144 78l3-6" stroke="#111111" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M62 86c-8-1-14-4-18-6M154 86c8-1 14-4 18-6" stroke="#7c2d52" strokeWidth="3" strokeLinecap="round" />
              <path d="M64 84c0-8 8-14 18-14s17 5 17 13c0 9-8 17-18 17s-17-6-17-16Z" fill="#ffffff" fillOpacity="0.28" stroke="#7c2d52" strokeWidth="3.6" strokeLinejoin="round" />
              <path d="M152 84c0-8-8-14-18-14s-17 5-17 13c0 9 8 17 18 17s17-6 17-16Z" fill="#ffffff" fillOpacity="0.28" stroke="#7c2d52" strokeWidth="3.6" strokeLinejoin="round" />
              <path d="M99 86c5-4 13-4 18 0" stroke="#7c2d52" strokeWidth="3.2" strokeLinecap="round" />
              <path d="M70 76c3-2 6-3 9-3" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.8" />
              <path d="M58 100c-4 14-2 34 6 46M158 100c4 14 2 34-6 46" stroke="#c9a227" strokeWidth="1.6" strokeDasharray="1.5 3.5" strokeLinecap="round" fill="none" />
              <circle cx="46" cy="124" r="3.4" fill="#fdf2f8" stroke="#111111" strokeWidth="1.6" />
              <circle cx="170" cy="124" r="3.4" fill="#fdf2f8" stroke="#111111" strokeWidth="1.6" />
            </g>
          )}

          {/* Mouth — Expressive PNGTuber Frames */}
          {isThinking ? (
            /* Squiggly pondering mouth ("hmm...") */
            <path
              d="M96 113c4-3 8 3 12 0s8 3 12-1"
              stroke="#111111"
              strokeWidth="3"
              strokeLinecap="round"
            />
          ) : mouth === 'closed' || stage !== 'speaking' ? (
            isListening ? (
              <ellipse cx="108" cy="112" rx="5.5" ry="6.5" fill="#111111" />
            ) : (
              persona === 'nala' ? null : (
                <g>
                  <path
                    d="M95 110c4 5.5 22 5.5 26 0"
                    stroke="#111111"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <path d="M101 112l2.5 4.5 2.5-4" fill="#ffffff" stroke="#111111" strokeWidth="1.8" strokeLinejoin="round" />
                </g>
              )
            )
          ) : mouth === 'half' ? (
            <g>
              <path
                d="M90 107c6-2 30-2 36 0 1 11-7 18-18 18s-19-7-18-18Z"
                fill="#881337"
                stroke="#111111"
                strokeWidth="2.8"
                strokeLinejoin="round"
              />
              <path
                d="M96 107l4 5 4-5 4 5 4-5 4 5 4-5"
                fill="#ffffff"
                stroke="#111111"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <ellipse cx="108" cy="120" rx="9" ry="4" fill="#fb7185" />
            </g>
          ) : (
            <g>
              <path
                d="M84 104c8-3 40-3 48 0 2 18-9 29-24 29s-26-11-24-29Z"
                fill="#881337"
                stroke="#111111"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <ellipse cx="108" cy="124" rx="13" ry="7" fill="#fb7185" />
              <path
                d="M89 104l4.5 6.5 4.5-6.5 5 6.5 5-6.5 5 6.5 5-6.5 4.5 6.5 4.5-6.5"
                fill="#ffffff"
                stroke="#111111"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
            </g>
          )}

          {persona === 'nala' && (stage !== 'speaking' || mouth === 'closed') && !isThinking && !isListening && (
            <path d="M97 111c4 5 18 5 22 0" stroke="#be185d" strokeWidth="3.6" strokeLinecap="round" />
          )}

          {/* Right Flipper raised to chin when thinking (in front of belly) */}
          {isThinking && (
            <path
              d="M156 138c-12-10-22-16-30-15-5 4-2 13 6 20 9 7 19 8 26 2l-2-7Z"
              fill={palette.body}
              stroke="#111111"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
          )}

          {/* Little Sparkle Star above Shark */}
          <path
            d="M156 42l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5 2.5-6Z"
            fill="#fbbf24"
          />
        </svg>
      </div>
    </button>
  );
}
