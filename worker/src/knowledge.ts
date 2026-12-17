/**
 * Base de conhecimento do RAG: tudo o que o assistente pode dizer sobre o Victor.
 * Cada trecho vira um embedding; a pergunta do visitante busca os mais parecidos.
 *
 * Só informação pública: nada de telefone, e-mail ou endereço. Ao mudar o currículo ou o site,
 * atualize aqui também.
 */
export interface Chunk {
  id: string;
  /** Nome curto mostrado como fonte da resposta. */
  title: { pt: string; en: string };
  text: string;
}

export const KNOWLEDGE: Chunk[] = [
  {
    id: 'perfil',
    title: { pt: 'Perfil', en: 'Profile' },
    text: `Victor Carnevale Fornaziero é Engenheiro de Software Full Stack brasileiro, com mais de 6 anos
de experiência em TI (incluindo estágio). Trabalha com TypeScript, Angular, React, Next.js, Node.js,
Java e Spring Boot. Desenvolve aplicações web de ponta a ponta para grandes clientes corporativos e
times de produto no Brasil e na Europa. Atua em todo o ciclo: requisitos, design, código, testes
unitários, pipelines de CI/CD e servidores de produção. Usa desenvolvimento assistido por IA
(Claude Code) no dia a dia e estuda fundamentos de LLMs e agentes de IA. Mora em Santo André, SP.`,
  },
  {
    id: 'disponibilidade',
    title: { pt: 'Disponibilidade', en: 'Availability' },
    text: `Victor está disponível para novas oportunidades: vagas remotas, híbridas em São Paulo e
oportunidades internacionais com relocation. Tem experiência em times remotos e distribuídos.
Para falar com ele, use o formulário de contato no fim da página ou o LinkedIn
(linkedin.com/in/victor-carnevale-fornaziero-9771aa151). O currículo pode ser baixado no site.`,
  },
  {
    id: 'nimber',
    title: { pt: 'Nimber', en: 'Nimber' },
    text: `Nimber — startup de Portugal, trabalho remoto, Desenvolvedor Full Stack de nov/2023 a out/2026.
Desenvolveu cerca de 80–90% das funcionalidades do projeto BERD, do front-end ao back-end, com alta
autonomia e relatórios semanais de status. Construiu sozinho o site institucional da empresa
(nimber.pt), com back office próprio para gestão de conteúdo, e a intranet da empresa
(intranet.nimber.pt). Trabalhou com Angular, React, Next.js e Node.js em projetos de clientes como a
NewSpace Portugal e em produtos internos como o MeDB. Configurou pipelines de CI/CD e servidores VPS
do zero e participou da migração dos projetos da empresa para a nova infraestrutura. Também levou IA e
automação para dentro da empresa (RAG, n8n, ChatGPT).`,
  },
  {
    id: 'prophix',
    title: { pt: 'Prophix', en: 'Prophix' },
    text: `Pela Nimber, Victor atendeu durante 6 meses a Prophix, empresa de software do Canadá/Europa.
Foi responsável por refatorar uma aplicação legada em .NET para um front-end moderno em Angular.`,
  },
  {
    id: 'capgemini',
    title: { pt: 'Capgemini · Bradesco Pix', en: 'Capgemini · Bradesco Pix' },
    text: `Capgemini — São Paulo, Desenvolvedor de Software (Consultor II), nov/2022 a out/2023.
Cliente: Bradesco, plataforma Pix de pagamentos instantâneos. Desenvolveu funcionalidades numa
arquitetura de microsserviços, em ambiente financeiro de missão crítica. Construiu micro-frontends em
Angular e camadas Backend-for-Frontend (BFF), com serviços em Java / Spring Boot. Usou Docker e Nginx
e escreveu testes unitários para garantir a confiabilidade dos releases.`,
  },
  {
    id: 'cognizant',
    title: { pt: 'Cognizant · Ford', en: 'Cognizant · Ford' },
    text: `Cognizant — São Paulo. Estagiário de Engenharia de Software de set/2019 a jul/2021 e depois
Desenvolvedor Full Stack Júnior de jul/2021 a jan/2022, no cliente Ford. Desenvolveu um sistema de
agendamento de serviços para concessionárias Ford, incluindo a verificação de planos de manutenção
ativos de cada veículo. Front-end em Angular / TypeScript e back-end em Spring Boot, com testes
unitários. Participava das dailies e cerimônias Scrum; foi efetivado de estagiário a júnior.`,
  },
  {
    id: 'presettle',
    title: { pt: 'Presettle', en: 'Presettle' },
    text: `Presettle (2026) é o projeto open source favorito do Victor: github.com/fonaziero/presettle.
Ferramenta de triagem antifraude antes da liquidação, pensada para instituições financeiras pequenas
que adotam pagamentos instantâneos (FedNow, nos EUA). Fluxo: pagamento recebido, regras de risco,
score antifraude, decisão (liberar, revisar ou bloquear) e liquidação. Feito com Java / Spring Boot,
PostgreSQL e Angular. Próximo passo no roadmap: um módulo de RAG para explicar as decisões de risco.`,
  },
  {
    id: 'rag-saude',
    title: { pt: 'Chatbot de saúde com RAG', en: 'Healthcare chatbot with RAG' },
    text: `Chatbot de saúde com RAG: assistente para pacientes com busca semântica sobre uma base de
documentos via embeddings. Regra de segurança: nunca prescreve remédio, só indica o profissional
certo. Foi uma prova de conceito em projeto interno.`,
  },
  {
    id: 'triagem',
    title: { pt: 'Triagem de candidatos com IA', en: 'AI candidate screening' },
    text: `Triagem de candidatos com IA: fluxo diário no n8n que lê candidatos coletados por scraper e usa
a API do ChatGPT para pontuar a compatibilidade de cada um com as vagas abertas do RH.`,
  },
  {
    id: 'cicd',
    title: { pt: 'CI/CD do zero', en: 'CI/CD from scratch' },
    text: `CI/CD do zero: Victor propôs e implementou os pipelines da intranet e do site da Nimber,
trocando o deploy manual por GitHub Actions com Docker e runner self-hosted na VPS. Também configura e
mantém servidores Linux (VPS) e tem talento reconhecido para DevOps.`,
  },
  {
    id: 'memes',
    title: { pt: 'Bot de memes de SP', en: 'São Paulo meme bot' },
    text: `Em breve: bot de memes de São Paulo, um agente que acompanha notícias e publica memes sobre a
vida em SP (CPTM, calor, preços) de forma automática, com n8n, LLM e redes sociais.`,
  },
  {
    id: 'portfolio',
    title: { pt: 'Este portfólio', en: 'This portfolio' },
    text: `Este portfólio foi feito pelo Victor em Angular 22 (signals, zoneless, pré-renderização em PT e
EN), publicado no GitHub Pages com testes e Lighthouse no CI. O terminal "victor.ai" é um RAG de
verdade: a pergunta vira um embedding (Workers AI, bge-m3), busca os trechos mais parecidos desta base
e o Gemini responde só com eles, rodando num Cloudflare Worker. As fontes citadas são conferidas no
servidor, um conjunto de 15 perguntas fixas roda contra a versão publicada para pegar alucinações, e
um Durable Object limita a 6 perguntas por minuto por pessoa. Responde em cerca de 1,5 segundo, sem
custo de infraestrutura. O código está na pasta worker do repositório do portfólio no GitHub.`,
  },
  {
    id: 'competencias',
    title: { pt: 'Competências', en: 'Skills' },
    text: `Competências técnicas do Victor.
Front-end: Angular (desde 2019), React, Next.js, TypeScript, JavaScript, HTML, CSS, JSP/Servlets,
micro-frontends. Back-end: Java, Spring Boot, Hibernate/JPA, Node.js, APIs REST, microsserviços, BFF.
Bancos de dados: PostgreSQL, MySQL, Oracle, SQL Server, MongoDB. Cloud e DevOps: AWS, Docker, Nginx,
CI/CD, GitHub Actions, VPS Linux, Git. IA: OpenAI API, RAG, embeddings, n8n, Claude Code, estudo de
LLMs e agentes. Práticas: ciclo completo, code review, testes unitários, Agile/Scrum, modernização de
sistemas legados, colaboração remota.`,
  },
  {
    id: 'formacao',
    title: { pt: 'Formação', en: 'Education' },
    text: `Formação do Victor: pós-graduação em Engenharia de Front-end na FIAP (2024–2025); bacharelado
em Ciência da Computação na USCS (2018–2021); formação AI Driven Dev (Formação.Dev); intercâmbio de
inglês intensivo no Emerald Cultural Institute, em Dublin, Irlanda (8 meses, fev a out/2022).`,
  },
  {
    id: 'idiomas',
    title: { pt: 'Idiomas', en: 'Languages' },
    text: `Idiomas: português nativo, inglês fluente (morou 8 meses na Irlanda) e espanhol básico.`,
  },
  {
    id: 'recomendacoes',
    title: { pt: 'Recomendações', en: 'Recommendations' },
    text: `O que colegas e gestores dizem e acham do Victor: recomendações no LinkedIn, opinião sobre
ele como profissional e como pessoa. Fábio Pereira (Software Developer, mesma equipe na Nimber): "um
programador muito competente, com um talento especial para DevOps", que "ajudava toda a gente, sempre
com boa disposição e vontade de resolver". João Lessa (Tech Lead & Solution Architect, gestor direto
na Nimber): "profissional comprometido e que gosta de desafios, sempre disposto a aprender novas
tecnologias e ajudar a equipe", com "evolução considerável em DevOps, automação CI/CD e VMs Linux";
"uma ótima pessoa, tranquila, que ajuda a manter o ambiente saudável e leve".`,
  },
];
