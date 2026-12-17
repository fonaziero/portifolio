import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { I18n } from '../shared/i18n';

@Component({
  selector: 'app-header',
  templateUrl: './header.html',
  styleUrl: './header.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Header {
  protected readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  protected readonly otherLang = computed(() => (this.i18n.lang() === 'pt' ? 'en' : 'pt'));
}
