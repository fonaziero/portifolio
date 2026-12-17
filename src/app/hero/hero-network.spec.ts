import { TestBed } from '@angular/core/testing';
import { Motion } from '../shared/motion';
import { HeroNetwork } from './hero-network';

describe('HeroNetwork', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
    // Sem sorteio: um sinal a cada 775 ms (450 + 0,5 × 650) e sempre o mesmo caminho.
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  async function render() {
    const fixture = TestBed.createComponent(HeroNetwork);
    fixture.detectChanges();
    await fixture.whenStable(); // roda o afterNextRender, que começa a gerar sinais
    const el = fixture.nativeElement as HTMLElement;
    const advance = async (ms: number) => {
      vi.advanceTimersByTime(ms);
      fixture.detectChanges();
      await fixture.whenStable();
    };
    return { el, advance };
  }

  it('gera sinais sem parar, um fio aceso por coluna atravessada', async () => {
    const { el, advance } = await render();
    expect(el.querySelectorAll('.spark')).toHaveLength(0);

    await advance(1200);
    const first = el.querySelectorAll('.spark').length;
    expect(first).toBe(8); // um sinal; 9 colunas → 8 fios

    await advance(3000);
    expect(el.querySelectorAll('.spark').length).toBeGreaterThan(first);
  });

  it('acende os fios em sequência (cada um começa depois do anterior)', async () => {
    const { el, advance } = await render();
    await advance(1200);
    const delays = [...el.querySelectorAll<SVGLineElement>('.spark')]
      .slice(0, 8)
      .map((s) => parseFloat(s.style.animationDelay));
    expect(delays).toEqual([...delays].sort((a, b) => a - b));
    expect(new Set(delays).size).toBe(8);
  });

  it('não acumula: o sinal sai quando o último nó termina de piscar', async () => {
    const { el, advance } = await render();
    await advance(1200);
    const hits = el.querySelectorAll('.hit');
    hits[hits.length - 1].dispatchEvent(new Event('animationend'));
    await advance(0);
    expect(el.querySelectorAll('.spark')).toHaveLength(0);
  });

  it('não gera sinais com as animações pausadas', async () => {
    TestBed.inject(Motion).paused.set(true);
    const { el, advance } = await render();
    await advance(5000);
    expect(el.querySelectorAll('.spark')).toHaveLength(0);
  });
});
