import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../app.routes';
import { Header } from './header';

describe('Header', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('lang', 'pt');
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
  });

  it('tem link de pular para o conteúdo e menu com nome', async () => {
    await RouterTestingHarness.create('/');
    const fixture = TestBed.createComponent(Header);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('.skip-link')?.getAttribute('href')).toBe('#conteudo');
    expect(el.querySelector('nav')?.getAttribute('aria-label')).toBe('Principal');
  });

  it('o botão PT/EN leva para a versão em inglês', async () => {
    await RouterTestingHarness.create('/');
    const fixture = TestBed.createComponent(Header);
    fixture.detectChanges();
    const button = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
      '.lang-toggle',
    )!;

    expect(button.textContent).toContain('Switch to English');
    button.click();

    const router = TestBed.inject(Router);
    await vi.waitFor(() => expect(router.url).toBe('/en'));
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('nav a[href="#projetos"]').textContent).toContain(
      'Projects',
    );
  });

  describe('menu do celular', () => {
    async function render() {
      await RouterTestingHarness.create('/');
      const fixture = TestBed.createComponent(Header);
      fixture.detectChanges();
      const el = fixture.nativeElement as HTMLElement;
      const toggle = el.querySelector<HTMLButtonElement>('.menu-toggle')!;
      const panel = el.querySelector('#nav-links')!;
      const click = async (target: HTMLElement) => {
        target.click();
        await fixture.whenStable();
      };
      return { fixture, el, toggle, panel, click };
    }

    it('começa fechado e diz o que controla', async () => {
      const { toggle, panel } = await render();
      expect(toggle.getAttribute('aria-label')).toBe('Menu de seções');
      expect(toggle.getAttribute('aria-controls')).toBe('nav-links');
      expect(toggle.getAttribute('aria-expanded')).toBe('false');
      expect(panel.classList).not.toContain('open');
    });

    it('abre e fecha pelo botão', async () => {
      const { toggle, panel, click } = await render();
      await click(toggle);
      expect(toggle.getAttribute('aria-expanded')).toBe('true');
      expect(panel.classList).toContain('open');
      await click(toggle);
      expect(toggle.getAttribute('aria-expanded')).toBe('false');
    });

    it('fecha ao escolher uma seção', async () => {
      const { toggle, panel, click } = await render();
      await click(toggle);
      await click(panel.querySelector<HTMLAnchorElement>('a[href="#stack"]')!);
      expect(panel.classList).not.toContain('open');
    });

    it('fecha com Esc', async () => {
      const { fixture, toggle, panel, click } = await render();
      await click(toggle);
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      await fixture.whenStable();
      expect(panel.classList).not.toContain('open');
    });
  });
});
