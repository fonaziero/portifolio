import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Season } from '../shared/season';
import { EasterNest } from './easter-nest';
import { SeasonGarland } from './season-garland';
import { SeasonSky } from './season-sky';

describe('decoração das datas comemorativas', () => {
  afterEach(() => delete document.documentElement.dataset['season']);

  function render(component: Type<unknown>, date: string) {
    const [y, m, d] = date.split('-').map(Number);
    TestBed.inject(Season).detect(new Date(y, m - 1, d, 12));
    const fixture = TestBed.createComponent(component);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('fora das datas não mostra nada e não troca a cor', () => {
    expect(render(SeasonSky, '2026-09-10').querySelector('.sky')).toBeNull();
    expect(render(SeasonGarland, '2026-09-10').querySelector('.garland')).toBeNull();
    expect(document.documentElement.dataset['season']).toBeUndefined();
  });

  it('no Natal neva e aparecem as luzinhas', () => {
    expect(render(SeasonSky, '2026-12-17').querySelector('.sky')?.getAttribute('data-kind')).toBe(
      'snow',
    );
    expect(
      render(SeasonGarland, '2026-12-17').querySelector('.garland')?.getAttribute('data-kind'),
    ).toBe('lights');
    expect(document.documentElement.dataset['season']).toBe('natal');
  });

  it('no Halloween voam morcegos', () => {
    const host = render(SeasonSky, '2026-10-31');
    expect(host.querySelectorAll('.p svg').length).toBeGreaterThan(0);
  });

  it('no Ano-Novo estouram fogos, cada um com suas faíscas', () => {
    const host = render(SeasonSky, '2026-12-31');
    expect(host.querySelector('.sky')?.getAttribute('data-kind')).toBe('firework');
    expect(host.querySelectorAll('.p').length).toBe(7);
    expect(host.querySelectorAll('.p:first-child .spark').length).toBe(12);
  });

  it('na Páscoa caem ovos', () => {
    const host = render(SeasonSky, '2027-03-28');
    expect(host.querySelector('.sky')?.getAttribute('data-kind')).toBe('egg');
  });

  it('o mato com ovos só aparece na Páscoa', () => {
    expect(render(EasterNest, '2027-03-28').querySelector('svg')).not.toBeNull();
    expect(render(EasterNest, '2026-12-17').querySelector('svg')).toBeNull();
  });

  it('na Festa Junina tem bandeirinhas e nada caindo', () => {
    expect(render(SeasonSky, '2026-06-24').querySelector('.sky')).toBeNull();
    expect(
      render(SeasonGarland, '2026-06-24').querySelector('.garland')?.getAttribute('data-kind'),
    ).toBe('flags');
  });

  it('é só enfeite: escondido de leitores de tela', () => {
    expect(render(SeasonSky, '2026-12-17').getAttribute('aria-hidden')).toBe('true');
    expect(render(SeasonGarland, '2026-12-17').getAttribute('aria-hidden')).toBe('true');
  });
});
