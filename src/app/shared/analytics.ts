/**
 * Métricas do site. Preencha os IDs abaixo; enquanto estiverem vazios, nada é carregado.
 *
 * - Umami (https://cloud.umami.is): visitantes, país/cidade e cliques. Os cliques são
 *   registrados pelos atributos `data-umami-event` nos templates.
 * - Microsoft Clarity (https://clarity.microsoft.com): mapa de calor e gravação de sessões.
 */
const UMAMI_WEBSITE_ID = 'bdc423c8-01de-4a61-9715-e2a649fc4714';
const CLARITY_PROJECT_ID = 'zu9qxcsc81';

/** Não conta as visitas do próprio desenvolvimento local. */
function isLocal(): boolean {
  return ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
}

export function loadAnalytics(): void {
  if (typeof window === 'undefined' || isLocal()) return;

  if (UMAMI_WEBSITE_ID) {
    const s = document.createElement('script');
    s.defer = true;
    s.src = 'https://cloud.umami.is/script.js';
    s.dataset['websiteId'] = UMAMI_WEBSITE_ID;
    document.head.appendChild(s);
  }

  if (CLARITY_PROJECT_ID) {
    const w = window as unknown as { clarity?: { (...args: unknown[]): void; q?: unknown[][] } };
    w.clarity ??= Object.assign((...args: unknown[]) => (w.clarity!.q ??= []).push(args), {});
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.clarity.ms/tag/${CLARITY_PROJECT_ID}`;
    document.head.appendChild(s);
  }
}

/** Registra um evento no Umami, se o script estiver carregado. */
export function track(event: string, data?: Record<string, string | number>): void {
  (
    globalThis as { umami?: { track(name: string, data?: Record<string, string | number>): void } }
  ).umami?.track(event, data);
}
