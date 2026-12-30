// Corrida dos bichos: a pista e as regras do movimento, iguais no telão e nos celulares.
// A pista nasce inteira de um número sorteado (a semente), então ninguém precisa mandar obstáculo pela rede.
export const PISTA = 660;            // metros
export const PULO = 660;             // ms no ar
export const ALTURA = 1.7;           // m, no ponto mais alto do pulo
export const DESVIO = 170;           // ms para trocar de pista
export const QUEDA = 1300;           // ms do tropeço até voltar a correr
export const TURBO = 2100;           // ms de turbo: corre mais e quebra o que estiver na frente
export const ESTRELAS = 8;           // estrelas que enchem o turbo
export const RETA = 85;              // m finais sem obstáculo nenhum: só vale o toque
const PISCA = 1500;                  // ms sem tropeçar de novo depois de uma queda
const PASSO = 0.115, GASTA = 0.62;   // quanto cada toque enche o pique e quanto dele some por segundo

const sorte = a => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** Velocidade em metros por segundo com o pique no meio: a corrida vai ficando mais rápida. */
export const veloc = z => 11.5 + 4 * Math.min(1, Math.max(0, z / PISTA));
/** O pique, de 0 a 1, vem dos toques: parado o bicho vai trotando, no máximo ele corre mais que o dobro disso. Na reta final conta ainda mais. */
export const ritmo = (pique, z) => (z > PISTA - RETA ? 0.5 + 0.95 * pique : 0.68 + 0.52 * pique);

// A: alto, só desviando · B: baixo, dá para pular ou desviar · -: livre
const FACEIS = ['A--', '-A-', '--A', '-B-', '-A-', 'BA-', '-AB', 'BBB'];
const MEDIAS = ['AA-', '-AA', '-A-', 'A-A', 'BA-', '-AB', 'BBB', 'ABA', 'BAB'];
const DUROS = ['AAB', 'BAA', 'ABA', 'AA-', '-AA', 'A-A', 'BBB', 'BAB', '-A-'];
/**
 * Lista de itens em ordem de distância: { z, f, t, m, y }.
 * t: A (alto), B (baixo), T (turbo) ou E (estrela); f: pista de 0 a 2; m: desenho; y: altura da estrela.
 */
export function curso(semente) {
  const r = sorte(semente), um = l => l[Math.floor(r() * l.length)], itens = [];
  // prêmio fica quase sempre nas pistas de fora: vale a pena sair do meio
  const fora = () => um([0, 0, 1, 2, 2]);
  let z = 38, livre = 1, turbo = 90 + r() * 25;
  while (z < PISTA - RETA) {
    const p = z / PISTA, lista = p < 0.2 ? FACEIS : p < 0.55 ? MEDIAS : DUROS;
    let fila = um(lista);
    // a saída muda de lugar quase sempre: ficar parado na mesma pista não pode compensar
    for (let i = 0; i < 5 && fila[livre] === '-' && r() < 0.85; i++) fila = um(lista);
    // em toda fila, os baixos são do mesmo tipo: fica claro que é a hora de pular
    const mb = Math.floor(r() * 3), ma = Math.floor(r() * 3);
    [...fila].forEach((t, f) => { if (t !== '-') itens.push({ z, f, t, m: t === 'A' ? (ma + f) % 3 : mb, y: 0 }); });
    const abertas = [0, 1, 2].filter(f => fila[f] === '-'), baixas = [0, 1, 2].filter(f => fila[f] === 'B');
    livre = um(abertas.length ? abertas : baixas);
    // no arco sobre um obstáculo baixo, as estrelas premiam quem pula em vez de desviar
    if (baixas.length && r() < 0.6) { const f = um(baixas); [-2.6, 0, 2.6].forEach((d, i) => itens.push({ z: z + d, f, t: 'E', m: 0, y: i === 1 ? 2.6 : 2.15 })); }
    const vao = veloc(z) * (1.9 - 0.5 * p + (r() - 0.5) * 0.2), meio = z + vao * 0.52;
    if (meio > turbo && meio < PISTA - RETA - 12) { itens.push({ z: meio, f: fora(), t: 'T', m: 0, y: 0 }); turbo += 85 + r() * 30; }
    else if (r() < 0.62) { const f = fora(); [-1.9, 0, 1.9].forEach(d => itens.push({ z: meio + d, f, t: 'E', m: 0, y: 0.75 })); }
    z += vao;
  }
  return itens.sort((a, b) => a.z - b.z).map((x, i) => ({ ...x, i, z: +x.z.toFixed(2) }));
}

export const suave = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
/** Altura do pulo, em metros, u de 0 a 1. */
export const pulo = u => (u <= 0 || u >= 1 ? 0 : 4 * ALTURA * u * (1 - u));
/** Quanto da velocidade sobra em cada instante, conforme a última queda e o último turbo (em ms de corrida). */
export const folego = (t, caiu, turbo) => {
  const u = (t - caiu) / QUEDA;
  if (u >= 0 && u < 1) return u < 0.12 ? 0.5 : u < 0.6 ? 0 : 0.15 + 0.85 * ((u - 0.6) / 0.4);
  const v = (t - turbo) / TURBO;
  return v >= 0 && v < 1 ? 1.62 - 0.4 * suave((v - 0.75) / 0.25) : 1;
};

/** Quem corre: posição, pista, pulo, quedas. Tudo em ms desde a largada. A mesma conta vale para gente e para os robôs de ensaio. */
export function corredor(itens, z = 0) {
  return { itens, z, t: 0, prox: itens.findIndex(i => i.z > z) < 0 ? itens.length : itens.findIndex(i => i.z > z), f: 1, de: 1, mudou: -1e9, pulou: -1e9, caiu: -1e9, turbo: -1e9, inv: -1e9, quer: 0, es: 0, fim: 0, ev: [], pegos: new Set(), quebrados: new Map(), ajuda: 0, pique: 0, toques: 0, tocou: -1e4 };
}
/** Pista contínua, de 0 a 2, no meio do desvio. */
export const pistaEm = (r, t) => r.de + (r.f - r.de) * suave((t - r.mudou) / DESVIO);
export const noAr = (r, t) => (t - r.pulou) / PULO;
export function desvia(r, lado) {
  const f = Math.min(2, Math.max(0, r.f + lado));
  if (f === r.f) return false;
  r.de = pistaEm(r, r.t); r.f = f; r.mudou = r.t; r.ev.push([String(f), Math.round(r.t)]);
  return true;
}
export function pula(r) {
  const u = noAr(r, r.t);
  if (r.t - r.caiu < QUEDA * 0.6) return false;
  // apertou um tiquinho antes de tocar o chão: vale assim que pousar
  if (u >= 0 && u < 1) { if (u > 0.6) r.quer = r.t; return false; }
  r.pulou = r.t; r.quer = 0; r.ev.push(['p', Math.round(r.t)]);
  return true;
}
/** Um toque de correr, no instante t. Mais de 14 por segundo é tremida, não toque. r.t só anda a cada quadro: num celular lento, quem toca precisa dizer a hora do dedo. */
export function corre(r, t = r.t) {
  if (Math.abs(t - r.tocou) < 70) return false;
  r.tocou = t; r.toques++;
  // quanto mais cheio, menos cada toque rende: 6 ou 7 toques por segundo já seguram perto do máximo
  r.pique = Math.min(1, r.pique + PASSO * (1.25 - 0.55 * r.pique));
  return true;
}
const ligaTurbo = (r, avisa) => { r.turbo = r.t; r.es = 0; r.ev.push(['t', Math.round(r.t)]); avisa?.('turbo'); };
/** Avança dt ms. avisa(o quê, item) conta o que aconteceu para quem desenha e vibra. */
export function anda(r, dt, avisa) {
  for (let resta = dt; resta > 0 && !r.fim; resta -= 8) {
    const h = Math.min(8, resta); r.t += h;
    r.pique = Math.max(0, r.pique - (GASTA * (0.35 + 0.65 * r.pique) * h) / 1000);
    if (r.quer && noAr(r, r.t) >= 1) { const q = r.quer; r.quer = 0; if (r.t - q < 260 && pula(r)) avisa?.('pulo'); }
    if (r.t <= 0) continue;
    const v = veloc(r.z) * ritmo(r.pique, r.z) * folego(r.t, r.caiu, r.turbo) * (1 + r.ajuda);
    r.z += (v * h) / 1000;
    while (r.prox < r.itens.length && r.itens[r.prox].z <= r.z) {
      const o = r.itens[r.prox++], y = pulo(noAr(r, r.t));
      if (Math.abs(pistaEm(r, r.t) - o.f) > 0.5) continue;
      if (o.t === 'E') { if (o.y > y && o.y < y + 1.95 && r.t - r.caiu > QUEDA * 0.7) { r.pegos.add(o.i); r.es++; avisa?.('estrela', o); if (r.es >= ESTRELAS && r.t - r.turbo > TURBO) ligaTurbo(r, avisa); } continue; }
      if (o.t === 'T') { if (y < 0.7) ligaTurbo(r, avisa); continue; }
      if (o.t === 'B' && y > 0.45) { avisa?.('passou', o); continue; }
      if (r.t - r.turbo < TURBO + 150) { r.quebrados.set(o.i, r.t); r.ev.push(['q', Math.round(r.t)]); avisa?.('quebrou', o); continue; }
      if (r.t < r.inv) { r.quebrados.set(o.i, r.t); continue; }
      r.quebrados.set(o.i, r.t); r.caiu = r.t; r.inv = r.t + QUEDA + PISCA; r.pulou = -1e9; r.quer = 0; r.pique *= 0.15; r.es = Math.max(0, r.es - 2);
      r.ev.push(['c', Math.round(r.t)]); avisa?.('caiu', o);
    }
    if (r.z >= PISTA) { r.z = PISTA; r.fim = Math.round(r.t); avisa?.('fim'); }
  }
}
/** Robô de ensaio: olha a próxima fila e decide uma vez por fila, errando de vez em quando. */
export function robo(r, erro, sorteio = Math.random, tps = 6) {
  if (r.fim) return;
  if (r.t > (r.bate || 0)) { corre(r); r.bate = r.t + (1000 / tps) * (0.7 + sorteio() * 0.6); }
  if (r.t <= 0) return;
  let i = r.prox; while (i < r.itens.length && !'AB'.includes(r.itens[i].t)) i++;
  const o = r.itens[i]; if (!o) return;
  const falta = (o.z - r.z) / (veloc(r.z) * ritmo(r.pique, r.z) * folego(r.t, r.caiu, r.turbo) || 1);
  if (r.fila !== o.z && falta < 0.85) {
    r.fila = o.z; r.salta = 0;
    if (sorteio() < erro) return;
    const fila = ['-', '-', '-']; for (const x of r.itens) if (x.z === o.z && 'AB'.includes(x.t)) fila[x.f] = x.t;
    const nota = f => (fila[f] === 'A' ? 9 : fila[f] === 'B' ? 1.2 : 0) + Math.abs(f - r.f) + sorteio() * 0.5;
    const alvo = [0, 1, 2].sort((a, b) => nota(a) - nota(b))[0];
    r.alvo = alvo; if (fila[alvo] === 'B') r.salta = 1;
  }
  if (r.fila === o.z) {
    if (r.alvo !== r.f && r.t - r.mudou > 200) desvia(r, Math.sign(r.alvo - r.f));
    if (r.salta && falta < 0.3) { r.salta = 0; pula(r); }
  }
}
