/**
 * Detecta nomes próprios que o modelo inventou: palavras com inicial maiúscula, no meio da frase,
 * que não aparecem em nenhum trecho da base. Pega empresas, clientes e tecnologias alucinadas
 * ("trabalhei na Raízen") que as regras de fonte não pegam, porque a resposta ainda cita trechos reais.
 */
import type { Chunk } from './knowledge';

/** Palavras que podem aparecer com maiúscula sem estar na base. */
const ALLOWED = ['victor', 'eu', 'i', 'linkedin', 'portfolio', 'english', 'brasil', 'brazil'];

const normalize = (word: string) =>
  word
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

const WORD = /[\p{L}][\p{L}\p{N}.+#-]*/gu;

/** Vocabulário da base: todas as palavras dos textos e títulos, sem acento e em minúsculas. */
export function vocabulary(chunks: Chunk[]): Set<string> {
  const words = new Set(ALLOWED);
  for (const c of chunks) {
    for (const text of [c.text, c.title.pt, c.title.en]) {
      for (const [w] of text.matchAll(WORD)) words.add(normalize(w.replace(/[.-]+$/, '')));
    }
  }
  return words;
}

/** Nomes próprios da resposta que não existem na base (o início de cada frase não conta). */
export function unknownNames(answer: string, vocab: Set<string>): string[] {
  const found = new Set<string>();
  for (const sentence of answer.split(/(?<=[.!?:])\s+/)) {
    const words = [...sentence.matchAll(WORD)].map(([w]) => w.replace(/[.-]+$/, ''));
    for (const w of words.slice(1)) {
      if (/^\p{Lu}/u.test(w) && !vocab.has(normalize(w))) found.add(w);
    }
  }
  return [...found];
}
