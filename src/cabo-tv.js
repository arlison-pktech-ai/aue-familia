// O cabo de guerra no telão: dois times de corpo inteiro, a corda e a lama no meio.
import { TINTA, CENAS, bichoLado, bichoPuxa, ceu, cordame, encurta, estrela, letreiro2, longe, nuvens, pedacinhos, perto, placas, poe2, poupa, sombra, torcida } from './arte.js';

const LAMA = 1.4, BEIRA = 2.05, MAO = 0.86;
// a câmera acompanha a corda em parte do caminho, para ninguém sair da tela
const CAMERA = 0.62;

export function caboTelao(cv, { cena, times, calmo, textos }) {
  const x = cv.getContext('2d', { alpha: false }), C = CENAS[cena], ped = pedacinhos(200);
  const lento = poupa(); let zelo = 1, W = 0, H = 0, d = 1, k = 1, chao = 0, ant = 0, treme = 0, f = {}, fundo, mola = 0, baque = 0, anima2 = null;
  const filas = times.map(t => (t.length > 4 ? 2 : 1)), vao = Math.max(...filas) > 1 ? 1.02 : 1.14;
  // cada um tem o seu lugar na corda; em time grande, uma fileira fica de cada lado dela
  const gente = times.flatMap((t, l) => t.map((p, i) => ({ ...p, l, i, x: BEIRA + (filas[l] > 1 ? i * vao * 0.5 : i * vao) + 0.3, tras: filas[l] > 1 && i % 2 })));
  const longo = Math.max(...gente.map(p => p.x), 2.4);
  let nomes = new Map();
  // com três ou quatro numa fila só, os nomes se alternam em duas alturas e cabem com letra grande
  const degrau = Math.max(...filas) < 2 && Math.max(...times.map(q => q.length)) > 2;
  const mede = () => {
    const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    d = Math.min(2, devicePixelRatio || 1, Math.sqrt(2.3e6 / (w * h))) * zelo; W = Math.round(w * d); H = Math.round(h * d); cv.width = W; cv.height = H;
    k = Math.min(H * 0.285, W / 2 / (longo + 1.05 + BEIRA * (1 - CAMERA))); chao = Math.min(H * 0.8, H * 0.885 - k * 0.27 - Math.min(H * 0.05, k * 0.3) * (degrau ? 1.65 : 0.52)); nomes = new Map();
    const L = Math.max(W * 1.05, H * 2.2);
    fundo = ceu(cena, W, H * 0.56); f = { n: nuvens(cena, L, H * 0.3), l: longe(cena, L, H * 0.2), p: perto(cena, L, H * 0.25), t: [0, 1].map(q => torcida(H * 1.7, H * 0.2, q)), c: placas(H * 2.6, H * 0.085, textos) };
  };
  mede(); const ob = new ResizeObserver(mede); ob.observe(cv);
  const rola = (q, dx, y) => { const w = q.width; for (let a = -(((dx % w) + w) % w); a < W; a += w) x.drawImage(q, Math.round(a), Math.round(y)); };
  const lama = (agora, a) => {
    const r = LAMA * k;
    x.beginPath(); x.ellipse(a, chao + k * 0.1, r * 1.06, k * 0.4, 0, 0, 7); x.fillStyle = TINTA; x.fill(); x.beginPath(); x.ellipse(a, chao + k * 0.1, r, k * 0.34, 0, 0, 7); x.fillStyle = '#7a4520'; x.fill();
    x.beginPath(); x.ellipse(a - r * 0.12, chao + k * 0.05, r * 0.8, k * 0.22, 0, 0, 7); x.fillStyle = '#95592c'; x.fill();
    for (let i = 0; i < 5; i++) { const u = (agora / 1700 + i * 0.37) % 1, q = Math.sin(i * 51.3) * r * 0.7; x.globalAlpha = 1 - u; x.beginPath(); x.ellipse(a + q, chao + k * (0.04 + ((i * 0.23) % 0.16)), k * 0.11 * u + 1, k * 0.07 * u + 1, 0, 0, 7); x.fillStyle = '#b97a45'; x.fill(); } x.globalAlpha = 1;
  };
  return {
    fecha: () => ob.disconnect(),
    puxao(f1 = 1) { mola = f1; if (!calmo) for (const p of gente) if (Math.random() < 0.7) { const l = p.l ? 1 : -1; ped.solta(1, () => ({ x: W / 2 + l * p.x * k + baque, y: chao + k * 0.05, vx: -l * k * 1.2, vy: -k * 0.7, r: k * 0.1, vida: 420, cor: '#fff', o: 0.55, cresce: 1 })); } },
    /** pos: -1 a 1 (positivo puxa para a direita). forca: [0..1, 0..1] de cada time. fase: l, j ou r. */
    pinta(agora, { pos, forca, fase, gan, furia }) {
      if (!W) return mede();
      const menos = lento(agora - ant), dt = Math.min(60, agora - ant || 16); ant = agora; if (menos) { zelo = menos; mede(); } mola *= Math.exp(-dt / 150); treme *= Math.exp(-dt / 180);
      if (fase === 'r' && gan >= 0) anima2 ??= { em: agora, caiu: new Set() }; else anima2 = null;
      const des = pos * BEIRA * k, cam = des * CAMERA, meio = W / 2 - cam; baque = des - cam;
      x.save(); if (!calmo && treme > 0.02) x.translate(Math.sin(agora / 15) * treme * H * 0.01, Math.cos(agora / 11) * treme * H * 0.01);
      x.drawImage(fundo, 0, 0, W, H * 0.56); rola(f.n, agora * 0.006 * d, H * 0.02); rola(f.l, cam * 0.15, H * 0.46 - f.l.height); rola(f.p, W * 0.1 + cam * 0.3, H * 0.49 - f.p.height);
      rola(f.t[calmo ? 0 : Math.floor(agora / (furia ? 140 : 270)) & 1], cam * 0.6, H * 0.33); rola(f.c, H * 0.2 + cam * 0.7, H * 0.505);
      const y0 = H * 0.585; x.fillStyle = C.chao[0]; x.fillRect(0, y0, W, H);
      x.fillStyle = C.chao[1]; for (let i = -4; i < 14; i++) { const a = (i / 10) * W * 1.1 - cam; x.beginPath(); x.moveTo(a + W * 0.05, y0); x.lineTo(a + W * 0.105, y0); x.lineTo(a + W * 0.055, H); x.lineTo(a - W * 0.02, H); x.fill(); }
      x.fillStyle = 'rgb(27 6 64 / .22)'; x.fillRect(0, y0, W, H * 0.012);
      if (furia && !calmo) { x.fillStyle = `rgb(255 40 40 / ${(0.13 + 0.09 * Math.sin(agora / 90)).toFixed(3)})`; x.fillRect(0, 0, W, H); }
      // marcas de cada lado: quem passar delas cai
      for (const s of [-1, 1]) { x.save(); x.translate(meio + s * (LAMA + 0.36) * k, chao); x.fillStyle = s < 0 ? '#ffc81a' : '#ff62ab'; x.fillRect(-k * 0.07, -k * 0.36, k * 0.14, k * 0.86); x.restore(); }
      lama(agora, meio);
      // a corda treme com a força e dá um tranco a cada puxão
      const cx = meio + des, y = chao - MAO * k, vib = fase === 'j' ? 0.012 + mola * 0.05 : 0.004, fimE = gente.filter(p => !p.l).reduce((m, p) => Math.max(m, p.x), 2) + 0.7, fimD = gente.filter(p => p.l).reduce((m, p) => Math.max(m, p.x), 2) + 0.7;
      const pontos = [[cx - fimE * k - k * 0.35, chao + k * 0.02], [cx - fimE * k, y + k * 0.35]]; for (let i = 0; i <= 26; i++) { const u = i / 26, a = -fimE + (fimE + fimD) * u; pontos.push([cx + a * k, y + (Math.sin(u * 19 + agora / 38) * vib + Math.sin(u * Math.PI) * (fase === 'l' ? 0.13 : 0.03)) * k]); } pontos.push([cx + fimD * k, y + k * 0.35], [cx + fimD * k + k * 0.35, chao + k * 0.02]);
      const um = p => {
        const s = p.l ? 1 : -1, perdeu = anima2 && p.l !== gan, a = cx + s * p.x * k, b = chao + (p.tras ? -k * 0.16 : k * 0.04);
        x.save();
        if (anima2 && !perdeu) { x.translate(a, b); x.scale(k, k); sombra(x, 0.45); x.translate(0, -Math.abs(Math.sin(agora / 180 + p.i)) * 0.42); if (s > 0) x.scale(1, 1); bichoLado(x, p.e, 'festa', 0, agora + p.i * 130); x.restore(); return [a, b]; }
        if (perdeu) {
          // os da frente voam na lama, os outros caem sentados atrás
          const v = Math.min(1, Math.max(0, (agora - anima2.em - 250 - p.i * 170) / 620)), dentro = p.i < 5, alvo = dentro ? meio + s * (0.8 - p.i * 0.36) * k : a - s * k * 0.5, X = a + (alvo - a) * v, alto = Math.sin(v * Math.PI) * (dentro ? 1 : 0.35);
          if (v >= 1 && !anima2.caiu.has(p)) { anima2.caiu.add(p); if (dentro) { treme = Math.max(treme, 0.6); ped.solta(22, i => ({ x: alvo + (Math.random() - 0.5) * k * 0.7, y: chao, vx: (Math.random() - 0.5) * k * 5, vy: -k * (1.8 + Math.random() * 4), g: k * 12, r: k * (0.05 + Math.random() * 0.1), vida: 900, cor: i % 3 ? '#7a4520' : '#a5683a' })); } }
          if (dentro && v >= 1) { x.beginPath(); x.rect(0, 0, W, chao + k * (0.02 + (p.i % 3) * 0.07)); x.clip(); }
          x.translate(X, b - alto * k + (dentro && v >= 1 ? k * (0.72 + Math.sin(agora / 420 + p.i) * 0.03) : 0)); x.scale(k, k); if (!(dentro && v >= 1)) { x.translate(0, -0.7); x.rotate(-s * v * (dentro ? 1.2 : 1.35)); x.translate(0, 0.7); }
          bichoLado(x, p.e, dentro && v >= 1 ? 'festa' : 'cai', 0, agora * 0.7 + p.i * 200);
          if (v >= 1) { if (dentro) { x.fillStyle = '#7a4520'; for (const [u, w, r] of [[-0.2, -1.62, 0.13], [0.24, -1.36, 0.1], [0.05, -1.78, 0.08], [-0.3, -1.3, 0.09]]) { x.beginPath(); x.ellipse(u, w, r, r * 0.8, 0, 0, 7); x.fill(); } } for (let j = 0; j < 3; j++) { const g = agora / 200 + (j * Math.PI * 2) / 3; poe2(x, estrela(), Math.cos(g) * 0.6, -2 + Math.sin(g) * 0.14, 0.36); } }
          x.restore(); return [X, b];
        }
        const fo = Math.min(1, 0.12 + forca[p.l] * 0.55 + mola * 0.4 + (furia ? 0.15 : 0)), a2 = a - s * mola * -0.06 * k;
        x.translate(a2, b); x.scale(k, k); x.save(); x.translate(s * 0.05, 0); sombra(x, 0.5); x.restore();
        bichoPuxa(x, p.e, -s, fase === 'l' ? 0.1 + Math.sin(agora / 420 + p.i) * 0.05 : fo, agora + p.i * 77);
        if (fase === 'j' && !calmo && (furia || forca[p.l] > 0.75) && Math.random() < 0.05) ped.solta(1, () => ({ x: a2 + s * k * 0.5, y: b - k * 1.7, vx: s * k * (0.6 + Math.random()), vy: -k * 1.4, g: k * 6, r: k * 0.055, vida: 520, cor: '#c9f4ff' }));
        x.restore(); return [a2, b];
      };
      const onde = [];
      for (const p of gente) if (p.tras) onde.push([p, um(p)]);
      if (!anima2) cordame(x, pontos, k * 0.11);
      if (!anima2) { // fita no meio da corda
        const g = Math.sin(agora / 210) * 0.16 - (mola * 0.4 * Math.sign(pos || 1)); x.save(); x.translate(cx, y); x.scale(k, k); x.rotate(g); x.beginPath(); x.moveTo(-0.13, -0.02); x.lineTo(0.13, -0.02); x.lineTo(0.17, 0.62); x.lineTo(0, 0.46); x.lineTo(-0.17, 0.62); x.closePath(); x.lineWidth = 0.09; x.lineJoin = 'round'; x.strokeStyle = TINTA; x.stroke(); x.fillStyle = '#ff2f55'; x.fill(); x.beginPath(); x.roundRect(-0.16, -0.1, 0.32, 0.2, 0.07); x.stroke(); x.fillStyle = '#ff6a84'; x.fill(); x.restore();
      }
      for (const p of gente) if (!p.tras) onde.push([p, um(p)]);
      ped.anda(dt); ped.pinta(x);
      // nomes: até seis por time cabem sem virar uma parede de letras
      const tam = Math.min(H * 0.05, k * 0.3), max = Math.max(...times.map(t => t.length));
      if (max < 7 && !anima2) for (const [p, [a, b]] of onde) {
        if (!nomes.has(p)) nomes.set(p, encurta(x, p.n, tam, vao * k * (degrau ? 1.8 : filas[p.l] > 1 ? 0.98 : 0.94)));
        const s = p.l ? 1 : -1, [n, z] = nomes.get(p); if (p.tras) letreiro2(x, n, a + s * k * 0.55, b - k * 2.05, z); else letreiro2(x, n, a + s * k * 0.08, b + k * 0.27 + (degrau && p.i % 2 ? tam * 1.12 : 0), z);
      }
      x.restore();
    },
  };
}
