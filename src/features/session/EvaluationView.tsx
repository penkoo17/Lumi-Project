import { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Lightbulb,
  MessageCircle,
  RotateCcw,
  Sparkles,
  Target,
  TrendingUp,
  X,
  XCircle,
} from 'lucide-react';
import type { QuizAttempt, QuizQuestion } from '../../types';
import { cn } from '../../lib/utils';
import { Button } from '../../components/ui/Button';
import { SegmentedControl } from '../../components/ui/SegmentedControl';

interface EvaluationViewProps {
  attempt: QuizAttempt;
  history: QuizAttempt[];
  onRetry: () => void;
  onAskTutor: (text: string) => void;
  onStartTopic: (topic: string) => void;
}

type ReviewFilter = 'all' | 'wrong';

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E'] as const;

function scoreMeta(score: number) {
  if (score >= 85) {
    return {
      title: 'Luar biasa! Paham banget',
      stroke: '#10b981',
      badge: 'bg-emerald-500/12 text-emerald-700',
    };
  }
  if (score >= 60) {
    return {
      title: 'Bagus, sedikit lagi mantap',
      stroke: '#0ea5e9',
      badge: 'bg-sky-500/12 text-sky-700',
    };
  }
  return {
    title: 'Yuk perkuat konsep intinya',
    stroke: '#f59e0b',
    badge: 'bg-amber-500/15 text-amber-800',
  };
}

function ScoreRing({ score, stroke }: { score: number; stroke: string }) {
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, score));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative grid size-28 shrink-0 place-items-center sm:size-32">
      <svg viewBox="0 0 104 104" className="size-full -rotate-90">
        <circle cx="52" cy="52" r={radius} fill="none" stroke="rgba(15, 23, 42, 0.08)" strokeWidth="9" />
        <circle
          cx="52"
          cy="52"
          r={radius}
          fill="none"
          stroke={stroke}
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-semibold tracking-tight text-[#111111] tabular-nums sm:text-[34px]">
          {score}
        </span>
        <span className="text-[11px] font-medium text-neutral-400">dari 100</span>
      </div>
    </div>
  );
}

function ReviewItem({
  question,
  answer,
  number,
  onAskTutor,
}: {
  question: QuizQuestion;
  answer: number;
  number: number;
  onAskTutor: (text: string) => void;
}) {
  const isCorrect = answer === question.answerIndex;
  const rationale = question.optionRationales[answer];

  return (
    <article className="glass-card rounded-[24px] p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="grid size-7 shrink-0 place-items-center rounded-xl bg-[#111111] text-[11px] font-semibold text-white tabular-nums">
            {String(number).padStart(2, '0')}
          </span>
          <span className="rounded-full bg-neutral-100/90 px-2.5 py-0.5 text-xs font-medium text-neutral-600">
            {question.concept}
          </span>
        </div>
        <span
          className={cn(
            'inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold',
            isCorrect ? 'bg-emerald-500/12 text-emerald-700' : 'bg-rose-500/12 text-rose-700',
          )}
        >
          {isCorrect ? <Check className="size-3.5" /> : <X className="size-3.5" />}
          {isCorrect ? 'Benar' : 'Salah'}
        </span>
      </div>

      <h3 className="mt-3.5 text-[15px] leading-7 font-semibold text-[#111111] sm:text-base">{question.question}</h3>

      <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {question.options.map((option, index) => {
          const isAnswer = index === question.answerIndex;
          const isChosen = index === answer;
          return (
            <li
              key={index}
              className={cn(
                'flex items-start gap-2.5 rounded-2xl border px-3.5 py-3 text-sm leading-6 transition',
                isAnswer && 'border-emerald-300 bg-emerald-50/85 font-medium text-emerald-950',
                isChosen && !isAnswer && 'border-rose-300 bg-rose-50/85 font-medium text-rose-950',
                !isAnswer && !isChosen && 'border-neutral-200/70 bg-white/60 text-neutral-500',
              )}
            >
              <span
                className={cn(
                  'mt-0.5 grid size-5 shrink-0 place-items-center rounded-md text-[11px] font-bold',
                  isAnswer && 'bg-emerald-600 text-white',
                  isChosen && !isAnswer && 'bg-rose-600 text-white',
                  !isAnswer && !isChosen && 'bg-neutral-100 text-neutral-500',
                )}
              >
                {OPTION_LETTERS[index] ?? index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <span>{option}</span>
                {isAnswer && (
                  <span className="mt-0.5 block text-[11px] font-semibold text-emerald-700">Jawaban benar</span>
                )}
                {isChosen && !isAnswer && (
                  <span className="mt-0.5 block text-[11px] font-semibold text-rose-600">Pilihanmu</span>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      <div className="mt-4 space-y-2.5">
        {!isCorrect && rationale && (
          <div className="rounded-2xl border border-rose-200/80 bg-rose-50/75 px-4 py-3 text-[13px] leading-6 text-rose-950 sm:text-sm">
            <span className="font-semibold text-rose-700">Kenapa kurang tepat: </span>
            {rationale}
          </div>
        )}
        {question.explanation && (
          <div className="rounded-2xl border border-sky-200/80 bg-sky-50/65 px-4 py-3 text-[13px] leading-6 text-neutral-800 sm:text-sm">
            <span className="font-semibold text-sky-800">Pembahasan: </span>
            {question.explanation}
          </div>
        )}
      </div>

      {!isCorrect && (
        <div className="mt-4">
          <button
            type="button"
            onClick={() =>
              onAskTutor(
                `Aku tadi salah di soal tentang ${question.concept}: "${question.question}". Aku pilih "${question.options[answer]}", padahal yang benar "${question.options[question.answerIndex]}". Bantu jelasin lagi dong biar paham.`,
              )
            }
            className="inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#232326] active:scale-95"
          >
            <MessageCircle className="size-3.5 text-sky-300" />
            Diskusikan dengan Lumi
          </button>
        </div>
      )}
    </article>
  );
}

export function EvaluationView({ attempt, history, onRetry, onAskTutor, onStartTopic }: EvaluationViewProps) {
  const wrongCount = attempt.total - attempt.correctCount;
  const [filter, setFilter] = useState<ReviewFilter>('all');
  const meta = scoreMeta(attempt.score);

  const items = attempt.questions
    .map((question, index) => ({ question, index, answer: attempt.answers[index] ?? -1 }))
    .filter((item) => filter === 'all' || item.answer !== item.question.answerIndex);

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Row 1: Score Showcase Bento */}
      <section className="animate-fade-up grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="glass-card-sky flex flex-col justify-between rounded-[26px] p-5 sm:p-7 lg:col-span-8">
          <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:items-center sm:text-left">
            <ScoreRing score={attempt.score} stroke={meta.stroke} />
            <div className="min-w-0 flex-1">
              <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${meta.badge}`}>
                <Award className="size-3.5" />
                {meta.title}
              </span>
              {attempt.feedback && (
                <p className="mt-3 text-sm leading-6 text-neutral-700 sm:text-[15px] sm:leading-7">
                  {attempt.feedback}
                </p>
              )}
            </div>
          </div>

          {history.length > 1 && (
            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-sky-200/60 pt-4">
              <span className="inline-flex items-center gap-1 text-xs font-medium text-neutral-500">
                <TrendingUp className="size-3.5 text-sky-600" />
                Riwayat nilai:
              </span>
              {history.map((item, idx) => (
                <span
                  key={item.id}
                  className={cn(
                    'rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums',
                    idx === history.length - 1
                      ? 'bg-[#111111] text-white'
                      : 'bg-white/80 text-neutral-600 ring-1 ring-neutral-200/80',
                  )}
                >
                  {item.score}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Right Compact Stat & Quick Retry Bento */}
        <div className="grid grid-cols-2 gap-3 lg:col-span-4 lg:grid-cols-1">
          <div className="grid grid-cols-2 gap-3 col-span-2 lg:col-span-1">
            <div className="glass-card rounded-[22px] p-4">
              <span className="grid size-8 place-items-center rounded-xl bg-emerald-500/12 text-emerald-600">
                <CheckCircle2 className="size-4" />
              </span>
              <p className="mt-2.5 text-2xl font-semibold text-[#111111] tabular-nums">{attempt.correctCount}</p>
              <p className="text-xs font-medium text-neutral-500">Jawaban benar</p>
            </div>

            <div className="glass-card rounded-[22px] p-4">
              <span className="grid size-8 place-items-center rounded-xl bg-rose-500/12 text-rose-600">
                <XCircle className="size-4" />
              </span>
              <p className="mt-2.5 text-2xl font-semibold text-[#111111] tabular-nums">{wrongCount}</p>
              <p className="text-xs font-medium text-neutral-500">Perlu diperbaiki</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onRetry}
            className="col-span-2 flex items-center justify-between gap-3 rounded-[22px] bg-[#111111] px-5 py-4 text-left text-white shadow-md shadow-black/10 transition hover:-translate-y-0.5 hover:bg-[#1f1f22] active:scale-[0.98] lg:col-span-1"
          >
            <div>
              <p className="text-sm font-semibold">Ulangi latihan</p>
              <p className="text-xs text-neutral-400">Coba raih skor lebih tinggi</p>
            </div>
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/12 text-sky-300">
              <RotateCcw className="size-4" />
            </span>
          </button>
        </div>
      </section>

      {/* Row 2: High-Contrast "Perlu Diperkuat" & Fokus Berikutnya */}
      {(attempt.weakConcepts.length > 0 || attempt.recommendations.length > 0) && (
        <section className="animate-fade-up space-y-4" style={{ animationDelay: '70ms' }}>
          <div className="flex flex-wrap items-center justify-between gap-3 px-0.5">
            <div className="flex items-center gap-2">
              <span className="grid size-8 place-items-center rounded-xl bg-amber-500/15 text-amber-700">
                <Target className="size-4" />
              </span>
              <div>
                <h2 className="text-base font-semibold tracking-tight text-[#111111]">Fokus berikutnya</h2>
                <p className="text-xs text-neutral-500">Konsep prioritas biar pemahamanmu makin solid</p>
              </div>
            </div>
          </div>

          {attempt.weakConcepts.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 rounded-[22px] border border-amber-300/70 bg-amber-50/75 p-4 backdrop-blur-md">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-amber-900 uppercase">
                <AlertCircle className="size-3.5 text-amber-600" />
                Perlu diperkuat:
              </span>
              {attempt.weakConcepts.map((concept) => (
                <span
                  key={concept}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#111111] px-3 py-1 text-xs font-semibold text-white shadow-xs"
                >
                  <span className="size-1.5 rounded-full bg-amber-400" />
                  {concept}
                </span>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {attempt.recommendations.map((recommendation) => (
              <article
                key={recommendation.id}
                className="glass-card flex flex-col justify-between rounded-[24px] p-5 sm:p-6"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-base font-semibold tracking-tight text-[#111111]">
                      {recommendation.concept}
                    </h3>
                    <span className="shrink-0 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                      Prioritas
                    </span>
                  </div>

                  {recommendation.reason && (
                    <p className="mt-1.5 text-[13px] leading-6 text-neutral-600">{recommendation.reason}</p>
                  )}

                  {/* High-contrast core takeaway / answer block */}
                  {recommendation.insight && (
                    <div className="mt-4 rounded-2xl bg-[#111111] p-4 text-white shadow-sm">
                      <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-sky-300 uppercase">
                        <Lightbulb className="size-3.5 text-amber-300" />
                        Kunci Pemahaman
                      </p>
                      <p className="mt-1.5 text-sm leading-6 text-neutral-100">{recommendation.insight}</p>
                    </div>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-200/70 pt-4">
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-medium text-neutral-400">Materi lanjutan</p>
                    <p className="truncate text-sm font-semibold text-[#111111]">{recommendation.topic}</p>
                  </div>
                  <Button
                    size="sm"
                    iconRight={<ArrowRight className="size-3.5" />}
                    onClick={() => onStartTopic(recommendation.topic)}
                    className="rounded-xl"
                  >
                    Pelajari
                  </Button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Row 3: Pembahasan Soal */}
      <section className="animate-fade-up space-y-4" style={{ animationDelay: '120ms' }}>
        <div className="flex flex-wrap items-center justify-between gap-3 px-0.5">
          <div className="flex items-center gap-2">
            <Sparkles className="size-4 text-sky-600" />
            <h2 className="text-base font-semibold tracking-tight text-[#111111]">Pembahasan soal</h2>
          </div>
          <SegmentedControl<ReviewFilter>
            options={[
              { value: 'all', label: `Semua (${attempt.total})` },
              { value: 'wrong', label: `Perlu dicek (${wrongCount})` },
            ]}
            value={filter}
            onChange={setFilter}
          />
        </div>

        <div className="space-y-3.5">
          {items.length === 0 ? (
            <div className="glass-card rounded-[24px] px-6 py-10 text-center">
              <p className="text-sm font-medium text-emerald-700">Tidak ada jawaban yang salah. Mantap banget!</p>
            </div>
          ) : (
            items.map((item) => (
              <ReviewItem
                key={item.question.id}
                question={item.question}
                answer={item.answer}
                number={item.index + 1}
                onAskTutor={onAskTutor}
              />
            ))
          )}
        </div>
      </section>
    </div>
  );
}
