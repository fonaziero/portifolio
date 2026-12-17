import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../app.routes';
import { CONTENT } from '../data/content';
import { Motion } from '../shared/motion';
import { ASK_URL } from '../shared/site';
import { Hero } from './hero';

describe('Hero', () => {
  // O jsdom finge um navegador em inglês; fixa português para não ser redirecionado a /en.
  beforeEach(() => localStorage.setItem('lang', 'pt'));

  afterEach(() => vi.restoreAllMocks());

  async function render(askUrl = '') {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), { provide: ASK_URL, useValue: askUrl }],
    });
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

  describe('pergunta livre (RAG)', () => {
    const URL = 'https://victor-ai.example.workers.dev/';

    function mockAsk(status: number, body: unknown) {
      return vi
        .spyOn(globalThis, 'fetch')
        .mockImplementation(async () => new Response(JSON.stringify(body), { status }));
    }

    async function askQuestion(question: string, status: number, body: unknown) {
      const fetch = mockAsk(status, body);
      const { fixture, el } = await render(URL);
      el.querySelector<HTMLInputElement>('#ask-input')!.value = question;
      el.querySelector('form.ask')!.dispatchEvent(new Event('submit', { cancelable: true }));
      await vi.waitFor(() => expect(el.querySelector('.thinking')).toBeNull());
      await fixture.whenStable();
      return { fetch, fixture, el };
    }

    it('fica escondida enquanto o Worker não está configurado', async () => {
      const { el } = await render();
      expect(el.querySelector('form.ask')).toBeNull();
    });

    it('envia a pergunta e mostra a resposta com as fontes', async () => {
      const { fetch, el } = await askQuestion('  onde você trabalhou? ', 200, {
        answer: 'Trabalhei na Nimber, Capgemini e Cognizant.',
        sources: [
          { id: 'nimber', title: 'Nimber' },
          { id: 'capgemini', title: 'Capgemini · Bradesco Pix' },
        ],
      });

      const [url, init] = fetch.mock.calls[0] as [string, RequestInit];
      expect(url).toBe(URL);
      expect(JSON.parse(init.body as string)).toEqual({
        question: 'onde você trabalhou?',
        lang: 'pt',
      });
      expect(el.querySelector('.prompt-question')?.textContent).toContain('onde você trabalhou?');
      const live = el.querySelector('[aria-live]')!.textContent!;
      expect(live).toContain('Trabalhei na Nimber, Capgemini e Cognizant.');
      expect(live).toContain('fontes: Nimber, Capgemini · Bradesco Pix');
      expect([...el.querySelectorAll('.source')].map((s) => s.textContent)).toEqual([
        'Nimber',
        'Capgemini · Bradesco Pix',
      ]);
      // Nenhuma pergunta pronta fica marcada.
      expect(el.querySelectorAll('.chip[aria-pressed="true"]')).toHaveLength(0);
    });

    it('avisa quando o limite de perguntas estoura', async () => {
      const { el } = await askQuestion('oi?', 429, { error: 'limited' });
      expect(el.querySelector('[aria-live]')!.textContent).toContain('Muitas perguntas');
    });

    it('mostra uma mensagem amigável se o Worker falhar', async () => {
      const { el } = await askQuestion('oi?', 502, { error: 'failed' });
      expect(el.querySelector('[aria-live]')!.textContent).toContain('Não consegui responder');
    });

    it('volta para as perguntas prontas ao clicar numa sugestão', async () => {
      const { fixture, el } = await askQuestion('oi?', 200, { answer: 'Olá!', sources: [] });
      el.querySelectorAll<HTMLButtonElement>('.chip')[1].click();
      await fixture.whenStable();

      expect(el.querySelector('[aria-live]')!.textContent!.trim()).toBe(questions[1].answer);
      expect(el.querySelectorAll('.chip')[1].getAttribute('aria-pressed')).toBe('true');
    });

    it('mostra as sugestões de continuação e pergunta ao clicar numa delas', async () => {
      const { fetch, fixture, el } = await askQuestion('o que fez na Nimber?', 200, {
        answer: 'Construí o BERD.',
        sources: [],
        followUps: ['e o roadmap?', 'que stack usou?', 'uma a mais'],
      });
      const group = el.querySelector('.follow-ups')!;
      expect(group.getAttribute('role')).toBe('group');
      expect(group.getAttribute('aria-label')).toBe('Continuar a conversa');
      const buttons = [...group.querySelectorAll<HTMLButtonElement>('.follow-up')];
      expect(buttons.map((b) => b.textContent!.replace('↳', '').trim())).toEqual([
        'e o roadmap?',
        'que stack usou?',
      ]);

      buttons[0].click();
      await vi.waitFor(() => expect(fetch).toHaveBeenCalledTimes(2));
      const [, init] = fetch.mock.calls[1] as [string, RequestInit];
      expect(JSON.parse(init.body as string).question).toBe('e o roadmap?');
      await vi.waitFor(() => expect(el.querySelector('.thinking')).toBeNull());
      await fixture.whenStable();
      expect(el.querySelector('.prompt-question')?.textContent).toContain('e o roadmap?');
    });

    it('não mostra sugestões de continuação nas perguntas prontas', async () => {
      const { el } = await render(URL);
      expect(el.querySelector('.follow-ups')).toBeNull();
    });

    it('avisa que as perguntas ficam salvas sem identificar o visitante', async () => {
      const { el } = await render(URL);
      expect(el.querySelector('.ask-privacy')?.textContent).toContain('sem identificar você');
    });

    describe('robô espiando o terminal', () => {
      const moodOf = (el: HTMLElement) =>
        el.querySelector('app-peek-bot')!.getAttribute('data-mood');

      it('fica bravo quando o Worker classifica a pergunta como ofensiva', async () => {
        const { el } = await askQuestion('pergunta feia', 200, {
          answer: 'Vamos manter o respeito.',
          sources: [],
          mood: 'angry',
        });
        expect(moodOf(el)).toBe('angry');
      });

      it('fica confuso quando o Worker falha', async () => {
        const { el } = await askQuestion('oi?', 502, { error: 'failed' });
        expect(moodOf(el)).toBe('confused');
      });

      it('ignora humores desconhecidos e fica feliz', async () => {
        const { el } = await askQuestion('oi?', 200, { answer: 'Oi!', mood: 'explodir' });
        expect(moodOf(el)).toBe('happy');
      });

      it('olha para o campo enquanto o visitante digita', async () => {
        const { fixture, el } = await render(URL);
        el.querySelector<HTMLInputElement>('#ask-input')!.dispatchEvent(new Event('focus'));
        await fixture.whenStable();
        expect(moodOf(el)).toBe('watching');

        el.querySelector<HTMLInputElement>('#ask-input')!.dispatchEvent(new Event('blur'));
        await fixture.whenStable();
        expect(moodOf(el)).toBe('idle');
      });

      it('volta ao normal alguns segundos depois de reagir', async () => {
        const { fixture, el } = await render();
        // Só o setTimeout é falso, e só depois de renderizar: o Angular segue com os timers reais.
        vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
        try {
          el.querySelectorAll<HTMLButtonElement>('.chip')[1].click();
          fixture.detectChanges();
          expect(moodOf(el)).toBe('happy');

          vi.advanceTimersByTime(6000);
          fixture.detectChanges();
          expect(moodOf(el)).toBe('idle');
        } finally {
          vi.useRealTimers();
        }
      });

      it('fica escondido de leitores de tela', async () => {
        const { el } = await render();
        expect(el.querySelector('app-peek-bot')!.getAttribute('aria-hidden')).toBe('true');
      });
    });

    describe('foco ao abrir a página', () => {
      const desktop = () =>
        vi.stubGlobal('matchMedia', (query: string) => ({ matches: true, media: query }));
      afterEach(() => vi.unstubAllGlobals());

      it('já deixa o cursor no campo de pergunta, com o robô olhando', async () => {
        desktop();
        const { fixture, el } = await render(URL);
        await fixture.whenStable();
        expect(document.activeElement?.id).toBe('ask-input');
        expect(el.querySelector('app-peek-bot')!.getAttribute('data-mood')).toBe('watching');
      });

      it('não foca no celular, para não abrir o teclado por cima da página', async () => {
        vi.stubGlobal('matchMedia', (query: string) => ({ matches: false, media: query }));
        const { fixture } = await render(URL);
        await fixture.whenStable();
        expect(document.activeElement?.id).not.toBe('ask-input');
      });

      it('não foca quando o visitante chega por um link para outra seção', async () => {
        desktop();
        history.replaceState(null, '', '#projetos');
        try {
          const { fixture } = await render(URL);
          await fixture.whenStable();
          expect(document.activeElement?.id).not.toBe('ask-input');
        } finally {
          history.replaceState(null, '', location.pathname);
        }
      });
    });

    it('ignora perguntas vazias', async () => {
      const fetch = mockAsk(200, {});
      const { el } = await render(URL);
      el.querySelector('form.ask')!.dispatchEvent(new Event('submit', { cancelable: true }));
      expect(fetch).not.toHaveBeenCalled();
    });
  });
});
