import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, effect, inject, signal } from '@angular/core';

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
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  readonly paused = signal(this.load());

  constructor() {
    effect(() => {
      const paused = this.paused();
      if (!this.isBrowser) return;
      try {
        localStorage.setItem(STORAGE_KEY, paused ? '1' : '0');
      } catch {}
    });
  }

  toggle(): void {
    this.paused.update((p) => !p);
  }

  private load(): boolean {
    if (!this.isBrowser) return false;
    try {
      return localStorage.getItem(STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  }
}
