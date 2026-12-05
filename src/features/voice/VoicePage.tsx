import { useCallback, useEffect, useRef, useState } from 'react';
import { Mic, MicOff, RotateCcw, Send, Volume2 } from 'lucide-react';
import { getErrorMessage } from '../../lib/gemini';
import { cn, createId } from '../../lib/utils';
import {
  generateVoiceReply,
  splitSpeechChunks,
  synthesizeSpeechWav,
  type SpeechAudio,
  type VoicePersona,
  PERSONA_NAME,
  type VoiceExchange,
} from '../../services/voice';
import { useLearning } from '../../state/learning-context';
import { useToast } from '../../components/toast/toast-context';
import { Button } from '../../components/ui/Button';
import { OceanSurfaceBg } from '../../components/ui/OceanSurfaceBg';
import { SeaAvatar } from '../../components/ui/SeaAvatar';
import { VOICE_PERSONA_EVENT, loadVoicePersona } from '../../lib/voicePreference';
import { SharkMascot, type MouthFrame, type VoiceStage } from './SharkMascot';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

interface VoicePageProps {
  onOpenProfile: () => void;
}

const SILENCE_COMMIT_MS = 2400;

const STARTER_PROMPTS = [
  'Ceritain dong kenapa langit warnanya biru',
  'Jelasin cara kerja internet dari awal sampai akhir',
  'Lagi santai nih, kasih fakta seru soal otak manusia',
];

export function VoicePage({ onOpenProfile }: VoicePageProps) {
  const { profile } = useLearning();
  const toast = useToast();

  const [stage, setStage] = useState<VoiceStage>('standby');
  const [mouth, setMouth] = useState<MouthFrame>('closed');
  const [persona, setPersonaState] = useState<VoicePersona>(loadVoicePersona);
  const personaRef = useRef<VoicePersona>(loadVoicePersona());
  const preferredPersonaRef = useRef<VoicePersona>(loadVoicePersona());
  const [handsFree, setHandsFree] = useState(false);
  const [activeTopic, setActiveTopic] = useState<string | null>(null);
  const [history, setHistory] = useState<VoiceExchange[]>([]);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [currentSubtitle, setCurrentSubtitle] = useState(
    `Halo${profile ? ` ${profile.name}` : ''}! Aku ${PERSONA_NAME[loadVoicePersona()]}. Tekan Mulai Ngobrol, mau belajar serius atau ngobrol santai bebas banget!`,
  );

  const handsFreeRef = useRef(false);
  const stageRef = useRef<VoiceStage>('standby');
  const historyRef = useRef<VoiceExchange[]>([]);
  const topicRef = useRef<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const rafRef = useRef<number | null>(null);
  const fallbackTimerRef = useRef<number | null>(null);
  const restartTimerRef = useRef<number | null>(null);
  const silenceTimerRef = useRef<number | null>(null);
  const accumulatedTranscriptRef = useRef('');
  const currentSessionSegmentRef = useRef('');
  const playbackTokenRef = useRef(0);
  const unmountedRef = useRef(false);

  const setPersona = useCallback((next: VoicePersona) => {
    personaRef.current = next;
    setPersonaState(next);
  }, []);

  useEffect(() => {
    const onChange = (event: Event) => {
      const next = (event as CustomEvent<VoicePersona>).detail === 'nala' ? 'nala' : 'hiro';
      preferredPersonaRef.current = next;
      personaRef.current = next;
      setPersonaState(next);
    };
    window.addEventListener(VOICE_PERSONA_EVENT, onChange);
    return () => window.removeEventListener(VOICE_PERSONA_EVENT, onChange);
  }, []);

  const syncStage = useCallback((next: VoiceStage) => {
    stageRef.current = next;
    setStage(next);
  }, []);

  const ensureAudioContext = useCallback((): AudioContext => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioContext();
    }
    if (audioCtxRef.current.state === 'suspended') {
      void audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  }, []);

  const clearSilenceTimer = useCallback(() => {
    if (silenceTimerRef.current !== null) {
      window.clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
  }, []);

  const stopSpeakingAudio = useCallback(() => {
    playbackTokenRef.current += 1;
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (fallbackTimerRef.current !== null) {
      window.clearInterval(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
    if (sourceNodeRef.current) {
      try {
        sourceNodeRef.current.onended = null;
        sourceNodeRef.current.stop();
      } catch {
        // already stopped
      }
      sourceNodeRef.current = null;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setMouth('closed');
  }, []);

  const stopRecognition = useCallback(() => {
    clearSilenceTimer();
    if (restartTimerRef.current !== null) {
      window.clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }
    if (recognitionRef.current) {
      recognitionRef.current.onresult = null;
      recognitionRef.current.onerror = null;
      recognitionRef.current.onend = null;
      try {
        recognitionRef.current.abort();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
  }, [clearSilenceTimer]);

  const startListeningRef = useRef<(preserveBuffer?: boolean) => void>(() => {});
  const processUserUtteranceRef = useRef<(spoken: string) => Promise<void>>(async () => {});

  const playSingleWavBuffer = useCallback(
    (wavBuffer: ArrayBuffer, token: number): Promise<boolean> => {
      return new Promise((resolve) => {
        if (unmountedRef.current || playbackTokenRef.current !== token) {
          resolve(false);
          return;
        }

        const ctx = ensureAudioContext();
        ctx
          .resume()
          .catch(() => undefined)
          .then(() => ctx.decodeAudioData(wavBuffer.slice(0)))
          .then((decoded) => {
            if (unmountedRef.current || playbackTokenRef.current !== token) {
              resolve(false);
              return;
            }

            const analyser = ctx.createAnalyser();
            analyser.fftSize = 256;
            const timeData = new Uint8Array(analyser.fftSize);

            const source = ctx.createBufferSource();
            source.buffer = decoded;
            source.connect(analyser);
            analyser.connect(ctx.destination);
            sourceNodeRef.current = source;

            let lastMouthUpdate = 0;
            const tick = (now: number) => {
              if (sourceNodeRef.current !== source || playbackTokenRef.current !== token) return;
              if (now - lastMouthUpdate > 70) {
                lastMouthUpdate = now;
                analyser.getByteTimeDomainData(timeData);
                let sumSquares = 0;
                for (let i = 0; i < timeData.length; i += 1) {
                  const centered = (timeData[i] - 128) / 128;
                  sumSquares += centered * centered;
                }
                const rms = Math.sqrt(sumSquares / timeData.length);
                if (rms > 0.11) setMouth('wide');
                else if (rms > 0.03) setMouth('half');
                else setMouth('closed');
              }
              rafRef.current = window.requestAnimationFrame(tick);
            };

            source.onended = () => {
              if (sourceNodeRef.current === source) {
                sourceNodeRef.current = null;
              }
              if (rafRef.current !== null) {
                window.cancelAnimationFrame(rafRef.current);
                rafRef.current = null;
              }
              setMouth('closed');
              resolve(true);
            };

            source.start(0);
            rafRef.current = window.requestAnimationFrame(tick);
          })
          .catch(() => resolve(false));
      });
    },
    [ensureAudioContext],
  );

  const playChunkWithBrowserFallback = useCallback((chunkText: string, token: number): Promise<void> => {
    return new Promise((resolve) => {
      if (unmountedRef.current || playbackTokenRef.current !== token || !('speechSynthesis' in window)) {
        resolve();
        return;
      }

      const utterance = new SpeechSynthesisUtterance(chunkText);
      utterance.lang = 'id-ID';
      utterance.rate = 1.04;
      const frames: MouthFrame[] = ['half', 'wide', 'closed', 'half', 'wide', 'half'];
      let frameIdx = 0;
      fallbackTimerRef.current = window.setInterval(() => {
        if (playbackTokenRef.current !== token) return;
        frameIdx = (frameIdx + 1) % frames.length;
        setMouth(frames[frameIdx]);
      }, 120);

      const finish = () => {
        if (fallbackTimerRef.current !== null) {
          window.clearInterval(fallbackTimerRef.current);
          fallbackTimerRef.current = null;
        }
        setMouth('closed');
        resolve();
      };

      utterance.onend = finish;
      utterance.onerror = finish;
      window.speechSynthesis.speak(utterance);
    });
  }, []);

  const playReplyWithShark = useCallback(
    async (text: string, onDone: () => void) => {
      const token = playbackTokenRef.current + 1;
      playbackTokenRef.current = token;

      syncStage('speaking');
      setCurrentSubtitle(text);

      const chunks = splitSpeechChunks(text, 550);
      let nextAudioPromise: Promise<SpeechAudio | null> | null = synthesizeSpeechWav(chunks[0], preferredPersonaRef.current);

      for (let i = 0; i < chunks.length; i += 1) {
        if (unmountedRef.current || playbackTokenRef.current !== token) return;

        const currentWav = nextAudioPromise ? await nextAudioPromise : null;
        if (unmountedRef.current || playbackTokenRef.current !== token) return;

        // Pre-fetch the next chunk while the current chunk plays!
        nextAudioPromise = i + 1 < chunks.length ? synthesizeSpeechWav(chunks[i + 1], preferredPersonaRef.current) : null;

        if (currentWav) {
          setPersona(currentWav.engine === 'edge' ? 'nala' : 'hiro');
          const played = await playSingleWavBuffer(currentWav.buffer, token);
          if (!played && !unmountedRef.current && playbackTokenRef.current === token) {
            await playChunkWithBrowserFallback(chunks[i], token);
          }
        } else {
          await playChunkWithBrowserFallback(chunks[i], token);
        }
      }

      if (!unmountedRef.current && playbackTokenRef.current === token) {
        setMouth('closed');
        onDone();
      }
    },
    [playChunkWithBrowserFallback, playSingleWavBuffer, setPersona, syncStage],
  );

  const processUserUtterance = useCallback(
    async (spoken: string) => {
      const cleaned = spoken.trim();
      if (!cleaned || !profile) return;

      stopRecognition();
      stopSpeakingAudio();
      accumulatedTranscriptRef.current = '';
      currentSessionSegmentRef.current = '';
      setLiveTranscript('');
      syncStage('thinking');

      const userEntry: VoiceExchange = { id: createId('v'), role: 'user', text: cleaned };
      const nextHistory = [...historyRef.current, userEntry];
      historyRef.current = nextHistory;
      setHistory(nextHistory);

      try {
        const result = await generateVoiceReply(profile, nextHistory, topicRef.current, personaRef.current);
        if (unmountedRef.current) return;

        if (result.detectedTopic) {
          const prevTopic = topicRef.current;
          topicRef.current = result.detectedTopic;
          setActiveTopic(result.detectedTopic);
          if (prevTopic && prevTopic.toLowerCase() !== result.detectedTopic.toLowerCase()) {
            toast.success(`Topik berganti ke ${result.detectedTopic}`);
          }
        }

        const modelEntry: VoiceExchange = { id: createId('v'), role: 'model', text: result.reply };
        const updatedHistory = [...historyRef.current, modelEntry];
        historyRef.current = updatedHistory;
        setHistory(updatedHistory);

        await playReplyWithShark(result.reply, () => {
          if (handsFreeRef.current) {
            startListeningRef.current(false);
          } else {
            syncStage('standby');
          }
        });
      } catch (error) {
        toast.error(getErrorMessage(error));
        if (handsFreeRef.current) {
          startListeningRef.current(false);
        } else {
          syncStage('standby');
        }
      }
    },
    [playReplyWithShark, profile, stopRecognition, stopSpeakingAudio, syncStage, toast],
  );

  const commitCapturedSpeech = useCallback(() => {
    const combined = `${accumulatedTranscriptRef.current} ${currentSessionSegmentRef.current}`.trim();
    if (!combined) return;
    void processUserUtteranceRef.current(combined);
  }, []);

  const scheduleSilenceCommit = useCallback(() => {
    clearSilenceTimer();
    silenceTimerRef.current = window.setTimeout(() => {
      if (unmountedRef.current || stageRef.current !== 'listening') return;
      commitCapturedSpeech();
    }, SILENCE_COMMIT_MS);
  }, [clearSilenceTimer, commitCapturedSpeech]);

  const startListening = useCallback(
    (preserveBuffer = false) => {
      if (!window.isSecureContext) {
        handsFreeRef.current = false;
        setHandsFree(false);
        syncStage('standby');
        toast.error('Mikrofon di HP hanya aktif lewat HTTPS (bukan http://192.168.x.x).');
        return;
      }

      const Ctor = getSpeechRecognitionCtor();
      if (!Ctor) {
        handsFreeRef.current = false;
        setHandsFree(false);
        syncStage('standby');
        toast.error('Browser ini belum mendukung pengenalan suara. Gunakan Chrome atau Safari.');
        return;
      }

      stopRecognition();
      stopSpeakingAudio();
      syncStage('listening');

      if (!preserveBuffer) {
        accumulatedTranscriptRef.current = '';
        currentSessionSegmentRef.current = '';
        setLiveTranscript('');
      } else {
        currentSessionSegmentRef.current = '';
      }

      const recognition = new Ctor();
      recognition.lang = 'id-ID';
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onresult = (event) => {
        let segment = '';
        for (let i = 0; i < event.results.length; i += 1) {
          segment += event.results[i][0].transcript;
        }
        currentSessionSegmentRef.current = segment.trim();
        const combined = `${accumulatedTranscriptRef.current} ${currentSessionSegmentRef.current}`.trim();
        setLiveTranscript(combined);

        if (combined) {
          scheduleSilenceCommit();
        }
      };

      recognition.onerror = (event) => {
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          handsFreeRef.current = false;
          setHandsFree(false);
          syncStage('standby');
          toast.error('Izin mikrofon ditolak. Aktifkan izin mikrofon di pengaturan browser.');
        }
      };

      recognition.onend = () => {
        if (unmountedRef.current) return;

        // Preserve any text captured before the browser paused recognition
        const combined = `${accumulatedTranscriptRef.current} ${currentSessionSegmentRef.current}`.trim();
        accumulatedTranscriptRef.current = combined;
        currentSessionSegmentRef.current = '';

        // If still in hands-free listening mode, seamlessly restart recognition while keeping silence timer active
        if (handsFreeRef.current && stageRef.current === 'listening') {
          if (combined && silenceTimerRef.current === null) {
            scheduleSilenceCommit();
          }
          restartTimerRef.current = window.setTimeout(() => {
            if (!unmountedRef.current && handsFreeRef.current && stageRef.current === 'listening') {
              startListeningRef.current(true);
            }
          }, 180);
        } else if (stageRef.current === 'listening') {
          syncStage('standby');
        }
      };

      recognitionRef.current = recognition;
      try {
        recognition.start();
      } catch {
        syncStage('standby');
      }
    },
    [scheduleSilenceCommit, stopRecognition, stopSpeakingAudio, syncStage, toast],
  );

  useEffect(() => {
    startListeningRef.current = startListening;
    processUserUtteranceRef.current = processUserUtterance;
  }, [startListening, processUserUtterance]);

  useEffect(() => {
    unmountedRef.current = false;
    return () => {
      unmountedRef.current = true;
      handsFreeRef.current = false;
      stopRecognition();
      stopSpeakingAudio();
      if (audioCtxRef.current) {
        void audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
    };
  }, [stopRecognition, stopSpeakingAudio]);

  const toggleHandsFree = () => {
    ensureAudioContext();

    if (handsFreeRef.current) {
      handsFreeRef.current = false;
      setHandsFree(false);
      stopRecognition();
      stopSpeakingAudio();
      accumulatedTranscriptRef.current = '';
      currentSessionSegmentRef.current = '';
      syncStage('standby');
      setLiveTranscript('');
      return;
    }

    handsFreeRef.current = true;
    setHandsFree(true);
    startListening(false);
  };

  const handleMascotTap = () => {
    ensureAudioContext();
    if (stage === 'speaking') {
      stopSpeakingAudio();
      if (handsFreeRef.current) startListening(false);
      else syncStage('standby');
      return;
    }
    if (stage === 'listening' && liveTranscript.trim()) {
      commitCapturedSpeech();
      return;
    }
    toggleHandsFree();
  };

  const handleReset = () => {
    stopRecognition();
    stopSpeakingAudio();
    handsFreeRef.current = false;
    setHandsFree(false);
    syncStage('standby');
    accumulatedTranscriptRef.current = '';
    currentSessionSegmentRef.current = '';
    historyRef.current = [];
    topicRef.current = null;
    setHistory([]);
    setActiveTopic(null);
    setLiveTranscript('');
    setCurrentSubtitle(
      `Obrolan direset! Mau belajar atau ngobrol santai tentang apa nih${profile ? `, ${profile.name}` : ''}?`,
    );
  };

  const statusLabel =
    stage === 'listening'
      ? liveTranscript
        ? `${PERSONA_NAME[persona]} nunggu sampai kamu selesai ngomong...`
        : 'Mendengarkan kamu... langsung ngomong bebas aja'
      : stage === 'thinking'
        ? `${PERSONA_NAME[persona]} lagi mikir sebentar...`
        : stage === 'speaking'
          ? `${PERSONA_NAME[persona]} sedang ngomong · ketuk hiu untuk memotong`
          : 'Mode suara bebas sentuh · ketuk tombol di bawah untuk mulai';

  return (
    <div className="relative h-full overflow-hidden">
      <OceanSurfaceBg />

      <div className="relative z-10 flex h-full flex-col overflow-y-auto">
        {/* Top Header — Always Clean Single-Line on All Devices */}
        <header className="mx-auto flex w-full max-w-3xl shrink-0 items-center justify-between gap-3 px-4 pt-5 sm:px-6 md:px-10 md:pt-8">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-sky-50 text-sky-600 ring-1 ring-sky-200/80">
              <Volume2 className="size-4" />
            </span>
            <div className="min-w-0">
              <h1 className="truncate text-base font-semibold tracking-tight text-[#111111] sm:text-lg">
                Lumi Voice
              </h1>
              <p className="truncate text-xs text-neutral-400">Ngobrol langsung bareng {PERSONA_NAME[persona]} si Hiu</p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {history.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                icon={<RotateCcw className="size-3.5" />}
                onClick={handleReset}
              >
                <span className="hidden sm:inline">Ulangi</span>
              </Button>
            )}
            {profile && (
              <button
                type="button"
                onClick={onOpenProfile}
                aria-label="Buka profil"
                className="shrink-0 rounded-full transition active:scale-95 md:hidden"
              >
                <SeaAvatar avatar={profile.avatar} className="size-8" />
              </button>
            )}
          </div>
        </header>

        {/* Centerpiece Mascot & Live Voice Stage */}
        <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-4 py-5 pb-28 sm:px-6 md:pb-12">
          {activeTopic && (
            <div className="relative z-20 mb-6 flex max-w-full flex-col items-center sm:mb-7">
              <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-sky-200/90 bg-white/95 px-3.5 py-1.5 text-xs font-medium text-sky-800 shadow-xs backdrop-blur-sm">
                <span className="size-1.5 shrink-0 rounded-full bg-sky-500" />
                <span className="shrink-0">Topik:</span>
                <span className="truncate font-semibold text-[#111111]">{activeTopic}</span>
              </div>
            </div>
          )}

          <SharkMascot persona={persona} stage={stage} mouth={mouth} onClick={handleMascotTap} />

          {/* Live Status Pill */}
          <div className="mt-6 inline-flex max-w-full items-center gap-2 rounded-full border border-neutral-200/80 bg-white/90 px-3.5 py-1.5 text-xs font-medium text-neutral-600 shadow-xs backdrop-blur-sm">
            <span
              className={cn(
                'size-2 shrink-0 rounded-full',
                stage === 'listening' && 'animate-pulse bg-emerald-500',
                stage === 'thinking' && 'animate-bounce bg-amber-400',
                stage === 'speaking' && 'animate-pulse bg-sky-500',
                stage === 'standby' && 'bg-neutral-300',
              )}
            />
            <span className="truncate">{statusLabel}</span>
          </div>

          {/* Subtitle / Live Transcript Card */}
          <div className="mt-5 max-h-40 w-full max-w-xl overflow-y-auto rounded-2xl border border-neutral-200/80 bg-white/92 px-5 py-4 text-center shadow-xs backdrop-blur-sm">
            {liveTranscript ? (
              <p className="text-[15px] leading-6 font-medium text-[#111111]">“{liveTranscript}”</p>
            ) : (
              <p className="text-[15px] leading-6 text-neutral-700">{currentSubtitle}</p>
            )}
          </div>

          {/* Starter Quick Voice Prompts when empty */}
          {history.length === 0 && stage === 'standby' && (
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => {
                    ensureAudioContext();
                    void processUserUtterance(prompt);
                  }}
                  className="rounded-full border border-neutral-200/90 bg-white/90 px-3.5 py-1.5 text-xs font-medium text-neutral-600 transition hover:border-sky-300 hover:bg-sky-50/50 hover:text-[#111111]"
                >
                  “{prompt}”
                </button>
              ))}
            </div>
          )}

          {/* Primary Hands-Free Control Bar */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={toggleHandsFree}
              className={cn(
                'inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-semibold shadow-md transition active:scale-95',
                handsFree
                  ? 'bg-rose-600 text-white hover:bg-rose-700'
                  : 'bg-[#111111] text-white hover:bg-[#2a2a2c]',
              )}
            >
              {handsFree ? (
                <>
                  <MicOff className="size-4" />
                  Matikan Suara
                </>
              ) : (
                <>
                  <Mic className="size-4 text-sky-300" />
                  Mulai Ngobrol
                </>
              )}
            </button>

            {stage === 'listening' && liveTranscript.trim() && (
              <button
                type="button"
                onClick={commitCapturedSpeech}
                className="animate-fade-up inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-4 py-3 text-xs font-semibold text-sky-800 transition hover:bg-sky-100 active:scale-95"
              >
                <Send className="size-3.5" />
                Kirim sekarang
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
