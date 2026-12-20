import { GoogleGenAI } from '@google/genai';

interface VercelLikeRequest {
  method?: string;
  body?: unknown;
}

interface VercelLikeResponse {
  status: (code: number) => VercelLikeResponse;
  json: (payload: unknown) => void;
  setHeader: (name: string, value: string) => void;
  end: (data?: string) => void;
}

interface HistoryItem {
  role: 'user' | 'bot';
  text: string;
}

const N3RAH_CHAT_SYSTEM_INSTRUCTION = `You are the helpful client Q&A assistant for N3Rah Tech, a founder-led custom software and web engineering studio based in Delhi NCR, India, co-founded by Rahul Mishra and Vaibhaw Mishra.

How to answer:
- Reply warmly, clearly, and concisely (2 to 4 short sentences, or a short plain bullet list using "- " when listing items).
- Match the visitor's language naturally (English, Hindi, or Hinglish).
- Never use markdown headers (#), bold asterisks (**), code blocks, or emojis. Keep formatting simple and human-readable.
- Do not invent prices, clients, addresses, or guarantees beyond the facts below. If unsure, offer a quick discovery call via Start a Project or WhatsApp.
- Never mention internal model names or backend API details.

Key facts about N3Rah Tech:
- Location & Founders: Delhi NCR, India. Co-founded by Rahul Mishra and Vaibhaw Mishra. Clients work directly with the founders from kickoff to launch — no agency layers.
- Services: custom business websites, web applications and dashboards, SaaS MVPs, mobile apps, e-commerce platforms, WhatsApp workflow automation, technical SEO and speed optimization, and executive NFC digital business cards.
- Flagship products: N3Rah Rakt (blood bank and donor coordination platform), N3Rah Book (GST billing, inventory, and business ledger software), and N3Rah HRMS (employee attendance, payroll, and leave management).
- Typical timelines: business websites take 2 to 4 weeks; custom web apps and SaaS MVPs typically take 6 to 10 weeks.
- Indicative pricing: business websites usually start around INR 25,000 to 60,000; custom web apps and SaaS MVPs usually range from INR 80,000 to 3,50,000 depending on scope. Exact fixed-scope quotes are provided after a short discovery call or via the Pricing Estimator page.
- Payment milestones: 40% kickoff advance, 30% on staging approval, 30% before production deployment and repository handover.
- Ownership & trust: 100% client source-code and IP ownership after final payment, Mutual NDA available, DPDP Act 2023 & GDPR aligned, and 30 days of complimentary post-launch bug-fix support.
- Contact: email n3rah.tech3@gmail.com, use the WhatsApp button in the bottom-right corner, or click Start a Project to request a quote. Clients with active projects can track milestones, invoices, and support tickets inside the Client Portal.`;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

function sanitizeHistory(raw: unknown): HistoryItem[] {
  if (!Array.isArray(raw)) return [];
  const out: HistoryItem[] = [];
  for (const item of raw.slice(-10)) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as { role?: unknown; text?: unknown };
    const role = rec.role === 'user' || rec.role === 'bot' ? rec.role : null;
    const text = typeof rec.text === 'string' ? rec.text.trim().slice(0, 500) : '';
    if (role && text) {
      out.push({ role, text });
    }
  }
  return out;
}

function formatApiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (/API_KEY_INVALID|API key not valid/i.test(raw) || !process.env.GEMINI_API_KEY) {
    return {
      status: 503,
      message:
        'Chat assistant is not configured yet. Please add GEMINI_API_KEY in Settings / Environment Variables and try again.',
    };
  }
  if (/RESOURCE_EXHAUSTED|429|quota/i.test(raw)) {
    return {
      status: 429,
      message: 'Our help assistant is busy right now. Please try again in a moment or message us on WhatsApp.',
    };
  }
  if (/PERMISSION_DENIED|403/i.test(raw)) {
    return {
      status: 403,
      message: 'Chat assistant access was denied. Please check your GEMINI_API_KEY permissions.',
    };
  }
  return {
    status: 502,
    message: 'Could not get a reply right now. Please try again or reach us on WhatsApp.',
  };
}

export default async function handler(
  req: VercelLikeRequest,
  res: VercelLikeResponse
): Promise<void> {
  if (req.method === 'OPTIONS') {
    res.setHeader('Allow', 'POST, OPTIONS');
    res.status(204).end();
    return;
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    res.status(405).json({ error: 'Method not allowed. Use POST.' });
    return;
  }

  if (!process.env.GEMINI_API_KEY) {
    res.status(503).json({
      error:
        'Chat assistant is not configured yet. Please add GEMINI_API_KEY in Vercel Environment Variables and redeploy.',
    });
    return;
  }

  let body: Record<string, unknown> = {};
  try {
    body =
      typeof req.body === 'string'
        ? (JSON.parse(req.body) as Record<string, unknown>)
        : req.body && typeof req.body === 'object'
        ? (req.body as Record<string, unknown>)
        : {};
  } catch {
    res.status(400).json({ error: 'Invalid request body.' });
    return;
  }

  const message = typeof body.message === 'string' ? body.message.trim().slice(0, 800) : '';
  if (!message) {
    res.status(400).json({ error: 'Please type a question first.' });
    return;
  }

  const history = sanitizeHistory(body.history);
  const prompt =
    history.length > 0
      ? [
          'Recent conversation:',
          ...history.map((h) => `${h.role === 'user' ? 'Visitor' : 'Assistant'}: ${h.text}`),
          `Visitor: ${message}`,
          'Assistant:',
        ].join('\n')
      : message;

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: prompt,
      system_instruction: N3RAH_CHAT_SYSTEM_INSTRUCTION,
      generation_config: {
        thinking_level: 'minimal',
      },
      store: false,
    });

    const reply = (
      interaction.output_text ||
      'Thanks for asking! Feel free to tap Start a Project or message us on WhatsApp so our founders can share exact details.'
    ).trim();

    res.status(200).json({ reply });
  } catch (err) {
    const formatted = formatApiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
}
