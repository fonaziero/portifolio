import type { SeasonId } from '../shared/season';

export type Lang = 'pt' | 'en';

export interface Question {
  label: string;
  question: string;
  answer: string;
}

export interface Item {
  title: string;
  text: string;
}

export interface Testimonial {
  quote: string;
  name: string;
  role: string;
  relation: string;
}

export interface Job {
  period: string;
  role: string;
  text: string;
}

export interface Content {
  meta: { title: string; description: string; ogDescription: string };
  nav: { projects: string; stack: string; experience: string; contact: string };
  cv: { label: string; file: string };
  hero: {
    photoAlt: string;
    status: string;
    tagline: string;
    summary: string;
    cta: string;
    terminal: string;
    ready: string;
    generating: string;
    questions: Question[];
    /** Pergunta livre respondida pelo RAG (worker/). */
    ask: {
      label: string;
      placeholder: string;
      send: string;
      thinking: string;
      sources: string;
      /** Placa em neon que o robô levanta de tempos em tempos. */
      sign: string;
      error: string;
      limited: string;
      /** Rótulo do grupo de perguntas sugeridas depois de uma resposta. */
      followUps: string;
      /** Aviso de que as perguntas ficam registradas, sem identificar quem perguntou. */
      privacy: string;
    };
  };
  projects: {
    eyebrow: string;
    title: string;
    openSource: string;
    inProgress: string;
    presettle: string;
    steps: string[];
    /** Cartão que explica o próprio victor.ai, o RAG do terminal. */
    ai: Item & {
      tag: string;
      /** Rótulo do diagrama para leitores de tela. */
      flow: string;
      steps: string[];
      stats: { value: string; label: string }[];
    };
    rag: Item & { tag: string };
    triage: Item & { tag: string };
    cicd: Item;
    soon: string;
    memes: Item;
    memesStack: string;
  };
  stack: { eyebrow: string; title: string; groups: Item[] };
  experience: {
    eyebrow: string;
    title: string;
    jobs: Job[];
    educationTitle: string;
    education: Item[];
  };
  testimonials: { eyebrow: string; title: string; more: string; items: Testimonial[] };
  contact: {
    eyebrow: string;
    title: string;
    text: string;
    footer: string;
    form: {
      name: string;
      email: string;
      message: string;
      send: string;
      sending: string;
      sent: string;
      /** Texto depois do envio; {name} vira o primeiro nome de quem escreveu. */
      sentText: string;
      again: string;
      error: string;
      limited: string;
      subject: string;
    };
  };
  robot: string[];
  /** O que o robô da trilha diz primeiro em cada data comemorativa. */
  seasons: Record<SeasonId, string>;
  a11y: {
    skip: string;
    nav: string;
    switchLang: string;
    /** Botão que abre o menu no celular. */
    menu: string;
    questions: string;
    flow: string;
    pause: string;
    play: string;
  };
}

const PT: Content = {
  meta: {
    title: 'Victor Fornaziero — Full Stack Engineer',
    description:
      'Portfólio de Victor Fornaziero, Full Stack Engineer (Angular, React, Node.js, Java) com foco em IA aplicada.',
    ogDescription:
      'Construo produtos web de ponta a ponta — e coloco IA para trabalhar dentro deles.',
  },
  nav: { projects: 'Projetos', stack: 'Stack', experience: 'Experiência', contact: 'Contato' },
  cv: { label: 'Baixar currículo', file: 'cv/curriculo-victor-fornaziero.pdf' },
  hero: {
    photoAlt: 'Foto de Victor Fornaziero',
    status: 'disponível para novas oportunidades',
    tagline:
      'Full Stack Engineer que constrói produtos web de ponta a ponta — e coloca IA para trabalhar dentro deles.',
    summary:
      'Angular, React, Node.js, TypeScript e Java. 6 anos em TI, de projetos para Ford e Bradesco a uma startup portuguesa, onde integrei LLMs, RAG e automações com n8n.',
    cta: 'Ver projetos',
    terminal: 'victor.ai — pergunte sobre mim',
    ready: 'pronto',
    generating: 'gerando…',
    questions: [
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
        answer:
          'Sim! Aberto a vagas remotas, híbridas em SP\ne oportunidades internacionais com relocation.',
      },
    ],
    ask: {
      label: 'Pergunte qualquer coisa sobre o Victor',
      placeholder: 'pergunte qualquer coisa…',
      send: 'Perguntar',
      thinking: 'buscando…',
      sources: 'fontes',
      error: 'Não consegui responder agora. Tente uma das perguntas abaixo.',
      limited: 'Muitas perguntas em pouco tempo. Espere um minutinho e tente de novo.',
      sign: 'pergunte aqui',
      followUps: 'Continuar a conversa',
      privacy: 'As perguntas ficam salvas, sem identificar você, para melhorar as respostas.',
    },
  },
  projects: {
    eyebrow: '01 / projetos',
    title: 'O que eu construí',
    openSource: 'open source',
    inProgress: 'em desenvolvimento',
    presettle:
      'Checagem antifraude antes da liquidação, pensada para instituições financeiras pequenas que adotam o FedNow (pagamentos instantâneos nos EUA). Próximo passo no roadmap: um módulo de RAG para explicar as decisões de risco.',
    steps: [
      'pagamento recebido',
      'regras de risco',
      'score antifraude',
      'decisão: liberar / revisar / bloquear',
      'liquidação',
    ],
    ai: {
      tag: 'IA · RAG · este site',
      title: 'Como o victor.ai funciona',
      text: 'O terminal lá em cima é um RAG de verdade, rodando num Cloudflare Worker. A pergunta vira um embedding, busca os trechos mais parecidos do meu currículo e o Gemini responde só com eles. As fontes citadas são conferidas no servidor e um conjunto de perguntas fixas roda contra a versão publicada para pegar alucinações.',
      flow: 'Fluxo do victor.ai',
      steps: [
        'pergunta',
        'embedding (bge-m3)',
        'busca: 5 trechos mais parecidos',
        'Gemini responde só com o contexto',
        'fontes conferidas + humor do robô',
      ],
      stats: [
        { value: '~1,5 s', label: 'por resposta' },
        { value: '15/15', label: 'na avaliação' },
        { value: '6/min', label: 'limite por pessoa' },
        { value: 'R$ 0', label: 'de infraestrutura' },
      ],
    },
    rag: {
      tag: 'IA · RAG',
      title: 'Chatbot de saúde com RAG',
      text: 'Assistente para pacientes com busca semântica sobre a base de documentos via embeddings. Regra de segurança: nunca prescreve remédio, só indica o profissional certo. POC em projeto interno.',
    },
    triage: {
      tag: 'IA · automação',
      title: 'Triagem de candidatos com IA',
      text: 'Fluxo diário no n8n que lê candidatos coletados por scraper e usa a API do ChatGPT para pontuar a compatibilidade com cada vaga aberta do RH.',
    },
    cicd: {
      title: 'CI/CD do zero',
      text: 'Propus e implementei os pipelines da intranet e do site da empresa, trocando o deploy manual por GitHub Actions com Docker e runner self-hosted na VPS.',
    },
    soon: 'em breve',
    memes: {
      title: 'Bot de memes de SP',
      text: 'Agente que acompanha notícias e publica memes sobre a vida em São Paulo — CPTM, calor, preços — de forma automática.',
    },
    memesStack: 'n8n · LLM · redes sociais',
  },
  stack: {
    eyebrow: '02 / stack',
    title: 'Ferramentas do dia a dia',
    groups: [
      { title: 'Front-end', text: 'Angular (desde 2019), React, Next.js, TypeScript' },
      { title: 'Back-end', text: 'Node.js, Java, Spring Boot, JPA/Hibernate' },
      { title: 'Dados e cloud', text: 'PostgreSQL, SQL Server, Oracle, MySQL, MongoDB, AWS' },
      { title: 'IA aplicada', text: 'OpenAI API, RAG, embeddings, n8n, Claude Code' },
    ],
  },
  experience: {
    eyebrow: '03 / experiência',
    title: 'Trajetória',
    jobs: [
      {
        period: '2023 — 2026',
        role: 'Full Stack Developer · Nimber',
        text: 'Startup portuguesa, remoto. Dev principal em vários projetos de clientes; IA, automação e CI/CD.',
      },
      {
        period: '2022 — 2023',
        role: 'Full Stack Developer · Capgemini',
        text: 'Pix do Bradesco: micro-frontends em Angular e serviços em Java Spring Boot, num ambiente financeiro de missão crítica.',
      },
      {
        period: '2019 — 2022',
        role: 'Estágio → Full Stack · Cognizant',
        text: 'Início da carreira com Angular e Java, no sistema de agendamento de serviços das concessionárias Ford. Efetivado de estagiário a júnior.',
      },
    ],
    educationTitle: 'formação',
    education: [
      { title: 'Pós em Front-end Engineering', text: 'FIAP · 2024–2025' },
      { title: 'Ciência da Computação', text: 'USCS · 2018–2021' },
      { title: 'AI Driven Dev', text: 'Formação.Dev' },
      { title: 'Inglês fluente', text: '8 meses de intercâmbio na Irlanda' },
    ],
  },
  testimonials: {
    eyebrow: '04 / recomendações',
    title: 'O que dizem sobre mim',
    more: 'Ver recomendações no LinkedIn',
    items: [
      {
        quote:
          'Foi um privilégio trabalhar com o Victor na Nimber. Para além de um programador muito competente, com um talento especial para DevOps, é alguém que deixa marca pelas pessoas que passa. Destacou-se na perícia técnica que tem, mas o que mais me fica é a forma como ajudava toda a gente, sempre com boa disposição e vontade de resolver. Foi um prazer contar com ele no dia a dia. Quem tiver a oportunidade de o ter na equipa vai ter muita sorte!',
        name: 'Fábio Pereira',
        role: 'Software Developer',
        relation: 'trabalhou na mesma equipe na Nimber',
      },
      {
        quote:
          'Victor é um profissional comprometido e que gosta de desafios, está sempre disposto a aprender novas tecnologias e ajudar a equipe. Sua área principal é Developer, mas percebe-se uma evolução considerável também na área de DevOps, automação CI/CD e suporte/configuração de VMs Linux. É uma ótima pessoa, tranquila e que ajuda a manter o ambiente saudável e leve.',
        name: 'João Lessa',
        role: 'Tech Lead & Solution Architect',
        relation: 'gestor direto na Nimber',
      },
    ],
  },
  contact: {
    eyebrow: '05 / contato',
    title: 'Bora construir algo juntos?',
    text: 'Aberto a vagas remotas, híbridas em São Paulo e oportunidades internacionais com relocation. Moro em Santo André, SP.',
    footer: 'feito com código e um pouco de IA',
    form: {
      name: 'Seu nome',
      email: 'Seu e-mail',
      message: 'Mensagem',
      send: 'Enviar mensagem',
      sending: 'Enviando…',
      sent: 'Mensagem enviada!',
      sentText: 'Obrigado, {name}! Vou responder em breve no e-mail que você informou.',
      again: 'Enviar outra mensagem',
      error: 'Não foi possível enviar agora. Tente de novo ou fale comigo pelo LinkedIn.',
      limited:
        'Você já me mandou mensagens hoje — obrigado! Vou responder em breve. Se for urgente, fale comigo pelo LinkedIn.',
      subject: 'Nova mensagem pelo portfólio',
    },
  },
  robot: [
    'oi! sou o bot do Victor — role ↓',
    'escaneando projetos…',
    'carregando a stack…',
    'lendo a trajetória…',
    'ouvindo os colegas…',
    'bora conversar?',
  ],
  seasons: {
    carnaval: 'é Carnaval! antes do bloco, role ↓',
    pascoa: 'feliz Páscoa! role ↓',
    junina: 'arraiá do Victor! role ↓',
    halloween: 'buu! role, se tiver coragem ↓',
    natal: 'ho ho ho! feliz Natal — role ↓',
    'ano-novo': 'feliz Ano-Novo! role ↓',
  },
  a11y: {
    skip: 'Pular para o conteúdo',
    nav: 'Principal',
    switchLang: 'Switch to English',
    menu: 'Menu de seções',
    questions: 'Perguntas sugeridas',
    flow: 'Fluxo do Presettle',
    pause: 'Pausar animações',
    play: 'Retomar animações',
  },
};

const EN: Content = {
  meta: {
    title: 'Victor Fornaziero — Full Stack Engineer',
    description:
      'Portfolio of Victor Fornaziero, Full Stack Engineer (Angular, React, Node.js, Java) focused on applied AI.',
    ogDescription: 'I build web products end to end — and put AI to work inside them.',
  },
  nav: { projects: 'Projects', stack: 'Stack', experience: 'Experience', contact: 'Contact' },
  cv: { label: 'Download résumé', file: 'cv/resume-victor-fornaziero.pdf' },
  hero: {
    photoAlt: 'Photo of Victor Fornaziero',
    status: 'open to new opportunities',
    tagline:
      'Full Stack Engineer who builds web products end to end — and puts AI to work inside them.',
    summary:
      'Angular, React, Node.js, TypeScript and Java. 6 years in tech, from projects for Ford and Bradesco to a Portuguese startup, where I integrated LLMs, RAG and n8n automations.',
    cta: 'See projects',
    terminal: 'victor.ai — ask me anything',
    ready: 'ready',
    generating: 'generating…',
    questions: [
      {
        label: 'who are you?',
        question: 'who are you?',
        answer:
          "I'm Victor, a Brazilian full stack dev with 6 years in tech.\nI work with Angular, React, Node and Java, and I love bringing AI into real products.",
      },
      {
        label: 'what do you do with AI?',
        question: 'what do you do with AI?',
        answer:
          'I built a chatbot with RAG and embeddings, a candidate screening flow with n8n + ChatGPT,\nand I use Claude Code every day to ship faster.',
      },
      {
        label: 'favorite project?',
        question: "what's your favorite project?",
        answer:
          'Presettle: open source fraud prevention for instant payments.\nJava + Spring Boot + Angular, with RAG on the roadmap.',
      },
      {
        label: 'are you available?',
        question: 'are you available?',
        answer:
          'Yes! Open to remote roles, hybrid in São Paulo\nand international opportunities with relocation.',
      },
    ],
    ask: {
      label: 'Ask anything about Victor',
      placeholder: 'ask me anything…',
      send: 'Ask',
      thinking: 'searching…',
      sources: 'sources',
      error: "Couldn't answer right now. Try one of the questions below.",
      limited: 'Too many questions in a short time. Wait a minute and try again.',
      sign: 'ask me here',
      followUps: 'Keep the conversation going',
      privacy: 'Questions are saved, without identifying you, to improve the answers.',
    },
  },
  projects: {
    eyebrow: '01 / projects',
    title: "What I've built",
    openSource: 'open source',
    inProgress: 'in progress',
    presettle:
      'Pre-settlement fraud checks for small financial institutions adopting FedNow (US instant payments). Next on the roadmap: a RAG module to explain risk decisions.',
    steps: [
      'payment received',
      'risk rules',
      'fraud score',
      'decision: release / review / block',
      'settlement',
    ],
    ai: {
      tag: 'AI · RAG · this site',
      title: 'How victor.ai works',
      text: 'The terminal up top is a real RAG running on a Cloudflare Worker. The question becomes an embedding, pulls the most similar chunks of my résumé, and Gemini answers using only them. Cited sources are checked on the server, and a fixed set of questions runs against the live version to catch hallucinations.',
      flow: 'victor.ai flow',
      steps: [
        'question',
        'embedding (bge-m3)',
        'search: top 5 chunks',
        'Gemini answers from context only',
        'sources checked + robot mood',
      ],
      stats: [
        { value: '~1.5 s', label: 'per answer' },
        { value: '15/15', label: 'on the eval set' },
        { value: '6/min', label: 'limit per person' },
        { value: '$0', label: 'infrastructure' },
      ],
    },
    rag: {
      tag: 'AI · RAG',
      title: 'Healthcare chatbot with RAG',
      text: 'Patient assistant with semantic search over a document base using embeddings. Safety rule: it never prescribes medication, it only points to the right professional. Internal POC.',
    },
    triage: {
      tag: 'AI · automation',
      title: 'AI candidate screening',
      text: 'Daily n8n workflow that reads scraped candidates and uses the ChatGPT API to score their fit for each open HR position.',
    },
    cicd: {
      title: 'CI/CD from scratch',
      text: "I proposed and built the pipelines for the company's intranet and website, replacing manual deploys with GitHub Actions, Docker and a self-hosted runner on the VPS.",
    },
    soon: 'coming soon',
    memes: {
      title: 'São Paulo meme bot',
      text: 'An agent that follows the news and automatically posts memes about life in São Paulo — trains, heat, prices.',
    },
    memesStack: 'n8n · LLM · social media',
  },
  stack: {
    eyebrow: '02 / stack',
    title: 'Everyday tools',
    groups: [
      { title: 'Front-end', text: 'Angular (since 2019), React, Next.js, TypeScript' },
      { title: 'Back-end', text: 'Node.js, Java, Spring Boot, JPA/Hibernate' },
      { title: 'Data & cloud', text: 'PostgreSQL, SQL Server, Oracle, MySQL, MongoDB, AWS' },
      { title: 'Applied AI', text: 'OpenAI API, RAG, embeddings, n8n, Claude Code' },
    ],
  },
  experience: {
    eyebrow: '03 / experience',
    title: 'Career',
    jobs: [
      {
        period: '2023 — 2026',
        role: 'Full Stack Developer · Nimber',
        text: 'Portuguese startup, remote. Lead dev on several client projects; AI, automation and CI/CD.',
      },
      {
        period: '2022 — 2023',
        role: 'Full Stack Developer · Capgemini',
        text: "Bradesco's Pix platform: Angular micro-frontends and Java Spring Boot services in a mission-critical financial environment.",
      },
      {
        period: '2019 — 2022',
        role: 'Intern → Full Stack · Cognizant',
        text: 'Started my career with Angular and Java on the service scheduling system for Ford dealerships. Promoted from intern to junior.',
      },
    ],
    educationTitle: 'education',
    education: [
      { title: 'Postgrad in Front-end Engineering', text: 'FIAP · 2024–2025' },
      { title: 'B.Sc. Computer Science', text: 'USCS · 2018–2021' },
      { title: 'AI Driven Dev', text: 'Formação.Dev' },
      { title: 'Fluent English', text: '8 months living in Ireland' },
    ],
  },
  testimonials: {
    eyebrow: '04 / recommendations',
    title: 'What people say',
    more: 'See recommendations on LinkedIn',
    items: [
      {
        quote:
          'It was a privilege to work with Victor at Nimber. Besides being a very skilled developer with a special talent for DevOps, he leaves a mark on everyone he works with. His technical expertise stood out, but what stays with me most is how he helped everyone, always in good spirits and eager to solve things. It was a pleasure to count on him every day. Whoever gets the chance to have him on their team will be very lucky!',
        name: 'Fábio Pereira',
        role: 'Software Developer',
        relation: 'worked on the same team at Nimber',
      },
      {
        quote:
          'Victor is a committed professional who enjoys challenges and is always willing to learn new technologies and help the team. His main area is development, but he has also grown considerably in DevOps, CI/CD automation and Linux VM setup and support. He is a great person, calm, and helps keep the environment healthy and light.',
        name: 'João Lessa',
        role: 'Tech Lead & Solution Architect',
        relation: 'direct manager at Nimber',
      },
    ],
  },
  contact: {
    eyebrow: '05 / contact',
    title: "Let's build something together?",
    text: 'Open to remote roles, hybrid in São Paulo and international opportunities with relocation. Based in Santo André, Brazil.',
    footer: 'made with code and a bit of AI',
    form: {
      name: 'Your name',
      email: 'Your email',
      message: 'Message',
      send: 'Send message',
      sending: 'Sending…',
      sent: 'Message sent!',
      sentText: "Thanks, {name}! I'll get back to you soon at the email you provided.",
      again: 'Send another message',
      error: "Couldn't send it right now. Please try again or reach me on LinkedIn.",
      limited:
        "You've already sent me messages today — thanks! I'll reply soon. If it's urgent, reach me on LinkedIn.",
      subject: 'New message from the portfolio (EN)',
    },
  },
  robot: [
    "hi! I'm Victor's bot — scroll ↓",
    'scanning projects…',
    'loading the stack…',
    'reading the career path…',
    'asking former teammates…',
    "let's talk?",
  ],
  seasons: {
    carnaval: "it's Carnival in Brazil! scroll ↓",
    pascoa: 'happy Easter! scroll ↓',
    junina: 'welcome to the June festival! scroll ↓',
    halloween: 'boo! scroll, if you dare ↓',
    natal: 'ho ho ho! merry Christmas — scroll ↓',
    'ano-novo': 'happy New Year! scroll ↓',
  },
  a11y: {
    skip: 'Skip to content',
    nav: 'Main',
    switchLang: 'Mudar para português',
    menu: 'Sections menu',
    questions: 'Suggested questions',
    flow: 'Presettle flow',
    pause: 'Pause animations',
    play: 'Play animations',
  },
};

export const CONTENT: Record<Lang, Content> = { pt: PT, en: EN };

export const TOKENS = [
  'angular',
  'react',
  'next.js',
  'typescript',
  'node.js',
  'java',
  'spring boot',
  'postgresql',
  'aws',
  'docker',
  'github actions',
  'openai api',
  'rag',
  'embeddings',
  'n8n',
  'claude code',
];
