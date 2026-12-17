import { CONTENT } from './content';

/** Garante que as duas versões tenham a mesma estrutura (nada esquecido na tradução). */
function shape(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(shape);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, shape(v)]));
  }
  return typeof value;
}

describe('CONTENT', () => {
  it('tem a mesma estrutura em português e inglês', () => {
    expect(shape(CONTENT.en)).toEqual(shape(CONTENT.pt));
  });

  it('não tem textos vazios', () => {
    const empty: string[] = [];
    const walk = (value: unknown, path: string) => {
      if (typeof value === 'string' && !value.trim()) empty.push(path);
      else if (value && typeof value === 'object') {
        for (const [k, v] of Object.entries(value)) walk(v, `${path}.${k}`);
      }
    };
    walk(CONTENT, 'CONTENT');
    expect(empty).toEqual([]);
  });

  it('aponta cada idioma para o seu próprio currículo', () => {
    expect(CONTENT.pt.cv.file).not.toBe(CONTENT.en.cv.file);
    expect(CONTENT.pt.cv.file).toMatch(/^cv\/.+\.pdf$/);
    expect(CONTENT.en.cv.file).toMatch(/^cv\/.+\.pdf$/);
  });
});
