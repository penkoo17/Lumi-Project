import { useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { useAutoResize } from '../../hooks/useAutoResize';
import { Button } from '../../components/ui/Button';

interface TopicComposerProps {
  initialValue?: string;
  onSubmit: (input: string) => void;
}

export function TopicComposer({ initialValue = '', onSubmit }: TopicComposerProps) {
  const [value, setValue] = useState(initialValue);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  useAutoResize(textareaRef, value, 180);

  const submit = () => {
    const input = value.trim();
    if (!input) return;
    onSubmit(input);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    submit();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      submit();
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-[22px] border border-white/90 bg-white/95 p-2 shadow-[0_10px_30px_-14px_rgba(14,165,233,0.2)] ring-1 ring-neutral-200/80 transition focus-within:ring-2 focus-within:ring-sky-400/80"
    >
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={handleKeyDown}
        rows={2}
        placeholder="Tulis topik, pertanyaan, atau materi yang bikin penasaran…"
        className="block w-full resize-none bg-transparent px-3 pt-2.5 text-base leading-6 text-[#111111] placeholder:text-neutral-400 focus:outline-none sm:text-[15px]"
      />
      <div className="flex items-center justify-end gap-3 px-2 pt-2 pb-1 sm:justify-between sm:px-3">
        <span className="hidden text-xs text-neutral-400 sm:inline">
          Enter untuk mulai · Shift + Enter untuk baris baru
        </span>
        <Button
          type="submit"
          disabled={!value.trim()}
          iconRight={<ArrowRight className="size-4" />}
          className="w-full rounded-xl sm:w-auto"
        >
          Mulai belajar
        </Button>
      </div>
    </form>
  );
}
