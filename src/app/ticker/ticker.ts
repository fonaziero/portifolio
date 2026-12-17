import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TOKENS } from '../data/content';

@Component({
  selector: 'app-ticker',
  templateUrl: './ticker.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Ticker {
  /** Quatro cópias: a animação desloca metade (duas cópias), o que cobre até telas ultralargas sem buraco. */
  protected readonly tokens = [...TOKENS, ...TOKENS, ...TOKENS, ...TOKENS];
}
