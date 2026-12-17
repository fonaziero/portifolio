export interface Question {
  label: string;
  question: string;
  answer: string;
}

export const QUESTIONS: Question[] = [
  {
    label: 'quem é você?',
    question: 'quem é você?',
    answer:
      'Sou o Victor, dev full stack brasileiro com 6 anos em TI.\nTrabalho com Angular, React, Node e Java, e gosto de levar IA para dentro de produtos reais.',
  },
  {
    label: 'o que faz com IA?',
    question: 'o que você faz com IA?',
    answer:
      'Construí um chatbot com RAG e embeddings, um fluxo de triagem de candidatos com n8n + ChatGPT,\ne uso Claude Code no dia a dia para desenvolver mais rápido.',
  },
  {
    label: 'projeto favorito?',
    question: 'qual seu projeto favorito?',
    answer:
      'Presettle: antifraude open source para pagamentos instantâneos.\nJava + Spring Boot + Angular, com RAG no roadmap.',
  },
  {
    label: 'está disponível?',
    question: 'está disponível?',
    answer: 'Sim! Aberto a vagas remotas, híbridas em SP\ne oportunidades internacionais com relocation.',
  },
];

export const TOKENS = [
  'angular', 'react', 'next.js', 'typescript', 'node.js', 'java', 'spring boot', 'postgresql',
  'aws', 'docker', 'github actions', 'openai api', 'rag', 'embeddings', 'n8n', 'claude code',
];

/** Mensagens do robô, na ordem das seções que ele percorre. */
export const ROBOT_MESSAGES = [
  'oi! sou o bot do Victor — role ↓',
  'escaneando projetos…',
  'carregando a stack…',
  'lendo a trajetória…',
  'bora conversar?',
];
