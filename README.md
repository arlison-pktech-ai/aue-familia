# Brinde

O show de jogos da família: o jogo aparece na TV e cada pessoa responde no próprio celular.

- `/telao`: abre no computador ligado à TV ou ao projetor. É quem guarda os jogadores e os pontos (no próprio navegador).
- `/?s=ABCD`: celular dos jogadores. O QR code do telão já leva para a sala certa.

O nome (da família ou da festa) é escolhido em Ajustes, no telão; vazio, aparece "Brinde".

Jogos: quiz, bingo, desenho, imagem e ação (mímica em times), stop, na mosca, quem é?, loteria, pódio e contagem da virada.

## Como funciona

Site estático (Vite, sem framework) hospedado no Vercel. O telão e os celulares conversam pelo Supabase Realtime
(broadcast, sem banco de dados). O telão aplica as regras e publica o estado; os celulares só mandam respostas.
Quem souber o código da sala consegue entrar nela, então não use para nada sigiloso.

O projeto gratuito do Supabase pausa depois de alguns dias sem uso. Se os celulares não conectarem, abra o painel do
Supabase e clique em "Restore project".

A contagem da virada segue o horário de Manaus (`proximaVirada` em `src/comum.js`).

## Desenvolvimento

```
npm install
npm run dev
```

Para testar sem internet, em abas do mesmo navegador: `/telao?local` e `/?s=CÓDIGO&local&eu=1`, `&eu=2`…

As perguntas ficam em `src/conteudo.js`. O endereço e a chave publicável do Supabase ficam em `src/config.js` e podem ser
trocados por `VITE_SUPABASE_URL` e `VITE_SUPABASE_KEY`.

O visual é uma noite de Réveillon: as cores ficam no começo de `src/estilo.css` e o céu com fogos é gerado por `scripts/fogos.mjs`.
O repositório, o projeto do Supabase e as chaves salvas no navegador continuam com o nome antigo, `aue`, para ninguém perder pontos.

Ícones: [game-icons.net](https://game-icons.net), por Lorc, Delapouite e colaboradores, licença CC BY 3.0. Para trocar, veja `scripts/icones.mjs`.
