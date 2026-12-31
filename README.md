# Brinde

O show de jogos da família: o jogo aparece na TV e cada pessoa responde no próprio celular.

- `/telao`: abre no computador ligado à TV ou ao projetor. É quem guarda os jogadores e os pontos (no próprio navegador).
- `/?s=ABCD`: celular dos jogadores. O QR code do telão já leva para a sala certa.

O nome (da família ou da festa) é escolhido em Ajustes, no telão; vazio, aparece "Brinde".

Jogos: quiz, corrida dos bichos, bomba-relógio, cabo de guerra, impostor, imagem e ação (mímica em times), bingo,
desenho, stop, na mosca, quem é?, loteria, pódio e contagem da virada.

## Como funciona

Site estático (Vite, sem framework) hospedado no Vercel. O telão e os celulares conversam pelo Supabase Realtime
(broadcast, sem banco de dados). O telão aplica as regras e publica o estado; os celulares só mandam respostas.
Quem souber o código da sala consegue entrar nela, então não use para nada sigiloso.

O projeto gratuito do Supabase pausa depois de alguns dias sem uso. Se os celulares não conectarem, abra o painel do
Supabase e clique em "Restore project".

A contagem da virada segue o horário de Manaus (`proximaVirada` em `src/comum.js`).

### Cuidado com o tráfego

A conexão gratuita do Supabase aceita 100 mensagens por segundo e, acima disso, derruba todo mundo por um momento. Cada publicação do
telão conta uma vez por celular ligado, e cada resposta de celular conta duas. Por isso:

- O telão publica na hora só quando muda a fase, a vez ou a bola; o resto espera e vai junto (`publica`, em `src/telao.js`).
- Nos jogos de tocar rápido, os toques são contados no próprio celular, que manda só a soma, em intervalos que crescem com o número de
  pessoas (`cadencia`, em `src/comum.js`). A TV completa o movimento entre dois avisos.
- Medido com 18 celulares simulados: cerca de 8 por segundo parado e entre 36 e 40 na corrida e no cabo de guerra, com pico de 69.
- A pista da corrida nasce de um número sorteado (`curso`, em `src/corrida.js`): a TV e os celulares desenham a mesma pista sem trocar mensagem.

## Desenvolvimento

```
npm install
npm run dev
```

Para testar sem internet, em abas do mesmo navegador: `/telao?local` e `/?s=CÓDIGO&local&eu=1`, `&eu=2`…

As perguntas ficam em `src/conteudo.js`. Pergunta nova entra sempre no fim da lista do tema, porque o telão guarda pela posição quais já saíram.
O mesmo vale para as cartas e os baralhos do Imagem e ação (`BARALHOS`).
O endereço e a chave publicável do Supabase ficam em `src/config.js` e podem ser
trocados por `VITE_SUPABASE_URL` e `VITE_SUPABASE_KEY`.

O visual é o de um programa de quiz ao vivo, e cada jogo tem a sua cor de palco:

- `src/estilo.css`: base comum, com as cores (`[data-cor=…]`), botões, carinhas e animações. `src/telao-menu.css` é a abertura do telão. `src/telao.css` e `src/celular.css` têm o que é de cada tela.
- `src/telao-novos.js` e `src/celular-novos.js` (com os `.css` de mesmo nome): corrida, bomba, cabo de guerra e impostor. Os pedidos da bomba ficam em `PEDIDOS`, em `src/conteudo.js`.
- `src/corrida.js`: a pista e a física da corrida, iguais na TV e no celular. `src/corrida-tv.js` e `src/corrida-cel.js` só desenham; `src/cabo-tv.js` e `src/cabo-cel.js` fazem o mesmo para o cabo de guerra. Os bichos, os cenários e a torcida ficam em `src/arte.js`.
- `src/gestos.js`: o controle da corrida. A tela inteira do celular lê os dedos: tocar corre, deslizar para os lados desvia, deslizar para cima pula. No computador valem as setas e a barra de espaço.
- Ritmo do cabo de guerra: `NOS` (as horas de puxar) e `FURIA` (os momentos de tocar sem parar), em `src/comum.js`.
- Em aparelho lento, os desenhos da corrida e do cabo usam menos pontos sozinhos (`poupa`, em `src/arte.js`).
- `src/cena.js`: o palco atrás de tudo (raios de luz, holofotes, ícones flutuando).
- `src/festa.js`: sons, música de suspense e confete, gerados na hora, a trilha de fundo e a narração gravada. O som usa uma reserva grande e nunca fica em silêncio total, para não cortar em TV espelhada sem fio. Som, música, volume e narração se ajustam em Ajustes.
- `scripts/voz`: as falas da narração (`falas.tsv`) e o programa que junta as gravações em `public/voz/narracao.mp3` e `src/voz.js` (`junta.py`). Sem gravações, o telão não narra.
- `public/musica/trilha.mp3`: trilha de fundo original, composta por `scripts/trilha.py` com os instrumentos do FluidR3 (licença MIT). Só o telão baixa. Para usar outra música, troque o arquivo e acerte o começo e a duração da volta em `TRILHA`, em `src/festa.js`.
- `COR` e `corDoPalco`, em `src/comum.js`: a cor de cada jogo e de cada tema do quiz.

No telão tudo é medido em `em`, então a tela inteira cresce junto com a TV. Quem pede menos movimento no sistema vê a versão sem animações.

O repositório, o projeto do Supabase e as chaves salvas no navegador continuam com o nome antigo, `aue`, para ninguém perder pontos.

Ícones: [game-icons.net](https://game-icons.net), por Lorc, Delapouite e colaboradores, licença CC BY 3.0. Para trocar, veja `scripts/icones.mjs`.
