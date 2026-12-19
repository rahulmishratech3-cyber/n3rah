import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import {
  AudioLines,
  Mic,
  MicOff,
  PhoneOff,
  Send,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { PublicPage } from '../types';

interface VoiceBotWidgetProps {
  onNavigatePage: (page: PublicPage) => void;
}

type VoiceName = 'Zephyr' | 'Kore' | 'Puck' | 'Charon' | 'Fenrir';

const VOICE_OPTIONS: { id: VoiceName; label: string }[] = [
  { id: 'Zephyr', label: 'Zephyr (Warm)' },
  { id: 'Kore', label: 'Kore (Clear)' },
  { id: 'Puck', label: 'Puck (Upbeat)' },
  { id: 'Charon', label: 'Charon (Calm)' },
  { id: 'Fenrir', label: 'Fenrir (Deep)' },
];

const STARTER_PROMPTS = [
  'What services do you offer?',
  'How much does a website cost?',
  'Tell me about N3Rah Book',
];

type ConnectionState = 'idle' | 'connecting' | 'connected' | 'error';

interface TranscriptMessage {
  id: string;
  role: 'user' | 'bot';
  text: string;
}

function float32ToBase64Pcm16(float32: Float32Array): string {
  const buffer = new ArrayBuffer(float32.length * 2);
  const view = new DataView(buffer);
  for (let i = 0; i < float32.length; i++) {
    const s = Math.max(-1, Math.min(1, float32[i]));
    view.setInt16(i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function base64Pcm16ToFloat32(base64: string): Float32Array<ArrayBuffer> {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const view = new DataView(bytes.buffer);
  const samples = Math.floor(len / 2);
  const out = new Float32Array(new ArrayBuffer(samples * 4));
  for (let i = 0; i < samples; i++) {
    out[i] = view.getInt16(i * 2, true) / 32768;
  }
  return out;
}

export function VoiceBotWidget({ onNavigatePage }: VoiceBotWidgetProps) {
  const [open, setOpen] = useState(false);
  const [voice, setVoice] = useState<VoiceName>('Zephyr');
  const [connState, setConnState] = useState<ConnectionState>('idle');
  const [micActive, setMicActive] = useState(false);
  const [speakerMuted, setSpeakerMuted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [micLevel, setMicLevel] = useState(0);
  const [messages, setMessages] = useState<TranscriptMessage[]>([]);

  const wsRef = useRef<WebSocket | null>(null);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const outputCtxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const nextStartTimeRef = useRef(0);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const micActiveRef = useRef(false);
  const speakerMutedRef = useRef(false);
  const activeBotIdRef = useRef<string | null>(null);
  const activeUserIdRef = useRef<string | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const lastLevelUpdateRef = useRef(0);

  useEffect(() => {
    speakerMutedRef.current = speakerMuted;
  }, [speakerMuted]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  const stopPlaybackQueue = useCallback(() => {
    for (const node of activeSourcesRef.current) {
      try {
        node.stop();
        node.disconnect();
      } catch {
        // Ignore already stopped sources
      }
    }
    activeSourcesRef.current.clear();
    nextStartTimeRef.current = 0;
  }, []);

  const stopMicCapture = useCallback(() => {
    micActiveRef.current = false;
    setMicActive(false);
    setMicLevel(0);
    if (processorRef.current) {
      try {
        processorRef.current.disconnect();
        processorRef.current.onaudioprocess = null;
      } catch {
        // ignore
      }
      processorRef.current = null;
    }
    if (sourceRef.current) {
      try {
        sourceRef.current.disconnect();
      } catch {
        // ignore
      }
      sourceRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (inputCtxRef.current) {
      inputCtxRef.current.close().catch(() => {});
      inputCtxRef.current = null;
    }
  }, []);

  const disconnectAll = useCallback(
    (keepError = false) => {
      stopMicCapture();
      stopPlaybackQueue();
      if (wsRef.current) {
        const ws = wsRef.current;
        wsRef.current = null;
        ws.onclose = null;
        ws.onerror = null;
        ws.onmessage = null;
        try {
          ws.close();
        } catch {
          // ignore
        }
      }
      if (outputCtxRef.current) {
        outputCtxRef.current.close().catch(() => {});
        outputCtxRef.current = null;
      }
      activeBotIdRef.current = null;
      activeUserIdRef.current = null;
      if (!keepError) {
        setConnState('idle');
        setErrorMsg(null);
      }
    },
    [stopMicCapture, stopPlaybackQueue]
  );

  useEffect(() => {
    return () => {
      disconnectAll();
    };
  }, [disconnectAll]);

  const ensureOutputCtx = useCallback((): AudioContext => {
    if (!outputCtxRef.current || outputCtxRef.current.state === 'closed') {
      outputCtxRef.current = new AudioContext({ sampleRate: 24000 });
    }
    if (outputCtxRef.current.state === 'suspended') {
      outputCtxRef.current.resume().catch(() => {});
    }
    return outputCtxRef.current;
  }, []);

  const playPcmChunk = useCallback(
    (base64: string) => {
      if (speakerMutedRef.current) return;
      try {
        const ctx = ensureOutputCtx();
        const float32 = base64Pcm16ToFloat32(base64);
        if (float32.length === 0) return;

        const audioBuffer = ctx.createBuffer(1, float32.length, 24000);
        audioBuffer.copyToChannel(float32, 0);

        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(ctx.destination);

        const startAt = Math.max(ctx.currentTime + 0.02, nextStartTimeRef.current);
        source.start(startAt);
        nextStartTimeRef.current = startAt + audioBuffer.duration;

        activeSourcesRef.current.add(source);
        source.onended = () => {
          activeSourcesRef.current.delete(source);
          source.disconnect();
        };
      } catch {
        // Ignore transient audio decode glitches
      }
    },
    [ensureOutputCtx]
  );

  const appendTranscript = useCallback((role: 'user' | 'bot', chunk: string) => {
    const text = chunk;
    if (!text) return;

    const targetRef = role === 'bot' ? activeBotIdRef : activeUserIdRef;
    if (role === 'bot') {
      activeUserIdRef.current = null;
    } else {
      activeBotIdRef.current = null;
    }

    setMessages((prev) => {
      const existingId = targetRef.current;
      if (existingId) {
        const idx = prev.findIndex((m) => m.id === existingId);
        if (idx !== -1) {
          const next = [...prev];
          next[idx] = { ...next[idx], text: next[idx].text + text };
          return next;
        }
      }
      const newId = `${role}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      targetRef.current = newId;
      return [...prev.slice(-39), { id: newId, role, text }];
    });
  }, []);

  const connectSocket = useCallback(
    (selectedVoice: VoiceName, initialText?: string): Promise<WebSocket> => {
      ensureOutputCtx();
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        if (initialText) {
          wsRef.current.send(JSON.stringify({ text: initialText }));
        }
        return Promise.resolve(wsRef.current);
      }

      disconnectAll();
      setConnState('connecting');
      setErrorMsg(null);

      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/ws/voice-bot?voice=${encodeURIComponent(
        selectedVoice
      )}`;

      return new Promise<WebSocket>((resolve, reject) => {
        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;
        let settled = false;

        ws.onmessage = (event) => {
          try {
            const msg = JSON.parse(event.data as string) as {
              type?: string;
              data?: string;
              text?: string;
              message?: string;
            };
            if (msg.type === 'ready') {
              setConnState('connected');
              setErrorMsg(null);
              if (initialText && ws.readyState === WebSocket.OPEN) {
                ws.send(JSON.stringify({ text: initialText }));
              }
              if (!settled) {
                settled = true;
                resolve(ws);
              }
            } else if (msg.type === 'audio' && msg.data) {
              playPcmChunk(msg.data);
            } else if (msg.type === 'inputTranscript' && msg.text) {
              appendTranscript('user', msg.text);
            } else if (msg.type === 'outputTranscript' && msg.text) {
              appendTranscript('bot', msg.text);
            } else if (msg.type === 'interrupted') {
              stopPlaybackQueue();
              activeBotIdRef.current = null;
            } else if (msg.type === 'turnComplete') {
              activeBotIdRef.current = null;
              activeUserIdRef.current = null;
            } else if (msg.type === 'error') {
              setErrorMsg(msg.message || 'Voice connection error.');
              setConnState('error');
              stopMicCapture();
              if (!settled) {
                settled = true;
                reject(new Error(msg.message || 'Voice error'));
              }
            } else if (msg.type === 'closed') {
              stopMicCapture();
              setConnState('idle');
            }
          } catch {
            // ignore malformed server frame
          }
        };

        ws.onerror = () => {
          const message = 'Could not reach the voice service. Please try again.';
          setErrorMsg(message);
          setConnState('error');
          stopMicCapture();
          if (!settled) {
            settled = true;
            reject(new Error(message));
          }
        };

        ws.onclose = () => {
          if (wsRef.current === ws) {
            wsRef.current = null;
            stopMicCapture();
            setConnState((prev) => (prev === 'error' ? 'error' : 'idle'));
          }
          if (!settled) {
            settled = true;
            reject(new Error('Voice connection closed before opening.'));
          }
        };
      });
    },
    [appendTranscript, disconnectAll, ensureOutputCtx, playPcmChunk, stopMicCapture, stopPlaybackQueue]
  );

  const startVoiceCall = useCallback(async () => {
    setErrorMsg(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setErrorMsg('Microphone is not supported in this browser. Try typing below instead.');
      setConnState('error');
      return;
    }

    try {
      ensureOutputCtx();
      const ws = await connectSocket(voice);
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          sampleRate: 16000,
          echoCancellation: true,
          noiseSuppression: true,
        },
      });
      streamRef.current = stream;

      const inputCtx = new AudioContext({ sampleRate: 16000 });
      inputCtxRef.current = inputCtx;
      if (inputCtx.state === 'suspended') {
        await inputCtx.resume();
      }

      const source = inputCtx.createMediaStreamSource(stream);
      sourceRef.current = source;

      const processor = inputCtx.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;

      micActiveRef.current = true;
      setMicActive(true);

      processor.onaudioprocess = (ev) => {
        if (!micActiveRef.current) return;
        const channel = ev.inputBuffer.getChannelData(0);

        // Compute light RMS level for clean visual feedback
        const now = performance.now();
        if (now - lastLevelUpdateRef.current > 85) {
          lastLevelUpdateRef.current = now;
          let sum = 0;
          for (let i = 0; i < channel.length; i += 4) {
            sum += channel[i] * channel[i];
          }
          const rms = Math.sqrt(sum / Math.max(1, channel.length / 4));
          setMicLevel(Math.min(1, rms * 5.5));
        }

        const activeWs = wsRef.current || ws;
        if (activeWs.readyState === WebSocket.OPEN) {
          const base64 = float32ToBase64Pcm16(channel);
          activeWs.send(JSON.stringify({ audio: base64 }));
        }
      };

      source.connect(processor);
      processor.connect(inputCtx.destination);
    } catch (err) {
      const msg =
        err instanceof Error && /permission|denied|notallowed/i.test(err.message)
          ? 'Microphone permission was denied. You can still type a message below.'
          : err instanceof Error
          ? err.message
          : 'Could not start voice session.';
      setErrorMsg(msg);
      setConnState('error');
      stopMicCapture();
    }
  }, [connectSocket, ensureOutputCtx, stopMicCapture, voice]);

  const sendTextMessage = useCallback(
    async (raw: string) => {
      const clean = raw.trim();
      if (!clean) return;
      setDraft('');
      setErrorMsg(null);
      activeUserIdRef.current = null;
      activeBotIdRef.current = null;
      setMessages((prev) => [
        ...prev.slice(-39),
        { id: `user-${Date.now()}`, role: 'user', text: clean },
      ]);

      try {
        ensureOutputCtx();
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
          wsRef.current.send(JSON.stringify({ text: clean }));
        } else {
          await connectSocket(voice, clean);
        }
      } catch {
        // Error state already set inside connectSocket
      }
    },
    [connectSocket, ensureOutputCtx, voice]
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendTextMessage(draft);
  };

  const handleVoiceChange = (nextVoice: VoiceName) => {
    setVoice(nextVoice);
    if (connState === 'connected' || connState === 'connecting') {
      const hadMic = micActiveRef.current;
      disconnectAll();
      if (hadMic) {
        setTimeout(() => {
          void startVoiceCall();
        }, 120);
      }
    }
  };

  const handleToggleOpen = () => {
    if (open) {
      disconnectAll();
      setOpen(false);
    } else {
      setOpen(true);
    }
  };

  const handleClear = () => {
    setMessages([]);
    activeBotIdRef.current = null;
    activeUserIdRef.current = null;
  };

  const statusText =
    connState === 'connecting'
      ? 'Connecting...'
      : micActive
      ? 'Listening live — feel free to interrupt'
      : connState === 'connected'
      ? 'Connected — tap mic to talk or type below'
      : connState === 'error'
      ? 'Connection issue'
      : 'Ready to talk';

  return (
    <div className="fixed bottom-5 left-5 z-40 flex flex-col items-start">
      {open && (
        <div
          role="dialog"
          aria-label="N3Rah Tech Voice Assistant"
          className="mb-3 w-[min(360px,calc(100vw-2.5rem))] rounded-2xl bg-white dark:bg-[#0A1120] border border-slate-200 dark:border-white/15 shadow-2xl overflow-hidden flex flex-col"
        >
          {/* Header */}
          <div className="bg-[#0B2A52] dark:bg-[#0F182B] text-white px-4 py-3.5 border-b border-white/10">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/15 dark:bg-sky-400/20 text-white dark:text-sky-300 shrink-0">
                  <AudioLines className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-display font-semibold leading-tight truncate">
                    N3Rah Voice Assistant
                  </div>
                  <div className="text-[11px] text-white/75 leading-tight mt-0.5 truncate">
                    {statusText}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setSpeakerMuted((prev) => !prev)}
                  aria-label={speakerMuted ? 'Unmute assistant voice' : 'Mute assistant voice'}
                  title={speakerMuted ? 'Unmute voice' : 'Mute voice'}
                  className="inline-flex items-center justify-center w-8 h-8 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
                >
                  {speakerMuted ? (
                    <VolumeX className="w-4 h-4 text-amber-300" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleToggleOpen}
                  aria-label="Close voice assistant"
                  className="inline-flex items-center justify-center w-8 h-8 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between gap-2">
              <label className="flex items-center gap-2 text-[11px] text-white/80 min-w-0">
                <span>Voice</span>
                <select
                  value={voice}
                  onChange={(e) => handleVoiceChange(e.target.value as VoiceName)}
                  className="bg-white/10 border border-white/20 rounded-md px-2 py-1 text-[11px] text-white focus:outline-none focus:ring-1 focus:ring-sky-400 cursor-pointer"
                >
                  {VOICE_OPTIONS.map((opt) => (
                    <option
                      key={opt.id}
                      value={opt.id}
                      className="text-slate-900 bg-white"
                    >
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>

              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="inline-flex items-center gap-1 text-[11px] text-white/75 hover:text-white transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Clear</span>
                </button>
              )}
            </div>
          </div>

          {/* Live Transcript Body */}
          <div className="h-[260px] overflow-y-auto bg-slate-50 dark:bg-[#060B14] px-4 py-3.5 space-y-2.5">
            {messages.length === 0 ? (
              <div className="space-y-3">
                <div className="bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/10 rounded-xl rounded-tl-sm px-3.5 py-2.5 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                  Hi! Tap <strong className="font-semibold">Start Talking</strong> to speak
                  with us live, or pick a quick question below and I will answer out loud.
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void sendTextMessage(prompt)}
                      className="text-left text-[11px] font-medium px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#0F182B] border border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-200 hover:border-blue-500 dark:hover:border-sky-400 hover:text-blue-700 dark:hover:text-sky-300 transition-colors cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-xl px-3 py-2 text-xs leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-[#0B2A52] dark:bg-sky-400 text-white dark:text-slate-950 rounded-tr-sm'
                        : 'bg-white dark:bg-[#0F182B] text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-white/10 rounded-tl-sm'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))
            )}

            {errorMsg && (
              <div className="rounded-lg bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-400/30 px-3 py-2 text-[11px] text-rose-700 dark:text-rose-200">
                {errorMsg}
              </div>
            )}
            <div ref={scrollEndRef} />
          </div>

          {/* Live Mic Level Bar */}
          {micActive && (
            <div className="h-1 bg-slate-200 dark:bg-white/10 overflow-hidden">
              <div
                className="h-full bg-[#0B2A52] dark:bg-sky-400 transition-[width] duration-75"
                style={{ width: `${Math.max(4, Math.round(micLevel * 100))}%` }}
              />
            </div>
          )}

          {/* Voice Call & Text Input Controls */}
          <div className="p-3.5 bg-white dark:bg-[#0A1120] border-t border-slate-200 dark:border-white/10 space-y-2.5">
            {micActive ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={stopMicCapture}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg text-xs font-semibold border border-slate-300 dark:border-white/20 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <MicOff className="w-3.5 h-3.5" />
                  <span>Mute Mic</span>
                </button>
                <button
                  type="button"
                  onClick={() => disconnectAll()}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white transition-colors cursor-pointer"
                >
                  <PhoneOff className="w-3.5 h-3.5" />
                  <span>End Call</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={connState === 'connecting'}
                onClick={() => void startVoiceCall()}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-xs font-semibold bg-[#0B2A52] hover:bg-blue-900 dark:bg-sky-400 dark:hover:bg-sky-300 text-white dark:text-slate-950 disabled:opacity-60 transition-colors cursor-pointer"
              >
                <Mic className="w-4 h-4" />
                <span>
                  {connState === 'connecting' ? 'Connecting...' : 'Start Talking'}
                </span>
              </button>
            )}

            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Or type a question..."
                maxLength={500}
                className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#0F182B] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:focus:ring-sky-400"
              />
              <button
                type="submit"
                disabled={!draft.trim() || connState === 'connecting'}
                aria-label="Send message"
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-slate-900 dark:bg-white/15 hover:bg-slate-800 dark:hover:bg-white/25 text-white disabled:opacity-40 transition-colors shrink-0 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>

            <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-0.5">
              <span>Want a custom quote?</span>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    disconnectAll();
                    setOpen(false);
                    onNavigatePage('pricing');
                  }}
                  className="font-medium text-blue-700 dark:text-sky-400 hover:underline cursor-pointer"
                >
                  Pricing
                </button>
                <button
                  type="button"
                  onClick={() => {
                    disconnectAll();
                    setOpen(false);
                    onNavigatePage('contact');
                  }}
                  className="font-medium text-blue-700 dark:text-sky-400 hover:underline cursor-pointer"
                >
                  Start a Project
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={handleToggleOpen}
        aria-expanded={open}
        aria-label={open ? 'Close voice assistant' : 'Talk to N3Rah Tech voice assistant'}
        className="inline-flex items-center gap-2.5 px-4 py-3 rounded-full bg-[#0B2A52] hover:bg-blue-900 dark:bg-sky-400 dark:hover:bg-sky-300 text-white dark:text-slate-950 font-semibold text-sm shadow-lg shadow-slate-900/25 dark:shadow-sky-500/25 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-sky-400 focus-visible:ring-offset-2"
      >
        {open ? <X className="w-4 h-4 shrink-0" /> : <AudioLines className="w-5 h-5 shrink-0" />}
        <span>{open ? 'Close' : 'Talk to Us'}</span>
      </button>
    </div>
  );
}
