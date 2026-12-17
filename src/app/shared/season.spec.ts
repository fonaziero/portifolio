import { easter, seasonFor, seasonFromUrl } from './season';

const day = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
};

describe('season', () => {
  it('calcula a Páscoa', () => {
    expect(easter(2026).toDateString()).toBe(day('2026-04-05').toDateString());
    expect(easter(2027).toDateString()).toBe(day('2027-03-28').toDateString());
    expect(easter(2028).toDateString()).toBe(day('2028-04-16').toDateString());
  });

  it.each([
    ['2026-12-01', 'natal'],
    ['2026-12-25', 'natal'],
    ['2026-12-26', 'ano-novo'],
    ['2027-01-06', 'ano-novo'],
    ['2027-01-07', null],
    ['2027-01-30', 'carnaval'], // 10 dias antes da terça (9/2)
    ['2027-02-09', 'carnaval'],
    ['2027-02-10', 'carnaval'], // Quarta-feira de Cinzas
    ['2027-02-11', null],
    ['2027-03-21', 'pascoa'], // Domingo de Ramos
    ['2027-03-28', 'pascoa'],
    ['2027-03-29', null],
    ['2026-06-01', 'junina'],
    ['2026-06-30', 'junina'],
    ['2026-07-01', null],
    ['2026-10-19', null],
    ['2026-10-20', 'halloween'],
    ['2026-10-31', 'halloween'],
    ['2026-11-01', null],
  ])('%s → %s', (iso, expected) => {
    expect(seasonFor(day(iso))).toBe(expected);
  });

  it('lê o tema forçado pela URL', () => {
    expect(seasonFromUrl('?tema=halloween')).toBe('halloween');
    expect(seasonFromUrl('?season=natal&lang=en')).toBe('natal');
    expect(seasonFromUrl('?tema=off')).toBe('off');
    expect(seasonFromUrl('?tema=xyz')).toBeNull();
    expect(seasonFromUrl('')).toBeNull();
  });
});
