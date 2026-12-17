import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, afterNextRender, inject } from '@angular/core';
import { Contact } from './contact/contact';
import { Experience } from './experience/experience';
import { Header } from './header/header';
import { Hero } from './hero/hero';
import { Projects } from './projects/projects';
import { RobotTrail } from './robot-trail/robot-trail';
import { SeasonSky } from './season/season-sky';
import { Motion, prefersReducedMotion } from './shared/motion';
import { Season } from './shared/season';
import { Stack } from './stack/stack';
import { Testimonials } from './testimonials/testimonials';
import { Ticker } from './ticker/ticker';

@Component({
  selector: 'app-root',
  imports: [
    Header,
    Hero,
    Ticker,
    Projects,
    Stack,
    Experience,
    Testimonials,
    Contact,
    RobotTrail,
    SeasonSky,
  ],
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly motion = inject(Motion);
  private readonly document = inject(DOCUMENT);

  constructor() {
    // A data comemorativa é a de quem visita, não a do build: decide depois da hidratação.
    const season = inject(Season);
    afterNextRender(() => season.detect());
  }

  /**
   * Links internos (`#projetos`, `#conteudo`…) rolam dentro da página atual. Sem isso, o
   * `<base href>` faria `#projetos` em `/en` abrir a versão em português.
   */
  protected onClick(event: MouseEvent): void {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = (event.target as Element).closest?.('a[href^="#"]');
    const id = link?.getAttribute('href')?.slice(1);
    const target = id ? this.document.getElementById(id) : null;
    if (!target) return;

    event.preventDefault();
    target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    // Leva o foco junto (importante para o "pular para o conteúdo" e para leitores de tela).
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
    const { pathname, search } = this.document.location;
    this.document.defaultView?.history.replaceState(null, '', `${pathname}${search}#${id}`);
  }
}
