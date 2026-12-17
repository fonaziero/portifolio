import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../app.routes';
import { I18n, langFromUrl } from './i18n';

describe('langFromUrl', () => {
  it.each([
    ['/', 'pt'],
    ['', 'pt'],
    ['/#projetos', 'pt'],
    ['/en', 'en'],
    ['/en/', 'en'],
    ['/en#contato', 'en'],
    ['/en?x=1', 'en'],
    ['/english', 'pt'],
  ])('%s → %s', (url, lang) => {
    expect(langFromUrl(url)).toBe(lang);
  });
});

describe('I18n', () => {
  afterEach(() => vi.restoreAllMocks());

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
  });

  async function at(url: string) {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url);
    const i18n = TestBed.inject(I18n);
    TestBed.tick();
    return { harness, i18n };
  }

  it('usa português na raiz e inglês em /en', async () => {
    localStorage.setItem('lang', 'pt');
    const { harness, i18n } = await at('/');
    expect(i18n.lang()).toBe('pt');

    await harness.navigateByUrl('/en');
    expect(i18n.lang()).toBe('en');
    expect(i18n.t().nav.projects).toBe('Projects');
  });

  it('atualiza <html lang>, título, description e hreflang', async () => {
    await at('/en');
    const doc = TestBed.inject(DOCUMENT);

    expect(doc.documentElement.lang).toBe('en');
    expect(TestBed.inject(Title).getTitle()).toContain('Victor Fornaziero');
    expect(doc.querySelector('meta[name="description"]')?.getAttribute('content')).toMatch(
      /^Portfolio/,
    );
    expect(doc.querySelector('link[rel="canonical"]')?.getAttribute('href')).toMatch(/\/en\/$/);
    expect(doc.querySelectorAll('link[rel="alternate"][hreflang]')).toHaveLength(3);
  });

  it('leva para /en quem tem o navegador em outro idioma', async () => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('en-US');
    await at('/');
    const router = TestBed.inject(Router);
    await vi.waitFor(() => expect(router.url).toBe('/en'));
  });

  it('mantém português para navegador em português', async () => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('pt-BR');
    const { harness, i18n } = await at('/');
    await harness.fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe('/');
    expect(i18n.lang()).toBe('pt');
  });

  it('toggle navega para o outro idioma e salva a escolha', async () => {
    localStorage.setItem('lang', 'pt');
    const { i18n } = await at('/');
    const router = TestBed.inject(Router);

    i18n.toggle();
    await vi.waitFor(() => expect(router.url).toBe('/en'));
    expect(i18n.lang()).toBe('en');
    expect(localStorage.getItem('lang')).toBe('en');
  });
});
