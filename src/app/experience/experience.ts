import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { I18n } from '../shared/i18n';

@Component({
  selector: 'app-experience',
  templateUrl: './experience.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Experience {
  protected readonly t = inject(I18n).t;
}
