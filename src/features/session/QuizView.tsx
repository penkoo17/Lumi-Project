import { useCallback, useEffect, useRef, useState } from 'react';
import { LoaderCircle, RotateCcw } from 'lucide-react';
import type { LearningSession } from '../../types';
import { getErrorMessage } from '../../lib/gemini';
import { useLearning } from '../../state/learning-context';
import { useToast } from '../../components/toast/toast-context';
import { Button } from '../../components/ui/Button';
import { QuizRunner } from './QuizRunner';

interface QuizViewProps {
  session: LearningSession;
  active: boolean;
  onSubmitted: () => void;
}

export function QuizView({ session, active, onSubmitted }: QuizViewProps) {
  const { generateQuiz, submitQuiz } = useLearning();
  const toast = useToast();
  const [generating, setGenerating] = useState(false);
  const [failed, setFailed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const requestedRef = useRef(false);

  const start = useCallback(async () => {
    setGenerating(true);
    setFailed(false);
    try {
      await generateQuiz(session.id);
    } catch (error) {
      setFailed(true);
      toast.error(getErrorMessage(error));
    } finally {
      setGenerating(false);
    }
  }, [generateQuiz, session.id, toast]);

  useEffect(() => {
    if (!active || session.quiz || generating || failed || requestedRef.current) return;
    requestedRef.current = true;
    void start();
  }, [active, session.quiz, generating, failed, start]);

  useEffect(() => {
    if (session.quiz) requestedRef.current = false;
  }, [session.quiz]);

  const submit = async (answers: number[]) => {
    setSubmitting(true);
    try {
      await submitQuiz(session.id, answers);
      requestedRef.current = false;
      onSubmitted();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  if (session.quiz) {
    return (
      <div className="rounded-2xl border border-neutral-200/90 bg-white p-5 shadow-xs sm:p-8">
        <QuizRunner key={session.quiz.id} quiz={session.quiz} active={active} submitting={submitting} onSubmit={submit} />
      </div>
    );
  }

  if (failed) {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white px-8 py-16 text-center">
        <p className="text-base font-semibold text-slate-900">Soal latihan belum berhasil dibuat</p>
        <p className="mt-1 text-sm text-slate-500">Coba sekali lagi untuk menyiapkan 5 soal pemahamanmu.</p>
        <Button
          className="mt-6"
          icon={<RotateCcw className="size-4" />}
          onClick={() => {
            requestedRef.current = true;
            void start();
          }}
        >
          Coba buat soal lagi
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center rounded-2xl border border-slate-200/80 bg-white px-8 py-24 text-center">
      <LoaderCircle className="size-6 animate-spin text-sky-500" />
      <p className="mt-4 text-sm font-semibold text-slate-900">Menyiapkan 5 soal latihan...</p>
      <p className="mt-1 text-sm text-slate-500">
        Soal otomatis disesuaikan dengan materi dan profil belajarmu.
      </p>
    </div>
  );
}
