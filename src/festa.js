// Sons, voz, confete e fogos.
import { calmo } from './cena.js';
const CONFETE = ['#ffd21f', '#ff3d8f', '#22c8ff', '#5be04a', '#ff8a1f', '#b06bff', '#ffffff'];
let ac, saida, chiado, ligado = true, voz = true, musicaLigada = true;
export const somLigado = v => { ligado = v; if (!v) { globalThis.speechSynthesis?.cancel(); musica(0); trilha(0); } };
export const vozLigada = v => { voz = v; if (!v) globalThis.speechSynthesis?.cancel(); };
export const musicaVale = v => { musicaLigada = v; if (!v) { musica(0); trilha(0); } };

// ---------- som: os efeitos são sintetizados na hora, sem arquivos
const pronto = () => {
  if (!ligado) return false;
  try {
    if (!ac) {
      ac = new AudioContext();
      saida = ac.createDynamicsCompressor(); saida.connect(ac.destination);
      chiado = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const d = chiado.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state !== 'running') { ac.resume(); return !!navigator.userActivation?.hasBeenActive; }
    return true;
  } catch { return false; }
};
/** Uma nota: frequência, começo em segundos, duração, timbre, volume e para onde a frequência escorrega. */
const nota = (f, t, d, tipo = 'triangle', vol = 0.2, ate = 0) => {
  const o = ac.createOscillator(), g = ac.createGain(), a = ac.currentTime + 0.02 + t;
  o.type = tipo; o.frequency.setValueAtTime(f, a); if (ate) o.frequency.exponentialRampToValueAtTime(ate, a + d);
  g.gain.setValueAtTime(0.0001, a); g.gain.exponentialRampToValueAtTime(vol, a + 0.012); g.gain.exponentialRampToValueAtTime(0.001, a + d);
  o.connect(g).connect(saida); o.start(a); o.stop(a + d + 0.02);
};
/** Ruído filtrado: caixa, prato, vento. */
const sopro = (t, d, de, ate, vol = 0.2, q = 0.8) => {
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), a = ac.currentTime + 0.02 + t;
  s.buffer = chiado; s.loop = true; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(de, a); f.frequency.exponentialRampToValueAtTime(ate, a + d);
  g.gain.setValueAtTime(0.0001, a); g.gain.exponentialRampToValueAtTime(vol, a + Math.min(0.02, d / 3)); g.gain.exponentialRampToValueAtTime(0.001, a + d);
  s.connect(f).connect(g).connect(saida); s.start(a, Math.random() * 0.5); s.stop(a + d + 0.02);
};
const acorde = (l, t, d, vol = 0.09) => { for (const f of l) { nota(f, t, d, 'sawtooth', vol * 0.6); nota(f, t, d, 'triangle', vol * 1.6); } };
const SONS = {
  entra: () => [523, 659, 784, 1047].forEach((f, i) => nota(f, i * 0.07, 0.22, 'triangle', 0.22)),
  passa: () => { sopro(0, 0.5, 300, 5200, 0.3, 0.7); nota(130, 0, 0.45, 'sine', 0.3, 420); },
  pergunta: () => { nota(98, 0, 0.6, 'sine', 0.5, 49); sopro(0, 0.5, 6000, 900, 0.14); acorde([392, 494, 587], 0.05, 0.5, 0.05); },
  larga: () => [523, 587, 659, 784].forEach((f, i) => { nota(f, i * 0.09, 0.16, 'square', 0.06); nota(f * 2, i * 0.09, 0.12, 'triangle', 0.14); }),
  conta: () => { nota(440, 0, 0.18, 'square', 0.08); nota(880, 0, 0.12, 'triangle', 0.2); },
  ja: () => { nota(880, 0, 0.45, 'square', 0.09); nota(1320, 0, 0.4, 'triangle', 0.2); sopro(0, 0.6, 7000, 3000, 0.12); },
  tique: () => { nota(1200, 0, 0.05, 'square', 0.09); nota(800, 0.12, 0.05, 'square', 0.05); },
  trava: () => { nota(300, 0, 0.09, 'triangle', 0.16, 620); },
  rufo: (d = 1.25) => { for (let t = 0, i = 0; t < d; t += 0.034, i++) sopro(t, 0.05, 1900, 1200, 0.05 + 0.2 * (t / d), 0.6); nota(65, 0, d, 'sine', 0.18, 98); },
  certo: () => { acorde([523, 659, 784], 0, 0.18); acorde([523, 659, 784, 1047], 0.17, 0.75); sopro(0.17, 1.1, 8000, 5000, 0.2, 0.4); nota(131, 0.17, 0.5, 'sine', 0.4); },
  ninguem: () => { [392, 370, 349].forEach((f, i) => nota(f, i * 0.26, 0.24, 'sawtooth', 0.09, f * 0.97)); nota(330, 0.78, 0.8, 'sawtooth', 0.1, 262); },
  pedra: () => { [180, 240, 200, 260].forEach((f, i) => nota(f, i * 0.05, 0.07, 'triangle', 0.18)); nota(784, 0.24, 0.35, 'triangle', 0.24); },
  dobro: () => { nota(110, 0, 0.7, 'sawtooth', 0.1, 880); sopro(0, 0.7, 400, 7000, 0.2); nota(82, 0.7, 0.9, 'sine', 0.55, 41); sopro(0.7, 0.9, 5000, 500, 0.3, 0.4); acorde([659, 831, 988], 0.72, 0.6); },
  aposta: () => { [1319, 1568, 2093, 1760, 2349].forEach((f, i) => nota(f, i * 0.08, 0.2, 'triangle', 0.13)); nota(98, 0, 0.9, 'sine', 0.4, 65); },
  sobe: () => { sopro(0, 0.45, 500, 3000, 0.16); nota(196, 0, 0.4, 'triangle', 0.22, 392); nota(98, 0.38, 0.4, 'sine', 0.5, 49); },
  tambor: () => { nota(110, 0, 0.35, 'sine', 0.5, 55); sopro(0, 0.16, 1800, 700, 0.18); },
  vitoria: () => {
    [[523, 0], [523, 0.14], [523, 0.28], [784, 0.42]].forEach(([f, t]) => acorde([f, f * 1.26, f * 1.5], t, 0.15, 0.08));
    acorde([698, 880, 1047], 0.72, 0.3); acorde([784, 988, 1175], 1.0, 0.3); acorde([1047, 1319, 1568], 1.3, 1.3, 0.1);
    sopro(1.3, 1.6, 9000, 5000, 0.24, 0.4); nota(131, 1.3, 1.1, 'sine', 0.45);
  },
  // corrida, bomba e cabo de guerra
  tombo: () => { nota(620, 0, 0.3, 'triangle', 0.22, 150); sopro(0.02, 0.16, 1400, 300, 0.4, 0.6); nota(150, 0.12, 0.2, 'sine', 0.45, 55); [900, 1150, 1400].forEach((f, k) => nota(f, 0.34 + k * 0.09, 0.12, 'sine', 0.07, f * 1.2)); },
  quebra: () => { sopro(0, 0.22, 3200, 500, 0.45, 0.5); [0, 0.05, 0.11, 0.18].forEach((t, k) => sopro(t, 0.06, 2600 - k * 400, 900, 0.25, 1.5)); nota(170, 0, 0.18, 'square', 0.12, 60); },
  torcida: () => { sopro(0, 2.6, 900, 1500, 0.28, 0.5); sopro(0.2, 2.2, 2200, 2700, 0.12, 0.9); [0, 0.5, 1].forEach(t => nota(1900 + t * 200, t, 0.24, 'sine', 0.05, 2500)); },
  turbo: () => { nota(160, 0, 0.5, 'sawtooth', 0.1, 900); sopro(0, 0.55, 500, 6000, 0.18); },
  splat: () => { sopro(0, 0.32, 1500, 180, 0.6, 0.5); nota(190, 0, 0.26, 'sine', 0.55, 46); [0.1, 0.19, 0.31, 0.5].forEach((t, i) => nota(420 - i * 60, t, 0.09, 'sine', 0.14, 160)); },
  tictac: a => { nota(a ? 1500 : 1050, 0, 0.045, 'square', 0.11); nota(a ? 220 : 170, 0, 0.06, 'triangle', 0.2); },
  passou: () => { sopro(0, 0.2, 700, 3600, 0.2); nota(330, 0, 0.18, 'triangle', 0.2, 740); },
  explode: () => { sopro(0, 1.5, 1800, 70, 0.9, 0.3); nota(120, 0, 1.2, 'sine', 0.8, 28); nota(70, 0.04, 0.9, 'sawtooth', 0.25, 30); sopro(0.25, 1.4, 5000, 600, 0.16); },
  batida: (t = 0, forte = false) => { nota(forte ? 128 : 100, t, 0.3, 'sine', forte ? 0.75 : 0.5, 46); sopro(t, 0.05, 2600, 1100, forte ? 0.26 : 0.14); if (forte) nota(196, t, 0.18, 'triangle', 0.14); },
};
export const som = Object.fromEntries(Object.entries(SONS).map(([k, f]) => [k, (...a) => { if (pronto()) try { f(...a); } catch { /* sem áudio */ } }]));

// ---------- suspense de fundo enquanto o tempo corre. 0 cala, 1 é o normal, 2 é o final acelerado.
let nivel = 0, relogio = 0, passo = 0, proximo = 0;
const BAIXO = [110, 0, 110, 131, 0, 110, 98, 0, 87, 0, 87, 110, 0, 131, 123, 0];
export const musica = v => {
  if (v && (!ligado || !musicaLigada)) v = 0;
  nivel = v;
  if (!v) { clearInterval(relogio); relogio = 0; return; }
  if (relogio || !pronto()) return;
  passo = 0; proximo = ac.currentTime + 0.05;
  relogio = setInterval(() => {
    while (proximo < ac.currentTime + 0.25) {
      const t = proximo - ac.currentTime - 0.02, f = BAIXO[passo % 16];
      if (t > -0.05) {
        if (f) { nota(f, Math.max(0, t), 0.2, 'triangle', 0.16); nota(f * 2, Math.max(0, t), 0.1, 'square', 0.018); }
        if (passo % 2) sopro(Math.max(0, t), 0.035, 8000, 7000, 0.05);
        if (passo % 8 === 4) sopro(Math.max(0, t), 0.09, 2200, 1500, 0.06);
      }
      passo++; proximo += nivel === 2 ? 0.115 : 0.165;
    }
  }, 60);
};

// ---------- trilha de fundo: o único arquivo de áudio, feito por scripts/trilha.py. Só o telão baixa, uma vez.
const TRILHA = { url: '/musica/trilha.mp3', ini: 0.5, volta: 48 * 4 * 60 / 124 };
let fundo, fundoVol = 0, fundoEspera = 0, buscando = false;
const buscaTrilha = async () => {
  buscando = true;
  try {
    const r = await fetch(TRILHA.url);
    if (!r.ok) throw new Error(r.status);
    const f = ac.createBufferSource(), g = ac.createGain();
    f.buffer = await ac.decodeAudioData(await r.arrayBuffer());
    f.loop = true; f.loopStart = TRILHA.ini; f.loopEnd = TRILHA.ini + TRILHA.volta;
    g.gain.value = 0; f.connect(g).connect(ac.destination); f.start(0, TRILHA.ini);
    fundo = g; fundoVol = 0;
  } catch { fundoEspera = Date.now() + 30000; } // sem rede: tenta de novo mais tarde
  buscando = false;
};
/** Volume da trilha, de 0 a 1. Pode ser chamada o tempo todo: sobe devagar, sai depressa e abaixa enquanto a voz fala. */
export const trilha = v => {
  if (!ligado || !musicaLigada) v = 0;
  if (!fundo) { if (v && !buscando && Date.now() > fundoEspera && navigator.userActivation?.hasBeenActive !== false && pronto()) buscaTrilha(); return; }
  if (v && globalThis.speechSynthesis?.speaking) v *= 0.35;
  if (v === fundoVol) return;
  if (v) pronto();
  fundo.gain.cancelScheduledValues(ac.currentTime);
  fundo.gain.setTargetAtTime(v, ac.currentTime, v > fundoVol ? 0.5 : 0.12);
  fundoVol = v;
};

export const fala = t => {
  if (!ligado || !voz || !('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(t); u.lang = 'pt-BR'; u.rate = 0.92;
  speechSynthesis.speak(u);
};

// ---------- confete e fogos: um laço só, que para sozinho quando não sobra nada na tela
let ps = [], fontes = [], rodando = false, tela;
const cor = () => CONFETE[Math.floor(Math.random() * CONFETE.length)];
const papel = (x, y, u, v) => ps.push({ x, y, u, v, c: cor(), l: 420, m: 420, g: Math.random() * 6.3, r: 0.05 + Math.random() * 0.12, t: 7 + Math.random() * 9 });
/** Um passo vale 1/60 de segundo: a festa dura o mesmo tempo numa TV lenta e num celular de 120 Hz. */
const anda = A => {
  fontes = fontes.filter(f => f());
  ps = ps.filter(p => --p.l > 0 && p.y < A + 40);
  for (const p of ps) {
    p.x += p.u; p.y += p.v;
    if (p.fogo) { p.v += 0.055; p.u *= 0.985; continue; }
    // o papel perde força, cai devagar e balança
    p.u *= 0.975; p.v = Math.min(p.v + 0.26, 3.4 + p.t * 0.09); p.g += p.r;
  }
};
let relogioFx = 0;
const quadro = agora => {
  const x = tela.getContext('2d'), W = tela.width, A = tela.height, n = Math.min(6, Math.round((agora - relogioFx) / (1000 / 60)));
  if (n > 0) {
    relogioFx = agora;
    for (let i = 0; i < n; i++) anda(A);
    x.clearRect(0, 0, W, A);
    for (const p of ps) {
      x.fillStyle = p.c;
      if (p.fogo) { x.globalAlpha = p.l / p.m; x.beginPath(); x.arc(p.x, p.y, 3.2, 0, 7); x.fill(); x.globalAlpha = 1; continue; }
      x.save(); x.translate(p.x + Math.sin(p.g * 1.7) * 6, p.y); x.rotate(p.g); x.scale(1, Math.cos(p.g * 2.3)); x.fillRect(-p.t / 2, -p.t * 0.8, p.t, p.t * 1.6); x.restore();
    }
  }
  rodando = fontes.length > 0 || ps.length > 0;
  if (rodando) requestAnimationFrame(quadro); else x.clearRect(0, 0, W, A);
};
const liga = f => {
  tela = document.getElementById('fx');
  if (calmo || !tela) return;
  tela.width = innerWidth; tela.height = innerHeight;
  if (f) fontes.push(f);
  if (!rodando) { rodando = true; relogioFx = performance.now(); requestAnimationFrame(quadro); }
};
export const paraFesta = () => { fontes = []; ps = []; };
/** Explosão de papel a partir de um ponto da tela. */
export const estoura = (x, y, n = 90) => {
  liga();
  if (calmo) return;
  const k = Math.min(innerWidth, innerHeight) / 700;
  for (let i = 0; i < n; i++) { const g = Math.random() * 6.283, v = (4 + Math.random() * 13) * k; papel(x, y, Math.cos(g) * v * 1.35, Math.sin(g) * v - 6 * k); }
};
/** Festa grande: canhões dos dois lados e chuva de papel; com fogos, estoura até parar. */
export const festa = fogos => {
  paraFesta();
  if (calmo) return;
  let t = 0;
  liga(() => {
    const W = tela.width, A = tela.height, k = A / 800;
    t++;
    if (fogos) {
      if (t % 22 === 1) { const a = W * (0.1 + Math.random() * 0.8), b = A * (0.08 + Math.random() * 0.5), c = cor(), f = (0.7 + Math.random() * 0.6) * k; for (let i = 0; i < 90; i++) { const g = Math.random() * 6.283, v = (1.5 + Math.random() * 7) * f; ps.push({ x: a, y: b, u: Math.cos(g) * v, v: Math.sin(g) * v, c: i % 5 ? c : '#fff', l: 80, m: 80, fogo: 1 }); } }
      return true;
    }
    if (t < 46 && t % 2) for (let i = 0; i < 6; i++) { const v = (17 + Math.random() * 15) * k, a = 0.9 + Math.random() * 0.45; papel(-10, A * 0.95, Math.cos(a) * v, -Math.sin(a) * v); papel(W + 10, A * 0.95, -Math.cos(a) * v, -Math.sin(a) * v); }
    if (t > 30 && t % 2) papel(Math.random() * W, -20, Math.random() * 2 - 1, 1 + Math.random() * 2);
    return t < 330;
  });
};
