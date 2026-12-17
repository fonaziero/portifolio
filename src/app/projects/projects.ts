import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { I18n } from '../shared/i18n';
import { EasterNest } from '../season/easter-nest';

@Component({
  selector: 'app-projects',
  imports: [EasterNest],
  templateUrl: './projects.html',
  styleUrl: './projects.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Projects {
  protected readonly t = inject(I18n).t;
}
