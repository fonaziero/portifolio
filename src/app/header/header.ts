import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { I18n } from '../shared/i18n';

@Component({
  selector: 'app-header',
  templateUrl: './header.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Header {
  protected readonly t = inject(I18n).t;
  protected readonly i18n = inject(I18n);
}
