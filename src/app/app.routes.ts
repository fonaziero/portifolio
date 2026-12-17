import { Routes } from '@angular/router';

/**
 * As rotas só definem o idioma (lido pelo serviço I18n); o conteúdo é sempre a mesma
 * página única, renderizada pelo App. Sem componentes, trocar de idioma não recria a tela.
 */
export const routes: Routes = [
  { path: '', pathMatch: 'full', children: [] },
  { path: 'en', children: [] },
  { path: '**', redirectTo: '' },
];
