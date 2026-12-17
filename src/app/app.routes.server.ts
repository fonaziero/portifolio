import { RenderMode, ServerRoute } from '@angular/ssr';

/** Gera HTML estático de cada rota no build (GitHub Pages não roda servidor). */
export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Prerender },
  { path: 'en', renderMode: RenderMode.Prerender },
  { path: '**', renderMode: RenderMode.Client },
];
