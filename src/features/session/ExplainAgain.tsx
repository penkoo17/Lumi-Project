import { useState } from 'react';
import { LoaderCircle, RefreshCw } from 'lucide-react';
import type { ExplainApproach, LearningSession } from '../../types';
import { EXPLAIN_APPROACHES } from '../../lib/constants';
import { getErrorMessage } from '../../lib/gemini';
import { cn } from '../../lib/utils';
import { useLearning } from '../../state/learning-context';
import { useToast } from '../../components/toast/toast-context';
import { Markdown } from '../../components/ui/Markdown';

const APPROACH_LABELS = Object.fromEntries(EXPLAIN_APPROACHES.map((item) => [item.value, item.label])) as Record<
  ExplainApproach,
  string
>;

export function ExplainAgain({ session }: { session: LearningSession }) {
  const { explainAgain } = useLearning();
  const toast = useToast();
  const [pending, setPending] = useState<ExplainApproach | null>(null);

  const request = async (approach: ExplainApproach) => {
    if (pending) return;
    setPending(approach);
    try {
      await explainAgain(session.id, approach);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setPending(null);
    }
  };

  return (
    <section className="mt-8 rounded-2xl border border-neutral-200/80 bg-white/95 p-6 shadow-xs backdrop-blur-sm">
      <div className="flex items-center gap-2">
        <RefreshCw className="size-4 text-sky-500" />
        <h2 className="text-base font-semibold text-[#111111]">Masih ada yang kurang klik?</h2>
      </div>
      <p className="mt-1 text-sm text-neutral-500">Pilih gaya penjelasan lain biar makin gampang masuk.</p>

      <div className="mt-4 flex flex-wrap gap-2">
        {EXPLAIN_APPROACHES.map((item) => (
          <button
            key={item.value}
            type="button"
            disabled={pending !== null}
            onClick={() => request(item.value)}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition',
              pending === item.value
                ? 'border-sky-400 bg-sky-50 text-sky-700'
                : 'border-neutral-200 bg-white text-neutral-700 hover:border-sky-300 hover:bg-sky-50/40 hover:text-[#111111]',
              pending !== null && pending !== item.value && 'opacity-50',
            )}
          >
            {pending === item.value && <LoaderCircle className="size-3.5 animate-spin" />}
            {item.label}
          </button>
        ))}
      </div>

      {session.explanations.length > 0 && (
        <div className="mt-6 space-y-4">
          {session.explanations.map((explanation) => (
            <article key={explanation.id} className="rounded-xl border border-neutral-200/80 bg-[#fbfbfd] p-5">
              <span className="inline-block rounded-md bg-sky-50 px-2.5 py-0.5 text-xs font-medium text-sky-700">
                {APPROACH_LABELS[explanation.approach]}
              </span>
              <Markdown className="mt-3.5">{explanation.content}</Markdown>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
