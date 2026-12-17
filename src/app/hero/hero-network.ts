import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  afterNextRender,
  inject,
  signal,
} from '@angular/core';
import { Motion } from '../shared/motion';
import { Point, Segment, buildNetwork, randomPath } from './network';

/** Tempo que o sinal leva para atravessar um fio (s); bate com os atrasos em hero-network.css. */
export const STEP_S = 0.45;
/** Intervalo aleatório entre um sinal e o próximo (ms). */
const SPAWN_MIN_MS = 450;
const SPAWN_MAX_MS = 1100;
/** Teto de sinais na tela ao mesmo tempo. */
const MAX_PULSES = 6;

interface Pulse {
  id: number;
  sparks: (Segment & { delay: string })[];
  hits: (Point & { delay: string })[];
}

/**
 * Rede neural decorativa do topo. No navegador, sinais nascem sem parar em intervalos
 * aleatórios, cada um por um caminho aleatório, acendendo um fio de cada vez; o nó pisca quando
 * o sinal chega. Cada sinal sai da tela quando a última animação termina. Na pré-renderização
 * só a rede é desenhada (sem sinais), então servidor e navegador começam iguais.
 */
@Component({
  selector: 'app-hero-network',
  templateUrl: './hero-network.html',
  styleUrl: './hero-network.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeroNetwork {
  protected readonly network = buildNetwork();
  protected readonly pulses = signal<Pulse[]>([]);

  private readonly motion = inject(Motion);
  private nextId = 0;
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    afterNextRender(() => this.schedule());
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  /** Remove o sinal quando o último nó dele termina de piscar. */
  protected finished(id: number): void {
    this.pulses.update((list) => list.filter((p) => p.id !== id));
  }

  private schedule(): void {
    const wait = SPAWN_MIN_MS + Math.random() * (SPAWN_MAX_MS - SPAWN_MIN_MS);
    this.timer = setTimeout(() => {
      // Com as animações pausadas (botão ❚❚), não nascem sinais novos.
      if (!this.motion.paused() && this.pulses().length < MAX_PULSES) this.spawn();
      this.schedule();
    }, wait);
  }

  private spawn(): void {
    const path = randomPath(this.network.cols);
    const at = (step: number) => `${(step * STEP_S).toFixed(2)}s`;
    const pulse: Pulse = {
      id: this.nextId++,
      sparks: path.slice(1).map((to, k) => ({
        x1: path[k].x,
        y1: path[k].y,
        x2: to.x,
        y2: to.y,
        delay: at(k),
      })),
      hits: path.map((p, k) => ({ ...p, delay: at(k) })),
    };
    this.pulses.update((list) => [...list, pulse]);
  }
}
