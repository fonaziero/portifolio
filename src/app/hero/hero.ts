import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  PLATFORM_ID,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { I18n } from '../shared/i18n';
import { PHOTO } from '../shared/site';
import { Motion, prefersReducedMotion } from '../shared/motion';
import { HeroNetwork } from './hero-network';

@Component({
  selector: 'app-hero',
  imports: [HeroNetwork],
  templateUrl: './hero.html',
  styleUrl: './hero.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Hero {
  private readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  protected readonly lang = this.i18n.lang;
  protected readonly photo = PHOTO;
  private readonly motion = inject(Motion);
  protected readonly questions = computed(() => this.t().hero.questions);

  protected readonly picked = signal(0);
  private readonly typed = signal(0);

  protected readonly current = computed(() => this.questions()[this.picked()]);
  protected readonly typedAnswer = computed(() => this.current().answer.slice(0, this.typed()));
  protected readonly done = computed(() => this.typed() >= this.current().answer.length);

  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private timer?: ReturnType<typeof setInterval>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearInterval(this.timer));
    // Digita de novo sempre que a pergunta ou o idioma mudam.
    effect(() => {
      this.current();
      untracked(() => this.type());
    });
  }

  protected pick(index: number): void {
    this.picked.set(index);
  }

  /** Efeito de "LLM gerando resposta": revela o texto aos poucos. */
  private type(): void {
    clearInterval(this.timer);
    const full = this.current().answer;
    // No servidor (pré-renderização) a resposta sai completa: bom para SEO e sem timers.
    if (!this.isBrowser || prefersReducedMotion() || this.motion.paused()) {
      this.typed.set(full.length);
      return;
    }
    this.typed.set(0);
    this.timer = setInterval(() => {
      const next = Math.min(full.length, this.typed() + 2);
      this.typed.set(next);
      if (next >= full.length) clearInterval(this.timer);
    }, 24);
  }
}
