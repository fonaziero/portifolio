import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RateLimiter } from './limiter';

/** Durable Object com armazenamento em memória, como o da Cloudflare. */
function makeLimiter() {
  const data = new Map<string, unknown>();
  const storage = {
    get: async (key: string) => data.get(key),
    put: async (key: string, value: unknown) => void data.set(key, value),
  };
  return new RateLimiter({ storage } as never, {} as never);
}

describe('RateLimiter', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-17T12:00:00Z'));
  });
  afterEach(() => vi.useRealTimers());

  async function hits(limiter: RateLimiter, n: number, ...args: [number, number, number?]) {
    const results: boolean[] = [];
    for (let i = 0; i < n; i++) results.push(await limiter.allow(...args));
    return results;
  }

  it('aceita até o limite da janela e recusa o resto', async () => {
    const limiter = makeLimiter();
    const results = await hits(limiter, 8, 6, 60_000);
    expect(results).toEqual([true, true, true, true, true, true, false, false]);
  });

  it('libera de novo quando a janela passa', async () => {
    const limiter = makeLimiter();
    await hits(limiter, 6, 6, 60_000);
    expect(await limiter.allow(6, 60_000)).toBe(false);

    vi.advanceTimersByTime(60_001);
    expect(await limiter.allow(6, 60_000)).toBe(true);
  });

  it('respeita o teto diário mesmo com a janela livre, e zera no dia seguinte', async () => {
    const limiter = makeLimiter();
    for (let i = 0; i < 3; i++) {
      expect(await limiter.allow(30, 60_000, 3)).toBe(true);
      vi.advanceTimersByTime(61_000);
    }
    expect(await limiter.allow(30, 60_000, 3)).toBe(false);

    vi.setSystemTime(new Date('2026-12-18T00:00:01Z'));
    expect(await limiter.allow(30, 60_000, 3)).toBe(true);
  });

  it('não conta no dia as requisições recusadas pela janela', async () => {
    const limiter = makeLimiter();
    await hits(limiter, 5, 2, 60_000, 3); // 2 aceitas, 3 recusadas pela janela
    vi.advanceTimersByTime(61_000);
    expect(await limiter.allow(2, 60_000, 3)).toBe(true); // 3ª do dia
    expect(await limiter.allow(2, 60_000, 3)).toBe(false); // teto diário
  });
});
