import { Injectable, effect, signal } from '@angular/core';

/** Respeita a preferência do sistema por menos movimento. */
export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );
}

const STORAGE_KEY = 'motion-paused';

/** Botão "pausar animações" (WCAG 2.2.2): congela todas as animações CSS da página. */
@Injectable({ providedIn: 'root' })
export class Motion {
  readonly paused = signal(this.load());

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(STORAGE_KEY, this.paused() ? '1' : '0');
      } catch {}
    });
  }

  toggle(): void {
    this.paused.update((p) => !p);
  }

  private load(): boolean {
    try {
      return localStorage.getItem(STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  }
}
