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
});
