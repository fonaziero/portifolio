import { TestBed } from '@angular/core/testing';
import { Motion } from '../../shared/motion';
import {
  PeekBot,
  SIGN_EVERY_MS,
  SIGN_FIRST_MS,
  SIGN_SHOW_MS,
  TICKLE_MS,
  type BotMood,
} from './peek-bot';

describe('PeekBot', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
  });
  afterEach(() => vi.useRealTimers());

  async function render(sign = 'pergunte aqui') {
    const fixture = TestBed.createComponent(PeekBot);
    fixture.componentRef.setInput('sign', sign);
    fixture.detectChanges();
    await fixture.whenStable(); // roda o afterNextRender, que agenda a placa
    const host = fixture.nativeElement as HTMLElement;
    const advance = async (ms: number) => {
      vi.advanceTimersByTime(ms);
      fixture.detectChanges();
      await fixture.whenStable();
    };
    const setMood = async (mood: BotMood) => {
      fixture.componentRef.setInput('mood', mood);
      fixture.detectChanges();
      await fixture.whenStable();
    };
    const click = async (times: number, gapMs = 200) => {
      for (let i = 0; i < times; i++) {
        host.querySelector<SVGElement>('.head')!.dispatchEvent(new MouseEvent('click'));
        vi.advanceTimersByTime(gapMs);
      }
      fixture.detectChanges();
      await fixture.whenStable();
    };
    const mood = () => host.getAttribute('data-mood');
    return { host, advance, setMood, click, mood, isUp: () => host.classList.contains('sign-up') };
  }

  it('levanta a placa de tempos em tempos e abaixa depois', async () => {
    const { host, advance, isUp } = await render();
    expect(host.querySelector('.sign-board')?.textContent).toBe('pergunte aqui');
    expect(isUp()).toBe(false);

    await advance(SIGN_FIRST_MS);
    expect(isUp()).toBe(true);

    await advance(SIGN_SHOW_MS);
    expect(isUp()).toBe(false);

    await advance(SIGN_EVERY_MS);
    expect(isUp()).toBe(true);
  });

  it('abaixa a placa na hora quando reage a uma pergunta', async () => {
    const { advance, setMood, isUp } = await render();
    await advance(SIGN_FIRST_MS);
    expect(isUp()).toBe(true);

    await setMood('angry');
    expect(isUp()).toBe(false);
  });

  it('não levanta a placa com as animações pausadas', async () => {
    TestBed.inject(Motion).paused.set(true);
    const { advance, isUp } = await render();
    await advance(SIGN_FIRST_MS + SIGN_EVERY_MS);
    expect(isUp()).toBe(false);
  });

  it('sem texto, nunca levanta a placa', async () => {
    const { advance, isUp } = await render('');
    await advance(SIGN_FIRST_MS);
    expect(isUp()).toBe(false);
  });

  describe('segredo: cócegas', () => {
    it('três cliques rápidos na cabeça fazem cócegas (>.<) e passa sozinho', async () => {
      const umami = { track: vi.fn() };
      vi.stubGlobal('umami', umami);
      try {
        const { click, advance, mood, host } = await render();
        await click(3);
        expect(mood()).toBe('tickled');
        expect(host.querySelector('.bubble')?.textContent).toBe('hehe');
        expect(umami.track).toHaveBeenCalledWith('bot-tickled', undefined);

        await advance(TICKLE_MS);
        expect(mood()).toBe('idle');
      } finally {
        vi.unstubAllGlobals();
      }
    });

    it('dois cliques não bastam', async () => {
      const { click, mood } = await render();
      await click(2);
      expect(mood()).toBe('idle');
    });

    it('cliques devagar não contam', async () => {
      const { click, mood } = await render();
      await click(3, 900);
      expect(mood()).toBe('idle');
    });

    it('as cócegas ganham de outra reação e abaixam a placa', async () => {
      const { click, advance, setMood, mood, isUp } = await render();
      await advance(SIGN_FIRST_MS);
      expect(isUp()).toBe(true);
      await setMood('confused');
      await click(3);
      expect(mood()).toBe('tickled');
      expect(isUp()).toBe(false);
    });
  });
});
