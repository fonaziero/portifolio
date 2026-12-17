import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Season } from '../shared/season';

const WIDTH = 76;
const BASE = 32;

/** Fileira de folhas de mato: triângulos lado a lado, mais baixos nas pontas do tufo. */
function blades(step: number, min: number, max: number, seed: number): string {
  let d = `M0 ${BASE}`;
  for (let x = 0, i = 0; x < WIDTH; x += step, i++) {
    const r = Math.abs(Math.sin((i + 1) * 12.9898 + seed * 78.233) * 43758.5453) % 1;
    const taper = Math.sin((Math.PI * (x + step / 2)) / WIDTH);
    const h = (min + r * (max - min)) * (0.45 + 0.55 * taper);
    const lean = (r - 0.5) * 3;
    d += ` L${(x + step / 2 + lean).toFixed(1)} ${(BASE - h).toFixed(1)} L${Math.min(x + step, WIDTH)} ${BASE}`;
  }
  return d + ' Z';
}

const BACK = blades(5, 10, 20, 1);
const FRONT = blades(4, 7, 15, 2);

/**
 * Na Páscoa, um tufo de mato com ovos escondidos atrás, apoiado na borda de cima de um cartão.
 * Fica do lado de fora do cartão, então nunca cobre texto. Fora da Páscoa não desenha nada.
 */
@Component({
  selector: 'app-easter-nest',
  templateUrl: './easter-nest.html',
  styleUrl: './easter-nest.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true', '[attr.data-side]': 'side()' },
})
export class EasterNest {
  /** Canto do cartão onde o tufo fica. */
  readonly side = input<'left' | 'right'>('right');
  private readonly season = inject(Season).current;
  protected readonly show = computed(() => this.season() === 'pascoa');
  protected readonly back = BACK;
  protected readonly front = FRONT;
}
