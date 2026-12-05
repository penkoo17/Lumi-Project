import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { Quiz } from '../../types';
import { QUESTION_TYPE_LABELS } from '../../lib/constants';
import { cn } from '../../lib/utils';
import { Button } from '../../components/ui/Button';

interface QuizRunnerProps {
  quiz: Quiz;
  active: boolean;
  submitting: boolean;
  onSubmit: (answers: number[]) => void;
}

const OPTION_KEYS = ['A', 'B', 'C', 'D'];

export function QuizRunner({ quiz, active, submitting, onSubmit }: QuizRunnerProps) {
  const [answers, setAnswers] = useState<Array<number | null>>(() => quiz.questions.map(() => null));
  const [index, setIndex] = useState(0);

  const total = quiz.questions.length;
  const question = quiz.questions[index];
  const answeredCount = answers.filter((answer) => answer !== null).length;
  const allAnswered = answeredCount === total;
  const isLast = index === total - 1;

  const select = useCallback(
    (optionIndex: number) => {
      setAnswers((prev) => prev.map((answer, i) => (i === index ? optionIndex : answer)));
    },
    [index],
  );

  const goTo = useCallback((next: number) => setIndex(Math.max(0, Math.min(total - 1, next))), [total]);

  const submit = useCallback(() => {
    if (!allAnswered || submitting) return;
    onSubmit(answers.map((answer) => answer ?? -1));
  }, [allAnswered, answers, onSubmit, submitting]);

  useEffect(() => {
    if (!active || submitting) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA'].includes(target.tagName)) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      const key = event.key.toUpperCase();
      const letterIndex = OPTION_KEYS.indexOf(key);
      const numberIndex = ['1', '2', '3', '4'].indexOf(key);
      const optionIndex = letterIndex >= 0 ? letterIndex : numberIndex;

      if (optionIndex >= 0) {
        event.preventDefault();
        select(optionIndex);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        goTo(index + 1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goTo(index - 1);
      } else if (event.key === 'Enter') {
        event.preventDefault();
        if (isLast) submit();
        else goTo(index + 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [active, submitting, select, goTo, index, isLast, submit]);

  if (!question) return null;

  return (
    <div>
      <div className="flex items-center justify-between text-[13px]">
        <span className="font-medium text-neutral-900">
          Soal {index + 1} <span className="font-normal text-neutral-400">dari {total}</span>
        </span>
        <span className="text-neutral-500">{QUESTION_TYPE_LABELS[question.type]}</span>
      </div>
      <div className="mt-3 h-1 overflow-hidden rounded-full bg-neutral-100">
        <div
          className="h-full rounded-full bg-sky-400 transition-all duration-300"
          style={{ width: `${(answeredCount / total) * 100}%` }}
        />
      </div>

      <h2 className="mt-7 text-lg leading-relaxed font-medium text-[#111111] sm:mt-10 sm:text-xl">{question.question}</h2>

      <div className="mt-6 space-y-2.5">
        {question.options.map((option, optionIndex) => {
          const selected = answers[index] === optionIndex;
          return (
            <button
              key={optionIndex}
              type="button"
              onClick={() => select(optionIndex)}
              className={cn(
                'flex w-full items-start gap-4 rounded-xl border px-4 py-3.5 text-left text-[15px] leading-6 transition',
                selected
                  ? 'border-sky-400 bg-sky-50/50 text-[#111111] ring-1 ring-sky-400'
                  : 'border-neutral-200 text-neutral-700 hover:border-sky-300 hover:bg-neutral-50',
              )}
            >
              <span
                className={cn(
                  'mt-px grid size-6 shrink-0 place-items-center rounded-md border text-xs font-medium',
                  selected ? 'border-[#111111] bg-[#111111] text-white' : 'border-neutral-200 text-neutral-500',
                )}
              >
                {OPTION_KEYS[optionIndex]}
              </span>
              {option}
            </button>
          );
        })}
      </div>

      <div className="mt-8 flex flex-col gap-4 sm:mt-10">
        <div className="flex items-center justify-center gap-1.5 sm:hidden">
          {quiz.questions.map((item, i) => (
            <button
              key={item.id}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Soal ${i + 1}`}
              className={cn(
                'h-1.5 rounded-full transition-all',
                i === index ? 'w-5 bg-[#111111]' : answers[i] !== null ? 'w-1.5 bg-sky-400' : 'w-1.5 bg-neutral-200',
              )}
            />
          ))}
        </div>

        <div className="flex items-center justify-between gap-3">
          <Button variant="ghost" disabled={index === 0} onClick={() => goTo(index - 1)} icon={<ArrowLeft className="size-4" />}>
            Sebelumnya
          </Button>

          <div className="hidden items-center gap-1.5 sm:flex">
            {quiz.questions.map((item, i) => (
              <button
                key={item.id}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Soal ${i + 1}`}
                className={cn(
                  'h-1.5 rounded-full transition-all',
                  i === index ? 'w-5 bg-[#111111]' : answers[i] !== null ? 'w-1.5 bg-sky-400' : 'w-1.5 bg-neutral-200',
                )}
              />
            ))}
          </div>

          {isLast ? (
            <Button onClick={submit} disabled={!allAnswered} loading={submitting}>
              {submitting ? 'Menganalisis' : 'Kirim jawaban'}
            </Button>
          ) : (
            <Button variant="secondary" onClick={() => goTo(index + 1)} iconRight={<ArrowRight className="size-4" />}>
              Berikutnya
            </Button>
          )}
        </div>
      </div>

      <p className="mt-6 text-center text-xs text-neutral-400 sm:mt-8">
        {isLast && !allAnswered ? (
          `Masih ada ${total - answeredCount} soal yang belum dijawab`
        ) : (
          <span className="hidden sm:inline">Tekan A–D untuk memilih, ← → untuk berpindah soal</span>
        )}
      </p>
    </div>
  );
}
