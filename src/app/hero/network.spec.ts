import { buildNetwork, randomPath, seeded } from './network';

describe('buildNetwork', () => {
  const net = buildNetwork();

  it('liga cada nó a todos os nós da coluna seguinte', () => {
    const expected = net.cols
      .slice(0, -1)
      .reduce((total, col, c) => total + col.length * net.cols[c + 1].length, 0);
    expect(net.lines).toHaveLength(expected);
  });
});

describe('randomPath', () => {
  const { cols, lines } = buildNetwork();
  const existing = new Set(lines.map((l) => `${l.x1},${l.y1}-${l.x2},${l.y2}`));

  it('passa por um nó de cada coluna, da esquerda para a direita, só por fios que existem', () => {
    const rand = seeded(1);
    for (let run = 0; run < 200; run++) {
      const path = randomPath(cols, rand);
      expect(path).toHaveLength(cols.length);
      path.forEach((p, c) => expect(cols[c]).toContain(p));
      for (let k = 1; k < path.length; k++) {
        const a = path[k - 1];
        const b = path[k];
        expect(existing.has(`${a.x},${a.y}-${b.x},${b.y}`)).toBe(true);
      }
    }
  });

  it('varia: caminhos diferentes a cada sorteio', () => {
    const rand = seeded(2);
    const paths = new Set(Array.from({ length: 30 }, () => JSON.stringify(randomPath(cols, rand))));
    expect(paths.size).toBeGreaterThan(20);
  });
});
