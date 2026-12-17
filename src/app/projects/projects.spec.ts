import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../app.routes';
import { CONTENT } from '../data/content';
import { Projects } from './projects';

describe('Projects', () => {
  beforeEach(() => localStorage.setItem('lang', 'pt'));

  async function render() {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    await RouterTestingHarness.create('/');
    const fixture = TestBed.createComponent(Projects);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  describe('cartão do victor.ai', () => {
    const ai = CONTENT.pt.projects.ai;

    it('mostra o fluxo do RAG como uma lista com rótulo', async () => {
      const card = (await render()).querySelector('.ai')!;
      const flow = card.querySelector('ol.flow')!;
      expect(flow.getAttribute('aria-label')).toBe(ai.flow);
      expect(flow.querySelectorAll('li')).toHaveLength(ai.steps.length);
    });

    it('mostra os números com rótulo e valor', async () => {
      const card = (await render()).querySelector('.ai')!;
      const stats = [...card.querySelectorAll('.stat')].map((s) => [
        s.querySelector('dt')!.textContent!.trim(),
        s.querySelector('dd')!.textContent!.trim(),
      ]);
      expect(stats).toEqual(ai.stats.map((s) => [s.label, s.value]));
    });

    it('leva ao código do Worker no GitHub', async () => {
      const link = (await render()).querySelector<HTMLAnchorElement>('.ai .repo-link')!;
      expect(link.href).toBe('https://github.com/fonaziero/portifolio/tree/main/worker');
    });
  });
});
