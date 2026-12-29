// O cabo de guerra na mão: a corda vem de longe até as suas luvas. Cada nó que chega é uma hora de puxar.
import { CENAS, TINTA, bichoFrente, ceu, cordame, letreiro2, longe, nuvens, pedacinhos, planta, folha, poe2, tons, torcida, poupa } from './arte.js';

const PERTO = 1.6, VEM = 1900;

export function caboCelular(cv, { cena, e, rivais, calmo }) {
  const x = cv.getContext('2d', { alpha: false }), C = CENAS[cena], [cor, escura] = tons(e), ped = pedacinhos(80);
  const lento = poupa(); let zelo = 1, W = 0, H = 0, d = 1, F, hor, CAM, fundo, vistas, ant = 0, treme = 0, vx = 0;
  const verde = [0, 1, 2].map(t => ({ w: 1, h: 1.25, c: folha(190, 238, q => planta(q, cena, t, 95, 226, 178)) })), povo = [0, 1].map(q => torcida(760, 170, q));
  const mede = () => {
    const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    d = Math.min(2, devicePixelRatio || 1, Math.sqrt(900000 / (w * h))) * zelo; W = Math.round(w * d); H = Math.round(h * d); cv.width = W; cv.height = H;
    hor = H * 0.3; F = Math.min(W * 0.86, H * 0.72); CAM = ((H * 0.8 - hor) * PERTO) / F + 0.95;
    fundo = ceu(cena, W, hor * 1.2); vistas = { n: nuvens(cena, W * 1.6, hor), l: longe(cena, W * 1.6, hor * 0.6) };
  };
  mede(); const ob = new ResizeObserver(mede); ob.observe(cv);
  const proj = (X, Y, D) => { const s = F / D; return [W / 2 + X * s, hor + (CAM - Y) * s, s]; };
  return {
    fecha: () => ob.disconnect(),
    /** t: ms da rodada; pos: 1 é o seu time ganhando; nos: os que ainda vêm; toque: ms desde o último puxão; q: como ele foi. */
    pinta(agora, { t, pos, nos, toque, q, furia, sorte }) {
      if (!W) return mede();
      const menos = lento(agora - ant), dt = Math.min(60, agora - ant || 16); ant = agora; if (menos) { zelo = menos; mede(); } vx += (pos - vx) * (1 - Math.exp(-dt / 300)); treme *= Math.exp(-dt / 120);
      const puxa = toque < 260 ? Math.sin((toque / 260) * Math.PI) : 0, Dl = 4.3 + 1.7 * vx, Dr = 8.2 - 1.4 * vx;
      x.save(); if (!calmo && treme > 0.02) x.translate(Math.sin(agora / 14) * treme * W * 0.012, Math.cos(agora / 11) * treme * W * 0.012);
      x.drawImage(fundo, 0, 0); const rola = (f, dx, y) => { for (let a = -(((dx % f.width) + f.width) % f.width); a < W; a += f.width) x.drawImage(f, a, y); };
      rola(vistas.n, W * 0.2 + agora * 0.006 * d, 0); rola(vistas.l, W * 0.3, hor - vistas.l.height + H * 0.01);
      // o chão corre para a frente ou para trás conforme a corda anda
      const P = 1.1, z0 = vx * 1.7; for (let i = 34; i >= -2; i--) { const a = Math.max(0.9, i * P + (((z0 % (P * 2)) + P * 2) % (P * 2))), b = a + P; const A = proj(0, 0, a), B = proj(0, 0, b); x.fillStyle = C.chao[i & 1]; x.fillRect(0, B[1], W, A[1] - B[1] + 1); }
      for (let i = 6; i >= 0; i--) for (const s of [-1, 1]) { const D = 5.2 + i * 2.7; if (i < 4) { const [a, b, k] = proj(s * 5.6, 0, D), w = 5.4 * k; x.drawImage(povo[(Math.floor(agora / (furia ? 130 : 260)) + i) & 1], (i & 1) * 380, 0, 380, 150, a - w / 2, b - w * 0.5, w, w * 0.4); x.fillStyle = TINTA; x.fillRect(a - w / 2, b - w * 0.13, w, w * 0.15); x.fillStyle = ['#ff2f86', '#ffd21f', '#22c8ff', '#6a35c9'][(i + (s > 0 ? 2 : 0)) % 4]; x.fillRect(a - w / 2, b - w * 0.12, w, w * 0.12); } else { const [a, b, k] = proj(s * (4.6 + (i % 3)), 0, D + 4); poe2(x, verde[i % 3], a, b, k * 4.4); } }
      // adversários em fila, do último ao primeiro
      const l = rivais.slice(0, 5);
      const lama = () => { const [a, b, k] = proj(0, 0, Dl), [, b0] = proj(0, 0, Dl + 0.95), [, b1] = proj(0, 0, Math.max(1, Dl - 0.95)); const m = (b0 + b1) / 2, r = (b1 - b0) / 2; for (const [c, f] of [[TINTA, 1.07], ['#7a4520', 1], ['#95592c', 0.76]]) { x.beginPath(); x.ellipse(a, m, k * 1.65 * f, r * f, 0, 0, 7); x.fillStyle = c; x.fill(); } for (let i = 0; i < 4; i++) { const u = (agora / 1600 + i * 0.41) % 1; x.globalAlpha = 1 - u; x.beginPath(); x.ellipse(a + Math.sin(i * 40) * k * 1.1, m + Math.cos(i * 23) * r * 0.55, k * 0.16 * u, k * 0.08 * u, 0, 0, 7); x.fillStyle = '#c08650'; x.fill(); } x.globalAlpha = 1; };
      const rival = () => { for (let i = l.length - 1; i >= 0; i--) { const D = Dr + i * 0.95, [a, b, k] = proj((i % 2 ? 0.5 : -0.5) * (l.length > 1 ? 1 : 0), 0, D); x.save(); x.translate(a, b); x.scale(k, k); x.fillStyle = 'rgb(27 6 64 / .28)'; x.beginPath(); x.ellipse(0, 0, 0.6, 0.15, 0, 0, 7); x.fill(); bichoFrente(x, l[i].e, Math.max(0, -vx) * 0.6 + 0.2, agora + i * 140); x.restore(); } };
      rival(); lama();
      // corda das luvas até eles, com um tranco a cada puxão
      const ponta = i => { const u = i / 16, D = 1.02 + (Dr - 0.3 - 1.02) * u ** 1.7, [a, b, k] = proj(Math.sin(u * 9 + agora / 45) * (calmo ? 0 : 0.012 + puxa * 0.03) * (1 - u), 0.95 - puxa * 0.12 * (1 - u) + (u < 0.03 ? -0.2 : 0), D); return [a, b, k]; };
      for (let i = 16; i > 0; i--) { const A = ponta(i), Z = ponta(i - 1); cordame(x, [A, Z], ((A[2] + Z[2]) / 2) * 0.085); }
      const [mx, my, mk] = proj(0, 0.95, PERTO), base = my + puxa * mk * 0.1;
      // o alvo: o nó tem de estar dentro dele na hora do toque
      const R = mk * 0.34; x.beginPath(); x.arc(mx, my, R * (furia ? 1.1 + Math.sin(agora / 45) * 0.12 : 1.12), 0, 7); x.lineWidth = mk * 0.075; x.strokeStyle = TINTA; x.stroke(); x.lineWidth = mk * 0.04; x.strokeStyle = toque < 240 ? (q > 0.6 ? '#8dff6f' : q > 0 ? '#ffd21f' : '#ff5a72') : '#fff'; x.stroke();
      for (let i = nos.length - 1; i >= 0; i--) {
        const n = nos[i], u = (n.t - t) / VEM; if (u > 1 || u < -0.08) continue;
        const D = PERTO + (Dr - 0.6 - PERTO) * (u > 0 ? u ** 1.55 : u * 0.3), [a, b, k] = proj(0, 0.95, D), r = k * (n.ouro ? 0.27 : 0.22);
        if (n.ouro) { const g = x.createRadialGradient(a, b, r * 0.4, a, b, r * 2.4); g.addColorStop(0, 'rgb(255 230 90 / .9)'); g.addColorStop(1, 'rgb(255 230 90 / 0)'); x.fillStyle = g; x.beginPath(); x.arc(a, b, r * 2.4, 0, 7); x.fill(); }
        x.beginPath(); x.ellipse(a, b, r, r * 0.86, 0, 0, 7); x.lineWidth = r * 0.4; x.strokeStyle = TINTA; x.stroke(); x.fillStyle = n.ouro ? '#ffd21f' : '#ff3d8f'; x.fill(); x.strokeStyle = n.ouro ? '#e08300' : '#b9125f'; x.lineWidth = r * 0.17; x.lineCap = 'round'; for (const v of [-0.4, 0.05, 0.5]) { x.beginPath(); x.moveTo(a - r * 0.62, b + v * r - r * 0.16); x.quadraticCurveTo(a, b + v * r + r * 0.2, a + r * 0.62, b + v * r - r * 0.16); x.stroke(); }
        x.fillStyle = 'rgb(255 255 255 / .55)'; x.beginPath(); x.ellipse(a - r * 0.3, b - r * 0.42, r * 0.28, r * 0.16, -0.4, 0, 7); x.fill();
      }
      // braços e luvas de quem joga
      for (const s of [-1, 1]) {
        const a = mx + s * mk * 0.36, b = base + mk * (s > 0 ? 0.05 : 0.2) + puxa * mk * 0.1;
        x.lineCap = 'round'; x.beginPath(); x.moveTo(W / 2 + s * mk * 0.95, H + mk * 0.3); x.quadraticCurveTo(W / 2 + s * mk * 0.92, b + mk * 0.4, a, b); x.lineWidth = mk * 0.33; x.strokeStyle = TINTA; x.stroke(); x.lineWidth = mk * 0.24; x.strokeStyle = cor; x.stroke(); x.lineWidth = mk * 0.07; x.strokeStyle = escura; x.beginPath(); x.moveTo(W / 2 + s * mk * 1.02, H + mk * 0.3); x.quadraticCurveTo(W / 2 + s * mk * 0.99, b + mk * 0.42, a + s * mk * 0.07, b + mk * 0.05); x.stroke();
        x.beginPath(); x.roundRect(a - mk * 0.2, b - mk * 0.17, mk * 0.4, mk * 0.36, mk * 0.16); x.lineWidth = mk * 0.09; x.strokeStyle = TINTA; x.stroke(); x.fillStyle = '#fff'; x.fill();
        x.strokeStyle = '#c9b8ea'; x.lineWidth = mk * 0.035; for (const v of [-0.06, 0.03, 0.12]) { x.beginPath(); x.moveTo(a - s * mk * 0.17, b + v * mk); x.lineTo(a - s * mk * 0.02, b + v * mk); x.stroke(); }
        x.beginPath(); x.arc(a - s * mk * 0.13, b - mk * 0.16, mk * 0.085, 0, 7); x.lineWidth = mk * 0.08; x.strokeStyle = TINTA; x.stroke(); x.fillStyle = '#fff'; x.fill();
      }
      if (sorte > 4) letreiro2(x, `${sorte} seguidas!`, W / 2, hor * 0.42, 24 * d, '#ffd21f');
      ped.anda(dt); ped.pinta(x); x.restore();
    },
    efeito(q, ouro) {
      const [a, b, k] = proj(0, 0.95, PERTO); if (q <= 0) return;
      if (ouro) treme = 0.8;
      ped.solta(ouro ? 22 : q > 0.6 ? 10 : 4, () => { const g = Math.random() * 6.3, v = k * (1 + Math.random() * 1.6); return { x: a, y: b, vx: Math.cos(g) * v, vy: Math.sin(g) * v, r: k * 0.045, vida: 420, cor: ouro ? '#ffd21f' : q > 0.6 ? '#b8ff9f' : '#fff' }; });
    },
  };
}
