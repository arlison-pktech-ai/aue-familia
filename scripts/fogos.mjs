// Gera public/fogos.svg: o céu de Réveillon do fundo (estrelas e fogos em traço fino).
import { writeFileSync } from 'node:fs';
let s = 7;
const r = () => (s = (s * 16807) % 2147483647) / 2147483647, n = v => +v.toFixed(1);
const estouro = (x, y, R, raios, cor, op) => {
  let tracos = '', pontos = '';
  for (let i = 0; i < raios; i++) {
    const a = (i / raios) * 2 * Math.PI, m = R * (i % 2 ? 0.72 : 1) * (0.92 + r() * 0.12), c = Math.cos(a), z = Math.sin(a);
    // cada raio cai um pouco na ponta, como fogo de verdade
    tracos += `M${n(x + c * R * 0.2)} ${n(y + z * R * 0.2)}Q${n(x + c * m * 0.7)} ${n(y + z * m * 0.7)} ${n(x + c * m)} ${n(y + z * m + m * 0.08)}`;
    pontos += `<circle cx="${n(x + c * m * 1.07)}" cy="${n(y + z * m * 1.07 + m * 0.1)}" r="${i % 2 ? 1.6 : 2.4}"/>`;
  }
  return `<g opacity="${op}"><path d="${tracos}" fill="none" stroke="${cor}" stroke-width="1.5" stroke-linecap="round"/><g fill="${cor}">${pontos}</g></g>`;
};
const estrelas = Array.from({ length: 150 }, () => `<circle cx="${n(r() * 1600)}" cy="${n(r() * 900)}" r="${n(0.5 + r() * 1.1)}" opacity="${n(0.25 + r() * 0.6)}"/>`).join('');
writeFileSync(new URL('../public/fogos.svg', import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900"><g fill="#fff6e3">${estrelas}</g>${[
  estouro(1370, 640, 190, 36, '#f0cd7a', 0.6), estouro(1130, 780, 110, 28, '#f3a6b4', 0.5), estouro(1530, 330, 90, 24, '#fff6e3', 0.35),
  estouro(170, 760, 150, 32, '#f0cd7a', 0.5), estouro(400, 850, 80, 22, '#f3a6b4', 0.4), estouro(800, 60, 130, 30, '#f0cd7a', 0.3), estouro(60, 180, 100, 26, '#f3a6b4', 0.3),
].join('')}</svg>\n`);
