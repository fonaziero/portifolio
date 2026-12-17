import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { I18n } from '../shared/i18n';
import { LINKEDIN_URL } from '../shared/site';
import { EasterNest } from '../season/easter-nest';

@Component({
  selector: 'app-testimonials',
  imports: [EasterNest],
  templateUrl: './testimonials.html',
  styleUrl: './testimonials.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Testimonials {
  protected readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  protected readonly recommendationsUrl = `${LINKEDIN_URL}details/recommendations/`;

  protected initials(name: string): string {
    return name
      .split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 2);
  }
}
