// Desenhos da corrida e do cabo de guerra: bichos de corpo inteiro, obstáculos e cenários.
// Tudo é traçado aqui, sem baixar imagem nenhuma. O que não muda é desenhado uma vez numa folha e depois só copiado, para não pesar.
import { ICONES } from './icones.js';
import { AVATARES, tom } from './comum.js';

export const TINTA = '#1b0640';
/** Cor, sombra e cor do desenho de cada jogador: as mesmas do medalhão. */
const TONS = [['#ffc81a', '#e08300', TINTA], ['#ff3d8f', '#b9125f', '#fff'], ['#1fd6c4', '#0a938f', TINTA], ['#ff8a1f', '#cc5200', TINTA], ['#2f8dff', '#0b4fc0', '#fff'], ['#6fe04a', '#2a9c2c', TINTA], ['#a356ff', '#6219c4', '#fff']];
const PI = Math.PI, VOLTA = PI * 2;
const conta = (n, f) => { for (let i = 0; i < n; i++) f(i); };
/** Sorteio com semente: o cenário sai igual em todos os aparelhos. */
const dado = a => () => { a = Math.imul(a ^ (a >>> 15), 2246822519) + 0x9e3779b9 | 0; const t = Math.imul(a ^ (a >>> 13), 3266489917); return ((t ^ (t >>> 16)) >>> 0) / 4294967296; };

/** Folha avulsa de desenho, w x h em pixels. */
export const folha = (w, h, f) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); f(c.getContext('2d'), c.width, c.height); return c; };
const degrade = (x, y0, y1, ...cores) => { const g = x.createLinearGradient(0, y0, 0, y1); cores.forEach((c, i) => g.addColorStop(i / (cores.length - 1), c)); return g; };
const forma = (x, cor, borda = 0) => { if (borda) { x.lineWidth = borda * 2; x.strokeStyle = TINTA; x.lineJoin = 'round'; x.stroke(); } x.fillStyle = cor; x.fill(); };
const poli = (x, p) => { x.beginPath(); p.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); };
const oval = (x, a, b, rx, ry = rx, g = 0) => { x.beginPath(); x.ellipse(a, b, rx, ry, g, 0, VOLTA); };
const caixa = (x, a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); };

// ---------- a cabeça é o medalhão da pessoa
const caras = new Map();
export function cara(e) {
  e = AVATARES.includes(e) ? e : AVATARES[0];
  if (caras.has(e)) return caras.get(e);
  const [c, s, i] = TONS[tom(e)], d = new Path2D(/ d="([^"]+)"/.exec(ICONES[e])[1]);
  const f = folha(220, 220, x => {
    oval(x, 110, 110, 106); x.fillStyle = TINTA; x.fill();
    oval(x, 110, 110, 92); x.fillStyle = degrade(x, 18, 202, c, c, s); x.fill();
    x.save(); oval(x, 110, 110, 92); x.clip(); x.fillStyle = 'rgb(255 255 255 / .38)'; oval(x, 84, 46, 78, 46, -0.35); x.fill(); x.restore();
    x.save(); x.translate(110 - 68, 110 - 68); x.scale(136 / 512, 136 / 512); x.fillStyle = i; x.fill(d); x.restore();
  });
  caras.set(e, f);
  return f;
}

// ---------- bicho de corpo inteiro. A unidade é o metro: (0, 0) é o chão entre os pés e o y cresce para baixo.
const B = 0.055;
const membro = (x, p, w, cor) => {
  x.beginPath(); x.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) x.lineTo(p[i][0], p[i][1]);
  x.lineCap = x.lineJoin = 'round'; x.lineWidth = w + B * 2; x.strokeStyle = TINTA; x.stroke(); x.lineWidth = w; x.strokeStyle = cor; x.stroke();
};
/** Joelho ou cotovelo: onde dobram dois ossos de tamanho a e b entre dois pontos. */
const dobra = ([x0, y0], [x1, y1], a, b, lado) => {
  const dx = x1 - x0, dy = y1 - y0, d = Math.min(a + b - 0.001, Math.hypot(dx, dy) || 0.001), k = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - k * k)) * lado;
  return [x0 + (dx * k) / d - (dy * h) / d, y0 + (dy * k) / d + (dx * h) / d];
};
const tenis = (x, [a, b], g, cor) => {
  x.save(); x.translate(a, b); x.rotate(g);
  x.beginPath(); x.moveTo(-0.13, -0.17); x.lineTo(0.06, -0.17); x.quadraticCurveTo(0.12, -0.1, 0.24, -0.08); x.quadraticCurveTo(0.32, -0.05, 0.3, 0.03); x.lineTo(-0.15, 0.03); x.quadraticCurveTo(-0.18, -0.08, -0.13, -0.17); x.closePath(); forma(x, cor, B);
  x.beginPath(); x.roundRect(-0.16, -0.015, 0.47, 0.06, 0.03); x.fillStyle = '#fff'; x.fill(); x.restore();
};
const luva = (x, [a, b], r = 0.1) => { oval(x, a, b, r); forma(x, '#fff', B); };
const cabeca = (x, e, a, b, g = 0, r = 0.5) => { x.save(); x.translate(a, b); x.rotate(g); x.drawImage(cara(e), -r, -r, r * 2, r * 2); x.restore(); };

/** De lado, olhando para a direita. pose: corre, pula, cai, festa ou parado; f: fase da passada, 0 a 1. */
export function bichoLado(x, e, pose = 'corre', f = 0, t = 0) {
  const [c, s] = TONS[tom(e)], a = f * VOLTA, corre = pose === 'corre', sobe = corre ? Math.abs(Math.sin(a)) * 0.07 : pose === 'parado' ? Math.sin(t / 260) * 0.015 : 0;
  const hy = -0.64 - sobe, om = [corre ? 0.13 : pose === 'pula' ? 0.08 : 0, hy - 0.42], q = [0, hy];
  const perna = (k, cor, tn) => {
    let p, g = 0;
    if (corre) { const u = (a + k * PI) % VOLTA, ar = u < PI, l = Math.sin(u); p = [-0.42 * Math.cos(u) + 0.04, ar ? -l * 0.36 - 0.04 : -0.04]; g = ar ? 1.1 * (1 - u / PI) - 0.45 * (u / PI) : u > 5.4 ? (u - 5.4) * 0.9 : 0; }
    else if (pose === 'pula') { p = k ? [-0.36, -0.44] : [0.34, -0.4]; g = k ? 0.8 : -0.25; }
    else if (pose === 'cai') { const u = t / 70 + k * PI; p = [0.3 * Math.cos(u) + 0.1, -0.2 + 0.18 * Math.sin(u)]; g = Math.sin(u) * 0.6; }
    else p = [k ? -0.17 : 0.13, -0.04];
    const j = dobra(q, [p[0], p[1] - 0.07], 0.32, 0.32, -1); membro(x, [q, j, [p[0], p[1] - 0.07]], 0.17, cor); tenis(x, p, g, tn);
  };
  const braco = (k, cor) => {
    let co, m;
    if (corre || pose === 'cai') { const u = pose === 'cai' ? t / 60 + k * 2 : a + k * PI, h = 0.95 * Math.cos(u) - 0.1; co = [om[0] + 0.26 * Math.sin(h), om[1] + 0.08 + 0.26 * Math.cos(h)]; m = [co[0] + 0.25 * Math.sin(h + 1.7), co[1] + 0.25 * Math.cos(h + 1.7)]; }
    else if (pose === 'pula' || pose === 'festa') { const w = pose === 'festa' ? Math.sin(t / 110 + k) * 0.12 : 0; co = [om[0] + (k ? -0.26 : 0.27), om[1] - 0.04]; m = [co[0] + (k ? -0.08 : 0.1) + w, co[1] - 0.3]; }
    else { co = [om[0] + (k ? -0.1 : 0.04), om[1] + 0.3]; m = [co[0] + 0.12, co[1] + 0.2]; }
    membro(x, [[om[0], om[1] + 0.07], co, m], 0.13, cor); luva(x, m);
  };
  braco(1, s); perna(1, s, '#e8dcff');
  // camiseta com uma faixa branca
  x.save(); x.beginPath(); x.moveTo(om[0] - 0.2, om[1] - 0.04); x.quadraticCurveTo(om[0], om[1] - 0.14, om[0] + 0.21, om[1] - 0.02); x.lineTo(q[0] + 0.2, q[1] + 0.1); x.quadraticCurveTo(q[0], q[1] + 0.18, q[0] - 0.2, q[1] + 0.08); x.closePath(); forma(x, c, B);
  x.clip(); x.fillStyle = s; x.fillRect(-0.5, hy + 0.01, 1, 0.3); x.fillStyle = 'rgb(255 255 255 / .85)'; x.fillRect(-0.5, hy - 0.2, 1, 0.08); x.restore();
  perna(0, c, '#fff');
  cabeca(x, e, om[0] + 0.06, om[1] - 0.44, corre ? Math.sin(a * 2) * 0.05 + 0.06 : pose === 'festa' ? Math.sin(t / 160) * 0.14 : 0);
  braco(0, c);
}

/** De costas, para quem corre no próprio celular. */
export function bichoCostas(x, e, pose = 'corre', f = 0, t = 0) {
  const [c, s] = TONS[tom(e)], a = f * VOLTA, corre = pose === 'corre', sobe = corre ? Math.abs(Math.sin(a)) * 0.07 : 0, hy = -0.62 - sobe;
  x.save(); if (corre) x.rotate(Math.sin(a) * 0.035);
  for (const k of [-1, 1]) {
    const l = corre ? Math.max(0, Math.sin(a + (k > 0 ? PI : 0))) : pose === 'pula' ? 0.75 : pose === 'cai' ? 0.4 + 0.4 * Math.sin(t / 70 + k) : 0, p = [k * (0.17 + l * 0.05), -0.05 - l * 0.36];
    membro(x, [[k * 0.13, hy], [k * (0.17 + l * 0.07), (hy + p[1]) / 2 - 0.02], p], 0.18, s);
    // com o pé no alto aparece a sola
    if (l > 0.3) { oval(x, p[0], p[1] - 0.02, 0.13, 0.17); forma(x, '#fff', B); x.fillStyle = '#c9b8ea'; conta(3, i => { caixa(x, p[0] - 0.08, p[1] - 0.13 + i * 0.09, 0.16, 0.035, 0.015); x.fill(); }); }
    else { x.beginPath(); x.roundRect(p[0] - 0.13, p[1] - 0.13, 0.26, 0.2, [0.1, 0.1, 0.05, 0.05]); forma(x, '#fff', B); }
  }
  for (const k of [-1, 1]) {
    const w = corre ? Math.sin(a + (k > 0 ? 0 : PI)) : 0, alto = pose === 'pula' || pose === 'festa', co = [k * 0.43, hy - (alto ? 0.42 : 0.2)], m = alto ? [k * 0.52, hy - 0.76] : pose === 'cai' ? [k * 0.6, hy - 0.5 + Math.sin(t / 60 + k) * 0.25] : [k * (0.37 - w * 0.05), hy - 0.24 - w * 0.23];
    membro(x, [[k * 0.24, hy - 0.4], co, m], 0.14, c); luva(x, m, 0.105);
  }
  x.save(); x.beginPath(); x.roundRect(-0.3, hy - 0.5, 0.6, 0.62, [0.2, 0.2, 0.16, 0.16]); forma(x, c, B); x.clip(); x.fillStyle = s; x.fillRect(-0.5, hy - 0.04, 1, 0.3); x.fillStyle = 'rgb(255 255 255 / .85)'; x.fillRect(-0.5, hy - 0.27, 1, 0.09); x.restore();
  cabeca(x, e, 0, hy - 0.86, corre ? Math.sin(a) * 0.05 : 0, 0.52);
  x.restore();
}

/** No cabo de guerra: corpo jogado para trás, as duas mãos na corda. lado 1 puxa para a esquerda. forca de 0 a 1 inclina mais. */
export function bichoPuxa(x, e, lado, forca, t, pose = 'puxa') {
  const [c, s] = TONS[tom(e)];
  x.save(); x.scale(lado, 1);
  // olha para a direita (para o adversário) e se inclina para a esquerda
  const g = 0.3 + forca * 0.34, passo = Math.sin(t / 150) * 0.03, q = [-0.3 - forca * 0.16, -0.6 + forca * 0.1], om = [q[0] - Math.sin(g) * 0.46, q[1] - Math.cos(g) * 0.46], mao = [[0.2 - forca * 0.12, -0.86], [0.44 - forca * 0.12, -0.86]];
  const perna = (p, cor, tn, gi) => { const o = [p[0], p[1] - 0.07], j = dobra(q, o, 0.36, 0.36, -1); membro(x, [q, j, o], 0.17, cor); tenis(x, p, gi, tn); };
  const braco = (m, cor) => { const o = [om[0] + 0.04, om[1] + 0.07], j = dobra(o, m, 0.36, 0.36, 1); membro(x, [o, j, m], 0.13, cor); luva(x, m, 0.11); };
  braco(mao[1], s); perna([0.02 + passo, -0.04], s, '#e8dcff', -0.12);
  x.save(); x.translate(q[0], q[1]); x.rotate(-g); x.beginPath(); x.roundRect(-0.21, -0.52, 0.42, 0.64, [0.17, 0.17, 0.14, 0.14]); forma(x, c, B); x.clip(); x.fillStyle = s; x.fillRect(-0.5, -0.02, 1, 0.3); x.fillStyle = 'rgb(255 255 255 / .85)'; x.fillRect(-0.5, -0.26, 1, 0.08); x.restore();
  perna([0.26 - passo, -0.04], c, '#fff', -0.2);
  x.restore();
  // a cabeça não espelha: o desenho da pessoa fica sempre do lado certo
  cabeca(x, e, lado * (om[0] - Math.sin(g) * 0.4), om[1] - Math.cos(g) * 0.42, -lado * (g * 0.5 + (pose === 'puxa' ? Math.sin(t / 60) * 0.02 * forca : 0)));
  x.save(); x.scale(lado, 1); braco(mao[0], c); x.restore();
}
/** De frente, segurando a corda: é o adversário visto do próprio celular. */
export function bichoFrente(x, e, forca, t) {
  const [c, s] = TONS[tom(e)], hy = -0.56 + forca * 0.06, g = Math.sin(t / 130) * 0.02 * (0.4 + forca);
  x.save(); x.rotate(g);
  for (const k of [-1, 1]) { membro(x, [[k * 0.14, hy], [k * 0.36, -0.36], [k * 0.34, -0.1]], 0.18, s); x.beginPath(); x.roundRect(k * 0.36 - 0.15, -0.16, 0.3, 0.2, [0.12, 0.12, 0.05, 0.05]); forma(x, '#fff', B); }
  x.beginPath(); x.roundRect(-0.3, hy - 0.46, 0.6, 0.58, [0.2, 0.2, 0.16, 0.16]); x.save(); forma(x, c, B); x.clip(); x.fillStyle = s; x.fillRect(-0.5, hy - 0.04, 1, 0.3); x.fillStyle = 'rgb(255 255 255 / .85)'; x.fillRect(-0.5, hy - 0.25, 1, 0.09); x.restore();
  cabeca(x, e, 0, hy - 0.82 - forca * 0.03, Math.sin(t / 170) * 0.05, 0.52);
  for (const k of [-1, 1]) { membro(x, [[k * 0.25, hy - 0.36], [k * 0.36, hy - 0.1], [k * 0.07, hy - 0.14 + k * 0.06]], 0.14, c); luva(x, [k * 0.06, hy - 0.14 + k * 0.07], 0.12); }
  x.restore();
}
/** Corda trançada por uma lista de pontos. */
export const cordame = (x, p, w) => {
  const risca = () => { x.beginPath(); p.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); };
  x.lineCap = x.lineJoin = 'round'; x.strokeStyle = TINTA; x.lineWidth = w * 1.55; risca(); x.strokeStyle = '#e6b061'; x.lineWidth = w; risca();
  x.strokeStyle = '#b0722b'; x.lineWidth = w; x.lineCap = 'butt'; x.setLineDash([w * 0.28, w * 0.75]); risca(); x.setLineDash([]);
};
export const sombra = (x, w, o = 0.3) => { oval(x, 0, 0, w, w * 0.26); x.fillStyle = `rgb(27 6 64 / ${o})`; x.fill(); };
/** Labaredas do turbo, saindo para trás. */
export function chama(x, t, w = 1) {
  for (const [cor, k, l] of [['#ff5a1f', 1, 1.25], ['#ffb01f', 0.72, 0.95], ['#fff3a8', 0.42, 0.6]]) {
    x.beginPath(); x.moveTo(0, -0.34 * k * w);
    conta(5, i => { const y = (-0.34 + ((i + 0.5) * 0.68) / 5) * k * w, r = l * w * (0.75 + 0.35 * Math.sin(t / 34 + i * 2.1 + k * 4)) * (1 - Math.abs(i - 2) * 0.2); x.quadraticCurveTo(-r * 0.5, y - 0.06, -r, y); x.quadraticCurveTo(-r * 0.4, y + 0.03, -r * 0.24, (-0.34 + ((i + 1) * 0.68) / 5) * k * w); });
    x.lineTo(0, 0.34 * k * w); x.closePath(); x.fillStyle = cor; x.fill();
  }
}

// ---------- figuras avulsas (obstáculos, estrela), desenhadas uma vez: { c, w, h } em metros, com a base no meio de baixo
const PX = 120, figuras = new Map();
const figura = (nome, w, h, f) => { if (!figuras.has(nome)) figuras.set(nome, { w, h, c: folha(w * PX, h * PX, x => { x.scale(PX, PX); x.translate(w / 2, h - 0.08); f(x); }) }); return figuras.get(nome); };
/** Copia a figura com a base em (a, b); k é o tamanho do metro em pixels. */
export const poe2 = (x, f, a, b, k, larg = 1) => x.drawImage(f.c, a - (f.w * k * larg) / 2, b - (f.h - 0.08) * k, f.w * k * larg, f.h * k);
const b2 = 0.05;
const caixote = (x, a, b, w, h, d) => {
  // tampo, frente e ripas
  poli(x, [[a, b - h], [a + d, b - h - d * 0.8], [a + w - d * 0.4, b - h - d * 0.8], [a + w, b - h]]); forma(x, '#ffd58a', b2);
  caixa(x, a, b - h, w, h, 0.04); forma(x, degrade(x, b - h, b, '#f7b552', '#d9862b'), b2);
  x.strokeStyle = '#b5631a'; x.lineWidth = 0.035; conta(3, i => { x.beginPath(); x.moveTo(a, b - h + (h * (i + 1)) / 4); x.lineTo(a + w, b - h + (h * (i + 1)) / 4); x.stroke(); });
  const r = 0.17; x.save(); caixa(x, a, b - h, w, h, 0.04); x.clip();
  x.lineWidth = r; x.strokeStyle = '#a85a15'; x.beginPath(); x.moveTo(a, b); x.lineTo(a + w, b - h); x.stroke(); x.lineWidth = r - 0.05; x.strokeStyle = '#ffcb73'; x.stroke();
  x.strokeStyle = '#a85a15'; x.lineWidth = r * 2; x.strokeRect(a, b - h, w, h); x.strokeStyle = '#ffcb73'; x.lineWidth = r * 2 - 0.06; x.strokeRect(a, b - h, w, h); x.restore();
  x.fillStyle = '#8a4710'; for (const [u, v] of [[0.08, 0.08], [w - 0.08, 0.08], [0.08, h - 0.08], [w - 0.08, h - 0.08]]) { oval(x, a + u, b - h + v, 0.028); x.fill(); }
};
export const ALTOS = [
  () => figura('caixotes', 2.1, 2.5, x => { caixote(x, -0.88, -0.06, 1.76, 1.12, 0.2); caixote(x, -0.62, -1.3, 1.24, 0.92, 0.16); }),
  () => figura('pedra', 2.2, 2.3, x => {
    x.beginPath(); x.moveTo(-0.96, -0.05); x.lineTo(-1.02, -0.72); x.lineTo(-0.72, -1.5); x.lineTo(-0.2, -2.05); x.lineTo(0.42, -1.96); x.lineTo(0.88, -1.32); x.lineTo(1.02, -0.6); x.lineTo(0.94, -0.05); x.closePath(); forma(x, degrade(x, -2.05, 0, '#c3b6e6', '#7c6cab'), b2);
    poli(x, [[-0.72, -1.5], [-0.2, -2.05], [0.42, -1.96], [0.16, -1.42], [-0.34, -1.22]]); x.fillStyle = '#e6defa'; x.fill();
    poli(x, [[0.16, -1.42], [0.42, -1.96], [0.88, -1.32], [1.02, -0.6], [0.94, -0.05], [0.4, -0.05], [0.52, -0.8]]); x.fillStyle = '#6a5a99'; x.fill();
    x.strokeStyle = '#54457f'; x.lineWidth = 0.045; x.lineCap = 'round'; x.beginPath(); x.moveTo(-0.5, -0.9); x.lineTo(-0.3, -0.7); x.lineTo(-0.36, -0.45); x.moveTo(0.72, -0.85); x.lineTo(0.8, -0.6); x.stroke();
    x.fillStyle = '#58c46a'; for (const [a, r] of [[-0.82, 0.2], [-0.56, 0.15], [0.74, 0.18]]) { oval(x, a, -0.1, r, r * 0.7); forma(x, '#58c46a', 0.04); }
  }),
  () => figura('pneus', 2.1, 2.7, x => conta(4, i => {
    const y = -0.1 - i * 0.55, d = i % 2 ? 0.06 : -0.04;
    x.beginPath(); x.roundRect(-0.86 + d, y - 0.5, 1.72, 0.52, 0.24); forma(x, i % 2 ? degrade(x, y - 0.5, y, '#fff', '#c9bfe0') : degrade(x, y - 0.5, y, '#ff5a72', '#c40f38'), b2);
    x.strokeStyle = 'rgb(27 6 64 / .35)'; x.lineWidth = 0.05; conta(7, k => { x.beginPath(); x.moveTo(-0.6 + d + k * 0.2, y - 0.4); x.lineTo(-0.6 + d + k * 0.2, y - 0.1); x.stroke(); });
    if (i === 3) { oval(x, d, y - 0.49, 0.72, 0.2); forma(x, '#ede6fb', b2); oval(x, d, y - 0.49, 0.36, 0.1); x.fillStyle = '#35234f'; x.fill(); }
  })),
];
const cone = (x, a, b, k = 1) => { x.save(); x.translate(a, b); x.scale(k, k); x.beginPath(); x.roundRect(-0.3, -0.1, 0.6, 0.12, 0.04); forma(x, '#e8550f', b2); poli(x, [[-0.2, -0.1], [-0.05, -0.74], [0.05, -0.74], [0.2, -0.1]]); forma(x, degrade(x, -0.74, 0, '#ff9a3c', '#f2600c'), b2); x.fillStyle = '#fff'; poli(x, [[-0.155, -0.3], [-0.115, -0.47], [0.115, -0.47], [0.155, -0.3]]); x.fill(); x.restore(); };
const listrada = (x, p, q, h, y) => { // tábua listrada entre dois pontos do chão
  const n = 6, l = (a, b, u) => a + (b - a) * u;
  poli(x, [[p[0], p[1] - y], [q[0], q[1] - y], [q[0], q[1] - y - h], [p[0], p[1] - y - h]]); forma(x, '#fff', b2);
  conta(n, i => { if (i % 2) return; const u = i / n, v = (i + 1) / n; poli(x, [[l(p[0], q[0], u), l(p[1], q[1], u) - y], [l(p[0], q[0], v), l(p[1], q[1], v) - y], [l(p[0], q[0], v), l(p[1], q[1], v) - y - h], [l(p[0], q[0], u), l(p[1], q[1], u) - y - h]]); x.fillStyle = '#f21d4a'; x.fill(); });
};
const tronco = (x, p, q, r) => {
  x.lineCap = 'round'; x.beginPath(); x.moveTo(p[0], p[1] - r); x.lineTo(q[0], q[1] - r); x.lineWidth = r * 2 + b2 * 2; x.strokeStyle = TINTA; x.stroke(); x.lineWidth = r * 2; x.strokeStyle = '#a4622b'; x.stroke();
  x.lineWidth = r * 0.5; x.strokeStyle = '#c98546'; x.beginPath(); x.moveTo(p[0], p[1] - r * 1.45); x.lineTo(q[0], q[1] - r * 1.45); x.stroke();
};
export const BAIXOS = [
  () => figura('barreira', 2.1, 1.05, x => { for (const k of [-0.74, 0.74]) { caixa(x, k - 0.06, -0.8, 0.12, 0.78, 0.04); forma(x, '#8f7bc4', b2); caixa(x, k - 0.18, -0.1, 0.36, 0.1, 0.04); forma(x, '#8f7bc4', b2); } listrada(x, [-0.92, 0], [0.92, 0], 0.34, 0.46); }),
  () => figura('tronco', 2.2, 0.95, x => { tronco(x, [-0.66, -0.06], [0.66, -0.06], 0.32); for (const k of [0.68]) { oval(x, k, -0.38, 0.2, 0.32); forma(x, '#f2c78a', b2); oval(x, k, -0.38, 0.11, 0.19); x.strokeStyle = '#c08a4a'; x.lineWidth = 0.035; x.stroke(); } x.save(); x.translate(-0.3, -0.66); x.rotate(-0.5); oval(x, 0, -0.08, 0.1, 0.17); forma(x, '#5bcf5f', 0.045); x.restore(); }),
  () => figura('cones', 2.1, 0.95, x => conta(3, i => cone(x, -0.66 + i * 0.66, -0.05, 1.05))),
];
/** Os mesmos obstáculos baixos vistos de lado, atravessados na pista. (dx, dy) leva da beira de cá à beira de lá. */
export const baixoLado = (m, dx, dy) => figura(`lado${m}${dx.toFixed(2)}${dy.toFixed(2)}`, dx + 1.6, dy + 1.5, x => {
  const p = [-dx / 2 * 0.8, -0.1 - dy * 0.1], q = [dx / 2 * 0.8, -0.1 - dy * 0.9];
  if (m === 0) { for (const [a, b] of [q, p]) { caixa(x, a - 0.22, b - 0.06, 0.44, 0.1, 0.04); forma(x, '#8f7bc4', b2); caixa(x, a - 0.05, b - 0.8, 0.1, 0.76, 0.04); forma(x, '#8f7bc4', b2); } listrada(x, p, q, 0.36, 0.44); }
  else if (m === 1) { tronco(x, p, q, 0.33); oval(x, p[0] - 0.02, p[1] - 0.33, 0.31, 0.33); forma(x, '#f2c78a', b2); oval(x, p[0] - 0.02, p[1] - 0.33, 0.17, 0.18); x.strokeStyle = '#c08a4a'; x.lineWidth = 0.04; x.stroke(); }
  else conta(3, i => { const u = (2 - i) / 2; cone(x, p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, 1.08); });
});
export const estrela = () => figura('estrela', 0.9, 0.9, x => {
  const p = (r1, r2) => { x.beginPath(); conta(10, i => { const a = (i / 10) * VOLTA - PI / 2, r = i % 2 ? r2 : r1; x[i ? 'lineTo' : 'moveTo'](r * Math.cos(a), -0.44 + r * Math.sin(a)); }); x.closePath(); };
  p(0.37, 0.19); forma(x, degrade(x, -0.8, -0.1, '#fff27a', '#ffb300'), 0.055); p(0.2, 0.1); x.fillStyle = '#fffbd0'; x.fill();
});
export const raiozinho = () => figura('raio', 0.9, 1.1, x => { poli(x, [[0.1, -1.02], [-0.34, -0.46], [-0.04, -0.46], [-0.14, -0.08], [0.34, -0.66], [0.04, -0.66]]); forma(x, '#aef6ff', 0.055); });
/** Setas do turbo no chão, entre quatro cantos já projetados: perto-esquerda, perto-direita, longe-direita, longe-esquerda. */
export function tapete(x, [a, b, c, d], t) {
  const m = (u, v) => { const p = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], q = [d[0] + (c[0] - d[0]) * u, d[1] + (c[1] - d[1]) * u]; return [p[0] + (q[0] - p[0]) * v, p[1] + (q[1] - p[1]) * v]; };
  poli(x, [a, b, c, d]); x.lineWidth = 5; x.lineJoin = 'round'; x.strokeStyle = TINTA; x.stroke(); x.fillStyle = '#0fa8ea'; x.fill();
  conta(3, i => { const v = ((i / 3 + t / 520) % 1) * 0.78; x.globalAlpha = Math.min(1, v * 6, (0.78 - v) * 7 + 0.15); poli(x, [m(0.1, v), m(0.5, v + 0.2), m(0.9, v), m(0.9, v + 0.14), m(0.5, v + 0.34 > 1 ? 1 : v + 0.34), m(0.1, v + 0.14)]); x.fillStyle = '#eaffff'; x.fill(); });
  x.globalAlpha = 1;
}

// ---------- cenários
export const CENAS = [
  { nome: 'parque', ceu: ['#2ea8ff', '#8fdcff', '#e4fbff'], chao: ['#6fdc63', '#5ecb55'], pista: ['#ff8f52', '#f77f42'], beira: '#fff', linha: '#fff4e2', bruma: '#dff6ff', escuro: '#3aa84b' },
  { nome: 'praia', ceu: ['#12b7f5', '#7fe6f5', '#fff0c2'], chao: ['#ffe2a0', '#ffd98c'], pista: ['#c98b5a', '#bd7f4f'], beira: '#fff3d6', linha: '#ffe9c4', bruma: '#fff3d2', escuro: '#eab968' },
  { nome: 'noite', ceu: ['#150a4a', '#4a1f9e', '#d14fc0'], chao: ['#2c4fb5', '#27479f'], pista: ['#5b3bc4', '#5333b5'], beira: '#54f0ff', linha: '#c9b4ff', bruma: '#a64ac0', escuro: '#1c2f7a' },
];
const bola2 = (x, a, b, r, c1, c2) => { oval(x, a, b, r); forma(x, c1, r * 0.09); x.save(); oval(x, a, b, r); x.clip(); oval(x, a + r * 0.3, b + r * 0.34, r); x.fillStyle = c2; x.globalCompositeOperation = 'source-atop'; x.globalAlpha = 0.55; x.fill(); x.restore(); };
/** Uma árvore, um coqueiro ou um poste, com h de altura e a base em (a, b). */
export function planta(x, cena, tipo, a, b, h) {
  x.save(); x.translate(a, b); x.scale(h, h);
  if (cena === 1) {
    x.beginPath(); x.moveTo(-0.05, 0); x.quadraticCurveTo(-0.02, -0.4, 0.09, -0.76); x.lineTo(0.15, -0.74); x.quadraticCurveTo(0.07, -0.4, 0.06, 0); x.closePath(); forma(x, '#b9793f', 0.014);
    x.strokeStyle = '#8f5626'; x.lineWidth = 0.012; conta(6, i => { x.beginPath(); x.moveTo(-0.035 + i * 0.013, -0.1 - i * 0.1); x.lineTo(0.065 + i * 0.012, -0.12 - i * 0.1); x.stroke(); });
    for (const [g, l, c] of [[-2.75, 0.4, '#1f9a4a'], [-0.35, 0.4, '#1f9a4a'], [-2.2, 0.38, '#35bd59'], [-0.95, 0.38, '#35bd59'], [2.85, 0.34, '#2aad50'], [0.2, 0.34, '#2aad50'], [-1.57, 0.3, '#4fd46c']]) { x.save(); x.translate(0.12, -0.76); x.rotate(g); x.beginPath(); x.moveTo(0, -0.02); x.quadraticCurveTo(l * 0.55, -0.15, l, 0.06); x.quadraticCurveTo(l * 0.5, 0.02, 0, 0.03); x.closePath(); forma(x, c, 0.012); x.restore(); }
    for (const [u, v] of [[0.08, -0.72], [0.16, -0.71]]) { oval(x, u, v, 0.035); forma(x, '#8a4b1c', 0.01); }
  } else if (cena === 2) {
    if (tipo % 2) { caixa(x, -0.025, -0.8, 0.05, 0.8, 0.02); forma(x, '#3a2a80', 0.012); const g = x.createRadialGradient(0, -0.86, 0.02, 0, -0.86, 0.3); g.addColorStop(0, 'rgb(255 240 150 / .8)'); g.addColorStop(1, 'rgb(255 240 150 / 0)'); x.fillStyle = g; x.fillRect(-0.35, -1.2, 0.7, 0.7); oval(x, 0, -0.86, 0.09); forma(x, '#fff3a0', 0.014); }
    else { caixa(x, -0.045, -0.4, 0.09, 0.4, 0.02); forma(x, '#5a3bb0', 0.012); bola2(x, 0, -0.6, 0.27, '#2fc7b0', '#168a8f'); const cs = ['#ffd21f', '#ff5aa8', '#7ff0ff', '#fff']; conta(9, i => { oval(x, Math.cos(i * 2.4) * 0.05 * Math.sqrt(i) * 1.6, -0.6 + Math.sin(i * 2.4) * 0.05 * Math.sqrt(i) * 1.6, 0.02); x.fillStyle = cs[i % 4]; x.fill(); }); }
  } else if (tipo % 3 === 1) { // pinheiro
    caixa(x, -0.045, -0.24, 0.09, 0.24, 0.02); forma(x, '#9a5b2c', 0.012);
    conta(3, i => { const w = 0.29 - i * 0.065, y = -0.18 - i * 0.24; x.beginPath(); x.moveTo(-w, y); x.quadraticCurveTo(0, y + 0.07, w, y); x.lineTo(0, y - 0.36); x.closePath(); forma(x, ['#1f9a56', '#2bb263', '#40c874'][i], 0.013); });
  } else {
    caixa(x, -0.055, -0.4, 0.11, 0.4, 0.03); forma(x, '#a8662f', 0.013);
    for (const [u, v, r] of [[-0.17, -0.48, 0.19], [0.18, -0.5, 0.18], [0, -0.7, 0.24]]) { oval(x, u, v, r); x.lineWidth = 0.028; x.strokeStyle = TINTA; x.stroke(); }
    for (const [u, v, r, c] of [[-0.17, -0.48, 0.19, '#35b552'], [0.18, -0.5, 0.18, '#2ea84b'], [0, -0.7, 0.24, '#4dcc60'], [-0.06, -0.77, 0.12, '#7ae07f']]) { oval(x, u, v, r); x.fillStyle = c; x.fill(); }
    if (tipo % 3 === 2) for (const [u, v] of [[-0.18, -0.5], [0.15, -0.56], [0.03, -0.78], [-0.05, -0.6]]) { oval(x, u, v, 0.032); forma(x, '#ff4a5e', 0.009); }
  }
  x.restore();
}
/** Céu com sol, lua ou fogos. */
export const ceu = (cena, w, h) => folha(w, h, x => {
  x.fillStyle = degrade(x, 0, h, ...CENAS[cena].ceu); x.fillRect(0, 0, w, h);
  const r = dado(cena + 5), m = Math.min(w, h * 2);
  if (cena === 2) {
    conta(70, () => { x.globalAlpha = 0.35 + r() * 0.65; oval(x, r() * w, r() * h * 0.7, 0.7 + r() * m * 0.0022); x.fillStyle = '#fff'; x.fill(); }); x.globalAlpha = 1;
    oval(x, w * 0.8, h * 0.22, h * 0.1); x.fillStyle = '#fff6cf'; x.fill(); x.save(); x.clip(); oval(x, w * 0.8 - h * 0.05, h * 0.2, h * 0.095); x.fillStyle = 'rgb(74 31 158 / .3)'; x.fill(); x.restore();
    for (const [u, v, c] of [[0.2, 0.2, '#ffd21f'], [0.42, 0.13, '#ff5aa8'], [0.62, 0.27, '#54f0ff']]) conta(18, i => { const a = (i / 18) * VOLTA; x.strokeStyle = c; x.lineWidth = h * 0.006; x.lineCap = 'round'; x.globalAlpha = 0.85; x.beginPath(); for (const k of [0.045, 0.1]) x[k < 0.05 ? 'moveTo' : 'lineTo'](u * w + Math.cos(a) * h * k, v * h + Math.sin(a) * h * k); x.stroke(); }), x.globalAlpha = 1;
  } else {
    const a = w * 0.8, b = h * 0.24, g = x.createRadialGradient(a, b, h * 0.05, a, b, h * 0.5); g.addColorStop(0, 'rgb(255 250 200 / .95)'); g.addColorStop(0.25, 'rgb(255 245 180 / .45)'); g.addColorStop(1, 'rgb(255 245 180 / 0)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    oval(x, a, b, h * 0.095); x.fillStyle = '#fff7b8'; x.fill();
  }
});
/** Faixa que se repete para o lado sem emenda: cada desenho perto da borda sai também do outro lado. */
const faixa = (w, h, f) => folha(w, h, x => { for (const d of [0, -w, w]) { x.save(); x.translate(d, 0); f(x); x.restore(); } });
export const nuvens = (cena, w, h) => faixa(w, h, x => {
  const r = dado(cena + 11); x.fillStyle = cena === 2 ? '#6d3bb4' : '#fff';
  conta(5, i => { const a = ((i + 0.2 + r() * 0.5) / 5) * w, b = h * (0.18 + r() * 0.5), k = h * (0.1 + r() * 0.09); for (const [u, v, s] of [[-1.5, 0.15, 0.7], [-0.6, -0.35, 1], [0.6, -0.15, 0.95], [1.6, 0.2, 0.65]]) { oval(x, a + u * k, b + v * k, s * k); x.fill(); } caixa(x, a - 2.1 * k, b + 0.1 * k, 4.3 * k, 0.75 * k, 0.37 * k); x.fill(); });
});
/** O que fica lá no fundo, apoiado na linha do chão. */
export const longe = (cena, w, h) => faixa(w, h, x => {
  const r = dado(cena + 23);
  if (cena === 0) for (const [n, a, c] of [[4, 0.95, '#a9dcf2'], [5, 0.62, '#8fd1c4']]) conta(n, i => { const m = ((i + 0.5) / n) * w, l = (w / n) * (0.75 + r() * 0.3), t = h * a * (0.75 + r() * 0.25); x.beginPath(); x.moveTo(m - l, h); x.quadraticCurveTo(m - l * 0.35, h - t * 0.75, m, h - t); x.quadraticCurveTo(m + l * 0.35, h - t * 0.75, m + l, h); x.closePath(); x.fillStyle = c; x.fill(); if (n === 4) { poli(x, [[m - l * 0.16, h - t * 0.86], [m, h - t], [m + l * 0.16, h - t * 0.86], [m + l * 0.07, h - t * 0.83], [m, h - t * 0.88], [m - l * 0.07, h - t * 0.82]]); x.fillStyle = '#fff'; x.fill(); } });
  else if (cena === 1) {
    conta(3, i => { const m = ((i + 0.3 + r() * 0.4) / 3) * w, l = w * (0.07 + r() * 0.05); x.beginPath(); x.moveTo(m - l, h * 0.56); x.quadraticCurveTo(m, h * (0.05 + r() * 0.2), m + l, h * 0.56); x.closePath(); x.fillStyle = '#69c3b0'; x.fill(); });
    x.fillStyle = degrade(x, h * 0.55, h, '#1fb4e8', '#5fe0ea'); x.fillRect(0, h * 0.55, w, h);
    x.fillStyle = 'rgb(255 255 255 / .65)'; conta(26, () => { caixa(x, r() * w, h * (0.6 + r() * 0.35), w * (0.01 + r() * 0.025), h * 0.014, 9); x.fill(); });
    conta(3, i => { const m = ((i + 0.65) / 3) * w, k = h * 0.32, y = h * 0.68; poli(x, [[m, y - k], [m, y - k * 0.12], [m + k * 0.5, y - k * 0.12]]); forma(x, ['#ff5aa8', '#ffd21f', '#fff'][i], h * 0.008); poli(x, [[m - k * 0.06, y - k * 0.85], [m - k * 0.06, y - k * 0.12], [m - k * 0.36, y - k * 0.12]]); forma(x, '#fff', h * 0.008); poli(x, [[m - k * 0.45, y - k * 0.08], [m + k * 0.55, y - k * 0.08], [m + k * 0.36, y + k * 0.12], [m - k * 0.3, y + k * 0.12]]); forma(x, '#8a4b1c', h * 0.008); });
  } else for (const [n, a, c, j] of [[14, 0.95, '#3a1f8f', 0.25], [11, 0.66, '#2a1470', 0.7]]) conta(n, i => { const l = w / n, m = i * l, t = h * a * (0.55 + r() * 0.45); x.fillStyle = c; x.fillRect(m, h - t, l * 1.02, t); if (r() < 0.4) x.fillRect(m + l * 0.45, h - t - h * 0.09, l * 0.07, h * 0.1); conta(Math.floor(t / (h * 0.09)), v => conta(3, u => { if (r() < j) { x.fillStyle = ['#ffd86b', '#ffe9a8', '#7ff0ff'][Math.floor(r() * 2.4)]; x.globalAlpha = 0.85; x.fillRect(m + l * (0.17 + u * 0.27), h - t + h * (0.03 + v * 0.09), l * 0.14, h * 0.045); x.globalAlpha = 1; } })); });
});
/** Morros com árvores, coqueiros com guarda-sóis ou prédios iluminados, logo atrás da torcida. */
export const perto = (cena, w, h) => faixa(w, h, x => {
  const r = dado(cena + 37), cor = ['#7cd87f', '#f6cf86', '#2b2f8f'][cena], cor2 = ['#67c96e', '#eec277', '#262980'][cena];
  conta(5, i => { const m = ((i + 0.4) / 5) * w; oval(x, m, h * 1.04, w * 0.17, h * (0.34 + r() * 0.16)); x.fillStyle = i % 2 ? cor : cor2; x.fill(); }); x.fillStyle = cor; x.fillRect(0, h * 0.9, w, h);
  conta(9, i => { const m = ((i + 0.15 + r() * 0.6) / 9) * w; planta(x, cena, i, m, h * (0.8 + r() * 0.08), h * (cena === 1 ? 0.62 : 0.5) * (0.8 + r() * 0.35)); });
  if (cena === 1) conta(4, i => { const m = ((i + 0.8) / 4) * w, k = h * 0.2, y = h * 0.93; x.lineWidth = h * 0.012; x.strokeStyle = TINTA; x.beginPath(); x.moveTo(m, y); x.lineTo(m, y - k); x.stroke(); x.beginPath(); x.moveTo(m - k * 0.8, y - k * 0.75); x.quadraticCurveTo(m, y - k * 1.9, m + k * 0.8, y - k * 0.75); x.closePath(); forma(x, ['#ff5aa8', '#22c8ff', '#ffd21f', '#ff7a3c'][i], h * 0.008); x.save(); x.clip(); x.fillStyle = '#fff'; x.fillRect(m - k * 0.28, y - k * 2, k * 0.56, k * 2); x.restore(); });
});
const ROUPAS = ['#ff3d8f', '#ffc81a', '#22c8ff', '#6fe04a', '#ff8a1f', '#a356ff', '#fff', '#ff5a5a'], PELES = ['#ffd9b0', '#c98a5a', '#8a5a3a', '#f2b98a', '#5f3b26'];
/** Arquibancada em três fileiras. quadro 0 ou 1: braços para baixo ou para cima. */
export const torcida = (w, h, quadro) => faixa(w, h, x => {
  const r = dado(71);
  conta(3, l => {
    const n = 22 + l, k = h * 0.155, base = h * (0.46 + l * 0.25);
    x.fillStyle = ['#6a4bc0', '#5d3fb2', '#5034a3'][l]; x.fillRect(0, base - h * 0.02, w, h); x.fillStyle = 'rgb(27 6 64 / .35)'; x.fillRect(0, base - h * 0.02, w, h * 0.02);
    conta(n, i => {
      const a = ((i + 0.5 + (r() - 0.5) * 0.35) / n) * w, alto = (i * 7 + l * 3 + Math.floor(r() * 2)) % 2 === quadro, y = base - (alto ? k * 0.32 : 0), c = ROUPAS[Math.floor(r() * 8)], p = PELES[Math.floor(r() * 5)];
      if (alto) { x.lineCap = 'round'; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(a + s * k * 0.36, y - k * 0.3); x.lineTo(a + s * k * 0.62, y - k * 1.25); x.lineWidth = k * 0.32; x.strokeStyle = TINTA; x.stroke(); x.lineWidth = k * 0.2; x.strokeStyle = p; x.stroke(); } }
      caixa(x, a - k * 0.45, y - k * 0.55, k * 0.9, k * 1.3, k * 0.35); forma(x, c, k * 0.06); oval(x, a, y - k * 0.95, k * 0.42); forma(x, p, k * 0.06);
      x.beginPath(); x.arc(a, y - k * 1.02, k * 0.42, PI * 1.02, PI * 1.98); x.closePath(); x.fillStyle = ['#2a1530', '#5a2d14', '#1b0640', '#d99a2b'][Math.floor(r() * 4)]; x.fill();
      if (alto) { x.beginPath(); x.arc(a, y - k * 0.86, k * 0.17, 0, PI); x.closePath(); x.fillStyle = TINTA; x.fill(); }
    });
  });
});
/** Placas da beira da pista. */
export const placas = (w, h, textos) => faixa(w, h, x => {
  const n = 5, l = w / n, cs = [['#ff2f86', '#fff'], ['#ffd21f', TINTA], ['#22c8ff', TINTA], ['#6a35c9', '#fff'], ['#5be04a', TINTA]];
  conta(n, i => {
    x.beginPath(); x.rect(i * l + h * 0.04, h * 0.08, l - h * 0.08, h * 0.84); forma(x, cs[i][0], h * 0.05);
    x.fillStyle = 'rgb(255 255 255 / .22)'; x.fillRect(i * l + h * 0.04, h * 0.08, l - h * 0.08, h * 0.26);
    const t = textos[i % textos.length]; let f = h * 0.56; x.font = `${f}px "Lilita One"`; const m = x.measureText(t).width; if (m > l * 0.84) f *= (l * 0.84) / m;
    x.font = `${f}px "Lilita One"`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = cs[i][1]; x.fillText(t, (i + 0.5) * l, h * 0.53);
  });
});
/** Quadros prontos de alguém correndo de costas: no celular, os rivais são só copiados. */
const passos = new Map();
export const rival = (e, f) => {
  const i = Math.floor((((f % 1) + 1) % 1) * 6), k = e + i;
  if (!passos.has(k)) passos.set(k, { w: 1.5, h: 2.3, c: folha(1.5 * 80, 2.3 * 80, x => { x.scale(80, 80); x.translate(0.75, 2.22); bichoCostas(x, e, 'corre', i / 6); }) });
  return passos.get(k);
};
/** Pórtico por cima da pista, com uma faixa escrita. */
export const portico = (texto, larg, cor = '#ff2f86') => figura(`portico${texto}${cor}`, larg + 0.8, 6, x => {
  for (const s of [-1, 1]) { caixa(x, (s * larg) / 2 - 0.17, -5.2, 0.34, 5.2, 0.08); forma(x, degrade(x, -5.2, 0, '#fff', '#c9b8ea'), 0.06); x.fillStyle = cor; conta(5, i => { x.fillRect((s * larg) / 2 - 0.17, -0.9 - i * 0.9, 0.34, 0.42); }); caixa(x, (s * larg) / 2 - 0.36, -0.22, 0.72, 0.24, 0.08); forma(x, '#8f7bc4', 0.05); }
  const y = -5.65, h = 1.5; caixa(x, -larg / 2 - 0.3, y, larg + 0.6, h, 0.16); forma(x, degrade(x, y, y + h, '#fff', '#fff'), 0.07);
  x.save(); caixa(x, -larg / 2 - 0.3, y, larg + 0.6, h, 0.16); x.clip(); x.fillStyle = TINTA; conta(Math.ceil((larg + 0.6) / 0.25), i => conta(2, j => { x.fillRect(-larg / 2 - 0.3 + i * 0.25, y + (i % 2) * 0.13 + j * 1.24, 0.25, 0.13); })); x.restore();
  x.fillStyle = cor; x.fillRect(-larg / 2 - 0.3, y + 0.26, larg + 0.6, h - 0.52); x.fillStyle = 'rgb(255 255 255 / .25)'; x.fillRect(-larg / 2 - 0.3, y + 0.26, larg + 0.6, 0.32);
  let f = 0.86; x.font = `${f}px "Lilita One"`; const m = x.measureText(texto).width; if (m > larg * 0.94) { f *= (larg * 0.94) / m; x.font = `${f}px "Lilita One"`; }
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 0.14; x.strokeStyle = TINTA; x.strokeText(texto, 0, y + h / 2 + 0.03); x.fillStyle = '#fff'; x.fillText(texto, 0, y + h / 2 + 0.03);
});
/** Texto com contorno, no estilo dos títulos do app. */
export const letreiro2 = (x, t, a, b, px, cor = '#fff') => { x.font = `${px}px "Lilita One"`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = px * 0.26; x.strokeStyle = TINTA; x.strokeText(t, a, b); x.fillStyle = cor; x.fillText(t, a, b); };
const coroa = () => figura('coroa', 0.8, 0.7, x => { poli(x, [[-0.3, -0.06], [-0.36, -0.46], [-0.16, -0.28], [0, -0.56], [0.16, -0.28], [0.36, -0.46], [0.3, -0.06]]); forma(x, degrade(x, -0.56, 0, '#fff27a', '#ffb300'), 0.055); for (const [a, b] of [[-0.36, -0.46], [0, -0.56], [0.36, -0.46]]) { oval(x, a, b, 0.06); forma(x, '#ff3d8f', 0.04); } });
export { coroa };
export const tons = e => TONS[tom(e)];

// ---------- pedacinhos: poeira, estilhaço, brilho. Uma lista só, com limite, para nunca pesar.
export function pedacinhos(max = 140) {
  const l = [];
  return {
    solta(n, f) { for (let i = 0; i < n && l.length < max; i++) l.push({ v: 0, gira: Math.random() * 6, ...f(i) }); },
    anda(dt) { for (let i = l.length - 1; i >= 0; i--) { const p = l[i]; p.v += dt / p.vida; if (p.v >= 1) { l.splice(i, 1); continue; } p.x += (p.vx * dt) / 1000; p.y += (p.vy * dt) / 1000; p.vy += ((p.g || 0) * dt) / 1000; p.gira += dt / 90; } },
    pinta(x) {
      for (const p of l) {
        x.globalAlpha = Math.min(1, (1 - p.v) * 2) * (p.o ?? 1); x.fillStyle = p.cor;
        if (p.tipo === 'lasca') { x.save(); x.translate(p.x, p.y); x.rotate(p.gira); x.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); x.restore(); }
        else { oval(x, p.x, p.y, p.r * (p.cresce ? 0.6 + p.v * 1.2 : 1 - p.v * 0.6)); x.fill(); }
      }
      x.globalAlpha = 1;
    },
  };
}
/** Cores dos cacos de cada obstáculo. */
export const CACOS = { A: [['#ffcb73', '#d9862b', '#a85a15'], ['#c3b6e6', '#7c6cab', '#e6defa'], ['#ff5a72', '#fff', '#c40f38']], B: [['#f21d4a', '#fff', '#8f7bc4'], ['#a4622b', '#c98546', '#f2c78a'], ['#ff9a3c', '#fff', '#e8550f']] };
/** O nome no espaço que há: tira os sobrenomes antes de diminuir a letra. */
export const encurta = (x, n, tam, cabe) => {
  const p = n.trim().split(/\s+/); x.font = `${tam}px "Lilita One"`;
  while (p.length > 1 && (x.measureText(p.join(' ')).width * 0.8 > cabe || /^(d[aeo]s?|e)$/i.test(p[p.length - 1]))) p.pop();
  if (p.length === 1 && /^(ti[ao]|v[oóô]v?[oóô]?|dona|seu|prim[ao]|padrinho|madrinha)$/i.test(p[0])) p.push(n.trim().split(/\s+/)[1] || '');
  const f = p.join(' ').trim(); return [f, Math.min(tam, (tam * cabe) / x.measureText(f).width)];
};

/** Aparelho lento: desenha com menos pontos em vez de travar. Se não ajudar (tela presa em 30 quadros), volta ao normal e para de tentar. */
export const poupa = () => {
  let q = 1, soma = 0, n = 0, antes = 0, fim = false;
  return dt => {
    if (fim || dt > 250) return 0;
    soma += dt; if (++n < 60) return 0;
    const m = soma / n; soma = n = 0;
    if (antes && m > antes * 0.9) { fim = true; q = Math.min(1, q / 0.75); return q; }
    if (m < 24 || q < 0.5) { fim = m < 24 && !antes ? false : true; return 0; }
    antes = m; q *= 0.75; return q;
  };
};
