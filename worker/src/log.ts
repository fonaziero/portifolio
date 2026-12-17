import type { Lang, Reply } from './rag';

/** Só o necessário do binding D1 da Cloudflare. */
export interface Database {
  prepare(sql: string): { bind(...values: unknown[]): { run(): Promise<unknown> } };
  batch(statements: unknown[]): Promise<unknown>;
}

/** Quanto tempo as perguntas ficam guardadas. */
export const RETENTION_DAYS = 90;

/**
 * Guarda a pergunta e o que o victor.ai respondeu, para descobrir o que os visitantes querem
 * saber e melhorar a base. Nada que identifique o visitante (sem IP). Aproveita para apagar o
 * que passou do prazo. Falhas aqui nunca afetam a resposta.
 */
export async function logQuestion(
  db: Database | undefined,
  entry: { lang: Lang; question: string; status: 'ok' | 'failed'; reply?: Reply },
): Promise<void> {
  if (!db) return;
  try {
    await db.batch([
      db
        .prepare(
          'INSERT INTO questions (lang, question, answer, mood, sources, status) VALUES (?, ?, ?, ?, ?, ?)',
        )
        .bind(
          entry.lang,
          entry.question,
          entry.reply?.answer ?? null,
          entry.reply?.mood ?? null,
          entry.reply ? entry.reply.sources.map((s) => s.id).join(',') : null,
          entry.status,
        ),
      db
        .prepare("DELETE FROM questions WHERE created_at < datetime('now', ?)")
        .bind(`-${RETENTION_DAYS} days`),
    ]);
  } catch (error) {
    console.error('Falha ao registrar a pergunta', error);
  }
}
