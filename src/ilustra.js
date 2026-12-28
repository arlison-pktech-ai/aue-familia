// Ilustrações do menu do telão, desenhadas para o Auê com as cores do app (viewBox 0 0 96 96).
const T = '#1b1b2f', SOL = '#ffc928', BARRO = '#e2552a', ROSA = '#ff8fbd', MATA = '#14946a', CREME = '#fff5dd', AZUL = '#3f66e0';
const g = (t, d) => `<g transform="${t}">${d}</g>`;
const p = (d, cor = 'none', extra = '') => `<path d="${d}" fill="${cor}" ${extra}/>`;
const c = (x, y, r, cor = 'none', extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${cor}" ${extra}/>`;
const q = (x, y, l, a, r, cor) => `<rect x="${x}" y="${y}" width="${l}" height="${a}" rx="${r}" fill="${cor}"/>`;
const SEM = 'stroke="none"';
const traco = (d, cor, l) => p(d, 'none', `stroke="${cor}" stroke-width="${l}"`);
const busto = (x, y, cor) => p(`M${x - 17} ${y + 38}v-6a17 17 0 0 1 34 0v6z`, cor) + c(x, y, 11, CREME);

export const ILUSTRA = {
  temas: g('rotate(-14 40 50)', q(12, 20, 44, 58, 8, AZUL))
    + g('rotate(9 54 50)', q(32, 16, 46, 62, 8, CREME) + traco('M46 38c0-14 20-13 20-1 0 8-10 8-10 17', BARRO, 7) + c(56, 65, 4.5, BARRO, SEM))
    + c(76, 74, 15, MATA) + traco('M69 74l5 6 9-11', CREME, 5),
  bingo: c(26, 62, 20, ROSA) + c(72, 68, 18, AZUL) + c(20, 56, 4, CREME, SEM) + c(66, 62, 3.5, CREME, SEM)
    + c(50, 36, 29, SOL) + c(50, 36, 17, CREME) + traco('M43 28h14L48 46', T, 5) + traco('M28 27a24 24 0 0 1 8-9', CREME, 4),
  desenho: traco('M10 76c10-18 18 12 28-2s14 14 26 4 14-6 22-4', T, 11) + traco('M10 76c10-18 18 12 28-2s14 14 26 4 14-6 22-4', AZUL, 5)
    + g('rotate(42 52 36)', q(43, -4, 18, 14, 5, BARRO) + p('M43 8h18v42H43z', SOL) + p('M43 8h18v8H43z', CREME) + p('M43 50h18l-9 17z', CREME) + p('M49 60.500h6L52 67z', T) + traco('M52 20v26', T, 3)),
  mimica: g('rotate(10 66 54)', p('M44 32c14 6 30 6 44 0v24c0 20-12 32-22 32S44 76 44 56z', ROSA) + traco('M53 51q5-5 9 0M71 51q5-5 9 0M57 73q9-11 18 0', T, 4.500))
    + g('rotate(-8 34 40)', p('M8 14c16 7 34 7 50 0v26c0 22-13 34-25 34S8 62 8 40z', SOL) + p('M20 48h26c0 9-6 14-13 14s-13-5-13-14z', CREME) + traco('M17 36q5-7 10 0M39 36q5-7 10 0', T, 4.500)),
  mosca: c(44, 52, 36, BARRO) + c(44, 52, 24, CREME) + c(44, 52, 12, BARRO) + traco('M44 52L74 22', T, 5)
    + p('M70 26V12L82 2v12h12L84 26z', AZUL) + traco('M70 26l12-12', T, 3),
  quem: busto(20, 42, MATA) + busto(76, 42, ROSA) + p('M22 90V74a26 26 0 0 1 52 0v16z', AZUL) + c(48, 32, 20, CREME)
    + traco('M41.500 28c0-9 13.500-9 13.500 0 0 5-6.500 5-6.500 10', BARRO, 5) + c(48.500, 44, 3, BARRO, SEM) + p('M6 90h84', 'none'),
  loteria: g('rotate(-10 48 48)', p('M8 24h80v14a10 10 0 0 0 0 20v14H8V58a10 10 0 0 0 0-20z', CREME) + traco('M66 29v38', T, 3)
      + [[27, 38, SOL], [40, 38, MATA], [53, 38, SOL], [27, 57, ROSA], [40, 57, SOL], [53, 57, AZUL]].map(([x, y, k]) => c(x, y, 5.500, k, 'stroke-width="3"')).join(''))
    + p('M76 52l5.300 10.700 11.800 1.700-8.500 8.300 2 11.800L76 79l-10.600 5.500 2-11.800-8.500-8.300 11.800-1.700z', SOL),
  podio: q(6, 62, 28, 28, 3, CREME) + q(62, 68, 28, 22, 3, AZUL) + q(33, 50, 30, 40, 3, BARRO) + traco('M44 63l5-4v20', CREME, 5)
    + traco('M36 12H25c0 12 6 16 13 17M60 12h11c0 12-6 16-13 17', T, 4) + p('M35 6h26v14c0 9-6 15-13 15s-13-6-13-15z', SOL) + p('M44 35h8v7h6v7H38v-7h6z', SOL) + traco('M42 12v8', CREME, 4),
  virada: traco('M48 2v10M15 14l7 7M81 14l-7 7M2 48h8M94 48h-8', T, 9) + traco('M48 2v10M2 48h8M94 48h-8', SOL, 4) + traco('M15 14l7 7M81 14l-7 7', ROSA, 4)
    + p('M26 82l-6 10M70 82l6 10', 'none') + c(48, 54, 34, SOL) + c(48, 54, 25, CREME) + traco('M48 54V36M48 54l-6-12', T, 5) + c(48, 54, 3.500, BARRO, SEM)
    + traco('M48 74v1M28 54h1M67 54h1', T, 4),
};
export const ilustra = nome => `<svg class="il" viewBox="0 0 96 96" aria-hidden="true" fill="none" stroke="${T}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${ILUSTRA[nome]}</svg>`;
