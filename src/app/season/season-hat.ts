import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { SeasonId } from '../shared/season';

/**
 * Chapéu do robô na data comemorativa. Vai dentro do SVG do robô, num `<g>`: o desenho tem a
 * base centrada em (0, 0), com 44 de largura, e cada robô o posiciona e escala sobre a cabeça.
 */
@Component({
  selector: 'g[appSeasonHat]',
  templateUrl: './season-hat.html',
  styleUrl: './season-hat.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'season-hat', '[attr.data-season]': 'season()' },
})
export class SeasonHat {
  readonly season = input.required<SeasonId>();
}
