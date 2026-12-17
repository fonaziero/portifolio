import { TestBed } from '@angular/core/testing';
import { Motion } from './motion';

describe('Motion', () => {
  beforeEach(() => localStorage.clear());

  it('começa com as animações rodando', () => {
    expect(TestBed.inject(Motion).paused()).toBe(false);
  });

  it('pausa, retoma e lembra a escolha', () => {
    const motion = TestBed.inject(Motion);

    motion.toggle();
    TestBed.tick();
    expect(motion.paused()).toBe(true);
    expect(localStorage.getItem('motion-paused')).toBe('1');

    motion.toggle();
    TestBed.tick();
    expect(motion.paused()).toBe(false);
    expect(localStorage.getItem('motion-paused')).toBe('0');
  });

  it('restaura a pausa salva', () => {
    localStorage.setItem('motion-paused', '1');
    expect(TestBed.inject(Motion).paused()).toBe(true);
  });
});
