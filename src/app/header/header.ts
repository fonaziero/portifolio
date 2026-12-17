import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { SeasonGarland } from '../season/season-garland';
import { I18n } from '../shared/i18n';

@Component({
  selector: 'app-header',
  imports: [SeasonGarland],
  templateUrl: './header.html',
  styleUrl: './header.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'close()' },
})
export class Header {
  protected readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  protected readonly otherLang = computed(() => (this.i18n.lang() === 'pt' ? 'en' : 'pt'));

  /** Menu do celular aberto. No computador os links ficam sempre à vista e isto não muda nada. */
  protected readonly open = signal(false);

  protected close(): void {
    this.open.set(false);
  }
}
