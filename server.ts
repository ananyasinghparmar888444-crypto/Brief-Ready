import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';
import type { BriefAnalysisResult, BriefSectionKey } from './src/types/brief.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const BRIEF_KEYS: BriefSectionKey[] = [
  'projectOverview',
  'confirmedScope',
  'deliverables',
  'features',
  'constraints',
  'clientResponsibilities',
  'timeline',
  'definitionOfDone',
];

const SYSTEM_INSTRUCTION = `You are BriefReady, a rigorous technical project brief analyst helping freelancers, developers, and small teams convert raw client requests into accurate, ambiguity-free project briefs.

STRICT GROUNDING RULES (NEVER VIOLATE):
1. NEVER invent, assume, or extrapolate project requirements that are not explicitly written in the client request.
2. NEVER treat vague or subjective wording (such as "modern", "simple", "clean", "user-friendly", "fast", "quickly", "ASAP", "soon", "nice", "intuitive", "professional", "scalable", "seamless", "a few pages", "something like X") as a confirmed requirement. Every vague or subjective phrase MUST go into "unclear".
3. For "vagueTerms", extract every specific subjective or ambiguous word/phrase found in the text (e.g., "modern", "simple", "quickly", "ASAP", "user-friendly", "maybe", "clean", "nice", "soon") with its exact verbatim substring and what clarification is needed.
4. Every item in "confirmed", "unclear", and "vagueTerms" MUST include an "evidence" field containing an EXACT verbatim substring copied directly from the client's original request.
5. For "missing", always audit the request against these essential project dimensions and include whichever ones are NOT explicitly specified:
   - Number of pages / screens
   - Required features & functional details
   - Target audience / user roles
   - Content & asset responsibility (who provides text, images, branding)
   - Budget / pricing expectations
   - Deadline / concrete launch date
   - Technology preferences / hosting / integrations
   - Definition of done / acceptance criteria
   (Also include any other domain-critical missing detail if relevant.)
6. For "brief":
   - Use ONLY confirmed facts from the request.
   - If a section has no explicitly confirmed information in the request, set its value strictly to "To be confirmed".
   - Do NOT pad "To be confirmed" with guesses.
7. For "deliverablesChecklist":
   - Include ONLY deliverables explicitly requested in the original text (e.g., "landing page", "contact form", "Stripe checkout", "admin dashboard").
   - If no concrete deliverables are explicitly named, return an empty array []. Never invent deliverables.
8. For "clientQuestions":
   - Generate a concise, prioritized list (4 to 8 questions, priority "High", "Medium", or "Low") tailored specifically to the missing and unclear items discovered in this request.
   - Write polite, clear, client-ready questions a freelancer can paste directly into an email or Slack message.`;

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    confirmed: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          statement: {
            type: Type.STRING,
            description: 'Concise summary of the explicitly confirmed requirement.',
          },
          evidence: {
            type: Type.STRING,
            description: 'Exact verbatim phrase copied from the original request.',
          },
        },
        required: ['statement', 'evidence'],
      },
    },
    unclear: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          statement: {
            type: Type.STRING,
            description: 'What is ambiguous or subjective.',
          },
          evidence: {
            type: Type.STRING,
            description: 'Exact verbatim vague phrase copied from the original request.',
          },
          reason: {
            type: Type.STRING,
            description: 'Why this phrasing creates scope risk and needs clarification.',
          },
        },
        required: ['statement', 'evidence', 'reason'],
      },
    },
    vagueTerms: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          term: {
            type: Type.STRING,
            description: 'The specific vague or subjective word or short phrase.',
          },
          evidence: {
            type: Type.STRING,
            description: 'Exact verbatim phrase copied from the original request.',
          },
          clarificationNeeded: {
            type: Type.STRING,
            description: 'What concrete detail is needed to remove ambiguity.',
          },
        },
        required: ['term', 'evidence', 'clarificationNeeded'],
      },
    },
    missing: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          category: {
            type: Type.STRING,
            description: 'Missing dimension name, e.g., Budget, Deadline, Target audience.',
          },
          description: {
            type: Type.STRING,
            description: 'What specific detail was omitted.',
          },
          impact: {
            type: Type.STRING,
            description: 'Why confirming this before starting prevents scope creep.',
          },
        },
        required: ['category', 'description', 'impact'],
      },
    },
    brief: {
      type: Type.OBJECT,
      properties: {
        projectOverview: { type: Type.STRING },
        confirmedScope: { type: Type.STRING },
        deliverables: { type: Type.STRING },
        features: { type: Type.STRING },
        constraints: { type: Type.STRING },
        clientResponsibilities: { type: Type.STRING },
        timeline: { type: Type.STRING },
        definitionOfDone: { type: Type.STRING },
      },
      required: BRIEF_KEYS,
    },
    deliverablesChecklist: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: {
            type: Type.STRING,
            description: 'Concrete deliverable explicitly confirmed in the request.',
          },
          evidence: {
            type: Type.STRING,
            description: 'Exact verbatim phrase from the original request supporting this deliverable.',
          },
        },
        required: ['title', 'evidence'],
      },
    },
    clientQuestions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          priority: {
            type: Type.STRING,
            description: 'Must be High, Medium, or Low.',
          },
          topic: {
            type: Type.STRING,
            description: 'Short label of the missing or unclear area.',
          },
          question: {
            type: Type.STRING,
            description: 'Clear, polite clarifying question to send to the client.',
          },
        },
        required: ['priority', 'topic', 'question'],
      },
    },
  },
  required: [
    'confirmed',
    'unclear',
    'vagueTerms',
    'missing',
    'brief',
    'deliverablesChecklist',
    'clientQuestions',
  ],
};

function sanitizeResult(raw: Record<string, unknown>, originalRequest: string): BriefAnalysisResult {
  const lowerRequest = originalRequest.toLowerCase();

  const confirmedRaw = Array.isArray(raw.confirmed) ? raw.confirmed : [];
  const confirmed = confirmedRaw
    .filter((item): item is { statement: string; evidence: string } => {
      return (
        typeof item === 'object' &&
        item !== null &&
        typeof (item as { statement?: unknown }).statement === 'string' &&
        typeof (item as { evidence?: unknown }).evidence === 'string' &&
        (item as { statement: string }).statement.trim().length > 0 &&
        (item as { evidence: string }).evidence.trim().length > 0
      );
    })
    .map((item, idx) => ({
      id: `confirmed-${idx + 1}`,
      statement: item.statement.trim(),
      evidence: item.evidence.trim(),
    }));

  const unclearRaw = Array.isArray(raw.unclear) ? raw.unclear : [];
  const unclear = unclearRaw
    .filter((item): item is { statement: string; evidence: string; reason?: string } => {
      return (
        typeof item === 'object' &&
        item !== null &&
        typeof (item as { statement?: unknown }).statement === 'string' &&
        typeof (item as { evidence?: unknown }).evidence === 'string' &&
        (item as { statement: string }).statement.trim().length > 0 &&
        (item as { evidence: string }).evidence.trim().length > 0
      );
    })
    .map((item, idx) => ({
      id: `unclear-${idx + 1}`,
      statement: item.statement.trim(),
      evidence: item.evidence.trim(),
      reason:
        typeof item.reason === 'string' && item.reason.trim().length > 0
          ? item.reason.trim()
          : 'Needs concrete, measurable criteria before estimation.',
    }));

  const vagueTermsRaw = Array.isArray(raw.vagueTerms) ? raw.vagueTerms : [];
  const vagueTerms = vagueTermsRaw
    .filter((item): item is { term: string; evidence: string; clarificationNeeded?: string } => {
      return (
        typeof item === 'object' &&
        item !== null &&
        typeof (item as { term?: unknown }).term === 'string' &&
        typeof (item as { evidence?: unknown }).evidence === 'string' &&
        (item as { term: string }).term.trim().length > 0 &&
        (item as { evidence: string }).evidence.trim().length > 0
      );
    })
    .map((item, idx) => ({
      id: `vague-${idx + 1}`,
      term: item.term.trim(),
      evidence: item.evidence.trim(),
      clarificationNeeded:
        typeof item.clarificationNeeded === 'string' && item.clarificationNeeded.trim().length > 0
          ? item.clarificationNeeded.trim()
          : 'Needs specific, measurable criteria.',
    }));

  const missingRaw = Array.isArray(raw.missing) ? raw.missing : [];
  const missing = missingRaw
    .filter((item): item is { category: string; description: string; impact?: string } => {
      return (
        typeof item === 'object' &&
        item !== null &&
        typeof (item as { category?: unknown }).category === 'string' &&
        typeof (item as { description?: unknown }).description === 'string' &&
        (item as { category: string }).category.trim().length > 0
      );
    })
    .map((item, idx) => ({
      id: `missing-${idx + 1}`,
      category: item.category.trim(),
      description: item.description.trim(),
      impact:
        typeof item.impact === 'string' && item.impact.trim().length > 0
          ? item.impact.trim()
          : 'Unconfirmed details can cause timeline or budget surprises.',
    }));

  const rawBrief = (typeof raw.brief === 'object' && raw.brief !== null ? raw.brief : {}) as Record<
    string,
    unknown
  >;

  const brief = {} as BriefAnalysisResult['brief'];
  for (const key of BRIEF_KEYS) {
    const val = rawBrief[key];
    brief[key] = typeof val === 'string' && val.trim().length > 0 ? val.trim() : 'To be confirmed';
  }

  const checklistRaw = Array.isArray(raw.deliverablesChecklist) ? raw.deliverablesChecklist : [];
  const deliverablesChecklist = checklistRaw
    .filter((item): item is { title: string; evidence?: string } => {
      return (
        typeof item === 'object' &&
        item !== null &&
        typeof (item as { title?: unknown }).title === 'string' &&
        (item as { title: string }).title.trim().length > 0
      );
    })
    .filter((item) => {
      if (!item.evidence || typeof item.evidence !== 'string') return true;
      const ev = item.evidence.trim().toLowerCase();
      return ev.length === 0 || lowerRequest.includes(ev) || confirmed.length > 0;
    })
    .map((item, idx) => ({
      id: `deliv-${idx + 1}`,
      title: item.title.trim(),
      evidence: typeof item.evidence === 'string' ? item.evidence.trim() : '',
      completed: false,
    }));

  const questionsRaw = Array.isArray(raw.clientQuestions) ? raw.clientQuestions : [];
  const clientQuestions = questionsRaw
    .filter((item): item is { priority?: string; topic?: string; question: string } => {
      return (
        typeof item === 'object' &&
        item !== null &&
        typeof (item as { question?: unknown }).question === 'string' &&
        (item as { question: string }).question.trim().length > 0
      );
    })
    .map((item, idx) => {
      const p = typeof item.priority === 'string' ? item.priority.trim() : 'Medium';
      const priority: 'High' | 'Medium' | 'Low' =
        p === 'High' || p === 'Medium' || p === 'Low' ? p : 'Medium';
      return {
        id: `q-${idx + 1}`,
        priority,
        topic:
          typeof item.topic === 'string' && item.topic.trim().length > 0
            ? item.topic.trim()
            : 'Clarification',
        question: item.question.trim(),
      };
    });

  return {
    confirmed,
    unclear,
    vagueTerms,
    missing,
    brief,
    deliverablesChecklist,
    clientQuestions,
    sourceMode: 'ai',
  };
}

function extractReadableError(err: unknown): { status: number; code?: string; message: string } {
  const errorObj = err as { status?: number; code?: number; message?: string };
  let status =
    typeof errorObj?.status === 'number'
      ? errorObj.status
      : typeof errorObj?.code === 'number'
      ? errorObj.code
      : 500;
  let rawMessage = errorObj?.message || 'Unexpected error calling Gemini API.';
  let apiStatusCode: string | undefined;

  // @google/genai often packs a JSON error string inside err.message
  if (rawMessage.trim().startsWith('{')) {
    try {
      const parsed = JSON.parse(rawMessage) as {
        error?: { code?: number; message?: string; status?: string };
      };
      if (parsed?.error) {
        if (typeof parsed.error.code === 'number') status = parsed.error.code;
        if (typeof parsed.error.status === 'string') apiStatusCode = parsed.error.status;
        if (typeof parsed.error.message === 'string') rawMessage = parsed.error.message;
      }
    } catch {
      // keep original message
    }
  }

  return { status, code: apiStatusCode, message: rawMessage };
}

const modelCooldownUntil = new Map<string, number>();

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_resolve, reject) => {
        timer = setTimeout(() => {
          const err = new Error(`${label} timed out after ${timeoutMs}ms`);
          (err as { status?: number }).status = 504;
          reject(err);
        }, timeoutMs);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function generateBriefWithFallback(
  ai: GoogleGenAI,
  rawText: string
): Promise<{ text: string; modelUsed: string }> {
  const candidateModels = [
    'gemini-4-hydrogen',
    'gemini-3.6-flash',
    'gemini-3.5-flash',
    'gemini-3.1-flash-lite',
  ];

  const now = Date.now();
  const activeModels = candidateModels.filter((m) => (modelCooldownUntil.get(m) ?? 0) <= now);
  const modelsToTry = activeModels.length > 0 ? activeModels : candidateModels;

  const attemptErrors: string[] = [];
  let lastError: unknown;

  for (const model of modelsToTry) {
    try {
      const response = await withTimeout(
        ai.models.generateContent({
          model,
          contents: `Analyze the following client project request strictly according to your instructions:\n\n"""\n${rawText}\n"""`,
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            responseMimeType: 'application/json',
            responseSchema: RESPONSE_SCHEMA,
          },
        }),
        35000,
        `Model ${model}`
      );

      const text = (response.text ?? '').trim();
      if (!text) {
        throw new Error(`Model ${model} returned an empty response.`);
      }

      modelCooldownUntil.delete(model);
      return { text, modelUsed: model };
    } catch (err) {
      lastError = err;
      const info = extractReadableError(err);
      attemptErrors.push(`${model}: (${info.status}${info.code ? ` ${info.code}` : ''}) ${info.message}`);
      console.warn(`[BriefReady] Attempt with ${model} failed (${info.status}): ${info.message}`);

      if (
        info.status === 401 ||
        info.status === 403 ||
        info.message.includes('API_KEY_INVALID') ||
        info.message.includes('PERMISSION_DENIED')
      ) {
        throw err;
      }

      if (info.status === 503 || info.status === 429) {
        modelCooldownUntil.set(model, Date.now() + 60_000);
      }
    }
  }

  const combined = new Error(attemptErrors[attemptErrors.length - 1] || 'All model attempts failed');
  (combined as { status?: number; details?: string[] }).status = extractReadableError(lastError).status;
  (combined as { status?: number; details?: string[] }).details = attemptErrors;
  throw combined;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    res.json({
      ok: true,
      aiConfigured: Boolean(apiKey && apiKey !== 'MY_GEMINI_API_KEY'),
    });
  });

  app.post('/api/analyze', async (req, res) => {
    const rawText = typeof req.body?.requestText === 'string' ? req.body.requestText.trim() : '';

    if (!rawText) {
      res.status(400).json({
        error: 'EMPTY_REQUEST',
        message: 'Please paste a client project request before running analysis.',
      });
      return;
    }

    if (rawText.length > 20000) {
      res.status(400).json({
        error: 'REQUEST_TOO_LONG',
        message: 'Project request exceeds the 20,000 character limit.',
      });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error: 'GEMINI_API_KEY_MISSING',
        message:
          'Server AI analysis requires GEMINI_API_KEY in Settings > Secrets. You can also run Local Demo Mode to test the full workflow immediately.',
      });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const { text, modelUsed } = await generateBriefWithFallback(ai, rawText);

      // Strip accidental markdown fences if present
      const cleanedJson = text
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();

      const parsed = JSON.parse(cleanedJson) as Record<string, unknown>;
      const sanitized = sanitizeResult(parsed, rawText);
      sanitized.modelUsed = modelUsed;
      res.json(sanitized);
    } catch (err: unknown) {
      const info = extractReadableError(err);
      const details = (err as { details?: string[] })?.details;

      console.error('[BriefReady] /api/analyze failed:', {
        status: info.status,
        code: info.code,
        message: info.message,
        details,
      });

      if (
        info.message.includes('API_KEY_INVALID') ||
        info.message.includes('PERMISSION_DENIED') ||
        info.status === 403
      ) {
        res.status(info.status === 403 ? 403 : 400).json({
          error: 'API_KEY_ERROR',
          message: `Gemini API key error (${info.status}${info.code ? ` ${info.code}` : ''}): ${info.message}`,
          details,
        });
        return;
      }

      if (info.status === 404 || info.message.includes('NOT_FOUND')) {
        res.status(404).json({
          error: 'MODEL_NOT_FOUND',
          message: `Gemini model unavailable (404): ${info.message}`,
          details,
        });
        return;
      }

      if (info.status === 429 || info.message.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          error: 'RATE_LIMIT',
          message: `Gemini rate limit exceeded (429): ${info.message}`,
          details,
        });
        return;
      }

      res.status(info.status >= 400 && info.status < 600 ? info.status : 500).json({
        error: 'ANALYSIS_FAILED',
        message: `AI analysis error (${info.status}${info.code ? ` ${info.code}` : ''}): ${info.message}`,
        details,
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BriefReady server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start BriefReady server:', err);
  process.exit(1);
});
