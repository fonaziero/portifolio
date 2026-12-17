import { describe, expect, it } from 'vitest';
import { KNOWLEDGE } from './knowledge';
import { unknownNames, vocabulary } from './names';

describe('unknownNames', () => {
  const vocab = vocabulary(KNOWLEDGE);

  it('aceita empresas e tecnologias que estão na base, com ou sem acento', () => {
    expect(
      unknownNames(
        'Eu trabalhei com Spring Boot na Cognizant e na Capgemini, no Pix do Bradesco. Também usei Next.js e Docker.',
        vocab,
      ),
    ).toEqual([]);
  });

  it('acusa uma empresa inventada', () => {
    expect(
      unknownNames('Trabalhei com Spring Boot na Cognizant, na Capgemini e na Raízen.', vocab),
    ).toEqual(['Raízen']);
  });

  it('não confunde o começo de uma frase com um nome próprio', () => {
    expect(unknownNames('Sim, falo inglês. Também tenho espanhol básico.', vocab)).toEqual([]);
  });

  it('não marca palavras em minúsculas, mesmo fora da base', () => {
    expect(unknownNames('Eu gosto de resolver problemas difíceis.', vocab)).toEqual([]);
  });
});
