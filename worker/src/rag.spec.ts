import { describe, expect, it } from 'vitest';
import { KNOWLEDGE } from './knowledge';
import { cosine, parseFollowUps, parseReply, parseRequest, systemPrompt, terms, topK } from './rag';

describe('rag', () => {
  it('calcula a similaridade de cosseno', () => {
    expect(cosine([1, 0], [1, 0])).toBeCloseTo(1);
    expect(cosine([1, 0], [0, 1])).toBeCloseTo(0);
    expect(cosine([1, 1], [-1, -1])).toBeCloseTo(-1);
    expect(cosine([0, 0], [1, 1])).toBe(0);
  });

  it('ordena os trechos do mais para o menos parecido', () => {
    const chunks = KNOWLEDGE.slice(0, 3);
    const vectors = [
      [0, 1],
      [1, 0],
      [0.7, 0.7],
    ];
    const result = topK([1, 0], chunks, vectors, 2);
    expect(result.map((r) => r.chunk.id)).toEqual([chunks[1].id, chunks[2].id]);
  });

  it('valida e normaliza a pergunta', () => {
    expect(parseRequest({ question: '  quem   é você? ', lang: 'en' })).toEqual({
      question: 'quem é você?',
      lang: 'en',
    });
    expect(parseRequest({ question: 'oi', lang: 'xx' })?.lang).toBe('pt');
    expect(parseRequest({ question: 'a' })).toBeNull();
    expect(parseRequest({ question: 'x'.repeat(301) })).toBeNull();
    expect(parseRequest({ question: 42 })).toBeNull();
    expect(parseRequest(null)).toBeNull();
  });

  it('monta o prompt com o contexto e o idioma da página', () => {
    const context = [{ chunk: KNOWLEDGE[0], score: 0.9 }];
    expect(systemPrompt(context, 'en')).toContain('English');
    expect(systemPrompt(context, 'pt')).toContain('português');
    expect(systemPrompt(context, 'pt')).toContain(KNOWLEDGE[0].text);
  });

  it('põe a data de hoje no prompt, para saber o que já terminou', () => {
    const prompt = systemPrompt([], 'pt', new Date('2026-12-17T12:00:00Z'));
    expect(prompt).toContain('Hoje é 2026-12-17');
  });

  it('extrai termos distintivos sem acento e sem palavras comuns', () => {
    expect([
      ...terms('Trabalhei no Pix do Bradesco, em missão crítica. Fale pelo LinkedIn.'),
    ]).toEqual(['bradesco', 'missao', 'critica', 'fale']);
  });

  describe('parseReply', () => {
    const byId = (id: string) => KNOWLEDGE.find((c) => c.id === id)!;
    const context = ['nimber', 'capgemini', 'formacao', 'recomendacoes'].map((id) => ({
      chunk: byId(id),
      score: 0.5,
    }));
    const pix =
      'Trabalhei no Pix do Bradesco pela Capgemini, com micro-frontends em Angular e BFF em ' +
      'Java / Spring Boot, num ambiente de missão crítica.';

    it('tira as linhas de controle da resposta e lê o humor', () => {
      const reply = parseReply(`${pix}\nFONTES: [capgemini]\nHUMOR: feliz`, context, 'en');
      expect(reply.answer).toBe(pix);
      expect(reply.sources).toEqual([{ id: 'capgemini', title: byId('capgemini').title.en }]);
      expect(reply.mood).toBe('happy');
    });

    it('confere a citação contra a resposta: troca uma fonte errada pela certa', () => {
      const reply = parseReply(`${pix}\nFONTES: recomendacoes, formacao`, context, 'pt');
      expect(reply.sources.map((s) => s.id)).toEqual(['capgemini']);
    });

    it('não lista fontes para respostas genéricas', () => {
      const reply = parseReply(
        'Essa informação não está disponível aqui. Fale comigo pelo formulário ou LinkedIn.\nFONTES: nimber\nHUMOR: confuso',
        context,
        'pt',
      );
      expect(reply.sources).toEqual([]);
      expect(reply.mood).toBe('confused');
    });

    it('separa as sugestões de continuação da resposta', () => {
      const reply = parseReply(
        `${pix}\nFONTES: capgemini\nHUMOR: feliz\nSUGESTOES: que stack você usou lá? | e o Presettle?`,
        context,
        'pt',
        'já trabalhou com bancos?',
      );
      expect(reply.answer).toBe(pix);
      expect(reply.followUps).toEqual(['que stack você usou lá?', 'e o Presettle?']);
    });

    it('não sugere continuação quando fica bravo', () => {
      const reply = parseReply('Não.\nHUMOR: bravo\nSUGESTOES: a | b c d', context, 'pt');
      expect(reply.followUps).toEqual([]);
    });

    it('reconhece o humor bravo, em português ou inglês', () => {
      expect(parseReply('Não.\nHUMOR: bravo', context, 'pt').mood).toBe('angry');
      expect(parseReply('No.\nMOOD: angry', context, 'en').mood).toBe('angry');
    });

    it('sem a linha de humor, deduz pelo que encontrou', () => {
      expect(parseReply(pix, context, 'pt').mood).toBe('happy');
      expect(parseReply('Não sei contar piadas.', context, 'pt').mood).toBe('confused');
    });
  });

  it('limpa as sugestões: no máximo 2, sem marcadores, sem repetir a pergunta', () => {
    expect(
      parseFollowUps(' "- sabe Docker?" | 1. e Angular? | quem é você? | extra?', 'Quem é você?'),
    ).toEqual(['sabe Docker?', 'e Angular?']);
    expect(parseFollowUps('', 'oi')).toEqual([]);
    expect(parseFollowUps('x'.repeat(90), 'oi')).toEqual([]);
  });

  it('não guarda telefone nem e-mail na base de conhecimento', () => {
    const all = KNOWLEDGE.map((c) => c.text).join('\n');
    expect(all).not.toMatch(/@yahoo|@gmail|\+55|\d{5}-\d{4}/);
  });
});
