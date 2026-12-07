import { useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  ClipboardCheck,
  Layers,
  Lightbulb,
  MessageCircle,
  Sparkles,
  Workflow,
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

function bentoSpanFor(index: number, total: number): string {
  if (total === 1) return 'lg:col-span-12';
  if (total === 2) return 'lg:col-span-6';
  if (total === 3) {
    if (index === 0) return 'lg:col-span-7';
    if (index === 1) return 'lg:col-span-5';
    return 'lg:col-span-12';
  }
  const row = Math.floor(index / 2);
  const isFirstInRow = index % 2 === 0;
  const isLastOdd = total % 2 === 1 && index === total - 1;
  if (isLastOdd) return 'lg:col-span-12';
  if (row % 2 === 0) return isFirstInRow ? 'lg:col-span-7' : 'lg:col-span-5';
  return isFirstInRow ? 'lg:col-span-5' : 'lg:col-span-7';
}

export function MaterialView({ session, onAskAboutSelection, onStartQuiz }: MaterialViewProps) {
  const { material } = session;
  const containerRef = useRef<HTMLDivElement>(null);
  const [selection, setSelection] = useState<SelectionPrompt | null>(null);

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

  return (
    <div className="relative">
      <div
        ref={containerRef}
        className="relative space-y-4 sm:space-y-5"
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

        {/* Row 1: Bento Opening (Ringkasan & Pengenalan + Pengertian Inti) */}
        <section className="animate-fade-up grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="glass-card rounded-[26px] p-5 sm:p-7 lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-neutral-100/90 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-neutral-600 uppercase">
              <BookOpen className="size-3 text-sky-600" />
              Gambaran Besar
            </span>
            {material.summary && (
              <p className="mt-3 text-[17px] leading-7 font-semibold tracking-tight text-[#111111] sm:text-[19px]">
                {material.summary}
              </p>
            )}
            <div className="mt-3.5">
              <Markdown>{material.introduction}</Markdown>
            </div>
          </div>

          <div className="glass-card-sky flex flex-col justify-between rounded-[26px] p-5 sm:p-7 lg:col-span-5">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-sky-700 uppercase ring-1 ring-white">
                <Sparkles className="size-3 text-sky-500" />
                Pengertian Inti
              </span>
              <Markdown size="sm" className="mt-3.5">
                {material.definition}
              </Markdown>
            </div>
            <p className="mt-5 border-t border-sky-200/60 pt-3 text-[11px] font-medium text-sky-800/75">
              Sorot teks mana saja jika ingin menanyakannya langsung ke Lumi.
            </p>
          </div>
        </section>

        {/* Row 2: Materi Inti — Asymmetric Modular Bento Grid */}
        {material.explanation.length > 0 && (
          <section className="animate-fade-up space-y-3" style={{ animationDelay: '60ms' }}>
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <Layers className="size-4 text-sky-600" />
                <h2 className="text-sm font-semibold tracking-tight text-[#111111]">Materi Inti</h2>
              </div>
              <span className="text-xs font-medium text-neutral-400">
                {material.explanation.length} bagian
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              {material.explanation.map((item, idx) => (
                <article
                  key={item.heading}
                  className={`glass-card flex flex-col rounded-[24px] p-5 transition duration-200 hover:-translate-y-0.5 sm:p-6 ${bentoSpanFor(
                    idx,
                    material.explanation.length,
                  )}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="grid size-7 shrink-0 place-items-center rounded-xl bg-[#111111] text-[11px] font-semibold text-white tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <h3 className="text-[15px] font-semibold tracking-tight text-[#111111] sm:text-base">
                      {item.heading.replace(/^\d+\.\s*/, '')}
                    </h3>
                  </div>
                  <Markdown size="sm" className="mt-3.5">
                    {item.body}
                  </Markdown>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Row 3: Cara Kerja & Analogi Sehari-hari Bento */}
        <section
          className="animate-fade-up grid grid-cols-1 gap-4 lg:grid-cols-12"
          style={{ animationDelay: '100ms' }}
        >
          <div className="glass-card rounded-[24px] p-5 sm:p-6 lg:col-span-6">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-neutral-100/90 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-neutral-600 uppercase">
              <Workflow className="size-3.5 text-neutral-700" />
              Cara Kerja
            </div>
            <Markdown size="sm" className="mt-3.5">
              {material.howItWorks}
            </Markdown>
          </div>

          <div className="glass-card-sky rounded-[24px] p-5 sm:p-6 lg:col-span-6">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-sky-700 uppercase ring-1 ring-white">
              <Lightbulb className="size-3.5 text-amber-500" />
              Analogi Sehari-hari
            </div>
            <Markdown size="sm" className="mt-3.5">
              {material.analogy}
            </Markdown>
          </div>
        </section>

        {/* Row 4: Contoh Penerapan + Kesimpulan Anchor Bento */}
        <section
          className="animate-fade-up grid grid-cols-1 gap-4 lg:grid-cols-12"
          style={{ animationDelay: '140ms' }}
        >
          <div className="space-y-3 lg:col-span-7">
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-1">
              {material.examples.map((example, idx) => (
                <div key={example} className="glass-card rounded-[22px] p-5">
                  <span className="inline-flex items-center rounded-lg bg-sky-500/12 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700">
                    Contoh {idx + 1}
                  </span>
                  <Markdown size="sm" className="mt-2.5">
                    {example}
                  </Markdown>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-[26px] bg-[#111111] p-6 text-white shadow-lg shadow-black/12 sm:p-7 lg:col-span-5">
            <div>
              <span className="inline-flex items-center rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-sky-300 uppercase">
                Kesimpulan
              </span>
              <ul className="mt-4 space-y-3">
                {material.keyPoints.map((point) => (
                  <li key={point} className="flex gap-3 text-sm leading-6 text-neutral-200">
                    <Check className="mt-1 size-4 shrink-0 text-sky-300" />
                    <span>{point.replace(/\*\*/g, '')}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </div>

      <ExplainAgain session={session} />

      <section className="glass-card mt-6 flex flex-wrap items-center justify-between gap-4 rounded-[24px] p-5 sm:p-6">
        <div className="flex items-start gap-3.5">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#111111] text-sky-300">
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
          className="w-full rounded-xl sm:w-auto"
        >
          Tes Soal Latihan
        </Button>
      </section>
    </div>
  );
}
