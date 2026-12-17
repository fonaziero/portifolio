import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';

export const SEASONS = ['carnaval', 'pascoa', 'junina', 'halloween', 'natal', 'ano-novo'] as const;
export type SeasonId = (typeof SEASONS)[number];

/** Domingo de Páscoa (algoritmo anônimo gregoriano). Carnaval e Páscoa mudam de data todo ano. */
export function easter(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

/**
 * A data comemorativa de um dia, se houver:
 * - Carnaval: dos 10 dias antes da terça de Carnaval até a Quarta-feira de Cinzas;
 * - Páscoa: do Domingo de Ramos até o Domingo de Páscoa;
 * - Festa Junina: junho inteiro;
 * - Halloween: de 20 a 31 de outubro;
 * - Natal: de 1º a 25 de dezembro;
 * - Ano-Novo: de 26 de dezembro a 6 de janeiro.
 */
export function seasonFor(date: Date): SeasonId | null {
  const day = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const month = day.getMonth() + 1;
  const d = day.getDate();

  if ((month === 12 && d >= 26) || (month === 1 && d <= 6)) return 'ano-novo';
  if (month === 12) return 'natal';
  if (month === 10 && d >= 20) return 'halloween';
  if (month === 6) return 'junina';

  const sunday = easter(day.getFullYear());
  const tuesday = addDays(sunday, -47);
  if (day >= addDays(tuesday, -10) && day <= addDays(tuesday, 1)) return 'carnaval';
  if (day >= addDays(sunday, -7) && day <= sunday) return 'pascoa';
  return null;
}

/** `?tema=natal` (ou `?season=`) força um tema, para testar; `?tema=off` desliga. */
export function seasonFromUrl(search: string): SeasonId | 'off' | null {
  const params = new URLSearchParams(search);
  const value = params.get('tema') ?? params.get('season');
  if (value === 'off') return 'off';
  return (SEASONS as readonly string[]).includes(value ?? '') ? (value as SeasonId) : null;
}

/**
 * Tema da data comemorativa. Começa vazio e só é definido no navegador, depois da primeira
 * renderização: a página pré-renderizada é a mesma o ano todo, e a data que vale é a de quem visita.
 */
@Injectable({ providedIn: 'root' })
export class Season {
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  readonly current = signal<SeasonId | null>(null);

  detect(now = new Date()): void {
    if (!this.isBrowser) return;
    const forced = seasonFromUrl(this.document.location.search);
    const season = forced === 'off' ? null : (forced ?? seasonFor(now));
    this.current.set(season);
    // Algumas datas trocam a cor de destaque (ver styles.css).
    if (season) this.document.documentElement.dataset['season'] = season;
    else delete this.document.documentElement.dataset['season'];
  }
}
