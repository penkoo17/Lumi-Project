import { useCallback, useEffect, useRef, useState } from 'react';
import { Mic, MicOff, RotateCcw, Send, Shuffle, Sparkles } from 'lucide-react';
import { getErrorMessage } from '../../lib/gemini';
import { pickRandomVoiceStarters } from '../../lib/suggestions';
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

const WAVE_BARS = [
  { height: 14, delay: '0ms' },
  { height: 22, delay: '120ms' },
  { height: 30, delay: '240ms' },
  { height: 24, delay: '80ms' },
  { height: 32, delay: '200ms' },
  { height: 20, delay: '300ms' },
  { height: 14, delay: '150ms' },
];

export function VoicePage({ onOpenProfile }: VoicePageProps) {
  const { profile } = useLearning();
  const toast = useToast();

  const [stage, setStage] = useState<VoiceStage>('standby');
  const [mouth, setMouth] = useState<MouthFrame>('closed');
  const [persona, setPersonaState] = useState<VoicePersona>(loadVoicePersona);
  const [starterPrompts, setStarterPrompts] = useState<string[]>(() =>
    pickRandomVoiceStarters(profile?.educationLevel, 3),
  );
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

      const prevHistory = historyRef.current;
      const userEntry: VoiceExchange = { id: createId('v'), role: 'user', text: cleaned };
      const nextHistory = [...prevHistory, userEntry];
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
        historyRef.current = prevHistory;
        setHistory(prevHistory);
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

  const reshuffleStarters = () => {
    setStarterPrompts((prev) => pickRandomVoiceStarters(profile?.educationLevel, 3, prev));
  };

  const statusLabel =
    stage === 'listening'
      ? liveTranscript
        ? `${PERSONA_NAME[persona]} mendengarkan... selesai bicara untuk mengirim`
        : 'Mendengarkan... langsung ngobrol bebas aja'
      : stage === 'thinking'
        ? `${PERSONA_NAME[persona]} sedang berpikir...`
        : stage === 'speaking'
          ? `${PERSONA_NAME[persona]} berbicara · ketuk hiu untuk memotong`
          : `Siap ngobrol bareng ${PERSONA_NAME[persona]}`;

  const isNala = persona === 'nala';
  const isActiveWave = stage === 'listening' || stage === 'speaking' || stage === 'thinking';

  return (
    <div className="relative h-full overflow-hidden">
      <OceanSurfaceBg variant="voice" />

      <div className="relative z-10 flex h-full flex-col overflow-y-auto">
        {/* Clean Minimalist Top Bar */}
        <header className="mx-auto flex w-full max-w-4xl shrink-0 items-center justify-between gap-3 px-4 pt-5 sm:px-6 md:px-10 md:pt-8">
          <div className="glass-pill inline-flex min-w-0 items-center gap-2.5 rounded-full py-1.5 pr-3.5 pl-2.5">
            <span
              className={cn(
                'size-2.5 shrink-0 rounded-full transition-colors',
                stage === 'listening' && 'animate-pulse bg-emerald-500 ring-4 ring-emerald-500/20',
                stage === 'thinking' && 'animate-bounce bg-amber-400 ring-4 ring-amber-400/20',
                stage === 'speaking' && (isNala ? 'animate-pulse bg-teal-500 ring-4 ring-teal-500/20' : 'animate-pulse bg-sky-500 ring-4 ring-sky-500/20'),
                stage === 'standby' && (isNala ? 'bg-teal-400' : 'bg-sky-400'),
              )}
            />
            <div className="min-w-0">
              <h1 className="truncate text-xs font-semibold tracking-tight text-[#111111] sm:text-[13px]">
                Lumi Voice · {PERSONA_NAME[persona]}
              </h1>
            </div>
          </div>

          {activeTopic && (
            <div className="glass-pill hidden max-w-xs items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium text-sky-900 md:inline-flex">
              <Sparkles className="size-3.5 shrink-0 text-sky-500" />
              <span className="truncate">{activeTopic}</span>
            </div>
          )}

          <div className="flex shrink-0 items-center gap-2">
            {history.length > 0 && (
              <button
                type="button"
                onClick={handleReset}
                aria-label="Ulangi obrolan"
                className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-neutral-600 transition hover:text-[#111111] active:scale-95"
              >
                <RotateCcw className="size-3.5" />
                <span className="hidden sm:inline">Ulangi</span>
              </button>
            )}
            {profile && (
              <button
                type="button"
                onClick={onOpenProfile}
                aria-label="Buka profil"
                className="glass-pill shrink-0 rounded-full p-0.5 transition active:scale-95 md:hidden"
              >
                <SeaAvatar avatar={profile.avatar} className="size-7" />
              </button>
            )}
          </div>
        </header>

        {/* Mobile Active Topic Pill */}
        {activeTopic && (
          <div className="mt-3 flex justify-center px-4 md:hidden">
            <div className="glass-pill inline-flex max-w-full items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium text-sky-900">
              <Sparkles className="size-3 shrink-0 text-sky-500" />
              <span className="truncate">{activeTopic}</span>
            </div>
          </div>
        )}

        {/* Iconic AI Voice Center Stage */}
        <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-4 py-4 pb-28 sm:px-6 md:pb-10">
          {/* Luminous Fluid AI Orb Halo + Mascot */}
          <div className="relative flex items-center justify-center">
            {/* Rotating fluid luminous orb glow */}
            <div
              aria-hidden="true"
              className={cn(
                'pointer-events-none absolute size-64 rounded-full blur-2xl transition-all duration-700 sm:size-72',
                stage === 'speaking' || stage === 'thinking' ? 'animate-voice-orb-fast opacity-80' : 'animate-voice-orb opacity-55',
              )}
              style={{
                background:
                  stage === 'listening'
                    ? 'conic-gradient(from 0deg, rgba(16,185,129,0.34), rgba(56,189,248,0.28), rgba(167,243,208,0.35), rgba(16,185,129,0.34))'
                    : isNala
                      ? 'conic-gradient(from 0deg, rgba(45,212,191,0.36), rgba(56,189,248,0.24), rgba(244,114,182,0.22), rgba(45,212,191,0.36))'
                      : 'conic-gradient(from 0deg, rgba(56,189,248,0.42), rgba(129,140,248,0.24), rgba(34,211,238,0.34), rgba(56,189,248,0.42))',
              }}
            />

            {/* Sonar expanding voice rings */}
            {(stage === 'listening' || stage === 'speaking') && (
              <>
                <span
                  aria-hidden="true"
                  className={cn(
                    'animate-voice-ring pointer-events-none absolute size-52 rounded-full border sm:size-60',
                    stage === 'listening'
                      ? 'border-emerald-400/50'
                      : isNala
                        ? 'border-teal-400/50'
                        : 'border-sky-400/50',
                  )}
                />
                <span
                  aria-hidden="true"
                  className={cn(
                    'animate-voice-ring pointer-events-none absolute size-52 rounded-full border sm:size-60',
                    stage === 'listening'
                      ? 'border-emerald-300/35'
                      : isNala
                        ? 'border-teal-300/35'
                        : 'border-sky-300/35',
                  )}
                  style={{ animationDelay: '0.9s' }}
                />
              </>
            )}

            <div className="relative z-10">
              <SharkMascot persona={persona} stage={stage} mouth={mouth} onClick={handleMascotTap} />
            </div>
          </div>

          {/* Acoustic Waveform Bar Visualizer + Status */}
          <div className="mt-5 flex flex-col items-center gap-2.5">
            <div className="flex h-8 items-center gap-1.5" aria-hidden="true">
              {WAVE_BARS.map((bar, idx) => (
                <span
                  key={idx}
                  className={cn(
                    'w-1 rounded-full transition-all duration-300',
                    isActiveWave && 'animate-voice-bar',
                    stage === 'listening'
                      ? 'bg-emerald-500'
                      : stage === 'thinking'
                        ? 'bg-amber-400'
                        : stage === 'speaking'
                          ? isNala
                            ? 'bg-teal-500'
                            : 'bg-sky-500'
                          : 'bg-neutral-300/80',
                  )}
                  style={{
                    height: isActiveWave ? `${bar.height}px` : '6px',
                    animationDelay: bar.delay,
                    animationDuration: stage === 'speaking' ? '0.68s' : stage === 'thinking' ? '1.2s' : '0.9s',
                  }}
                />
              ))}
            </div>

            <p className="max-w-md text-center text-xs font-medium text-neutral-500">{statusLabel}</p>
          </div>

          {/* Frosted Glass Live Caption Card */}
          <div className="glass-card mt-4 max-h-40 w-full max-w-xl overflow-y-auto rounded-[24px] px-5 py-4 text-center sm:px-6">
            {liveTranscript ? (
              <div>
                <p className="text-[10px] font-semibold tracking-wider text-emerald-600 uppercase">Kamu</p>
                <p className="mt-1 text-[15px] leading-6 font-medium text-[#111111]">“{liveTranscript}”</p>
              </div>
            ) : (
              <div>
                <p className="text-[10px] font-semibold tracking-wider text-sky-600 uppercase">
                  {PERSONA_NAME[persona]}
                </p>
                <p className="mt-1 text-[15px] leading-6 text-neutral-700">{currentSubtitle}</p>
              </div>
            )}
          </div>

          {/* Dynamic Randomized Starter Voice Suggestions */}
          {history.length === 0 && stage === 'standby' && (
            <div className="mt-4 w-full max-w-xl">
              <div className="flex flex-wrap items-center justify-center gap-2">
                {starterPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => {
                      ensureAudioContext();
                      void processUserUtterance(prompt);
                    }}
                    className="glass-pill rounded-full px-3.5 py-1.5 text-xs font-medium text-neutral-700 transition hover:-translate-y-0.5 hover:text-[#111111] active:scale-95"
                  >
                    “{prompt}”
                  </button>
                ))}
                <button
                  type="button"
                  onClick={reshuffleStarters}
                  aria-label="Acak saran obrolan"
                  title="Acak saran obrolan"
                  className="glass-pill grid size-8 place-items-center rounded-full text-sky-600 transition hover:bg-white active:scale-95"
                >
                  <Shuffle className="size-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Floating AI Voice Control Dock */}
          <div className="glass-pill mt-6 inline-flex items-center gap-2 rounded-full p-2">
            {history.length > 0 && (
              <button
                type="button"
                onClick={handleReset}
                aria-label="Reset percakapan"
                className="grid size-11 place-items-center rounded-full bg-neutral-100/90 text-neutral-600 transition hover:bg-neutral-200/80 hover:text-[#111111] active:scale-95"
              >
                <RotateCcw className="size-4" />
              </button>
            )}

            <button
              type="button"
              onClick={toggleHandsFree}
              className={cn(
                'inline-flex h-12 items-center gap-2.5 rounded-full px-7 text-sm font-semibold shadow-md transition active:scale-95',
                handsFree
                  ? 'bg-rose-600 text-white shadow-rose-600/25 hover:bg-rose-700'
                  : 'bg-[#111111] text-white shadow-black/20 hover:bg-[#232326]',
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
                className="animate-fade-up inline-flex h-11 items-center gap-1.5 rounded-full bg-sky-600 px-4 text-xs font-semibold text-white shadow-sm shadow-sky-600/25 transition hover:bg-sky-700 active:scale-95"
              >
                <Send className="size-3.5" />
                Kirim
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
