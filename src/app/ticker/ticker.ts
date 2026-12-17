import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TOKENS } from '../data/content';
import { I18n } from '../shared/i18n';
import { Motion } from '../shared/motion';

@Component({
  selector: 'app-ticker',
  templateUrl: './ticker.html',
  styleUrl: './ticker.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Ticker {
  protected readonly t = inject(I18n).t;
  protected readonly motion = inject(Motion);
  /** Quatro cópias: a animação desloca metade (duas cópias), o que cobre até telas ultralargas sem buraco. */
  protected readonly tokens = [...TOKENS, ...TOKENS, ...TOKENS, ...TOKENS];
}
