import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TOKENS } from '../data/content';

@Component({
  selector: 'app-ticker',
  templateUrl: './ticker.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Ticker {
  /** Duplicado para o loop infinito do letreiro ficar contínuo. */
  protected readonly tokens = [...TOKENS, ...TOKENS];
}
