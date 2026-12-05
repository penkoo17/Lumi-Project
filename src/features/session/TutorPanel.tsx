import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { ArrowUp, PanelRightClose, Trash2 } from 'lucide-react';
import type { ChatMessage } from '../../types';
import { useAutoResize } from '../../hooks/useAutoResize';
import { Markdown } from '../../components/ui/Markdown';

interface TutorPanelProps {
  topicTitle: string;
  suggestions?: string[];
  messages: ChatMessage[];
  pending: boolean;
  onSend: (text: string) => Promise<boolean>;
  onClearMessages?: () => void;
  onClose: () => void;
}

function TypingIndicator() {
  return (
    <div className="flex gap-1 py-2">
      {[0, 150, 300].map((delay) => (
        <span
          key={delay}
          className="size-1.5 animate-bounce rounded-full bg-sky-400"
          style={{ animationDelay: `${delay}ms` }}
        />
      ))}
    </div>
  );
}

export function TutorPanel({
  topicTitle,
  suggestions,
  messages,
  pending,
  onSend,
  onClearMessages,
  onClose,
}: TutorPanelProps) {
  const [input, setInput] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  useAutoResize(textareaRef, input, 160);

  const starterQuestions =
    suggestions && suggestions.length > 0
      ? suggestions
      : [
          `Inti paling penting dari ${topicTitle} apa sih?`,
          `Bisa kasih contoh nyata ${topicTitle} di sekitar kita?`,
          `Bagian mana dari ${topicTitle} yang sering bikin keliru?`,
        ];

  useEffect(() => {
    const element = scrollRef.current;
    if (element) element.scrollTo({ top: element.scrollHeight, behavior: 'smooth' });
  }, [messages.length, pending]);

  const send = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || pending) return;
    setInput('');
    const delivered = await onSend(trimmed);
    if (!delivered) setInput(trimmed);
    textareaRef.current?.focus();
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void send(input);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void send(input);
    }
  };

  return (
    <div className="flex h-full flex-col bg-white">
      <div className="flex justify-center pt-2.5 pb-0.5 sm:hidden">
        <span className="h-1 w-10 rounded-full bg-neutral-300" />
      </div>
      <div className="flex h-12 shrink-0 items-center justify-between border-b border-neutral-200/80 px-5 sm:h-14">
        <div className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-sky-400" />
          <span className="text-sm font-semibold text-[#111111]">Tanya Lumi</span>
        </div>
        <div className="flex items-center gap-1.5">
          {messages.length > 0 && onClearMessages && (
            confirmClear ? (
              <div className="flex items-center gap-1.5 rounded-lg bg-rose-50 px-2 py-1 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    onClearMessages();
                    setConfirmClear(false);
                  }}
                  className="font-semibold text-rose-600 hover:text-rose-700"
                >
                  Hapus chat
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="text-neutral-500 hover:text-neutral-800"
                >
                  Batal
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="rounded-md p-1.5 text-neutral-400 transition hover:bg-neutral-100 hover:text-rose-600"
                aria-label="Hapus chat materi"
                title="Hapus chat materi"
              >
                <Trash2 className="size-4" />
              </button>
            )
          )}
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Tutup panel"
          >
            <PanelRightClose className="size-4" />
          </button>
        </div>
      </div>

      <div ref={scrollRef} className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-6">
        {messages.length === 0 && !pending && (
          <div>
            <p className="text-sm leading-6 text-slate-500">
              Ada yang masih bikin bingung? Tanyakan apa aja di sini, atau blok teks di materi buat langsung nanya.
            </p>
            <div className="mt-4 space-y-2">
              {starterQuestions.map((question) => (
                <button
                  key={question}
                  type="button"
                  onClick={() => void send(question)}
                  className="block w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-left text-[13px] leading-5 text-slate-700 transition hover:border-sky-300 hover:bg-sky-50/60 hover:text-slate-900"
                >
                  {question}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((message) =>
          message.role === 'user' ? (
            <div key={message.id} className="flex justify-end">
              <div className="max-w-[85%] rounded-2xl rounded-br-md bg-[#111111] px-3.5 py-2.5 text-sm leading-6 whitespace-pre-wrap text-white">
                {message.content}
              </div>
            </div>
          ) : (
            <div key={message.id}>
              <Markdown size="sm">{message.content}</Markdown>
            </div>
          ),
        )}

        {pending && <TypingIndicator />}
      </div>

      <form onSubmit={handleSubmit} className="shrink-0 border-t border-slate-200 p-4">
        <div className="flex items-end gap-2 rounded-xl border border-slate-200 p-1.5 pl-3 transition focus-within:border-sky-400 focus-within:ring-4 focus-within:ring-sky-100">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
            placeholder="Tulis pertanyaan…"
            className="max-h-40 flex-1 resize-none bg-transparent py-1.5 text-base leading-6 text-[#111111] placeholder:text-neutral-400 focus:outline-none sm:text-sm"
          />
          <button
            type="submit"
            disabled={!input.trim() || pending}
            className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#111111] text-white transition hover:bg-[#2a2a2c] disabled:bg-neutral-200 disabled:text-neutral-400"
            aria-label="Kirim"
          >
            <ArrowUp className="size-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
