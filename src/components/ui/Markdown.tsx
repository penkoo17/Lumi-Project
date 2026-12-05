import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { cn } from '../../lib/utils';

interface MarkdownProps {
  children: string;
  size?: 'sm' | 'base';
  className?: string;
}

export function Markdown({ children, size = 'base', className }: MarkdownProps) {
  return (
    <div
      className={cn(
        'prose prose-neutral max-w-none',
        'prose-p:leading-7 prose-li:my-1 prose-strong:font-semibold prose-strong:text-[#111111]',
        'prose-a:text-sky-600',
        'prose-code:rounded prose-code:bg-sky-50 prose-code:px-1.5 prose-code:py-0.5 prose-code:font-mono prose-code:text-[0.9em] prose-code:font-medium prose-code:text-sky-900',
        'prose-code:before:content-none prose-code:after:content-none',
        'prose-pre:overflow-x-auto prose-pre:rounded-xl prose-pre:border prose-pre:border-neutral-800 prose-pre:bg-[#111111] prose-pre:px-4 prose-pre:py-3.5 prose-pre:text-sky-100',
        '[&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-[13px] [&_pre_code]:font-normal [&_pre_code]:text-sky-100',
        size === 'sm' ? 'prose-sm' : 'text-[15px]',
        className,
      )}
    >
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{children}</ReactMarkdown>
    </div>
  );
}
