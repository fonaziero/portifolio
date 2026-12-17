import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../app.routes';
import { CONTENT } from '../data/content';
import { Motion } from '../shared/motion';
import { Hero } from './hero';

describe('Hero', () => {
  // O jsdom finge um navegador em inglês; fixa português para não ser redirecionado a /en.
  beforeEach(() => localStorage.setItem('lang', 'pt'));

  async function render() {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    await RouterTestingHarness.create('/');
    // Sem animação, a resposta aparece inteira na hora.
    TestBed.inject(Motion).paused.set(true);
    const fixture = TestBed.createComponent(Hero);
    fixture.detectChanges();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  const questions = CONTENT.pt.hero.questions;

  it('mostra uma sugestão para cada pergunta, com a primeira selecionada', async () => {
    const chips = (await render()).el.querySelectorAll<HTMLButtonElement>('.chip');

    expect([...chips].map((c) => c.textContent?.trim())).toEqual(questions.map((q) => q.label));
    expect(chips[0].getAttribute('aria-pressed')).toBe('true');
  });

  it('troca a pergunta e a resposta ao clicar numa sugestão', async () => {
    const { fixture, el } = await render();
    el.querySelectorAll<HTMLButtonElement>('.chip')[2].click();
    await fixture.whenStable();

    expect(el.querySelector('.prompt-question')?.textContent).toContain(questions[2].question);
    expect(el.querySelector('[aria-live]')?.textContent?.trim()).toBe(questions[2].answer);
    expect(el.querySelectorAll('.chip')[2].getAttribute('aria-pressed')).toBe('true');
  });

  it('entrega a resposta inteira ao leitor de tela, não letra a letra', async () => {
    const { el } = await render();
    const live = el.querySelector('[aria-live="polite"]');
    const typed = el.querySelector('.answer');

    expect(live?.textContent?.trim()).toBe(questions[0].answer);
    expect(typed?.getAttribute('aria-hidden')).toBe('true');
  });
});
