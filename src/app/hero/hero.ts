import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  PLATFORM_ID,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { I18n } from '../shared/i18n';
import { PHOTO } from '../shared/site';
import { Motion, prefersReducedMotion } from '../shared/motion';

interface NetLine {
  cls: 'syn' | 'flow';
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  delay: string;
}

interface NetNode {
  x: number;
  y: number;
  delay: string;
}

/**
 * Área do desenho (deve bater com o viewBox em hero.html). É larga de propósito: com
 * `preserveAspectRatio="xMidYMid slice"` a rede sempre cobre o topo inteiro e fica centralizada,
 * cortando só as sobras das laterais em telas mais estreitas.
 */
const VIEW_W = 1800;
const VIEW_H = 700;
const MARGIN = 60;

/** Quantidade de nós em cada coluna, da esquerda para a direita (colunas igualmente espaçadas). */
const LAYERS = [4, 6, 5, 6, 5, 6, 5, 6, 4];

function buildNetwork(): { lines: NetLine[]; nodes: NetNode[] } {
  const stepX = (VIEW_W - 2 * MARGIN) / (LAYERS.length - 1);
  const cols = LAYERS.map((n, c) =>
    Array.from({ length: n }, (_, i) => ({
      x: Math.round(MARGIN + stepX * c),
      y: Math.round(MARGIN + ((VIEW_H - 2 * MARGIN) / (n - 1)) * i),
    })),
  );
  const lines: NetLine[] = [];
  const nodes: NetNode[] = [];
  let k = 0;
  for (let c = 0; c < cols.length - 1; c++) {
    for (const a of cols[c]) {
      for (const b of cols[c + 1]) {
        k++;
        lines.push({ cls: 'syn', x1: a.x, y1: a.y, x2: b.x, y2: b.y, delay: '0s' });
        // Uma a cada quatro conexões carrega um "sinal" animado.
        if (k % 4 === 0) {
          const delay = `${((k * 0.37) % 3.6).toFixed(2)}s`;
          lines.push({ cls: 'flow', x1: a.x, y1: a.y, x2: b.x, y2: b.y, delay });
        }
      }
    }
  }
  cols.forEach((col, ci) =>
    col.forEach((n, ni) =>
      nodes.push({ ...n, delay: `${((ci * 0.6 + ni * 0.45) % 3).toFixed(2)}s` }),
    ),
  );
  return { lines, nodes };
}

@Component({
  selector: 'app-hero',
  templateUrl: './hero.html',
  styleUrl: './hero.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Hero {
  protected readonly network = buildNetwork();
  private readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  protected readonly lang = this.i18n.lang;
  protected readonly photo = PHOTO;
  private readonly motion = inject(Motion);
  protected readonly questions = computed(() => this.t().hero.questions);

  protected readonly picked = signal(0);
  private readonly typed = signal(0);

  protected readonly current = computed(() => this.questions()[this.picked()]);
  protected readonly typedAnswer = computed(() => this.current().answer.slice(0, this.typed()));
  protected readonly done = computed(() => this.typed() >= this.current().answer.length);

  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private timer?: ReturnType<typeof setInterval>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearInterval(this.timer));
    // Digita de novo sempre que a pergunta ou o idioma mudam.
    effect(() => {
      this.current();
      untracked(() => this.type());
    });
  }

  protected pick(index: number): void {
    this.picked.set(index);
  }

  /** Efeito de "LLM gerando resposta": revela o texto aos poucos. */
  private type(): void {
    clearInterval(this.timer);
    const full = this.current().answer;
    // No servidor (pré-renderização) a resposta sai completa: bom para SEO e sem timers.
    if (!this.isBrowser || prefersReducedMotion() || this.motion.paused()) {
      this.typed.set(full.length);
      return;
    }
    this.typed.set(0);
    this.timer = setInterval(() => {
      const next = Math.min(full.length, this.typed() + 2);
      this.typed.set(next);
      if (next >= full.length) clearInterval(this.timer);
    }, 24);
  }
}
