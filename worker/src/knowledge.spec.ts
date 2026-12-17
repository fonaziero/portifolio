import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../src/app/data/content';
import { KNOWLEDGE } from './knowledge';

/**
 * O site (src/app/data/content.ts) e a base do RAG (knowledge.ts) contam a mesma carreira.
 * Estes testes acusam quando um muda e o outro não, para o victor.ai nunca contradizer a página.
 */

const plain = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

const chunk = (id: string) => {
  const found = KNOWLEDGE.find((c) => c.id === id);
  if (!found) throw new Error(`Trecho "${id}" não existe em knowledge.ts`);
  return found;
};

/** Cada trecho deve mencionar os termos, sem diferenciar acento nem maiúsculas. */
function expectMentions(id: string, terms: string[]) {
  const text = plain(`${chunk(id).title.pt} ${chunk(id).text}`);
  const missing = terms.filter((t) => !text.includes(plain(t)));
  expect(missing, `knowledge.ts › "${id}" não menciona: ${missing.join(', ')}`).toEqual([]);
}

/** Empresas e clientes: se o site cita um deles num emprego, o trecho daquele emprego também cita. */
const ORGS = [
  'Nimber',
  'Capgemini',
  'Cognizant',
  'Ford',
  'Bradesco',
  'Pix',
  'Prophix',
  'NewSpace',
  'BERD',
  'MeDB',
];

describe('base do RAG coerente com o site', () => {
  for (const lang of ['pt', 'en'] as const) {
    const { experience, stack, projects, testimonials } = CONTENT[lang];

    describe(lang, () => {
      it.each(experience.jobs)('emprego "$role": empresa, clientes e anos', (job) => {
        const company = job.role.split('·').pop()!.trim();
        const id = company.toLowerCase();
        const orgs = ORGS.filter((org) => new RegExp(`\\b${org}\\b`).test(job.text));
        const years = job.period.match(/\d{4}/g) ?? [];
        expectMentions(id, [company, ...orgs, ...years]);
      });

      it('formação: instituições, anos e o intercâmbio', () => {
        const terms = experience.education.flatMap(
          (e) =>
            `${e.title} ${e.text}`.match(/\b(?:[A-Z][\w.]*[A-Z]\w*|\d{4}|Irlanda|Ireland)\b/g) ??
            [],
        );
        // A base é em português: traduz os poucos termos que mudam no site em inglês.
        const pt: Record<string, string> = { Ireland: 'Irlanda', 'B.Sc': 'bacharelado' };
        expectMentions(
          'formacao',
          terms.map((t) => pt[t] ?? t),
        );
      });

      it('cada tecnologia da seção Stack', () => {
        const techs = stack.groups
          .flatMap((g) => g.text.split(','))
          .map((t) => t.replace(/\(.*?\)/g, '').trim())
          .flatMap((t) => t.split('/'))
          .filter(Boolean);
        expectMentions('competencias', techs);
      });

      it('os projetos do site existem na base, com o mesmo nome', () => {
        const titles = KNOWLEDGE.map((c) => c.title[lang]);
        for (const item of [projects.rag, projects.triage, projects.cicd, projects.memes]) {
          expect(titles).toContain(item.title);
        }
      });

      it('quem recomenda o Victor', () => {
        expectMentions(
          'recomendacoes',
          testimonials.items.map((t) => t.name),
        );
      });
    });
  }
});
