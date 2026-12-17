/**
 * Geometria da rede neural decorativa do topo: colunas de nós ligadas entre si e caminhos
 * aleatórios por onde os sinais passam (ver hero-network.ts).
 */

export interface Point {
  x: number;
  y: number;
}

export interface Segment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface Network {
  /** Nós de cada coluna, da esquerda para a direita. */
  cols: Point[][];
  /** Todos os fios: cada nó liga-se a todos os nós da coluna seguinte. */
  lines: Segment[];
  nodes: Point[];
}

/**
 * Área do desenho (deve bater com o viewBox em hero-network.html). É larga de propósito: com
 * `preserveAspectRatio="xMidYMid slice"` a rede sempre cobre o topo inteiro e fica centralizada,
 * cortando só as sobras das laterais em telas mais estreitas.
 */
export const VIEW_W = 1800;
export const VIEW_H = 700;
const MARGIN = 60;

/** Quantidade de nós em cada coluna, da esquerda para a direita (colunas igualmente espaçadas). */
const LAYERS = [4, 6, 5, 6, 5, 6, 5, 6, 4];

export function buildNetwork(): Network {
  const stepX = (VIEW_W - 2 * MARGIN) / (LAYERS.length - 1);
  const cols: Point[][] = LAYERS.map((n, c) =>
    Array.from({ length: n }, (_, i) => ({
      x: Math.round(MARGIN + stepX * c),
      y: Math.round(MARGIN + ((VIEW_H - 2 * MARGIN) / (n - 1)) * i),
    })),
  );

  const lines: Segment[] = [];
  for (let c = 0; c < cols.length - 1; c++) {
    for (const a of cols[c]) {
      for (const b of cols[c + 1]) lines.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y });
    }
  }
  return { cols, lines, nodes: cols.flat() };
}

/**
 * Caminho aleatório da primeira à última coluna: começa num nó qualquer e, a cada coluna, segue
 * para um nó vizinho na altura (às vezes sobe ou desce um), como um sinal percorrendo a rede.
 */
export function randomPath(cols: Point[][], rand: () => number = Math.random): Point[] {
  let i = Math.floor(rand() * cols[0].length);
  const path = [cols[0][i]];
  for (let c = 1; c < cols.length; c++) {
    const n = cols[c].length;
    const aligned = Math.round((i * (n - 1)) / (cols[c - 1].length - 1));
    i = Math.min(n - 1, Math.max(0, aligned + Math.floor(rand() * 3) - 1));
    path.push(cols[c][i]);
  }
  return path;
}

/** Gerador pseudoaleatório com semente (mulberry32), para testes reproduzíveis. */
export function seeded(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
