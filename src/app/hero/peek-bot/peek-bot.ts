import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  afterNextRender,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { SeasonHat } from '../../season/season-hat';
import { track } from '../../shared/analytics';
import { Motion } from '../../shared/motion';
import { Season } from '../../shared/season';

/**
 * Como o robô reage ao terminal:
 * idle (pisca de vez em quando), watching (olha para o campo enquanto o visitante digita),
 * thinking (olha para cima enquanto o RAG busca), happy, confused (pergunta fora do assunto) e
 * angry (pergunta ofensiva ou tentativa de burlar as regras).
 */
export type BotMood = 'idle' | 'watching' | 'thinking' | 'happy' | 'confused' | 'angry';

/** A cara mostrada: o humor vindo do terminal ou, por segredo, cócegas (>.<). */
export type BotFace = BotMood | 'tickled';

/** Segredo: 3 cliques na cabeça em até TICKLE_WINDOW_MS fazem cócegas por TICKLE_MS. */
export const TICKLE_CLICKS = 3;
export const TICKLE_WINDOW_MS = 1200;
export const TICKLE_MS = 2500;

/** A primeira placa sobe logo; depois, de tempos em tempos, e fica um pouco no alto. */
export const SIGN_FIRST_MS = 3500;
export const SIGN_EVERY_MS = 14_000;
export const SIGN_SHOW_MS = 4500;

/** Robô espiando por trás do terminal do topo. Só decoração: escondido de leitores de tela. */
@Component({
  selector: 'app-peek-bot',
  imports: [SeasonHat],
  templateUrl: './peek-bot.html',
  styleUrl: './peek-bot.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'aria-hidden': 'true',
    '[attr.data-mood]': 'face()',
    '[class.sign-up]': 'showSign()',
  },
})
export class PeekBot {
  readonly mood = input<BotMood>('idle');
  /** Texto da placa em neon; vazio, a placa nunca aparece. */
  readonly sign = input('');

  private readonly motion = inject(Motion);
  protected readonly season = inject(Season).current;
  private readonly raised = signal(false);
  private timer?: ReturnType<typeof setTimeout>;

  private readonly tickled = signal(false);
  private clicks: number[] = [];
  private tickleTimer?: ReturnType<typeof setTimeout>;

  protected readonly face = computed<BotFace>(() => (this.tickled() ? 'tickled' : this.mood()));

  /** A placa só fica no alto enquanto ele está calmo: qualquer reação a abaixa na hora. */
  protected readonly showSign = computed(
    () => this.raised() && (this.face() === 'idle' || this.face() === 'watching'),
  );

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      clearTimeout(this.timer);
      clearTimeout(this.tickleTimer);
    });
    afterNextRender(() => this.schedule(SIGN_FIRST_MS));
  }

  /** Clique na cabeça: no terceiro clique rápido, cócegas. */
  protected poke(): void {
    const now = Date.now();
    this.clicks = [...this.clicks.filter((t) => now - t < TICKLE_WINDOW_MS), now];
    if (this.clicks.length < TICKLE_CLICKS) return;

    this.clicks = [];
    this.tickled.set(true);
    track('bot-tickled');
    clearTimeout(this.tickleTimer);
    this.tickleTimer = setTimeout(() => this.tickled.set(false), TICKLE_MS);
  }

  private schedule(ms: number): void {
    this.timer = setTimeout(() => {
      const calm = this.face() === 'idle' || this.face() === 'watching';
      if (!calm || !this.sign() || this.motion.paused()) {
        this.schedule(SIGN_EVERY_MS);
        return;
      }
      this.raised.set(true);
      this.timer = setTimeout(() => {
        this.raised.set(false);
        this.schedule(SIGN_EVERY_MS);
      }, SIGN_SHOW_MS);
    }, ms);
  }
}
