# victor.ai — RAG do portfólio

Cloudflare Worker que responde às perguntas livres do terminal do topo do site.

1. A pergunta vira um embedding (`@cf/baai/bge-m3`, Workers AI).
2. O Worker compara com os embeddings dos trechos de [src/knowledge.ts](src/knowledge.ts) e pega os 4 mais parecidos.
3. O Gemini responde usando só esses trechos, diz quais usou e classifica o tom da pergunta (`happy`, `confused` ou `angry`). O robô que espia por trás do terminal reage a essa classificação.
4. O Worker confere as fontes citadas contra o texto da resposta antes de mostrá-las: o modelo às vezes cita errado.

A chave do Gemini fica como segredo no Cloudflare, nunca no site. Só o site (e `localhost:4200`) pode chamar a API pelo navegador.

Limites (Durable Object `RateLimiter`, contagem exata):

- 6 perguntas por minuto por IP;
- 30 por minuto e 500 por dia no total, somando todos os visitantes. Num ataque com muitos IPs, o pior caso é o terminal parar de responder até o dia seguinte, sem custo. As perguntas prontas continuam funcionando.

Não ative faturamento no projeto do Google AI Studio: sem faturamento, estourar a cota do Gemini só gera erro, nunca cobrança.

## Publicar

```bash
cd worker
npm install
npx wrangler login                     # abre o navegador para entrar na conta Cloudflare
npx wrangler secret put GEMINI_API_KEY # cole a chave criada em https://aistudio.google.com/apikey
npx wrangler deploy                    # mostra o endereço, ex.: https://victor-ai.<conta>.workers.dev
```

### Deploy automático

Depois da primeira publicação, cada push na `main` que mexe em `worker/` roda [.github/workflows/worker.yml](../.github/workflows/worker.yml): testes, migrações do D1, deploy e, por fim, a avaliação contra a versão publicada. Para isso o repositório precisa de dois secrets (GitHub › Settings › Secrets and variables › Actions):

- `CLOUDFLARE_API_TOKEN`: crie em https://dash.cloudflare.com/profile/api-tokens a partir do modelo **Edit Cloudflare Workers** e acrescente a permissão **Account › D1 › Edit**.
- `CLOUDFLARE_ACCOUNT_ID`: o ID da conta, que aparece em `npx wrangler whoami`.

A chave do Gemini continua só como secret do Worker na Cloudflare; o GitHub não precisa dela.

Depois, cole o endereço em `ASK_ENDPOINT`, em [src/app/shared/site.ts](../src/app/shared/site.ts). Enquanto ele estiver vazio, o campo de pergunta livre não aparece.

## Manter

- **Base de conhecimento:** ao mudar o currículo ou o site, atualize [src/knowledge.ts](src/knowledge.ts). Só informação pública: nada de telefone, e-mail ou endereço (há um teste que confere).
- **Modelo:** `GEMINI_MODEL` em [wrangler.jsonc](wrangler.jsonc). O padrão `gemini-flash-lite-latest` acompanha o Flash-Lite mais recente: responde em cerca de 1 s. O Flash completo (`gemini-flash-latest`) chegou a levar mais de 40 s nos testes.
- **Testar localmente:** `npm run dev`. O Workers AI roda na conta Cloudflare, então precisa do login. Para a chave, crie `worker/.dev.vars` com `GEMINI_API_KEY=...`; esse arquivo é ignorado pelo git.
- **Testes:** `npm run test:worker`, na raiz do projeto.
- **Logs:** painel da Cloudflare, em Workers & Pages › victor-ai › Logs.
- **Avaliação:** `npm run eval` faz 15 perguntas fixas ([eval/cases.ts](eval/cases.ts)) à versão publicada e confere fontes, humor, vazamentos e nomes que não existem na base (empresas inventadas). Leva uns 3 minutos por causa do limite de 6 perguntas por minuto.
- **Perguntas recebidas:** `npm run questions` mostra as 50 últimas, guardadas no D1 sem IP nem nada que identifique quem perguntou, e apagadas depois de 90 dias. Bom para descobrir o que a base ainda não responde.
