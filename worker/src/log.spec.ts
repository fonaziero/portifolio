import { describe, expect, it, vi } from 'vitest';
import { logQuestion, type Database } from './log';

function fakeDb() {
  const statements: { sql: string; values: unknown[] }[] = [];
  const db: Database = {
    prepare: (sql) => ({
      bind: (...values) => {
        statements.push({ sql, values });
        return { run: async () => ({}) };
      },
    }),
    batch: vi.fn(async () => []),
  };
  return { db, statements };
}

describe('logQuestion', () => {
  it('guarda pergunta, resposta, humor e fontes, sem nada do visitante', async () => {
    const { db, statements } = fakeDb();
    await logQuestion(db, {
      lang: 'pt',
      question: 'sabe Docker?',
      status: 'ok',
      reply: {
        answer: 'Sim.',
        mood: 'happy',
        sources: [{ id: 'cicd', title: 'CI/CD do zero' }],
        followUps: [],
      },
    });
    const insert = statements.find((s) => s.sql.startsWith('INSERT'))!;
    expect(insert.values).toEqual(['pt', 'sabe Docker?', 'Sim.', 'happy', 'cicd', 'ok']);
    expect(insert.sql).not.toMatch(/ip/i);
  });

  it('apaga o que passou de 90 dias', async () => {
    const { db, statements } = fakeDb();
    await logQuestion(db, { lang: 'en', question: 'hi?', status: 'failed' });
    const cleanup = statements.find((s) => s.sql.startsWith('DELETE'))!;
    expect(cleanup.values).toEqual(['-90 days']);
  });

  it('sem banco, não faz nada; com erro no banco, não quebra a resposta', async () => {
    await expect(
      logQuestion(undefined, { lang: 'pt', question: 'oi?', status: 'ok' }),
    ).resolves.toBeUndefined();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { db } = fakeDb();
    db.batch = async () => {
      throw new Error('D1 fora do ar');
    };
    await expect(
      logQuestion(db, { lang: 'pt', question: 'oi?', status: 'ok' }),
    ).resolves.toBeUndefined();
  });
});
