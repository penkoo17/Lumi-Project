import { useState } from 'react';
import { ArrowRight, Check, MessageCircle, RotateCcw, X } from 'lucide-react';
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
    <article className="rounded-xl border border-slate-200 bg-white p-6">
      <div className="flex items-center justify-between gap-4 text-[13px]">
        <span className="text-slate-500">
          Soal {number} · {question.concept}
        </span>
        <span
          className={cn(
            'inline-flex items-center gap-1 font-medium',
            isCorrect ? 'text-sky-600' : 'text-rose-600',
          )}
        >
          {isCorrect ? <Check className="size-3.5" /> : <X className="size-3.5" />}
          {isCorrect ? 'Benar' : 'Salah'}
        </span>
      </div>

      <h3 className="mt-3 text-[15px] leading-7 font-medium text-slate-900">{question.question}</h3>

      <ul className="mt-4 space-y-2">
        {question.options.map((option, index) => {
          const isAnswer = index === question.answerIndex;
          const isChosen = index === answer;
          return (
            <li
              key={index}
              className={cn(
                'flex items-start gap-3 rounded-lg border px-3.5 py-2.5 text-sm leading-6',
                isAnswer && 'border-sky-200 bg-sky-50/70 text-slate-900',
                isChosen && !isAnswer && 'border-rose-200 bg-rose-50/60 text-slate-900',
                !isAnswer && !isChosen && 'border-slate-100 text-slate-500',
              )}
            >
              <span className="flex-1">{option}</span>
              {isAnswer && <span className="shrink-0 text-xs font-medium text-sky-700">Jawaban benar</span>}
              {isChosen && !isAnswer && <span className="shrink-0 text-xs font-medium text-rose-600">Jawabanmu</span>}
            </li>
          );
        })}
      </ul>

      <div className="mt-5 space-y-3 text-sm leading-6 text-slate-600">
        {!isCorrect && rationale && (
          <p>
            <span className="font-medium text-slate-900">Kenapa jawabanmu kurang tepat: </span>
            {rationale}
          </p>
        )}
        {question.explanation && (
          <p>
            <span className="font-medium text-slate-900">Pembahasan: </span>
            {question.explanation}
          </p>
        )}
      </div>

      {!isCorrect && (
        <Button
          variant="ghost"
          size="sm"
          className="mt-4 -ml-3"
          icon={<MessageCircle className="size-3.5" />}
          onClick={() =>
            onAskTutor(
              `Aku tadi salah di soal tentang ${question.concept}: "${question.question}". Aku pilih "${question.options[answer]}", padahal yang benar "${question.options[question.answerIndex]}". Bantu jelasin lagi dong biar paham.`,
            )
          }
        >
          Diskusikan dengan Lumi
        </Button>
      )}
    </article>
  );
}

export function EvaluationView({ attempt, history, onRetry, onAskTutor, onStartTopic }: EvaluationViewProps) {
  const wrongCount = attempt.total - attempt.correctCount;
  const [filter, setFilter] = useState<ReviewFilter>('all');

  const items = attempt.questions
    .map((question, index) => ({ question, index, answer: attempt.answers[index] ?? -1 }))
    .filter((item) => filter === 'all' || item.answer !== item.question.answerIndex);

  return (
    <div>
      <section className="rounded-2xl border border-neutral-200/90 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-6">
          <div>
            <p className="text-[13px] text-slate-500">Nilai akhir</p>
            <p className="mt-1 text-5xl font-semibold tracking-tight text-slate-900 tabular-nums">
              {attempt.score}
              <span className="ml-1 text-lg font-normal text-slate-300">/100</span>
            </p>
          </div>
          <dl className="flex gap-8">
            <div>
              <dt className="text-[13px] text-slate-500">Benar</dt>
              <dd className="mt-1 text-xl font-semibold text-sky-600 tabular-nums">{attempt.correctCount}</dd>
            </div>
            <div>
              <dt className="text-[13px] text-slate-500">Salah</dt>
              <dd className="mt-1 text-xl font-semibold text-slate-900 tabular-nums">{wrongCount}</dd>
            </div>
          </dl>
        </div>

        {attempt.feedback && (
          <p className="mt-6 border-t border-slate-100 pt-6 text-[15px] leading-7 text-slate-600">{attempt.feedback}</p>
        )}

        {history.length > 1 && (
          <p className="mt-4 text-xs text-slate-400 tabular-nums">
            Riwayat nilai: {history.map((item) => item.score).join(' → ')}
          </p>
        )}
      </section>

      {(attempt.weakConcepts.length > 0 || attempt.recommendations.length > 0) && (
        <section className="mt-10">
          <h2 className="text-lg font-semibold text-slate-900">Fokus berikutnya</h2>

          {attempt.weakConcepts.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-[13px] text-slate-500">Perlu diperkuat:</span>
              {attempt.weakConcepts.map((concept) => (
                <span key={concept} className="rounded-md bg-sky-50 px-2.5 py-1 text-[13px] font-medium text-sky-800">
                  {concept}
                </span>
              ))}
            </div>
          )}

          <div className="mt-5 space-y-3">
            {attempt.recommendations.map((recommendation) => (
              <article key={recommendation.id} className="rounded-xl border border-slate-200 bg-white p-6">
                <h3 className="text-[15px] font-semibold text-slate-900">{recommendation.concept}</h3>
                {recommendation.reason && (
                  <p className="mt-1 text-[13px] leading-6 text-slate-500">{recommendation.reason}</p>
                )}
                {recommendation.insight && (
                  <p className="mt-4 border-l-2 border-sky-400 pl-4 text-sm leading-6 text-slate-700">
                    {recommendation.insight}
                  </p>
                )}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                  <p className="min-w-0 text-[13px] text-slate-500">
                    Materi lanjutan: <span className="font-medium text-slate-800">{recommendation.topic}</span>
                  </p>
                  <Button
                    variant="secondary"
                    size="sm"
                    iconRight={<ArrowRight className="size-3.5" />}
                    onClick={() => onStartTopic(recommendation.topic)}
                  >
                    Pelajari
                  </Button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="mt-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-slate-900">Pembahasan</h2>
          <SegmentedControl<ReviewFilter>
            options={[
              { value: 'all', label: `Semua (${attempt.total})` },
              { value: 'wrong', label: `Pelajari dari kesalahan (${wrongCount})` },
            ]}
            value={filter}
            onChange={setFilter}
          />
        </div>

        <div className="mt-5 space-y-3">
          {items.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-white px-6 py-10 text-center text-sm text-slate-500">
              Tidak ada jawaban yang salah. Mantap!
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

      <div className="mt-10 flex justify-center">
        <Button variant="secondary" icon={<RotateCcw className="size-4" />} onClick={onRetry} className="w-full sm:w-auto">
          Tes Soal Latihan Lagi
        </Button>
      </div>
    </div>
  );
}
