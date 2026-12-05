import { useCallback, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Lightbulb,
  MessageCircle,
} from 'lucide-react';
import type { LearningSession } from '../../types';
import { Markdown } from '../../components/ui/Markdown';
import { Button } from '../../components/ui/Button';
import { ExplainAgain } from './ExplainAgain';

interface MaterialViewProps {
  session: LearningSession;
  onAskAboutSelection: (text: string) => void;
  onStartQuiz: () => void;
}

interface SelectionPrompt {
  text: string;
  top: number;
  left: number;
}

const MIN_SELECTION = 3;
const MAX_SELECTION = 600;

export function MaterialView({ session, onAskAboutSelection, onStartQuiz }: MaterialViewProps) {
  const { material } = session;
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [selection, setSelection] = useState<SelectionPrompt | null>(null);
  const [activeCard, setActiveCard] = useState(0);

  const hasMultipleExplanations = material.explanation.length > 1;

  const handleMouseUp = () => {
    const container = containerRef.current;
    const current = window.getSelection();
    if (!container || !current || current.isCollapsed || current.rangeCount === 0) return;

    const text = current.toString().trim();
    const range = current.getRangeAt(0);
    if (text.length < MIN_SELECTION || text.length > MAX_SELECTION) return;
    if (!container.contains(range.commonAncestorContainer)) return;

    const rect = range.getBoundingClientRect();
    const bounds = container.getBoundingClientRect();
    setSelection({
      text,
      top: rect.bottom - bounds.top + 8,
      left: rect.left - bounds.left + rect.width / 2,
    });
  };

  const askSelection = () => {
    if (!selection) return;
    onAskAboutSelection(`Bisa jelasin bagian ini lebih simpel nggak: "${selection.text}"`);
    window.getSelection()?.removeAllRanges();
    setSelection(null);
  };

  const scrollTrackTo = useCallback(
    (index: number) => {
      const track = trackRef.current;
      if (!track) return;
      const clamped = Math.max(0, Math.min(material.explanation.length - 1, index));
      const card = track.children[clamped] as HTMLElement | undefined;
      if (card) {
        track.scrollTo({ left: card.offsetLeft, behavior: 'smooth' });
        setActiveCard(clamped);
      }
    },
    [material.explanation.length],
  );

  const handleTrackScroll = useCallback(() => {
    const track = trackRef.current;
    if (!track || track.children.length === 0) return;
    const firstCard = track.children[0] as HTMLElement;
    const step = firstCard.offsetWidth + 16;
    if (step > 0) {
      const idx = Math.round(track.scrollLeft / step);
      setActiveCard(Math.max(0, Math.min(material.explanation.length - 1, idx)));
    }
  }, [material.explanation.length]);

  return (
    <div className="relative">
      <div
        ref={containerRef}
        className="relative space-y-9"
        onMouseUp={handleMouseUp}
        onMouseDown={() => setSelection(null)}
      >
        {selection && (
          <button
            type="button"
            onMouseDown={(event) => event.stopPropagation()}
            onClick={askSelection}
            style={{ top: selection.top, left: selection.left }}
            className="animate-fade-up absolute z-20 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-[#111111] px-3.5 py-1.5 text-xs font-medium whitespace-nowrap text-white shadow-lg transition hover:bg-[#2a2a2c]"
          >
            <MessageCircle className="size-3.5 text-sky-300" />
            Tanyakan ke Lumi
          </button>
        )}

        {/* 1. Unified Opening Card: Summary + Pengenalan + Pengertian */}
        <section className="animate-fade-up rounded-3xl border border-neutral-200/80 bg-white/95 p-6 shadow-xs backdrop-blur-sm sm:p-8">
          {material.summary && (
            <p className="text-[17px] leading-7 font-medium text-[#111111] sm:text-lg">
              {material.summary}
            </p>
          )}

          <div className="mt-5">
            <Markdown>{material.introduction}</Markdown>
          </div>

          <div className="mt-6 rounded-2xl border-l-[3px] border-l-sky-400 bg-sky-50/45 px-5 py-4">
            <p className="text-[11px] font-semibold tracking-wider text-sky-700 uppercase">Pengertian</p>
            <Markdown size="sm" className="mt-1.5">
              {material.definition}
            </Markdown>
          </div>
        </section>

        {/* 2. Materi Inti — Clean Un-nested Horizontal Scroll Carousel */}
        <section className="animate-fade-up" style={{ animationDelay: '60ms' }}>
          <div className="flex items-center justify-between gap-4 px-0.5">
            <div>
              <h2 className="text-base font-semibold tracking-tight text-[#111111]">Materi Inti</h2>
              {hasMultipleExplanations && (
                <p className="mt-0.5 text-xs text-neutral-400">
                  Geser ke samping untuk membaca tiap poin secara berurutan
                </p>
              )}
            </div>

            {hasMultipleExplanations && (
              <div className="flex shrink-0 items-center gap-2">
                <span className="text-xs font-medium whitespace-nowrap text-neutral-400 tabular-nums">
                  {activeCard + 1} / {material.explanation.length}
                </span>
                <button
                  type="button"
                  onClick={() => scrollTrackTo(activeCard - 1)}
                  disabled={activeCard === 0}
                  aria-label="Sebelumnya"
                  className="grid size-8 place-items-center rounded-full border border-neutral-200/90 bg-white text-[#111111] shadow-2xs transition hover:border-sky-300 hover:bg-sky-50/40 active:scale-95 disabled:opacity-35"
                >
                  <ChevronLeft className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollTrackTo(activeCard + 1)}
                  disabled={activeCard >= material.explanation.length - 1}
                  aria-label="Berikutnya"
                  className="grid size-8 place-items-center rounded-full border border-neutral-200/90 bg-white text-[#111111] shadow-2xs transition hover:border-sky-300 hover:bg-sky-50/40 active:scale-95 disabled:opacity-35"
                >
                  <ChevronRight className="size-4" />
                </button>
              </div>
            )}
          </div>

          {hasMultipleExplanations ? (
            <>
              <div
                ref={trackRef}
                onScroll={handleTrackScroll}
                className="no-scrollbar -mx-4 mt-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0"
              >
                {material.explanation.map((item, idx) => (
                  <article
                    key={item.heading}
                    className="flex w-[82vw] max-w-[330px] shrink-0 snap-start flex-col rounded-2xl border border-neutral-200/80 bg-white/95 p-5 shadow-xs transition duration-200 hover:border-sky-300/80 sm:w-[420px] sm:max-w-none sm:p-6"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="grid size-6 shrink-0 place-items-center rounded-lg bg-[#111111] text-[11px] font-semibold text-white tabular-nums">
                        {idx + 1}
                      </span>
                      <h3 className="text-[15px] font-semibold text-[#111111]">
                        {item.heading.replace(/^\d+\.\s*/, '')}
                      </h3>
                    </div>
                    <Markdown size="sm" className="mt-3">
                      {item.body}
                    </Markdown>
                  </article>
                ))}
              </div>

              <div className="mt-3 flex items-center justify-center gap-1.5">
                {material.explanation.map((item, idx) => (
                  <button
                    key={item.heading}
                    type="button"
                    onClick={() => scrollTrackTo(idx)}
                    aria-label={`Bagian ${idx + 1}`}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      idx === activeCard ? 'w-6 bg-[#111111]' : 'w-1.5 bg-neutral-300/80 hover:bg-sky-400'
                    }`}
                  />
                ))}
              </div>
            </>
          ) : (
            material.explanation[0] && (
              <article className="mt-4 rounded-2xl border border-neutral-200/80 bg-white/95 p-6 shadow-xs">
                <h3 className="text-[15px] font-semibold text-[#111111]">
                  {material.explanation[0].heading.replace(/^\d+\.\s*/, '')}
                </h3>
                <Markdown size="sm" className="mt-2.5">
                  {material.explanation[0].body}
                </Markdown>
              </article>
            )
          )}
        </section>

        {/* 3. Cara Kerja & Analogi — Calm 2-Column Bento */}
        <section className="animate-fade-up grid grid-cols-1 gap-4 lg:grid-cols-2" style={{ animationDelay: '100ms' }}>
          <div className="rounded-2xl border border-neutral-200/80 bg-white/95 p-6 shadow-xs">
            <h2 className="text-xs font-semibold tracking-wider text-neutral-400 uppercase">Cara Kerja</h2>
            <Markdown size="sm" className="mt-3">
              {material.howItWorks}
            </Markdown>
          </div>

          <div className="rounded-2xl border border-sky-200/70 bg-sky-50/45 p-6 shadow-xs">
            <div className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-sky-700 uppercase">
              <Lightbulb className="size-3.5 text-sky-500" />
              Analogi Sehari-hari
            </div>
            <Markdown size="sm" className="mt-3">
              {material.analogy}
            </Markdown>
          </div>
        </section>

        {/* 4. Contoh Penerapan — Clean Un-nested Grid */}
        <section className="animate-fade-up" style={{ animationDelay: '130ms' }}>
          <h2 className="px-0.5 text-base font-semibold tracking-tight text-[#111111]">Contoh Penerapan</h2>
          <div className="mt-3.5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {material.examples.map((example, idx) => (
              <div
                key={example}
                className="rounded-2xl border border-neutral-200/80 bg-white/95 p-5 shadow-xs"
              >
                <span className="inline-block rounded-md bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-700">
                  Contoh {idx + 1}
                </span>
                <Markdown size="sm" className="mt-2.5">
                  {example}
                </Markdown>
              </div>
            ))}
          </div>
        </section>

        {/* 5. Kesimpulan — Crisp Black Anchor */}
        <section className="rounded-3xl bg-[#111111] p-6 text-white shadow-sm sm:p-7">
          <h2 className="text-base font-semibold tracking-tight text-white">Kesimpulan</h2>
          <ul className="mt-4 space-y-3">
            {material.keyPoints.map((point) => (
              <li key={point} className="flex gap-3 text-sm leading-6 text-neutral-200">
                <Check className="mt-1 size-4 shrink-0 text-sky-300" />
                <span>{point.replace(/\*\*/g, '')}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <ExplainAgain session={session} />

      <section className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-neutral-200/90 bg-white/95 p-6 shadow-xs backdrop-blur-sm">
        <div className="flex items-start gap-3.5">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-sky-50 text-sky-600">
            <ClipboardCheck className="size-5" />
          </span>
          <div>
            <h3 className="text-base font-semibold text-[#111111]">Sudah paham materinya?</h3>
            <p className="mt-0.5 text-sm text-neutral-500">
              Lanjut ke 5 soal latihan untuk cek seberapa nempel pemahamanmu.
            </p>
          </div>
        </div>
        <Button
          size="lg"
          onClick={onStartQuiz}
          iconRight={<ArrowRight className="size-4" />}
          className="w-full sm:w-auto"
        >
          Tes Soal Latihan
        </Button>
      </section>
    </div>
  );
}
