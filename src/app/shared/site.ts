import { InjectionToken } from '@angular/core';

/** Endereço público do site (GitHub Pages). Usado em canonical, hreflang e og:image. */
export const SITE_URL = 'https://fonaziero.github.io/portifolio/';

export const LINKEDIN_URL = 'https://www.linkedin.com/in/victor-carnevale-fornaziero-9771aa151/';

/**
 * Chave pública do Web3Forms (formulário de contato). Ela só permite enviar mensagens para o
 * e-mail cadastrado no Web3Forms, que nunca aparece no site. Deixe null para esconder o formulário.
 */
export const WEB3FORMS_KEY: string | null = '74feca8e-cbab-4356-b966-e8d17f5cbf89';

/** Foto do topo, dentro de public/. Deixe null enquanto o arquivo não existir. */
export const PHOTO: string | null = 'victor.jpg';

/**
 * Endereço do Worker do terminal "victor.ai" (pasta worker/). Vazio: o campo de pergunta livre
 * some e o terminal fica só com as perguntas prontas.
 */
const ASK_ENDPOINT = 'https://victor-ai.victorcarnevale.workers.dev/';

export const ASK_URL = new InjectionToken<string>('ASK_URL', {
  providedIn: 'root',
  factory: () => ASK_ENDPOINT,
});
