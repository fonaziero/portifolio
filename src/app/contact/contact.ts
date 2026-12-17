import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { I18n } from '../shared/i18n';

@Component({
  selector: 'app-contact',
  templateUrl: './contact.html',
  styleUrl: './contact.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Contact {
  protected readonly t = inject(I18n).t;
  protected readonly year = new Date().getFullYear();
}
