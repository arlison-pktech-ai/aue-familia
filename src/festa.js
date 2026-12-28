// Sons, voz, confete e fogos do telão.
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const CONFETE = ['#ffc928', '#ee5a2a', '#ff8fb8', '#fff4dc', '#17916a'];
let ac, ligado = true, voz = true;
export const somLigado = v => { ligado = v; if (!v) globalThis.speechSynthesis?.cancel(); };
export const vozLigada = v => { voz = v; if (!v) globalThis.speechSynthesis?.cancel(); };

const toca = (notas, tipo = 'triangle', vol = 0.2) => {
  if (!ligado) return;
  try {
    ac ??= new AudioContext();
    if (ac.state !== 'running') { ac.resume(); if (!navigator.userActivation?.hasBeenActive) return; }
    let t = ac.currentTime + 0.03;
    for (const [f, d] of notas) {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = tipo; o.frequency.value = f;
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); t += d * 0.75;
    }
  } catch { /* sem áudio */ }
};
export const som = {
  entra: () => toca([[523, 0.12], [784, 0.2]]),
  larga: () => toca([[392, 0.15], [523, 0.15], [659, 0.3]]),
  tique: () => toca([[880, 0.07]], 'square', 0.05),
  certo: () => toca([[659, 0.12], [880, 0.12], [1175, 0.35]]),
  pedra: () => toca([[587, 0.1], [440, 0.2]]),
  vitoria: () => toca([[523, 0.2], [659, 0.2], [784, 0.2], [1047, 0.5], [784, 0.2], [1047, 0.8]]),
  dobro: () => toca([[330, 0.1], [440, 0.1], [554, 0.1], [659, 0.1], [880, 0.4]], 'sawtooth', 0.09),
  tambor: () => toca([[196, 0.3]], 'sine', 0.4),
};
export const fala = t => {
  if (!ligado || !voz || !('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(t); u.lang = 'pt-BR'; u.rate = 0.92;
  speechSynthesis.speak(u);
};

let vez = 0;
export const paraFesta = () => { vez++; };
/** Confete (cai por alguns segundos) ou fogos (até parar). */
export const festa = (cv, fogos) => {
  const eu = ++vez;
  if (calmo) return;
  const x = cv.getContext('2d');
  let ps = [], t = 0;
  cv.width = innerWidth; cv.height = innerHeight;
  const cor = () => CONFETE[Math.floor(Math.random() * CONFETE.length)];
  const quadro = () => {
    x.clearRect(0, 0, cv.width, cv.height);
    if (eu !== vez) return;
    t++;
    if (fogos && t % 26 === 1) {
      const a = cv.width * (0.1 + Math.random() * 0.8), b = cv.height * (0.1 + Math.random() * 0.45), c = cor();
      for (let i = 0; i < 80; i++) { const g = Math.random() * 6.283, v = 1 + Math.random() * 6; ps.push({ x: a, y: b, u: Math.cos(g) * v, v: Math.sin(g) * v, c, l: 75, m: 75, g: 0 }); }
    }
    if (!fogos && t < 260) for (let i = 0; i < 3; i++) ps.push({ x: Math.random() * cv.width, y: -20, u: Math.random() * 2 - 1, v: 2 + Math.random() * 3, c: cor(), l: 400, m: 400, g: Math.random() * 6 });
    ps = ps.filter(p => --p.l > 0 && p.y < cv.height + 30);
    for (const p of ps) {
      p.x += p.u; p.y += p.v;
      x.fillStyle = p.c;
      if (fogos) { p.v += 0.05; p.u *= 0.985; x.globalAlpha = p.l / p.m; x.fillRect(p.x, p.y, 4, 4); }
      else { p.g += 0.08; x.save(); x.translate(p.x, p.y); x.rotate(p.g); x.beginPath(); x.moveTo(-7, -9); x.lineTo(7, -9); x.lineTo(7, 9); x.lineTo(0, 3); x.lineTo(-7, 9); x.fill(); x.restore(); }
    }
    x.globalAlpha = 1;
    if (fogos || t < 260 || ps.length) requestAnimationFrame(quadro);
  };
  quadro();
};
