import { afterEach, describe, expect, it, vi } from 'vitest';
import worker, { type Env } from './index';
import { KNOWLEDGE } from './knowledge';

const ORIGIN = 'https://fonaziero.github.io';

/** Embedding falso: a pergunta "presettle" fica parecida só com o trecho do Presettle. */
function fakeVector(text: string): number[] {
  return KNOWLEDGE.map((c) => (text.toLowerCase().includes(c.id) ? 1 : 0.01));
}

/** Contadores falsos: \`allow\` recebe o nome do contador para cada teste decidir. */
function fakeLimits(allow: (name: string) => boolean = () => true) {
  const calls: string[] = [];
  return {
    calls,
    idFromName: (name: string) => name,
    get: (name: unknown) => ({
      allow: async () => {
        calls.push(name as string);
        return allow(name as string);
      },
    }),
  };
}

function makeEnv(overrides: Partial<Env> = {}): Env {
  return {
    AI: {
      run: vi.fn(async (_model: string, { text }: { text: string[] }) => ({
        data: text.map(fakeVector),
      })),
    },
    LIMITS: fakeLimits(),
    GEMINI_API_KEY: 'test-key',
    GEMINI_MODEL: 'gemini-test',
    ALLOWED_ORIGINS: `${ORIGIN}, http://localhost:4200`,
    ...overrides,
  };
}

function ask(body: unknown, origin = ORIGIN, method = 'POST'): Request {
  return new Request('https://victor-ai.example.workers.dev/', {
    method,
    headers: { Origin: origin, 'Content-Type': 'application/json', 'CF-Connecting-IP': '1.2.3.4' },
    body: method === 'POST' ? JSON.stringify(body) : undefined,
  });
}

function mockGemini(
  text = 'Presettle é meu projeto favorito, antifraude com FedNow, Spring Boot e PostgreSQL.\nFONTES: [presettle]\nHUMOR: feliz\nSUGESTOES: e o roadmap? | que stack usou?',
  ok = true,
) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(
    async () =>
      new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text }] } }] }), {
        status: ok ? 200 : 500,
      }),
  );
}

describe('worker', () => {
  afterEach(() => vi.restoreAllMocks());

  it('responde com base nos trechos recuperados e lista as fontes', async () => {
    const gemini = mockGemini();
    const res = await worker.fetch(ask({ question: 'fale do presettle', lang: 'pt' }), makeEnv());

    expect(res.status).toBe(200);
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe(ORIGIN);
    const body = (await res.json()) as {
      answer: string;
      sources: { id: string }[];
      mood: string;
      followUps: string[];
    };
    expect(body.answer).toBe(
      'Presettle é meu projeto favorito, antifraude com FedNow, Spring Boot e PostgreSQL.',
    );
    expect(body.sources.map((s) => s.id)).toEqual(['presettle']);
    expect(body.mood).toBe('happy');
    expect(body.followUps).toEqual(['e o roadmap?', 'que stack usou?']);

    // O trecho do Presettle foi para o prompt, e a chave vai no cabeçalho, não na URL.
    const [url, init] = gemini.mock.calls[0] as [string, RequestInit];
    expect(url).toContain('gemini-test:generateContent');
    expect(url).not.toContain('test-key');
    expect((init.headers as Record<string, string>)['x-goog-api-key']).toBe('test-key');
    const prompt = JSON.parse(init.body as string).systemInstruction.parts[0].text as string;
    expect(prompt).toContain('[presettle]');
  });

  it('calcula os embeddings da base só uma vez', async () => {
    mockGemini();
    const env = makeEnv();
    await worker.fetch(ask({ question: 'presettle?' }), env);
    await worker.fetch(ask({ question: 'nimber?' }), env);

    const calls = vi.mocked(env.AI.run).mock.calls.map(([, input]) => input.text.length);
    // Base inteira no máximo uma vez; o resto são as perguntas.
    expect(calls.filter((n) => n === KNOWLEDGE.length).length).toBeLessThanOrEqual(1);
    expect(calls.filter((n) => n === 1)).toHaveLength(2);
  });

  it('registra a pergunta depois de responder, sem atrasar a resposta', async () => {
    mockGemini();
    const inserts: unknown[][] = [];
    const DB = {
      prepare: (sql: string) => ({
        bind: (...values: unknown[]) => {
          if (sql.startsWith('INSERT')) inserts.push(values);
          return { run: async () => ({}) };
        },
      }),
      batch: async () => [],
    };
    const pending: Promise<unknown>[] = [];
    const ctx = { waitUntil: (p: Promise<unknown>) => void pending.push(p) };

    await worker.fetch(ask({ question: 'fale do presettle', lang: 'pt' }), makeEnv({ DB }), ctx);
    await Promise.all(pending);

    expect(inserts).toHaveLength(1);
    expect(inserts[0].slice(0, 2)).toEqual(['pt', 'fale do presettle']);
    expect(inserts[0].at(-1)).toBe('ok');
  });

  it('recusa origens que não são o site', async () => {
    const gemini = mockGemini();
    const res = await worker.fetch(ask({ question: 'oi?' }, 'https://evil.example'), makeEnv());
    expect(res.status).toBe(403);
    expect(gemini).not.toHaveBeenCalled();
  });

  it('responde ao preflight de CORS', async () => {
    const res = await worker.fetch(ask(null, ORIGIN, 'OPTIONS'), makeEnv());
    expect(res.status).toBe(204);
    expect(res.headers.get('Access-Control-Allow-Methods')).toContain('POST');
  });

  it('aplica o limite por IP', async () => {
    const gemini = mockGemini();
    const limits = fakeLimits((name) => name !== 'ip:1.2.3.4');
    const res = await worker.fetch(ask({ question: 'oi?' }), makeEnv({ LIMITS: limits }));
    expect(res.status).toBe(429);
    expect(await res.json()).toEqual({ error: 'limited' });
    expect(gemini).not.toHaveBeenCalled();
  });

  it('aplica o teto global, somando todos os visitantes', async () => {
    const gemini = mockGemini();
    const limits = fakeLimits((name) => name !== 'global');
    const res = await worker.fetch(ask({ question: 'oi?' }), makeEnv({ LIMITS: limits }));
    expect(res.status).toBe(429);
    expect(limits.calls).toEqual(['ip:1.2.3.4', 'global']);
    expect(gemini).not.toHaveBeenCalled();
  });

  it('não gasta o teto global com requisições inválidas', async () => {
    const limits = fakeLimits();
    await worker.fetch(ask({ question: 'x'.repeat(400) }), makeEnv({ LIMITS: limits }));
    expect(limits.calls).toEqual(['ip:1.2.3.4']);
  });

  it('rejeita perguntas inválidas', async () => {
    const res = await worker.fetch(ask({ question: 'x'.repeat(400) }), makeEnv());
    expect(res.status).toBe(400);
  });

  it('tenta de novo uma vez quando o Gemini está sobrecarregado', async () => {
    const ok = { candidates: [{ content: { parts: [{ text: 'Oi!' }] } }] };
    const gemini = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response('{"error":{"code":503}}', { status: 503 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(ok), { status: 200 }));
    const res = await worker.fetch(ask({ question: 'presettle?' }), makeEnv());
    expect(res.status).toBe(200);
    expect(gemini).toHaveBeenCalledTimes(2);
  });

  it('devolve 502 se o Gemini falhar, sem vazar detalhes', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    mockGemini('', false);
    const res = await worker.fetch(ask({ question: 'presettle?' }), makeEnv());
    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({ error: 'failed' });
  });
});
