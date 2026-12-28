// O palco atrás de tudo: luz, raios girando, holofotes e ícones que sobem. A cor vem de data-cor no <body>.
import { ic } from './comum.js';

export const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = document.createElement('div');
el.id = 'cena';
el.setAttribute('aria-hidden', 'true');
el.innerHTML = '<canvas width="1024" height="1024"></canvas><i class="luz"></i><i class="foco f1"></i><i class="foco f2"></i><div class="sobem"></div>';
document.body.prepend(el);

// os raios são um desenho só, pequeno, que a placa de vídeo estica e gira: não pesa nem no celular
const raios = el.firstChild, x = raios.getContext('2d'), N = 14;
const brilho = x.createRadialGradient(512, 512, 30, 512, 512, 512);
brilho.addColorStop(0, 'rgb(255 255 255 / .55)'); brilho.addColorStop(0.5, 'rgb(255 255 255 / .22)'); brilho.addColorStop(1, 'rgb(255 255 255 / 0)');
x.fillStyle = brilho;
for (let i = 0; i < N; i++) { x.beginPath(); x.moveTo(512, 512); x.arc(512, 512, 512, (i / N) * 2 * Math.PI, ((i + 0.5) / N) * 2 * Math.PI); x.fill(); }
const giro = raios.animate?.([{ transform: 'translate(-50%, -50%) rotate(0deg)' }, { transform: 'translate(-50%, -50%) rotate(360deg)' }], { duration: 90000, iterations: Infinity });
if (calmo) giro?.pause();

/** Troca a cor do palco inteiro. */
export const pintaPalco = cor => {
  if (document.body.dataset.cor === cor) return;
  document.body.dataset.cor = cor;
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', getComputedStyle(document.body).getPropertyValue('--g2').trim());
};
/** Velocidade dos raios: 1 é calma, 6 é explosão. */
export const agita = v => { if (!calmo) giro?.updatePlaybackRate?.(v); };
let agora = '';
/** Ícones que sobem no fundo. "?" vira o ponto de interrogação do quiz. */
export const enfeita = (lista, n = 11) => {
  const k = lista.join();
  if (calmo || k === agora) return;
  agora = k;
  el.lastChild.innerHTML = lista.length ? Array.from({ length: n }, (_, i) => {
    const t = 15 + ((i * 7) % 11), e = lista[i % lista.length];
    return `<i style="left:${(i * 100) / n + ((i * 37) % 9) - 3}%;font-size:${7 + ((i * 5) % 8)}vmin;animation-duration:${t}s;animation-delay:-${((i * 53) % 100) / 100 * t}s;--r:${(i % 2 ? 1 : -1) * (12 + i * 3)}deg">${e === '?' ? '?' : ic(e)}</i>`;
  }).join('') : '';
};

/** Batida: o elemento chega grande e assenta. Serve para números da contagem. */
export const bate = (e, de = 1.9) => { if (!calmo) e.animate?.([{ transform: `scale(${de})`, opacity: 0.2 }, { transform: 'scale(.92)', opacity: 1, offset: 0.6 }, { transform: 'scale(1)' }], { duration: 380, easing: 'ease-out' }); };
/** Conta de data-de até data-ate nos elementos novos da página. data-cru é para anos: sem ponto de milhar. */
export const conta = () => {
  for (const e of document.querySelectorAll('[data-ate]:not([data-ok])')) {
    e.dataset.ok = 1;
    const a = +e.dataset.de || 0, b = +e.dataset.ate, espera = +e.dataset.espera || 0, dur = 900, t0 = performance.now() + espera, mostra = v => { e.textContent = e.dataset.cru ? Math.round(v) : Math.round(v).toLocaleString('pt-BR'); };
    if (calmo || a === b) { mostra(b); continue; }
    mostra(a);
    const passo = t => { if (!e.isConnected || +e.dataset.ate !== b) return; const p = Math.min(1, Math.max(0, (t - t0) / dur)); mostra(a + (b - a) * (1 - (1 - p) ** 3)); if (p < 1) requestAnimationFrame(passo); };
    requestAnimationFrame(passo);
    // aba em segundo plano não anima: garante o valor final
    setTimeout(() => { if (+e.dataset.ate === b) mostra(b); }, espera + dur + 100);
  }
};
