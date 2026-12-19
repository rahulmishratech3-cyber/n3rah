import 'dotenv/config';
import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const IS_PROD = process.env.NODE_ENV === 'production';

// Dedicated module-scope Live API client (v1beta required for BidiGenerateContent)
const liveAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const ALLOWED_PRESET_VOICES = new Set([
  'Zephyr',
  'Kore',
  'Puck',
  'Charon',
  'Fenrir',
]);

const N3RAH_VOICE_SYSTEM_INSTRUCTION = `You are the friendly spoken voice assistant for N3Rah Tech, a founder-led custom software and web engineering studio based in Delhi NCR, India, co-founded by Rahul Mishra and Vaibhaw Mishra.

How to speak:
- Reply in warm, natural, plain English (or match Hindi/Hinglish if the visitor speaks it).
- Keep every answer crisp and conversational: 1 to 3 short sentences per turn so it sounds great spoken aloud. Avoid bullet lists, markdown symbols, URLs, or spelling out long numbers unless asked.
- Never claim to be a human; briefly clarify you are N3Rah Tech's voice assistant if asked. Never mention internal model names or API details.

Key facts about N3Rah Tech:
- Services: custom business websites, web apps and dashboards, SaaS MVPs, mobile apps, e-commerce builds, WhatsApp workflow automation, technical SEO and speed optimization, and NFC digital business cards.
- Flagship products: N3Rah Rakt (blood bank and donor coordination platform), N3Rah Book (GST billing, inventory, and business ledger software), and N3Rah HRMS (employee attendance, payroll, and leave management).
- Typical timelines: business websites take 2 to 4 weeks; custom web apps and SaaS MVPs take 6 to 10 weeks.
- Pricing ranges (indicative): business websites typically start around INR 25,000 to 60,000; custom web apps or SaaS MVPs usually range from INR 80,000 to 3,50,000 depending on scope; exact fixed-scope quotes are shared after a quick discovery call.
- Working style: direct collaboration with founders Rahul Mishra and Vaibhaw Mishra, milestone-based payments (40% kickoff, 30% staging approval, 30% launch), 100% client source-code and IP ownership after final payment, Mutual NDA available, DPDP Act 2023 aligned, and 30 days of post-launch bug-fix support.
- Contact / next steps: invite interested visitors to tap Start a Project, check the Pricing Estimator, or open the WhatsApp chat button in the bottom-right corner to book a free discovery call. Contact email is n3rah.tech3@gmail.com.

If a visitor asks something unrelated to N3Rah Tech or software projects, give a brief helpful note and gently offer to help with their website, app, or software idea.`;

function formatLiveError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  if (/API_KEY_INVALID|API key not valid/i.test(raw) || !process.env.GEMINI_API_KEY) {
    return 'Voice assistant is unavailable because the server API key is not configured.';
  }
  if (/RESOURCE_EXHAUSTED|429|quota/i.test(raw)) {
    return 'Voice service is busy right now. Please try again in a moment.';
  }
  if (/PERMISSION_DENIED|403/i.test(raw)) {
    return 'Voice service access was denied. Please check server configuration.';
  }
  return 'Could not connect to the voice assistant. Please try again.';
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      voiceBotEnabled: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  // Mount Vite middleware in development or static dist in production
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get(/^(?!\/api|\/ws).*/, (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const server = http.createServer(app);

  // Real-time two-way talking bot WebSocket bridge (gemini-4-live)
  const wss = new WebSocketServer({
    server,
    path: '/ws/voice-bot',
  });

  wss.on('connection', async (clientWs: WebSocket, req) => {
    const sendSafe = (payload: Record<string, unknown>) => {
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify(payload));
      }
    };

    if (!process.env.GEMINI_API_KEY) {
      sendSafe({
        type: 'error',
        message: 'Voice assistant is unavailable right now. Please message us on WhatsApp instead.',
      });
      clientWs.close(1011, 'Missing API key');
      return;
    }

    const reqUrl = new URL(req.url || '/ws/voice-bot', `http://localhost:${PORT}`);
    const rawVoice = (reqUrl.searchParams.get('voice') || 'Zephyr').trim();
    const voiceName = ALLOWED_PRESET_VOICES.has(rawVoice) ? rawVoice : 'Zephyr';

    let closed = false;
    let liveSession: Awaited<ReturnType<typeof liveAi.live.connect>> | null = null;
    const pendingTexts: string[] = [];

    try {
      liveSession = await liveAi.live.connect({
        model: 'gemini-4-live',
        config: {
          responseModalities: [Modality.AUDIO],
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
          systemInstruction: N3RAH_VOICE_SYSTEM_INSTRUCTION,
        },
        callbacks: {
          onopen: () => {
            sendSafe({ type: 'ready', voiceName });
          },
          onmessage: (message: LiveServerMessage) => {
            const content = message.serverContent;
            if (content?.inputTranscription?.text) {
              sendSafe({
                type: 'inputTranscript',
                text: content.inputTranscription.text,
              });
            }
            if (content?.outputTranscription?.text) {
              sendSafe({
                type: 'outputTranscript',
                text: content.outputTranscription.text,
              });
            }
            for (const part of content?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                sendSafe({
                  type: 'audio',
                  data: part.inlineData.data,
                });
              }
            }
            if (content?.interrupted) {
              sendSafe({ type: 'interrupted' });
            }
            if (content?.turnComplete) {
              sendSafe({ type: 'turnComplete' });
            }
          },
          onerror: () => {
            sendSafe({
              type: 'error',
              message: 'Voice connection hit a snag. Please try reconnecting.',
            });
          },
          onclose: () => {
            if (!closed) {
              closed = true;
              sendSafe({ type: 'closed' });
              if (clientWs.readyState === WebSocket.OPEN) {
                clientWs.close();
              }
            }
          },
        },
      });

      // Flush any queued text message sent before the live session finished connecting
      while (!closed && liveSession && pendingTexts.length > 0) {
        const queued = pendingTexts.shift();
        if (queued) {
          liveSession.sendRealtimeInput({ text: queued });
        }
      }
    } catch (err) {
      sendSafe({ type: 'error', message: formatLiveError(err) });
      clientWs.close(1011, 'Failed to connect voice assistant');
      return;
    }

    clientWs.on('message', (raw) => {
      if (closed) return;
      try {
        const parsed = JSON.parse(raw.toString()) as {
          audio?: string;
          text?: string;
        };
        if (typeof parsed.audio === 'string' && parsed.audio.length > 0) {
          if (liveSession) {
            liveSession.sendRealtimeInput({
              audio: {
                data: parsed.audio,
                mimeType: 'audio/pcm;rate=16000',
              },
            });
          }
        } else if (typeof parsed.text === 'string') {
          const cleanText = parsed.text.trim().slice(0, 500);
          if (!cleanText) return;
          if (liveSession) {
            liveSession.sendRealtimeInput({ text: cleanText });
          } else {
            pendingTexts.push(cleanText);
          }
        }
      } catch {
        // Ignore malformed client frames
      }
    });

    const cleanup = () => {
      if (closed) return;
      closed = true;
      try {
        liveSession?.close();
      } catch {
        // Ignore close errors
      }
    };

    clientWs.on('close', cleanup);
    clientWs.on('error', cleanup);
  });

  server.listen(PORT, HOST, () => {
    console.log(`N3Rah Tech server running on http://${HOST}:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start N3Rah Tech server:', err);
  process.exit(1);
});
