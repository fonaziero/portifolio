import { DurableObject } from 'cloudflare:workers';

/**
 * Contador de uso com uma única instância por nome ("ip:1.2.3.4" ou "global"). Toda requisição
 * consulta o mesmo objeto, então o limite é exato, diferente do binding de rate limit da
 * Cloudflare, que conta por máquina e deixava passar bem mais que o configurado.
 */
export class RateLimiter extends DurableObject {
  /** Horários das requisições aceitas na janela atual (em memória: some se o objeto dormir). */
  private hits: number[] = [];

  /**
   * Aceita a requisição se couber no limite por janela e, se houver, no limite diário.
   * O total do dia fica salvo, para valer mesmo se o objeto for reiniciado.
   */
  async allow(limit: number, windowMs: number, dailyLimit?: number): Promise<boolean> {
    const now = Date.now();
    this.hits = this.hits.filter((t) => now - t < windowMs);
    if (this.hits.length >= limit) return false;

    if (dailyLimit !== undefined) {
      const today = new Date(now).toISOString().slice(0, 10);
      const saved = await this.ctx.storage.get<{ day: string; count: number }>('daily');
      const count = saved?.day === today ? saved.count : 0;
      if (count >= dailyLimit) return false;
      await this.ctx.storage.put('daily', { day: today, count: count + 1 });
    }

    this.hits.push(now);
    return true;
  }
}
