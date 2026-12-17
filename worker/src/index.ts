/**
 * API do terminal "victor.ai": recebe uma pergunta, busca os trechos mais parecidos da base de
 * conhecimento (embeddings no Workers AI) e pede ao Gemini uma resposta baseada só neles.
 *
 * POST /  { question, lang }  ->  { answer, sources: [{ id, title }], mood, followUps }
 * Erros:  400 invalid · 403 origin · 429 limited · 502 failed
 */
import { KNOWLEDGE, type Chunk } from './knowledge';
import type { RateLimiter } from './limiter';
import { logQuestion, type Database } from './log';
import { parseReply, parseRequest, systemPrompt, topK, type Lang, type Scored } from './rag';

/** Só o que usamos do contexto de execução da Cloudflare. */
interface ExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
}

export interface Env {
  AI: { run(model: string, input: { text: string[] }): Promise<unknown> };
  /** Contadores de uso (Durable Object): um por IP e um global. */
  LIMITS: {
    idFromName(name: string): unknown;
    get(id: unknown): Pick<RateLimiter, 'allow'>;
  };
  /** Registro anônimo das perguntas (D1). Opcional: sem ele, nada é guardado. */
  DB?: Database;
  GEMINI_API_KEY: string;
  GEMINI_MODEL: string;
  /** Origens que podem chamar a API, separadas por vírgula. */
  ALLOWED_ORIGINS: string;
}

/** Por IP: no máximo 6 perguntas por minuto. */
const PER_IP = { limit: 6, windowMs: 60_000 };
/**
 * Teto do servidor inteiro, somando todos os visitantes. Num ataque com muitos IPs, é o que segura
 * as cotas gratuitas do Gemini e do Workers AI; um portfólio nunca chega perto disso.
 */
const GLOBAL = { limit: 30, windowMs: 60_000, daily: 500 };

const EMBEDDING_MODEL = '@cf/baai/bge-m3';
const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models';

export default {
  async fetch(request: Request, env: Env, ctx?: ExecutionContext): Promise<Response> {
    const origin = request.headers.get('Origin') ?? '';
    const allowed = env.ALLOWED_ORIGINS.split(',').map((o) => o.trim());
    if (!allowed.includes(origin)) return json({ error: 'origin' }, 403);
    const cors = corsHeaders(origin);

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (request.method !== 'POST') return json({ error: 'invalid' }, 405, cors);

    const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown';
    if (!(await limiter(env, `ip:${ip}`).allow(PER_IP.limit, PER_IP.windowMs))) {
      return json({ error: 'limited' }, 429, cors);
    }

    const input = parseRequest(await request.json().catch(() => null));
    if (!input) return json({ error: 'invalid' }, 400, cors);

    // Teto global, conferido só para perguntas válidas: lixo não gasta a cota de todo mundo.
    if (!(await limiter(env, 'global').allow(GLOBAL.limit, GLOBAL.windowMs, GLOBAL.daily))) {
      return json({ error: 'limited' }, 429, cors);
    }

    // O registro roda depois da resposta, sem atrasar o visitante.
    const log = (entry: Omit<Parameters<typeof logQuestion>[1], 'lang' | 'question'>) =>
      ctx?.waitUntil(logQuestion(env.DB, { ...input, ...entry }));

    try {
      const context = await retrieve(env, input.question);
      const text = await generate(env, input.question, context, input.lang);
      const reply = parseReply(text, context, input.lang, input.question);
      if (!reply.answer) throw new Error('Resposta vazia depois de separar as fontes');
      log({ status: 'ok', reply });
      return json(reply, 200, cors);
    } catch (error) {
      console.error(error);
      log({ status: 'failed' });
      return json({ error: 'failed' }, 502, cors);
    }
  },
};

/** O Durable Object passa a existir na Cloudflare por causa deste export. */
export { RateLimiter } from './limiter';

function limiter(env: Env, name: string) {
  return env.LIMITS.get(env.LIMITS.idFromName(name));
}

/** Busca semântica: embedding da pergunta comparado com o de cada trecho da base. */
export async function retrieve(env: Env, question: string, chunks = KNOWLEDGE): Promise<Scored[]> {
  const [vectors, [query]] = await Promise.all([indexFor(env, chunks), embed(env, [question])]);
  return topK(query, chunks, vectors);
}

// Os embeddings da base são calculados uma vez por instância do Worker e reaproveitados.
const indexes = new WeakMap<Chunk[], Promise<number[][]>>();

function indexFor(env: Env, chunks: Chunk[]): Promise<number[][]> {
  let index = indexes.get(chunks);
  if (!index) {
    index = embed(
      env,
      chunks.map((c) => `${c.title.pt}\n${c.text}`),
    );
    indexes.set(chunks, index);
    // Se falhar, tenta de novo na próxima pergunta.
    index.catch(() => indexes.delete(chunks));
  }
  return index;
}

async function embed(env: Env, text: string[]): Promise<number[][]> {
  const result = (await env.AI.run(EMBEDDING_MODEL, { text })) as {
    data?: number[][];
    response?: number[][];
  };
  const vectors = result.data ?? result.response;
  if (!Array.isArray(vectors) || vectors.length !== text.length) {
    throw new Error('Resposta inesperada do modelo de embeddings');
  }
  return vectors;
}

/** Erros passageiros do Gemini (sobrecarga, cota por minuto): vale tentar de novo uma vez. */
const RETRY_STATUS = new Set([429, 500, 503]);
const RETRY_DELAY_MS = 600;

async function generate(env: Env, question: string, context: Scored[], lang: Lang) {
  const call = () =>
    fetch(`${GEMINI_URL}/${env.GEMINI_MODEL}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt(context, lang) }] },
        contents: [{ role: 'user', parts: [{ text: question }] }],
        generationConfig: { temperature: 0.2, maxOutputTokens: 1024 },
      }),
    });

  let response = await call();
  if (RETRY_STATUS.has(response.status)) {
    await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
    response = await call();
  }
  if (!response.ok) throw new Error(`Gemini ${response.status}: ${await response.text()}`);

  const data = (await response.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const answer = (data.candidates?.[0]?.content?.parts ?? [])
    .map((p) => p.text ?? '')
    .join('')
    .trim();
  if (!answer) throw new Error('Gemini não devolveu texto');
  return answer;
}

function corsHeaders(origin: string): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function json(body: unknown, status: number, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...headers, 'Content-Type': 'application/json' },
  });
}
