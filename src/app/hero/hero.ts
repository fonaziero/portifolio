import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { track } from '../shared/analytics';
import { I18n } from '../shared/i18n';
import { ASK_URL, PHOTO } from '../shared/site';
import { Motion } from '../shared/motion';
import { HeroNetwork } from './hero-network';
import { PeekBot, type BotMood } from './peek-bot/peek-bot';
import { EasterNest } from '../season/easter-nest';

/** O que o terminal mostra: uma pergunta pronta ou uma pergunta livre respondida pelo RAG. */
interface Exchange {
  question: string;
  answer: string;
  sources?: string[];
  /** Perguntas que o RAG sugere para continuar a conversa. */
  followUps?: string[];
}

/** Reações que o Worker pode devolver. */
const MOODS: BotMood[] = ['happy', 'confused', 'angry'];

/** Por quanto tempo o robô mantém uma reação antes de voltar ao normal. */
const MOOD_MS = 6000;

/** Intervalo entre uma palavra e outra no efeito de digitação. */
const WORD_MS = 55;

/** Tempo máximo de espera pela resposta do RAG. */
const ASK_TIMEOUT_MS = 20_000;

@Component({
  selector: 'app-hero',
  imports: [EasterNest, HeroNetwork, PeekBot],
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

  /** Pergunta livre (RAG); quando existe, tem prioridade sobre as perguntas prontas. */
  protected readonly custom = signal<Exchange | null>(null);
  protected readonly thinking = signal(false);
  private readonly askUrl = inject(ASK_URL);
  protected readonly askEnabled = !!this.askUrl;
  private request?: AbortController;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** Reação do robô que espia por trás do terminal. */
  protected readonly botMood = signal<BotMood>('idle');
  private moodTimer?: ReturnType<typeof setTimeout>;

  protected readonly current = computed<Exchange>(
    () => this.custom() ?? this.questions()[this.picked()],
  );
  protected readonly typedAnswer = computed(() => this.current().answer.slice(0, this.typed()));
  protected readonly done = computed(
    () => !this.thinking() && this.typed() >= this.current().answer.length,
  );

  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private timer?: ReturnType<typeof setInterval>;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      clearInterval(this.timer);
      clearTimeout(this.moodTimer);
      this.request?.abort();
    });
    // Digita de novo sempre que a pergunta ou o idioma mudam.
    effect(() => {
      this.current();
      untracked(() => this.type());
    });
    afterNextRender(() => this.focusAskOnLoad());
    // Trocou o idioma: a resposta livre estava no idioma antigo, volta para as prontas.
    effect(() => {
      this.lang();
      untracked(() => this.reset());
    });
  }

  protected pick(index: number): void {
    this.reset();
    this.picked.set(index);
    this.react('happy');
  }

  /**
   * Ao abrir a página, o cursor já fica no campo de pergunta. Só em computador com mouse (no celular
   * abriria o teclado por cima da página) e só se o visitante não veio por um link para outra seção.
   */
  private focusAskOnLoad(): void {
    const input = this.host.nativeElement.querySelector<HTMLInputElement>('#ask-input');
    const desktop =
      typeof matchMedia === 'function' && matchMedia('(hover: hover) and (pointer: fine)').matches;
    const untouched = !document.activeElement || document.activeElement === document.body;
    if (!input || !desktop || !untouched || location.hash) return;
    input.focus({ preventScroll: true });
    // O evento de foco pode chegar antes de o Angular ligar os eventos do campo.
    this.onAskFocus(true);
  }

  /** Enquanto o visitante digita, o robô olha para o campo. */
  protected onAskFocus(focused: boolean): void {
    const mood = this.botMood();
    if (focused && mood === 'idle') this.botMood.set('watching');
    if (!focused && mood === 'watching') this.botMood.set('idle');
  }

  /** Mostra uma reação por alguns segundos e volta ao normal. */
  private react(mood: BotMood): void {
    clearTimeout(this.moodTimer);
    this.botMood.set(mood);
    if (mood === 'thinking') return;
    this.moodTimer = setTimeout(() => this.botMood.set('idle'), MOOD_MS);
  }

  /** Pergunta livre: busca os trechos do currículo mais parecidos e o Gemini responde (worker/). */
  protected ask(event: SubmitEvent): void {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    const input = form.elements.namedItem('question') as HTMLInputElement;
    if (this.askQuestion(input.value)) input.value = '';
  }

  /** Sugestão de continuação: pergunta como se o visitante tivesse digitado. */
  protected followUp(question: string): void {
    if (this.askQuestion(question)) track('ask-follow-up', { lang: this.lang() });
  }

  /** Envia a pergunta ao Worker. Devolve false quando ela é ignorada (vazia ou já há outra em andamento). */
  private askQuestion(text: string): boolean {
    const question = text.trim().replace(/\s+/g, ' ');
    if (question.length < 2 || this.thinking()) return false;
    void this.send(question);
    return true;
  }

  private async send(question: string): Promise<void> {
    this.reset();
    const request = (this.request = new AbortController());
    const timeout = setTimeout(() => request.abort(), ASK_TIMEOUT_MS);
    this.thinking.set(true);
    this.react('thinking');
    this.custom.set({ question, answer: '' });
    track('ask-ai', { lang: this.lang() });

    const texts = this.t().hero.ask;
    let result: Exchange;
    let mood: BotMood = 'confused';
    try {
      const response = await fetch(this.askUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, lang: this.lang() }),
        signal: request.signal,
      });
      if (response.status === 429) {
        result = { question, answer: texts.limited };
      } else {
        if (!response.ok) throw new Error(`victor.ai respondeu ${response.status}`);
        const data = (await response.json()) as {
          answer: string;
          sources?: { title: string }[];
          mood?: BotMood;
          followUps?: string[];
        };
        result = {
          question,
          answer: data.answer,
          sources: data.sources?.map((s) => s.title),
          followUps: data.followUps?.slice(0, 2),
        };
        mood = data.mood && MOODS.includes(data.mood) ? data.mood : 'happy';
      }
    } catch {
      // Cancelada por outra pergunta, troca de idioma ou saída da página: não mostra nada.
      if (this.request !== request) return;
      result = { question, answer: texts.error };
    } finally {
      clearTimeout(timeout);
    }
    if (this.request !== request) return;
    this.request = undefined;
    this.thinking.set(false);
    this.custom.set(result);
    this.react(mood);
  }

  /** Cancela a pergunta livre em andamento e volta para as perguntas prontas. */
  private reset(): void {
    this.request?.abort();
    this.request = undefined;
    if (this.thinking()) this.react('idle');
    this.thinking.set(false);
    this.custom.set(null);
  }

  /** Efeito de "LLM gerando resposta": revela o texto aos poucos. */
  private type(): void {
    clearInterval(this.timer);
    const full = this.current().answer;
    // No servidor (pré-renderização) a resposta sai completa: bom para SEO e sem timers.
    // Digitar texto não é movimento na tela, então roda mesmo com "reduzir animações" no sistema;
    // quem quiser a resposta inteira na hora usa o botão de pausar animações.
    if (!this.isBrowser || this.motion.paused()) {
      this.typed.set(full.length);
      return;
    }
    // Como um chat de IA: a resposta chega palavra por palavra.
    this.typed.set(0);
    this.timer = setInterval(() => {
      const space = full.slice(this.typed() + 1).search(/\s/);
      const next = space === -1 ? full.length : this.typed() + 1 + space;
      this.typed.set(next);
      if (next >= full.length) clearInterval(this.timer);
    }, WORD_MS);
  }
}
