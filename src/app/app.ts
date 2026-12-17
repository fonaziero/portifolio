import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Contact } from './contact/contact';
import { Experience } from './experience/experience';
import { Header } from './header/header';
import { Hero } from './hero/hero';
import { Projects } from './projects/projects';
import { RobotTrail } from './robot-trail/robot-trail';
import { Motion } from './shared/motion';
import { Stack } from './stack/stack';
import { Ticker } from './ticker/ticker';

@Component({
  selector: 'app-root',
  imports: [Header, Hero, Ticker, Projects, Stack, Experience, Contact, RobotTrail],
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly motion = inject(Motion);
}
