import { DOCUMENT, Injectable, computed, effect, inject, signal } from '@angular/core';
import { CONTENT, Lang } from '../data/content';

const STORAGE_KEY = 'lang';

/** Idioma da página: lê do localStorage ou do navegador e mantém <html>, título e meta em sincronia. */
@Injectable({ providedIn: 'root' })
export class I18n {
  private readonly document = inject(DOCUMENT);

  readonly lang = signal<Lang>(this.initial());
  readonly t = computed(() => CONTENT[this.lang()]);

  constructor() {
    effect(() => {
      const lang = this.lang();
      const t = this.t();
      const doc = this.document;
      doc.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
      doc.title = t.meta.title;
      doc.querySelector('meta[name="description"]')?.setAttribute('content', t.meta.description);
      doc
        .querySelector('meta[property="og:description"]')
        ?.setAttribute('content', t.meta.ogDescription);
      try {
        localStorage.setItem(STORAGE_KEY, lang);
      } catch {}
    });
  }

  toggle(): void {
    this.lang.update((l) => (l === 'pt' ? 'en' : 'pt'));
  }

  /** Prioridade: ?lang= na URL, depois a última escolha salva, depois o idioma do navegador. */
  private initial(): Lang {
    const param = new URLSearchParams(this.document.defaultView?.location.search ?? '').get('lang');
    if (param === 'pt' || param === 'en') return param;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'pt' || saved === 'en') return saved;
    } catch {}
    const nav = typeof navigator !== 'undefined' ? navigator.language : 'pt';
    return nav.toLowerCase().startsWith('pt') ? 'pt' : 'en';
  }
}
