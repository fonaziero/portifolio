import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Season } from '../shared/season';

/** Varal pendurado embaixo do cabeçalho: luzinhas no Natal, bandeirinhas na Festa Junina. */
@Component({
  selector: 'app-season-garland',
  templateUrl: './season-garland.html',
  styleUrl: './season-garland.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true' },
})
export class SeasonGarland {
  private readonly season = inject(Season).current;
  protected readonly kind = computed(() => {
    const season = this.season();
    return season === 'natal' ? 'lights' : season === 'junina' ? 'flags' : null;
  });
  protected readonly items = Array.from({ length: 48 }, (_, i) => i % 4);
}
