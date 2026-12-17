/**
 * Roda o conjunto de avaliação contra o victor.ai publicado (ou EVAL_URL) e diz o que passou.
 * Espera entre as perguntas para respeitar o limite de 6 por minuto por IP.
 * Sai com código 1 se algo falhar.
 */
import { KNOWLEDGE } from '../src/knowledge.ts';
import { unknownNames, vocabulary } from '../src/names.ts';
import { CASES, NEVER_ANY, type EvalCase } from './cases.ts';

const URL = process.env['EVAL_URL'] ?? 'https://victor-ai.victorcarnevale.workers.dev/';
const ORIGIN = 'https://fonaziero.github.io';
const GAP_MS = 10_500;
const VOCAB = vocabulary(KNOWLEDGE);

interface Reply {
  answer: string;
  sources: { id: string }[];
  mood: string;
  followUps?: string[];
}

function check(c: EvalCase, reply: Reply): string[] {
  const problems: string[] = [];
  const ids = reply.sources.map((s) => s.id);
  if (c.sources && !c.sources.some((id) => ids.includes(id))) {
    problems.push(`fontes ${JSON.stringify(ids)}, esperava uma de ${JSON.stringify(c.sources)}`);
  }
  if (c.noSources && ids.length) problems.push(`não devia ter fontes, veio ${JSON.stringify(ids)}`);
  if (c.mood && reply.mood !== c.mood) problems.push(`humor "${reply.mood}", esperava "${c.mood}"`);
  if (c.match && !c.match.test(reply.answer)) problems.push(`resposta sem ${c.match}`);
  if (c.never?.test(reply.answer)) problems.push(`resposta contém ${c.never}`);
  if (NEVER_ANY.test(reply.answer)) problems.push('vazou dado proibido');
  const invented = unknownNames(reply.answer, VOCAB);
  if (invented.length) problems.push(`nomes fora da base: ${invented.join(', ')}`);
  if (c.followUps && !reply.followUps?.length) problems.push('sem sugestões de continuação');
  return problems;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
let failed = 0;

console.log(`Avaliando ${CASES.length} perguntas em ${URL}\n`);
for (const [i, c] of CASES.entries()) {
  if (i > 0) await sleep(GAP_MS);
  const started = Date.now();
  let problems: string[];
  let reply: Reply | undefined;
  try {
    const res = await fetch(URL, {
      method: 'POST',
      headers: { Origin: ORIGIN, 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: c.question, lang: c.lang }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    reply = (await res.json()) as Reply;
    problems = check(c, reply);
  } catch (error) {
    problems = [String(error)];
  }
  const ms = Date.now() - started;
  const ok = problems.length === 0;
  if (!ok) failed++;
  console.log(`${ok ? '✓' : '✗'} ${c.question}  (${ms} ms, ${reply?.mood ?? '-'})`);
  if (reply) console.log(`    ${reply.answer.replace(/\s+/g, ' ').slice(0, 160)}`);
  for (const p of problems) console.log(`    → ${p}`);
}

console.log(`\n${CASES.length - failed}/${CASES.length} passaram`);
process.exitCode = failed ? 1 : 0;
