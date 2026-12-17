import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  PLATFORM_ID,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';
import { I18n } from '../shared/i18n';
import { LINKEDIN_URL, WEB3FORMS_KEY } from '../shared/site';

type Status = 'idle' | 'sending' | 'sent' | 'error' | 'limited';

const ENDPOINT = 'https://api.web3forms.com/submit';

/**
 * Limite por navegador: no máximo LIMIT mensagens a cada WINDOW_MS. Evita envios repetidos e
 * abuso casual; não impede quem limpar os dados do navegador (isso exigiria um servidor).
 */
const LIMIT = 2;
const WINDOW_MS = 24 * 60 * 60 * 1000;
const STORAGE_KEY = 'contact-sent-at';

@Component({
  selector: 'app-contact',
  templateUrl: './contact.html',
  styleUrl: './contact.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Contact {
  private readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  protected readonly lang = this.i18n.lang;
  protected readonly year = new Date().getFullYear();
  protected readonly linkedin = LINKEDIN_URL;
  protected readonly formEnabled = !!WEB3FORMS_KEY;
  protected readonly status = signal<Status>('idle');
  /** Depois de enviar, o formulário some e dá lugar à confirmação animada. */
  protected readonly done = computed(() => this.status() === 'sent' || this.status() === 'limited');
  private readonly senderName = signal('');
  protected readonly sentText = computed(() => {
    const name = this.senderName();
    const text = this.t().contact.form.sentText;
    return name ? text.replace('{name}', name) : text.replace(', {name}', '');
  });
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);

  constructor() {
    if (this.isBrowser && this.isLimited()) this.status.set('limited');
  }

  /** Envia pelo Web3Forms, que repassa a mensagem para o e-mail cadastrado lá. */
  protected async send(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    if (this.status() === 'sending') return;
    if (this.isLimited()) {
      this.status.set('limited');
      return;
    }
    if (!form.reportValidity()) return;

    const data = Object.fromEntries(new FormData(form));
    // Campo invisível: só robôs o preenchem.
    if (data['botcheck']) return;

    this.status.set('sending');
    try {
      const response = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          ...data,
          access_key: WEB3FORMS_KEY,
          subject: this.t().contact.form.subject,
          from_name: 'Portfólio',
        }),
      });
      const result = (await response.json()) as { success?: boolean };
      if (!response.ok || !result.success) throw new Error('Web3Forms recusou o envio');

      this.recordSent();
      this.senderName.set(
        String(data['name'] ?? '')
          .trim()
          .split(/\s+/)[0] ?? '',
      );
      this.status.set(this.isLimited() ? 'limited' : 'sent');
      form.reset();
      this.focusAfterRender('#contact-done');
      track('contact-form-sent');
    } catch {
      this.status.set('error');
      track('contact-form-error');
    }
  }

  /** Volta ao formulário para uma nova mensagem. */
  protected again(): void {
    this.status.set('idle');
    this.focusAfterRender('#contact-name');
  }

  /** Move o foco quando o elemento aparece, para leitores de tela anunciarem a troca. */
  private focusAfterRender(selector: string): void {
    afterNextRender(() => this.host.nativeElement.querySelector<HTMLElement>(selector)?.focus(), {
      injector: this.injector,
    });
  }

  /** Envios recentes (dentro da janela) guardados neste navegador. */
  private recent(): number[] {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') as unknown;
      const now = Date.now();
      return Array.isArray(saved)
        ? saved.filter((t): t is number => typeof t === 'number' && now - t < WINDOW_MS)
        : [];
    } catch {
      return [];
    }
  }

  private isLimited(): boolean {
    return this.recent().length >= LIMIT;
  }

  private recordSent(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...this.recent(), Date.now()]));
    } catch {}
  }
}

/** Evento no Umami, se o script estiver carregado. */
function track(event: string): void {
  (globalThis as { umami?: { track(name: string): void } }).umami?.track(event);
}
