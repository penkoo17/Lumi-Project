import { useCallback, useRef, useState } from 'react';
import { ClipboardCheck, LogOut, MessageCircle } from 'lucide-react';
import type { LearningSession } from '../../types';
import { getErrorMessage } from '../../lib/gemini';
import { getLatestAttempt } from '../../lib/progress';
import { useLearning } from '../../state/learning-context';
import { useToast } from '../../components/toast/toast-context';
import { Button } from '../../components/ui/Button';
import { OceanSurfaceBg } from '../../components/ui/OceanSurfaceBg';
import { MaterialView } from './MaterialView';
import { TutorPanel } from './TutorPanel';
import { QuizView } from './QuizView';
import { EvaluationView } from './EvaluationView';
import { OceanBackdrop } from './OceanBackdrop';

type Stage = 'material' | 'quiz' | 'evaluation';

const WIDE_LAYOUT_QUERY = '(min-width: 80rem)';

interface SessionPageProps {
  session: LearningSession;
  startInQuiz?: boolean;
  onStartTopic: (input: string) => void;
  onExit: () => void;
}

function getInitialStage(session: LearningSession, startInQuiz?: boolean): Stage {
  if (startInQuiz || session.quiz) return 'quiz';
  if (session.attempts.length > 0) return 'evaluation';
  return 'material';
}

export function SessionPage({ session, startInQuiz, onStartTopic, onExit }: SessionPageProps) {
  const { sendMessage, clearMessages } = useLearning();
  const toast = useToast();
  const scrollRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const latest = getLatestAttempt(session);

  const [stage, setStage] = useState<Stage>(() => getInitialStage(session, startInQuiz));
  const [tutorOpen, setTutorOpen] = useState(() => window.matchMedia(WIDE_LAYOUT_QUERY).matches);
  const [tutorPending, setTutorPending] = useState(false);
  const [scrollState, setScrollState] = useState({ top: 0, progress: 0 });

  const goToStage = (next: Stage) => {
    setStage(next);
    scrollRef.current?.scrollTo({ top: 0 });
    setScrollState({ top: 0, progress: 0 });
  };

  const handleStartQuiz = () => {
    setTutorOpen(false);
    goToStage('quiz');
  };

  const handleScroll = useCallback(() => {
    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      const el = scrollRef.current;
      if (!el) return;
      const maxScroll = Math.max(1, el.scrollHeight - el.clientHeight);
      setScrollState({
        top: el.scrollTop,
        progress: Math.min(1, Math.max(0, el.scrollTop / maxScroll)),
      });
    });
  }, []);

  const askTutor = async (text: string): Promise<boolean> => {
    if (stage === 'quiz') return false;
    setTutorOpen(true);
    if (tutorPending) return false;
    setTutorPending(true);
    try {
      await sendMessage(session.id, text);
      return true;
    } catch (error) {
      toast.error(getErrorMessage(error));
      return false;
    } finally {
      setTutorPending(false);
    }
  };

  const showTutor = stage !== 'quiz' && tutorOpen;

  return (
    <div className="relative flex h-full">
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="z-10 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-neutral-200/80 bg-white/95 px-4 backdrop-blur-md sm:h-16 sm:px-6 md:px-10">
          <h1 className="truncate text-base font-semibold tracking-tight text-[#111111] sm:text-lg">
            {session.material.title}
          </h1>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <div className="hidden items-center gap-2 sm:flex">
              {stage === 'material' && (
                <Button
                  size="sm"
                  icon={<ClipboardCheck className="size-3.5" />}
                  onClick={handleStartQuiz}
                >
                  Tes Soal Latihan
                </Button>
              )}
              {stage !== 'quiz' && !tutorOpen && (
                <Button
                  variant="secondary"
                  size="sm"
                  icon={<MessageCircle className="size-3.5" />}
                  onClick={() => setTutorOpen(true)}
                >
                  Tanya Lumi
                </Button>
              )}
            </div>
            <Button
              variant="ghost"
              size="sm"
              icon={<LogOut className="size-3.5" />}
              onClick={onExit}
            >
              <span className="sm:hidden">Selesai</span>
              <span className="hidden sm:inline">Selesai Belajar</span>
            </Button>
          </div>
        </header>

        <div className="relative min-h-0 flex-1 overflow-hidden">
          {stage === 'material' ? (
            <OceanBackdrop scrollTop={scrollState.top} progress={scrollState.progress} />
          ) : (
            <OceanSurfaceBg />
          )}

          <div
            ref={scrollRef}
            onScroll={stage === 'material' ? handleScroll : undefined}
            className="relative z-10 h-full overflow-y-auto"
          >
            <div
              key={stage}
              className={`animate-page-enter mx-auto px-4 py-6 pb-24 sm:px-6 sm:py-8 sm:pb-12 md:px-10 md:py-10 ${
                stage === 'material' ? 'max-w-5xl' : 'max-w-3xl'
              }`}
            >
              {stage === 'material' && (
                <MaterialView
                  session={session}
                  onAskAboutSelection={(text) => void askTutor(text)}
                  onStartQuiz={handleStartQuiz}
                />
              )}

              {stage === 'quiz' && (
                <QuizView
                  session={session}
                  active
                  onSubmitted={() => goToStage('evaluation')}
                />
              )}

              {stage === 'evaluation' && latest && (
                <EvaluationView
                  attempt={latest}
                  history={session.attempts}
                  onRetry={handleStartQuiz}
                  onAskTutor={(text) => void askTutor(text)}
                  onStartTopic={onStartTopic}
                />
              )}
            </div>
          </div>

          {/* Mobile floating thumb bar for Materi & Evaluasi */}
          {stage === 'material' && !tutorOpen && (
            <div
              className="fixed inset-x-4 bottom-4 z-20 flex items-center gap-2 rounded-2xl border border-neutral-200/90 bg-white/92 p-2 shadow-lg shadow-neutral-900/10 backdrop-blur-xl sm:hidden"
              style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
            >
              <Button
                variant="secondary"
                size="md"
                icon={<MessageCircle className="size-4" />}
                onClick={() => setTutorOpen(true)}
                className="flex-1 rounded-xl"
              >
                Tanya Lumi
              </Button>
              <Button
                size="md"
                icon={<ClipboardCheck className="size-4" />}
                onClick={handleStartQuiz}
                className="flex-1 rounded-xl"
              >
                Tes Latihan
              </Button>
            </div>
          )}

          {stage === 'evaluation' && !tutorOpen && (
            <button
              type="button"
              onClick={() => setTutorOpen(true)}
              className="fixed right-4 bottom-5 z-20 inline-flex items-center gap-2 rounded-full bg-[#111111] px-4 py-3 text-sm font-medium text-white shadow-lg shadow-neutral-900/20 transition active:scale-95 sm:hidden"
              style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
            >
              <MessageCircle className="size-4 text-sky-300" />
              Tanya Lumi
            </button>
          )}
        </div>
      </div>

      {showTutor && (
        <>
          <div
            aria-hidden="true"
            onClick={() => setTutorOpen(false)}
            className="animate-backdrop-fade fixed inset-0 z-30 bg-black/25 backdrop-blur-[2px] sm:hidden"
          />
          <aside className="animate-sheet-up sm:animate-drawer-in fixed inset-x-0 bottom-0 z-40 h-[82dvh] overflow-hidden rounded-t-3xl border-t border-neutral-200 bg-white shadow-2xl shadow-neutral-900/20 sm:absolute sm:inset-x-auto sm:inset-y-0 sm:right-0 sm:z-20 sm:h-auto sm:w-[380px] sm:rounded-none sm:border-t-0 sm:border-l sm:shadow-neutral-900/10 xl:static xl:shrink-0 xl:animate-none xl:shadow-none">
            <TutorPanel
              topicTitle={session.material.title}
              suggestions={session.material.suggestedQuestions}
              messages={session.messages}
              pending={tutorPending}
              onSend={askTutor}
              onClearMessages={() => {
                clearMessages(session.id);
                toast.success('Chat materi telah dihapus.');
              }}
              onClose={() => setTutorOpen(false)}
            />
          </aside>
        </>
      )}
    </div>
  );
}
