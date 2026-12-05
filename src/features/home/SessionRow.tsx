import type { ReactNode } from 'react';
import { BookOpen } from 'lucide-react';
import type { LearningSession } from '../../types';
import { getLatestAttempt } from '../../lib/progress';
import { formatRelativeDate } from '../../lib/utils';
import { ScoreBadge } from '../../components/ui/ScoreBadge';

interface SessionRowProps {
  session: LearningSession;
  onOpen: (sessionId: string) => void;
  actions?: ReactNode;
}

const TONES = [
  'bg-sky-50 text-sky-600',
  'bg-emerald-50 text-emerald-600',
  'bg-amber-50 text-amber-600',
  'bg-violet-50 text-violet-600',
  'bg-rose-50 text-rose-500',
];

function toneFor(text: string): string {
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) hash = (hash * 31 + text.charCodeAt(i)) % 997;
  return TONES[hash % TONES.length];
}

export function SessionRow({ session, onOpen, actions }: SessionRowProps) {
  const latest = getLatestAttempt(session);

  return (
    <div className="group flex items-center gap-3 px-4 py-3.5 transition hover:bg-neutral-50/90 sm:gap-4">
      <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${toneFor(session.material.title)}`}>
        <BookOpen className="size-[18px]" />
      </span>
      <button
        type="button"
        onClick={() => onOpen(session.id)}
        className="flex min-w-0 flex-1 flex-col gap-2 text-left sm:flex-row sm:items-center sm:gap-4"
      >
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium text-[#111111]">{session.material.title}</span>
          <span className="mt-0.5 block truncate text-[13px] text-neutral-500">{session.material.summary}</span>
        </span>
        <span className="flex items-center justify-between gap-3 sm:shrink-0 sm:justify-end">
          <ScoreBadge score={latest?.score ?? null} />
          <span className="text-xs text-neutral-400 sm:w-24 sm:text-right">
            {formatRelativeDate(session.updatedAt)}
          </span>
        </span>
      </button>
      {actions}
    </div>
  );
}
