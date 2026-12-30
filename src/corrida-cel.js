// A corrida na mão: a pista em perspectiva, vista de trás do próprio bicho.
import { PISTA, RETA, QUEDA, TURBO, pulo, noAr, pistaEm, suave } from './corrida.js';
import { ALTOS, BAIXOS, CACOS, CENAS, bichoCostas, ceu, chama, estrela, folha, letreiro2, longe, nuvens, pedacinhos, planta, poe2, portico, raiozinho as RAIO, rival, sombra, tapete, torcida, TINTA, poupa, encurta } from './arte.js';

const LARG = 2.15, MEIA = 3.4, ATRAS = 5.1, LONGE = 92;
const BORDA = ['#ff2f86', '#ffd21f', '#22c8ff', '#6a35c9'];
const hash = n => { const s = Math.sin(n * 127.1) * 43758.5; return s - Math.floor(s); };

export function pistaCelular(cv, { cena, itens, e, calmo }) {
  const x = cv.getContext('2d', { alpha: false }), C = CENAS[cena], ped = pedacinhos(90);
  const lento = poupa(); let zelo = 1, W = 0, H = 0, d = 1, F, hor, CAM = 3.8, fundo, vistas, ant = 0, camX = 0, chacoalha = 0, marcas = [];
  // o que enfeita a beira da pista, uma figura por tipo
  const verde = [0, 1, 2].map(t => ({ w: 1, h: 1.25, c: folha(190, 238, q => planta(q, cena, t, 95, 226, 178)) }));
  const povo = [0, 1].map(q => torcida(760, 170, q));
  const marcos = [[PISTA * 0.25, '25%', '#22a7ff'], [PISTA * 0.5, 'METADE!', '#a356ff'], [PISTA - RETA, 'RETA FINAL!', '#ff7a1f'], [PISTA, 'CHEGADA', '#ff2f86']].map(([z, t, c]) => ({ z, f: portico(t, 7.6, c) }));
  const mede = () => {
    const w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return;
    d = Math.min(2, devicePixelRatio || 1, Math.sqrt(900000 / (w * h))) * zelo; W = Math.round(w * d); H = Math.round(h * d); cv.width = W; cv.height = H;
    // o terço de baixo é dos polegares: em tela alta os pés ficam a 66% da altura; em tela deitada descem, para a pista não sumir
    const pe = H * Math.max(0.66, Math.min(0.8, 0.98 - (0.19 * H) / W)); F = Math.min(W * 0.84, H * 1.05); hor = Math.max(H * 0.27, pe - (F * 3.9) / ATRAS); CAM = ((pe - hor) * ATRAS) / F;
    fundo = ceu(cena, W * 1.25, hor * 1.25); vistas = { n: nuvens(cena, W * 1.6, hor), l: longe(cena, W * 1.6, hor * 0.62) };
  };
  mede(); const ob = new ResizeObserver(mede); ob.observe(cv);
  const rola = (f, dx, y) => { const w = f.width; let a = -(((dx % w) + w) % w); for (; a < W; a += w) x.drawImage(f, a, y); };

  return {
    fecha: () => ob.disconnect(),
    /** r: o corredor daqui; rivais: [{ e, n, z, f }]. */
    pinta(r, agora, rivais) {
      if (!W) return mede();
      const menos = lento(agora - ant), dt = Math.min(60, agora - ant || 16); ant = agora; if (menos) { zelo = menos; mede(); }
      const t = r.t, px = (pistaEm(r, t) - 1) * LARG, turbo = t - r.turbo < TURBO, caiu = t - r.caiu, zc = r.z - ATRAS;
      camX += (px * 0.7 - camX) * (1 - Math.exp(-dt / 90)); chacoalha *= Math.exp(-dt / 120);
      const curva = calmo ? 0 : (Math.sin(r.z / 74) * 0.8 + Math.sin(r.z / 31) * 0.25), morro = calmo ? 0 : Math.sin(r.z / 95) * 0.5 - 0.35;
      const sx = calmo ? 0 : Math.sin(agora / 17) * chacoalha * W * 0.02, sy = calmo ? 0 : Math.cos(agora / 13) * chacoalha * W * 0.014;
      const proj = (X, Y, D) => { const s = F / D, q = (D / LONGE) ** 2; return [W / 2 + (X - camX) * s + curva * q * W * 0.42 + sx, hor + (CAM - Y) * s - morro * q * H * 0.05 + sy, s]; };
      // céu e fundo
      x.globalAlpha = 1; x.drawImage(fundo, -W * 0.125 - curva * W * 0.03, 0); rola(vistas.n, W * 0.2 + r.z * d * 0.4 + curva * W * 0.05, 0); rola(vistas.l, curva * W * 0.3 + W * 0.3, hor - vistas.l.height + H * 0.012 + sy);
      // chão em faixas, de longe para perto
      const P = 2.6, i0 = Math.floor((zc + 1.7) / P), i1 = Math.ceil((zc + LONGE) / P);
      x.fillStyle = C.chao[0]; x.fillRect(0, hor + sy - 1, W, H);
      const quad = (a, b, A, B2, cor) => { x.fillStyle = cor; x.beginPath(); x.moveTo(A[0] + (a - camX) * A[2], A[1]); x.lineTo(A[0] + (b - camX) * A[2], A[1]); x.lineTo(B2[0] + (b - camX) * B2[2], B2[1]); x.lineTo(B2[0] + (a - camX) * B2[2], B2[1]); x.fill(); };
      for (let i = i1; i >= i0; i--) {
        const D0 = Math.max(1.7, i * P - zc), D1 = (i + 1) * P - zc; if (D1 <= 1.7) continue;
        const A = proj(camX, 0, D0), Z = proj(camX, 0, D1), par = i & 1;
        x.fillStyle = C.chao[par]; x.fillRect(0, Z[1], W, A[1] - Z[1] + 1);
        quad(-MEIA - 0.22, MEIA + 0.22, A, Z, C.beira); quad(-MEIA, MEIA, A, Z, C.pista[par]);
        if (par) for (const s of [-1, 1]) quad(s * LARG / 2 - 0.06, s * LARG / 2 + 0.06, A, Z, C.linha);
      }
      // linha de chegada e de largada quadriculadas
      for (const zl of [0, PISTA]) { const D = zl - zc; if (D > 2 && D < LONGE) for (let j = 0; j < 3; j++) for (let i = 0; i < 14; i++) { const A = proj(camX, 0, D + j * 0.5), Z = proj(camX, 0, D + j * 0.5 + 0.5); quad(-MEIA + (i * MEIA) / 7, -MEIA + ((i + 1) * MEIA) / 7, A, Z, (i + j) % 2 ? '#fff' : TINTA); } }
      const g = x.createLinearGradient(0, hor, 0, hor + H * 0.1); g.addColorStop(0, C.bruma); g.addColorStop(1, C.bruma + '00'); x.fillStyle = g; x.fillRect(0, hor + sy, W, H * 0.1);

      // tudo que fica em pé, do mais longe para o mais perto
      const l = [], poe = (z, f) => { const D = z - zc; if (D > 1.5 && D < LONGE) l.push([D, f]); };
      for (let i = Math.floor((zc + 1) / 4.6); i * 4.6 < zc + LONGE; i++) for (const s of [-1, 1]) {
        const z = i * 4.6, h = hash(i * 2 + s), gente = z < 22 || z > PISTA - 60 || (i % 14 > 8 && s * (i % 28 > 13 ? 1 : -1) > 0);
        if (gente) poe(z, D => { const [a, b, k] = proj(s * 6.6, 0, D), w = 5.2 * k; x.drawImage(povo[(Math.floor(agora / 260) + i) & 1], (i & 1) * 380, 0, 380, 150, a - w / 2, b - w * 0.52, w, w * 0.4); x.fillStyle = TINTA; x.fillRect(a - w / 2 - k * 0.05, b - w * 0.16, w + k * 0.1, w * 0.17); x.fillStyle = BORDA[(i + 50) % 4]; x.fillRect(a - w / 2, b - w * 0.145, w, w * 0.14); x.fillStyle = 'rgb(255 255 255 / .28)'; x.fillRect(a - w / 2, b - w * 0.145, w, w * 0.045); });
        else poe(z + h, D => { const [a, b, k] = proj(s * (5 + h * 3.4), 0, D); poe2(x, verde[Math.floor(h * 30) % 3], a, b, k * (3.6 + h * 2.2)); });
      }
      for (let i = Math.max(0, r.prox - 12); i < itens.length && itens[i].z - zc < LONGE; i++) {
        const o = itens[i]; if (o.t === 'E' ? r.pegos.has(o.i) : r.quebrados.has(o.i)) continue;
        const X = (o.f - 1) * LARG;
        if (o.t === 'T') { const D = o.z - zc; if (D > 1.9 && D < LONGE) l.push([D + 1.3, () => { const a = Math.max(1.7, D - 1.3), q = [[X - 0.92, a], [X + 0.92, a], [X + 0.92, D + 1.3], [X - 0.92, D + 1.3]].map(([u, v]) => proj(u, 0, v)); tapete(x, q, agora); const [m, n, k] = proj(X, 0.5 + Math.sin(agora / 180) * 0.12, D); poe2(x, RAIO(), m, n, k * 1.25); }]); }
        else if (o.t === 'E') poe(o.z, D => { const [a, b, k] = proj(X, o.y - 0.4, D); poe2(x, estrela(), a, b, k * 1.1, Math.max(0.25, Math.abs(Math.cos(agora / 260 + o.i)))); });
        else poe(o.z + 0.45, D => { const [a, b, k] = proj(X, 0, D); x.fillStyle = 'rgb(27 6 64 / .25)'; x.beginPath(); x.ellipse(a, b, k * 1.12, k * 0.24, 0, 0, 7); x.fill(); poe2(x, (o.t === 'A' ? ALTOS : BAIXOS)[o.m](), a, b, k); });
      }
      for (const m of marcos) poe(m.z, D => { const [a, b, k] = proj(0, 0, D); poe2(x, m.f, a, b, k); });
      // nome só dos três rivais mais próximos, para a pista não virar uma lista
      const nomes = [], perto3 = [...rivais].reverse().filter(v => v.z > r.z - 0.6 && v.z < r.z + 30).sort((a, b) => a.z - b.z).slice(0, 3);
      for (const v of rivais) if (v.z > r.z - 0.6) poe(v.z, D => { const [a, b, k] = proj((v.f - 1) * LARG, 0, D); x.save(); x.translate(a, b); x.scale(k, k); sombra(x, 0.45); x.restore(); poe2(x, rival(v.e, v.z / 3.1), a, b, k * 0.92); if (perto3.includes(v)) nomes.push([v.n, a, b - k * 2.25, Math.max(12 * d, Math.min(19 * d, k * 0.42))]); });
      const eu = D => {
        const u = noAr(r, t), y = pulo(u), [a, b, k] = proj(px, 0, D), lado = (r.f - pistaEm(r, t)) * 0.2;
        x.save(); x.translate(a, b); x.scale(k * 0.93, k * 0.93); sombra(x, 0.5 - y * 0.12); x.translate(0, -y);
        if (caiu < QUEDA) { const c = caiu / QUEDA; if (c < 0.6) { const s = Math.min(1, c / 0.22); x.translate(0, -Math.sin(Math.min(1, c / 0.3) * Math.PI) * 0.7 - 0.25 * s); x.translate(0, -0.7); x.rotate(s * 1.5); x.translate(0, 0.7); } else x.translate(0, -Math.sin(((c - 0.6) / 0.4) * Math.PI) * 0.35); }
        else if (t < r.inv && Math.floor(agora / 90) % 2) x.globalAlpha = 0.45;
        x.rotate(lado);
        if (turbo) for (const s of [-0.17, 0.17]) { x.save(); x.translate(s, -0.75); x.rotate(-Math.PI / 2); chama(x, agora + s * 900, 0.8); x.restore(); }
        bichoCostas(x, e, caiu < QUEDA * 0.6 ? 'cai' : u > 0 && u < 1 ? 'pula' : t <= 0 && !r.pique ? 'parado' : 'corre', t <= 0 ? agora / 420 : r.z / 3.1, agora);
        if (caiu < QUEDA) for (let i = 0; i < 3; i++) { const q = agora / 160 + (i * Math.PI * 2) / 3; poe2(x, estrela(), Math.cos(q) * 0.62, -1.9 + Math.sin(q) * 0.16, 0.42); }
        x.restore(); x.globalAlpha = 1;
      };
      l.push([ATRAS, eu]); l.sort((a, b) => b[0] - a[0]);
      for (const [D, f] of l) { x.globalAlpha = f === eu ? 1 : Math.min(1, (LONGE - D) / 16, D < ATRAS - 0.6 ? Math.max(0, (D - 1.5) / 2.6) : 1); f(D); }
      x.globalAlpha = 1;
      const postos = []; for (const [n, a, b, z] of nomes.reverse()) { const [t, q] = encurta(x, n, z, W * 0.4), w = (x.font = `${q}px "Lilita One"`, x.measureText(t).width / 2 + 4 * d), c = Math.max(w, Math.min(W - w, a)); if (postos.some(o => Math.abs(o[1] - b) < z * 1.2 && Math.abs(o[0] - c) < o[2] + w)) continue; postos.push([c, b, w]); letreiro2(x, t, c, b, q); }
      // poeira de quem está com o pique lá em cima
      if (!calmo && t > 0 && caiu > QUEDA && !(noAr(r, t) < 1) && Math.random() < r.pique * 0.5) { const [a, b, k] = proj(px, 0, ATRAS); ped.solta(1, () => ({ x: a + (Math.random() - 0.5) * k * 0.6, y: b, vx: (Math.random() - 0.5) * k, vy: -k * 0.5, r: k * 0.13, vida: 420, cor: turbo ? '#ffd86b' : '#fff', o: 0.6, cresce: 1 })); }
      ped.anda(dt); ped.pinta(x);
      // riscos de velocidade
      const v = calmo ? 0 : turbo ? 1 : Math.max(0, r.pique - 0.72) * 2;
      if (v > 0.05 && t > 0 && caiu > QUEDA) { x.strokeStyle = turbo ? 'rgb(255 244 170 / .75)' : 'rgb(255 255 255 / .6)'; x.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = hash(i + Math.floor(agora / 70) * 13) * 6.283, k = 0.62 + hash(i * 3.7 + Math.floor(agora / 70)) * 0.2, R = Math.hypot(W, H) / 2; x.lineWidth = d * (1.5 + v * 2.5); x.globalAlpha = v * 0.8; x.beginPath(); x.moveTo(W / 2 + Math.cos(a) * R * k, H * 0.5 + Math.sin(a) * R * k); x.lineTo(W / 2 + Math.cos(a) * R * (k + 0.3), H * 0.5 + Math.sin(a) * R * (k + 0.3)); x.stroke(); } x.globalAlpha = 1; }
      // o dedo cobre a tela, então a resposta aparece em volta dele
      marcas = marcas.filter(m => agora - m.em < 380);
      for (const m of marcas) {
        const u = Math.min(1, Math.max(0, (agora - m.em) / 380)), a = m.x * W / cv.clientWidth, b = m.y * W / cv.clientWidth; x.save(); x.translate(a, b); x.lineCap = x.lineJoin = 'round'; x.globalAlpha = 1 - u;
        if (m.q === 't') { x.beginPath(); x.arc(0, 0, (24 + (calmo ? 0 : 30 * suave(u))) * d, 0, 7); x.lineWidth = 7 * d * (1 - u * 0.6); x.strokeStyle = TINTA; x.stroke(); x.lineWidth *= 0.55; x.strokeStyle = r.pique > 0.8 ? '#ffe23d' : '#fff'; x.stroke(); }
        else { x.rotate({ d: 0, e: Math.PI, c: -Math.PI / 2 }[m.q]); x.translate((calmo ? 30 : 10 + 46 * suave(u)) * d, 0); for (const [w, c] of [[17, TINTA], [9, m.q === 'c' ? '#ff7ab8' : '#ffd21f']]) { x.lineWidth = w * d; x.strokeStyle = c; for (const j of [0, 26]) { x.beginPath(); x.moveTo((j - 9) * d, -24 * d); x.lineTo((j + 11) * d, 0); x.lineTo((j - 9) * d, 24 * d); x.stroke(); } } }
        x.restore();
      }
    },
    /** Marca no lugar do dedo: um anel a cada toque, uma seta a cada deslize. x e y em px da tela. */
    gesto(q, a, b) { marcas.push({ q, x: a, y: b, em: performance.now() }); if (marcas.length > 9) marcas.shift(); },
    /** Estilhaços e brilhos no lugar onde a coisa aconteceu. */
    efeito(q, o, r) {
      const s = F / ATRAS, a = W / 2 + ((pistaEm(r, r.t) - 1) * LARG - camX) * s, b = hor + CAM * s;
      if (q === 'estrela') ped.solta(7, () => { const g = Math.random() * 6.3; return { x: a, y: b - s * 1.3, vx: Math.cos(g) * s * 2.4, vy: Math.sin(g) * s * 2.4, r: s * 0.07, vida: 380, cor: '#ffe95a' }; });
      if (q === 'quebrou' || q === 'caiu') { chacoalha = q === 'caiu' ? 1 : 0.6; const c = CACOS[o.t][o.m]; ped.solta(18, i => ({ x: a + (Math.random() - 0.5) * s, y: b - s * (0.3 + Math.random() * 1.3), vx: (Math.random() - 0.5) * s * 8, vy: -s * (2 + Math.random() * 5), g: s * 17, r: s * (0.08 + Math.random() * 0.13), vida: 750, cor: c[i % 3], tipo: 'lasca' })); }
      if (q === 'turbo') { chacoalha = 0.4; ped.solta(16, i => ({ x: a, y: b - s * 0.8, vx: Math.cos(i * 0.4) * s * 4, vy: Math.sin(i * 0.4) * s * 4, r: s * 0.1, vida: 450, cor: i % 2 ? '#aef6ff' : '#ffd21f' })); }
    },
  };
}
