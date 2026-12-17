# victor.dev — Portfólio

Portfólio pessoal de **Victor Fornaziero**, Full Stack Engineer (Angular, React, Node.js, Java) com foco em IA aplicada.

Feito em **Angular 22** com componentes standalone, signals e change detection zoneless — sem bibliotecas de UI nem de animação.

## Destaques

- **victor.ai** — terminal interativo que "gera" respostas sobre mim com efeito de digitação de LLM.
- **Rede neural animada** no topo, desenhada em SVG com sinais percorrendo as conexões.
- **Robô guia** que acompanha a rolagem por uma trilha nas margens da página, acendendo o caminho percorrido e comentando cada seção.
- Respeita `prefers-reduced-motion` e funciona em telas pequenas (o robô aparece a partir de 1280px).

## Estrutura

```
src/app/
├── data/content.ts       # textos do terminal, letreiro e falas do robô
├── header/               # navegação
├── hero/                 # apresentação + rede neural + terminal victor.ai
├── ticker/               # letreiro da stack
├── projects/             # projetos
├── stack/                # tecnologias
├── experience/           # trajetória e formação
├── contact/              # contato
├── robot-trail/          # trilha e robô que seguem a rolagem
└── shared/motion.ts      # helper de movimento reduzido
```

## Rodando localmente

```bash
npm install
npm start          # http://localhost:4200
npm run build      # gera dist/portfolio/browser
```

## Deploy

Cada push na branch `main` publica o site no **GitHub Pages** pelo workflow em `.github/workflows/deploy.yml`.
Em *Settings → Pages*, selecione **Source: GitHub Actions** uma única vez.

## Contato

- LinkedIn: [victor-carnevale-fornaziero](https://www.linkedin.com/in/victor-carnevale-fornaziero-9771aa151/)
- GitHub: [@fonaziero](https://github.com/fonaziero)
