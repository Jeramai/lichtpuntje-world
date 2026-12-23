const API = "https://generativelanguage.googleapis.com/v1beta/models";

export type JsonRequest = {
  apiKey: string;
  model: string;
  system: string;
  prompt: string;
  schema: object;
  temperature?: number;
  timeoutMs?: number;
  signal?: AbortSignal;
};

type GeminiResponse = {
  candidates?: { content?: { parts?: { text?: string }[] }; finishReason?: string }[];
  usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number; thoughtsTokenCount?: number };
  error?: { message: string };
};

export type Usage = { model: string; input: number; output: number; ms: number };

const RETRY_STATUS = new Set([500, 502, 503, 504]);
// A 429 is a per-model quota; waiting seconds does not refill it, another model might have room.
const NEXT_MODEL_STATUS = new Set([400, 404, 429]);
const RETRY_DELAYS_MS = [1500, 4000];
const DEFAULT_TIMEOUT_MS = 20_000;

class RetryableError extends Error {}
class NextModelError extends Error {}

export async function generateJson<T>(req: JsonRequest & { fallbackModels?: string[] }): Promise<{ data: T; usage: Usage }> {
  let lastError: unknown;
  for (const model of [req.model, ...(req.fallbackModels ?? [])]) {
    for (const delay of [0, ...RETRY_DELAYS_MS]) {
      if (delay) await new Promise((resolve) => setTimeout(resolve, delay));
      try {
        return await callOnce<T>({ ...req, model });
      } catch (error) {
        lastError = error;
        if (error instanceof NextModelError) break;
        if (error instanceof DOMException && error.name === "TimeoutError") break;
        if (!(error instanceof RetryableError)) throw error;
      }
    }
  }
  throw lastError;
}

function parseJson<T>(raw: string, what: string): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    throw new RetryableError(`${what} is not valid JSON: ${raw.slice(0, 120)}`);
  }
}

async function callOnce<T>(req: JsonRequest): Promise<{ data: T; usage: Usage }> {
  const started = Date.now();
  const res = await fetch(`${API}/${req.model}:generateContent`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": req.apiKey },
    signal: AbortSignal.any([AbortSignal.timeout(req.timeoutMs ?? DEFAULT_TIMEOUT_MS), ...(req.signal ? [req.signal] : [])]),
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: req.system }] },
      contents: [{ role: "user", parts: [{ text: req.prompt }] }],
      generationConfig: {
        responseMimeType: "application/json",
        responseJsonSchema: req.schema,
        temperature: req.temperature ?? 1,
        thinkingConfig: { thinkingLevel: "low" },
      },
    }),
  }).catch((error: unknown) => {
    if (req.signal?.aborted || (error instanceof DOMException && error.name === "TimeoutError")) throw error;
    throw new RetryableError(`Gemini ${req.model} network error: ${String(error)}`);
  });
  const body = parseJson<GeminiResponse>(await res.text(), `Gemini ${req.model} ${res.status} body`);
  const candidate = body.candidates?.[0];
  const text = candidate?.content?.parts?.map((p) => p.text ?? "").join("");
  if (!res.ok || !text) {
    const message = `Gemini ${req.model} ${res.status}: ${body.error?.message ?? candidate?.finishReason ?? "empty response"}`;
    if (NEXT_MODEL_STATUS.has(res.status)) throw new NextModelError(message);
    throw RETRY_STATUS.has(res.status) || res.ok ? new RetryableError(message) : new Error(message);
  }
  const meta = body.usageMetadata ?? {};
  return {
    data: parseJson<T>(text, `Gemini ${req.model} output`),
    usage: {
      model: req.model,
      input: meta.promptTokenCount ?? 0,
      output: (meta.candidatesTokenCount ?? 0) + (meta.thoughtsTokenCount ?? 0),
      ms: Date.now() - started,
    },
  };
}
