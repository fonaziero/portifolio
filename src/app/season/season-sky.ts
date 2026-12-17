import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Season, SeasonId } from '../shared/season';

type Kind = 'snow' | 'confetti' | 'bat' | 'firework' | 'egg';

/** O que cai, voa ou estoura pela tela em cada data. A Festa Junina fica no chapéu e no varal. */
const KIND: Partial<Record<SeasonId, Kind>> = {
  natal: 'snow',
  'ano-novo': 'firework',
  carnaval: 'confetti',
  halloween: 'bat',
  pascoa: 'egg',
};

/** Quantos, tamanho (px, mínimo + variação) e duração do ciclo (s, mínimo + variação). */
const SHAPE: Record<Kind, { count: number; size: [number, number]; duration: [number, number] }> = {
  snow: { count: 28, size: [3, 5], duration: [10, 10] },
  confetti: { count: 24, size: [5, 5], duration: [10, 10] },
  bat: { count: 6, size: [26, 16], duration: [16, 12] },
  // Fogos: o tamanho é o raio da explosão; cada um estoura uma vez por ciclo.
  firework: { count: 7, size: [45, 40], duration: [3.5, 3] },
  egg: { count: 8, size: [12, 8], duration: [14, 10] },
};

/** Faíscas de cada fogo, em volta do centro. */
const SPARKS = Array.from({ length: 12 }, (_, i) => `${i * 30}deg`);

/** Número "aleatório" estável entre 0 e 1: a mesma partícula fica sempre no mesmo lugar. */
function rand(i: number, k: number): number {
  const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

interface Particle {
  left: string;
  /**
   * Posição na versão parada (menos movimento): espalhada pela página inteira, rolando junto com
   * ela, e sempre nas bordas, longe do texto.
   */
  stillLeft: string;
  stillTop: string;
  top: string;
  size: string;
  delay: string;
  duration: string;
  drift: string;
  tone: number;
}

/** Neve, confete ou morcegos por cima da página. Só enfeite: sem cliques e sem leitor de tela. */
@Component({
  selector: 'app-season-sky',
  templateUrl: './season-sky.html',
  styleUrl: './season-sky.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true' },
})
export class SeasonSky {
  private readonly season = inject(Season).current;
  protected readonly kind = computed(() => {
    const season = this.season();
    return season ? (KIND[season] ?? null) : null;
  });
  protected readonly palette = computed(() => this.season());
  protected readonly sparks = SPARKS;

  protected readonly particles = computed<Particle[]>(() => {
    const kind = this.kind();
    if (!kind) return [];
    const shape = SHAPE[kind];
    return Array.from({ length: shape.count }, (_, i) => {
      const r = (k: number) => rand(i + 1, k);
      return {
        // Fogos só nas laterais, alternando os lados, para não estourar em cima do texto.
        left: `${(kind === 'firework' ? (i % 2 ? 82 : 3) + r(1) * 15 : r(1) * 100).toFixed(1)}%`,
        stillLeft: `${((i % 2 ? 87 : 1) + r(7) * 10).toFixed(1)}%`,
        stillTop: `${(2 + r(8) * 96).toFixed(1)}%`,
        top: `${(8 + r(6) * 50).toFixed(1)}%`,
        size: `${(shape.size[0] + r(2) * shape.size[1]).toFixed(1)}px`,
        delay: `${(-r(3) * 20).toFixed(1)}s`,
        duration: `${(shape.duration[0] + r(4) * shape.duration[1]).toFixed(1)}s`,
        drift: `${((r(5) - 0.5) * 120).toFixed(0)}px`,
        tone: i % 4,
      };
    });
  });
}
