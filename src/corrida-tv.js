// A corrida no telão: a pista vista de lado, com a câmera seguindo o pelotão da frente.
import { PISTA, RETA, QUEDA, pulo } from './corrida.js';
import { ALTOS, CACOS, CENAS, TINTA, baixoLado, bichoLado, ceu, chama, coroa, estrela, letreiro2, longe, nuvens, pedacinhos, perto, placas, poe2, portico, raiozinho, sombra, tapete, torcida, poupa } from './arte.js';

const hash = n => { const s = Math.sin(n * 91.7) * 43758.5; return s - Math.floor(s); };

export function pistaTelao(cv, { cena, itens, calmo, textos }) {
  const x = cv.getContext('2d', { alpha: false }), C = CENAS[cena], ped = pedacinhos(220);
  const some = new Map(), brilha = new Map();
  const lento = poupa(); let zelo = 1, W = 0, H = 0, d = 1, yT, yB, lh, obl, cam = 0, S = 0, ant = 0, treme = 0, fundo, f = {};
  const mede = () => {
    const w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return;
    d = Math.min(2, devicePixelRatio || 1, Math.sqrt(2.3e6 / (w * h))) * zelo; W = Math.round(w * d); H = Math.round(h * d); cv.width = W; cv.height = H;
    yT = H * 0.535; yB = H * 0.94; lh = (yB - yT) / 3; obl = lh * 0.5; S = 0;
    // as folhas do fundo são largas o bastante para a repetição não saltar aos olhos
    const L = Math.max(W * 1.15, H * 2.4);
    fundo = ceu(cena, W, H * 0.5);
    f = { n: nuvens(cena, L, H * 0.3), l: longe(cena, L, H * 0.23), p: perto(cena, L, H * 0.27), t: [0, 1].map(q => torcida(H * 1.7, H * 0.2, q)), c: placas(H * 2.6, H * 0.085, textos) };
  };
  mede(); const ob = new ResizeObserver(mede); ob.observe(cv);
  const rola = (q, dx, y) => { const w = q.width; for (let a = -(((dx % w) + w) % w); a < W; a += w) x.drawImage(q, Math.round(a), Math.round(y)); };
  const X = (z, p) => (z - cam) * S + (1.5 - p) * obl, Y = p => yT + p * lh;

  return {
    fecha: () => ob.disconnect(),
    /** l: quem corre, do primeiro ao último: { e, n, z, p, u, c, tb, inv, modo }. p é a altura na pista, de 0 (fundo) a 3 (frente). */
    pinta(agora, l, t) {
      if (!W) return mede();
      const menos = lento(agora - ant), dt = Math.min(60, agora - ant || 16); ant = agora; if (menos) { zelo = menos; mede(); } treme *= Math.exp(-dt / 160);
      const n = l.length, lider = l[0]?.z ?? 0, k = lh * (n > 12 ? 0.82 : n > 7 ? 0.92 : 1.08);
      // o enquadramento abre quando o pelotão se espalha e fecha quando ele se junta
      const fim = l[Math.min(n - 1, Math.max(2, Math.ceil(n * 0.7) - 1))]?.z ?? 0, vao = Math.min(34, Math.max(19, lider - fim + 7)), S2 = (W * 0.47) / vao;
      S = S ? S + (S2 - S) * (1 - Math.exp(-dt / 900)) : S2;
      const alvo = Math.min(lider - (W * (t < 0 ? 0.8 : 0.66)) / S, PISTA - (W * 0.44) / S);
      cam = Math.abs(alvo - cam) > 60 ? alvo : cam + (alvo - cam) * (1 - Math.exp(-dt / 220));
      const c0 = cam * S;
      x.save(); if (treme > 0.02 && !calmo) x.translate(Math.sin(agora / 16) * treme * H * 0.008, Math.cos(agora / 12) * treme * H * 0.008);
      x.drawImage(fundo, 0, 0, W, H * 0.5);
      rola(f.n, c0 * 0.03 + agora * 0.006 * d, H * 0.02); rola(f.l, c0 * 0.08, H * 0.405 - f.l.height); rola(f.p, c0 * 0.24, H * 0.43 - f.p.height);
      rola(f.t[calmo ? 0 : Math.floor(agora / 270) & 1], c0 * 0.94, H * 0.265); rola(f.c, c0, H * 0.448);
      // pista em faixas inclinadas, com a grama atrás e na frente
      x.fillStyle = C.chao[1]; x.fillRect(0, H * 0.528, W, H);
      const z0 = Math.floor((cam - 4) / 4), z1 = Math.ceil((cam + W / S + 4) / 4), quad = (a, b, p, q, cor) => { x.fillStyle = cor; x.beginPath(); x.moveTo(X(a, p), Y(p)); x.lineTo(X(b, p), Y(p)); x.lineTo(X(b, q), Y(q)); x.lineTo(X(a, q), Y(q)); x.fill(); };
      x.fillStyle = C.beira; x.fillRect(0, yT - H * 0.008, W, yB - yT + H * 0.018); x.fillStyle = C.pista[0]; x.fillRect(0, yT, W, yB - yT);
      for (let i = z0; i < z1; i++) { if (i & 1) quad(i * 4, i * 4 + 4, 0, 3, C.pista[1]); for (const p of [1, 2]) quad(i * 4, i * 4 + 2, p - 0.02, p + 0.025, C.linha); }
      for (const zl of [0, PISTA]) for (let i = 0; i < 12; i++) for (let j = 0; j < 3; j++) quad(zl + j * 0.62, zl + j * 0.62 + 0.62, i / 4, (i + 1) / 4, (i + j) % 2 ? '#fff' : TINTA);
      for (let m = 100; m < PISTA; m += 100) { const a = X(m, 0); if (a > -W * 0.1 && a < W * 1.1) { x.fillStyle = TINTA; x.fillRect(a - 2 * d, yT - H * 0.07, 4 * d, H * 0.07); letreiro2(x, `${m} m`, a, yT - H * 0.075, H * 0.034, '#fff'); } }
      for (const [z, tx, c] of [[0, 'LARGADA', '#22a7ff'], [PISTA / 2, 'METADE!', '#a356ff'], [PISTA - RETA, 'RETA FINAL!', '#ff7a1f'], [PISTA, 'CHEGADA', '#ff2f86']]) { const a = X(z, 0) + obl * 0.2; if (a > -W * 0.25 && a < W * 1.25) poe2(x, portico(tx, 7.4, c), a, yT + H * 0.012, H * 0.056); }

      // o que está de pé, do fundo para a frente
      const q = [], poe = (p, g) => q.push([p, g]), za = cam - 5, zb = cam + W / S + 5;
      for (const o of itens) {
        if (o.z < za || o.z > zb) continue;
        const p = o.f + 0.5, a = X(o.z, p), b = Y(p);
        if (o.t === 'T') { tapete(x, [[X(o.z - 1.5, p + 0.36), Y(p + 0.36)], [X(o.z - 1.5, p - 0.36), Y(p - 0.36)], [X(o.z + 1.5, p - 0.36), Y(p - 0.36)], [X(o.z + 1.5, p + 0.36), Y(p + 0.36)]], agora); poe(p, () => poe2(x, raiozinho(), a, b - k * (0.35 + Math.sin(agora / 200) * 0.08), k * 0.8)); }
        else if (o.t === 'E') { const s = agora - (brilha.get(o.i) ?? -1e9); if (s > 500) poe(p, () => poe2(x, estrela(), a, b - k * (o.y - 0.5) * 0.8, k * 0.62, calmo ? 1 : Math.max(0.3, Math.abs(Math.cos(agora / 300 + o.i))))); }
        else {
          // quem é atingido some por um instante e volta para os próximos
          const s = agora - (some.get(o.i) ?? -1e9), g = s < 650 ? 0 : s < 900 ? (s - 650) / 250 : 1; if (!g) continue;
          const a2 = X(o.z + 1.15, p);
          if (o.t === 'A') poe(p, () => { x.fillStyle = 'rgb(27 6 64 / .24)'; x.beginPath(); x.ellipse(a2, b + lh * 0.24, k * 0.98, k * 0.2, 0, 0, 7); x.fill(); poe2(x, ALTOS[o.m](), a2, b + lh * 0.28, k * 0.86 * g); });
          else poe(p, () => { const w = k * 0.8, s2 = baixoLado(o.m, obl / w, lh / w); x.save(); x.translate(a2, b + lh * 0.5); x.scale(g, g); poe2(x, s2, 0, 0, w); x.restore(); });
        }
      }
      const placa = [];
      l.forEach((r, i) => {
        const a = X(r.z, r.p), b = Y(r.p) + lh * 0.18; r.tela = [a, b];
        if (a < -k * 2 || a > W + k * 2) return;
        poe(r.p + 0.01, () => {
          const y = r.modo === 'festa' ? Math.abs(Math.sin(agora / 190 + i)) * 0.45 : pulo(r.u);
          x.save(); x.translate(a, b); x.scale(k, k); sombra(x, 0.46 - Math.min(0.2, y * 0.12)); x.translate(0, -y);
          const cai = r.c < QUEDA;
          if (cai) { const c = r.c / QUEDA; if (c < 0.6) { const s = Math.min(1, c / 0.25); x.translate(0.25 * s, -Math.sin(Math.min(1, c / 0.32) * Math.PI) * 0.8 - 0.28 * s - 0.72); x.rotate(s * 1.62); x.translate(0, 0.72); } else x.translate(0, -Math.sin(((c - 0.6) / 0.4) * Math.PI) * 0.4); }
          else if (r.inv && Math.floor(agora / 90) % 2) x.globalAlpha = 0.5;
          if (r.tb) { x.save(); x.translate(-0.18, -0.86); chama(x, agora + i * 77, 1.15); x.restore(); x.rotate(0.12); }
          bichoLado(x, r.e, cai && r.c < QUEDA * 0.6 ? 'cai' : r.modo === 'festa' ? 'festa' : r.u > 0 && r.u < 1 ? 'pula' : r.modo === 'parado' ? 'parado' : 'corre', r.modo === 'aquece' ? agora / 420 + i * 0.13 : r.z / 2.9 + i * 0.13, agora + i * 90);
          if (cai) for (let j = 0; j < 3; j++) { const g = agora / 160 + (j * Math.PI * 2) / 3; poe2(x, estrela(), Math.cos(g) * 0.66, -2 + Math.sin(g) * 0.16, 0.46); }
          x.restore();
          if (!i && t > 1500 && r.z < PISTA) poe2(x, coroa(), a + k * 0.16, b - k * (2.02 + y) + Math.sin(agora / 160) * k * 0.03, k * 0.85);
        });
        if (t > 0 && (n < 9 || i < 6)) placa.push([a + k * 0.1, b - k * (2.32 + (i ? 0 : 0.5) + pulo(r.u) * 0.9), r.n, i]);
        if (!calmo && t > 0 && r.modo === 'corre' && r.c > QUEDA && !(r.u < 1 && r.u > 0) && Math.random() < (r.tb ? 0.6 : 0.16)) ped.solta(1, () => ({ x: a - k * 0.3, y: b, vx: -k * 1.4, vy: -k * (0.3 + Math.random() * 0.5), r: k * 0.13, vida: 480, cor: r.tb ? '#ffd86b' : '#fff', o: 0.6, cresce: 1 }));
      });
      q.sort((a, b) => a[0] - b[0]); for (const [, g] of q) { g(); x.globalAlpha = 1; }
      // nomes por cima de todos; quando dois se encostam, fica o de quem está na frente
      const tam = H * (n > 8 ? 0.034 : 0.04), postos = [];
      for (const [a, b, tx, i] of placa) { x.font = `${tam}px "Lilita One"`; const w = x.measureText(tx).width / 2 + 4 * d; if (postos.some(o => Math.abs(o[0] - a) < o[2] + w && Math.abs(o[1] - b) < tam * 1.05)) continue; postos.push([a, b, w]); letreiro2(x, tx, a, b, tam, i ? '#fff' : '#ffd21f'); }
      ped.anda(dt); ped.pinta(x);
      // moitas passando bem perto da câmera
      for (let i = Math.floor((cam * 1.3) / 5) - 1; (i * 5 - cam * 1.3) * S < W + k; i++) { const h = hash(i); if (h < 0.35) continue; const a = (i * 5 + h * 3 - cam * 1.3) * S; x.fillStyle = C.escuro; for (const [u, v, r] of [[-0.45, 0.12, 0.34], [0, 0, 0.46], [0.5, 0.14, 0.32]]) { x.beginPath(); x.ellipse(a + u * k * 1.3, H * 1.03 + v * k, r * k * 1.15, r * k * 0.8, 0, 0, 7); x.fill(); } }
      x.restore();
    },
    /** Onde alguém está na tela, de 0 a 1, para soltar confete no lugar certo. */
    onde: r => (r.tela ? [r.tela[0] / W, (r.tela[1] - lh * 0.8) / H] : [0.6, 0.6]),
    efeito(q, r, o) {
      if (!r.tela) return;
      const [a, b] = r.tela, k = lh, agora = performance.now();
      if (o && q === 'estrela') { if (brilha.has(o.i) && agora - brilha.get(o.i) < 500) return; brilha.set(o.i, agora); ped.solta(4, i => ({ x: a, y: b - k * 0.9, vx: Math.cos(i * 1.6) * k * 1.8, vy: Math.sin(i * 1.6) * k * 1.8, r: k * 0.06, vida: 380, cor: '#ffe95a' })); return; }
      if (q === 'c' || q === 'q') { if (o) some.set(o.i, agora); treme = Math.max(treme, q === 'c' ? 0.7 : 0.4); const c = o ? CACOS[o.t][o.m] : ['#fff', '#ffd21f', '#ff8a1f']; ped.solta(14, i => ({ x: a + k * 0.5, y: b - k * (0.2 + Math.random()), vx: (Math.random() - 0.25) * k * 7, vy: -k * (2 + Math.random() * 4), g: k * 15, r: k * (0.06 + Math.random() * 0.1), vida: 760, cor: c[i % 3], tipo: 'lasca' })); }
      if (q === 't') ped.solta(12, i => ({ x: a, y: b - k * 0.8, vx: Math.cos(i * 0.52) * k * 3, vy: Math.sin(i * 0.52) * k * 3, r: k * 0.09, vida: 460, cor: i % 2 ? '#aef6ff' : '#ffd21f' }));
    },
  };
}
