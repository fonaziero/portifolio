import { DOCUMENT, Location, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, computed, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Meta, Title } from '@angular/platform-browser';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';
import { CONTENT, Lang } from '../data/content';
import { SITE_URL } from './site';

const STORAGE_KEY = 'lang';

/** Caminho de cada idioma: a versão em português fica na raiz. */
const PATHS: Record<Lang, string> = { pt: '/', en: '/en' };

export function langFromUrl(url: string): Lang {
  const path = url.split(/[?#]/)[0].replace(/\/+$/, '');
  return path === '/en' || path.startsWith('/en/') ? 'en' : 'pt';
}

/**
 * Idioma da página. A URL é a fonte da verdade (`/` em português, `/en` em inglês),
 * o que permite pré-renderizar as duas versões. Mantém <html lang>, título, metas e
 * links de idioma (hreflang) em sincronia.
 */
@Injectable({ providedIn: 'root' })
export class I18n {
  private readonly document = inject(DOCUMENT);
  private readonly router = inject(Router);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly location = inject(Location);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly lang = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map((e) => langFromUrl(e.urlAfterRedirects)),
    ),
    { initialValue: langFromUrl(this.location.path()) },
  );
  readonly t = computed(() => CONTENT[this.lang()]);

  constructor() {
    effect(() => this.updateHead(this.lang()));
    if (this.isBrowser) this.redirectToPreferred();
  }

  toggle(): void {
    const next: Lang = this.lang() === 'pt' ? 'en' : 'pt';
    this.save(next);
    this.router.navigateByUrl(PATHS[next]);
  }

  /**
   * Na raiz, leva para `/en` quem pediu inglês: `?lang=en`, escolha salva ou navegador
   * em outro idioma. Links diretos para `/en` são sempre respeitados.
   */
  private redirectToPreferred(): void {
    const current = langFromUrl(this.location.path());
    const param = new URLSearchParams(this.document.location.search).get('lang');
    let wanted: Lang | null = param === 'pt' || param === 'en' ? param : null;
    if (wanted) this.save(wanted);
    else if (current === 'pt') wanted = this.load() ?? (this.browserLang() === 'pt' ? null : 'en');
    if (wanted && wanted !== current)
      this.router.navigateByUrl(PATHS[wanted], { replaceUrl: true });
  }

  private updateHead(lang: Lang): void {
    const t = CONTENT[lang];
    const url = SITE_URL + (lang === 'en' ? 'en/' : '');

    this.document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
    this.title.setTitle(t.meta.title);
    for (const [attr, key, content] of [
      ['name', 'description', t.meta.description],
      ['property', 'og:type', 'website'],
      ['property', 'og:title', t.meta.title],
      ['property', 'og:description', t.meta.ogDescription],
      ['property', 'og:url', url],
      ['property', 'og:image', SITE_URL + 'og.png'],
      ['property', 'og:image:width', '1200'],
      ['property', 'og:image:height', '630'],
      ['property', 'og:locale', lang === 'pt' ? 'pt_BR' : 'en_US'],
      ['name', 'twitter:card', 'summary_large_image'],
    ]) {
      this.meta.updateTag({ [attr]: key, content });
    }

    const head = this.document.head;
    head.querySelectorAll('link[data-i18n]').forEach((el) => el.remove());
    const links: [string, string, string?][] = [
      ['canonical', url],
      ['alternate', SITE_URL, 'pt-BR'],
      ['alternate', SITE_URL + 'en/', 'en'],
      ['alternate', SITE_URL, 'x-default'],
    ];
    for (const [rel, href, hreflang] of links) {
      const link = this.document.createElement('link');
      link.setAttribute('rel', rel);
      link.setAttribute('href', href);
      if (hreflang) link.setAttribute('hreflang', hreflang);
      link.setAttribute('data-i18n', '');
      head.appendChild(link);
    }
  }

  private browserLang(): Lang {
    return navigator.language.toLowerCase().startsWith('pt') ? 'pt' : 'en';
  }

  private load(): Lang | null {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved === 'pt' || saved === 'en' ? saved : null;
    } catch {
      return null;
    }
  }

  private save(lang: Lang): void {
    if (!this.isBrowser) return;
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {}
  }
}
