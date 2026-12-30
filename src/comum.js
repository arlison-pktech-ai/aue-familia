import { ICONES } from './icones.js';

export const $ = id => document.getElementById(id);
export const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
export const fmt = n => n.toLocaleString('pt-BR');
/** Número que pode ser um ano: só ganha ponto de milhar a partir de 10 mil. */
export const fmtAno = n => (Math.abs(n) < 1e4 ? String(n) : fmt(n));
export const sorteia = l => l[Math.floor(Math.random() * l.length)];
export const embaralha = l => {
  const a = [...l];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
export const novoId = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(36).padStart(2, '0')).join('');
export const lista = n => (n.length > 4 ? `${n.length} pessoas` : n.length > 1 ? `${n.slice(0, -1).join(', ')} e ${n.at(-1)}` : n[0] || '');
export const guarda = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sem espaço ou modo privado */ } };
export const carrega = (k, d) => { try { return { ...d, ...JSON.parse(localStorage.getItem(k) || '{}') }; } catch { return d; } };
/** Só mexe na página quando o conteúdo muda, para não repetir animações nem perder toques. */
export const poe = (el, html) => { if (el._h !== html) { el._h = html; el.innerHTML = html; } };

/** Embaralha um texto com o id secreto do jogador: o estado vai para todos, mas só o celular dele consegue ler. Desfaz com decifra. */
const fluxo = chave => {
  let a = 0x811c9dc5;
  for (const c of chave) a = Math.imul(a ^ c.charCodeAt(), 16777619);
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return (t ^ (t >>> 14)) & 0xffff; };
};
export const cifra = (t, chave) => { const f = fluxo(chave); return Array.from(t, (_, i) => t.charCodeAt(i) ^ f()); };
export const decifra = (l, chave) => { const f = fluxo(chave); return String.fromCharCode(...l.map(n => n ^ f())); };
export const TIMES = ['Dourado', 'Rosa', 'Verde', 'Vermelho'];

/** Id público do jogador: o secreto só vai do celular para o telão. */
export const publico = id => {
  let a = 0x811c9dc5, b = 0x9e3779b9;
  for (const c of id) { a = Math.imul(a ^ c.charCodeAt(), 16777619); b = Math.imul(b ^ c.charCodeAt(), 2246822519); b ^= b >>> 13; }
  return 'p' + (a >>> 0).toString(36) + (b >>> 0).toString(36);
};

export const AVATARES = ['papagaio', 'tucano', 'flamingo', 'pinguim', 'coruja', 'tigre', 'leao', 'panda', 'jacare', 'golfinho', 'polvo', 'abelha', 'tartaruga', 'macaco', 'raposa', 'elefante', 'unicornio', 'dino', 'abacaxi', 'guitarra', 'bobo', 'ninja', 'pirata', 'astronauta'];
export const REACOES = ['festa', 'palmas', 'coracao', 'raio', 'fogo'];
export const ic = (n, c = '') => (ICONES[n] ? `<svg class="ic ${c}" viewBox="0 0 512 512" aria-hidden="true">${ICONES[n]}</svg>` : '');
/** Cor de cada jogador: a mesma no medalhão e na barra do ranking. */
export const tom = e => Math.max(0, AVATARES.indexOf(e)) % 7;
/** Medalhão do jogador. */
export const medalha = e => `<span class="av v${tom(e)}">${ic(AVATARES.includes(e) ? e : AVATARES[0])}</span>`;
/** Explosão de história em quadrinhos: moldura para ícones, números e avisos. */
const PONTAS = Array.from({ length: 32 }, (_, i) => { const r = i % 2 ? 76 : 97, a = (i / 32) * 2 * Math.PI; return `${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`; }).join('L');
export const estouro = (dentro, c = '') => `<span class="estouro ${c}"><svg viewBox="-104 -104 208 208" aria-hidden="true"><path d="M${PONTAS}Z"/></svg><span>${dentro}</span></span>`;

/** Cor do palco (veja data-cor em estilo.css): cada jogo e cada tema do quiz tem a sua. */
export const COR = {
  temas: 'rosa', quiz: 'rosa', bingo: 'azul', desenho: 'laranja', mosca: 'verde', quem: 'lilas', mimica: 'turquesa', stop: 'vermelho', loteria: 'turquesa', corrida: 'verde', bomba: 'laranja', cabo: 'azul', impostor: 'noite', podio: 'amarelo', virada: 'noite',
  misturado: 'roxo', familia: 'rosa', natal: 'vermelho', brasil: 'verde', mundo: 'azul', ciencia: 'turquesa', musica: 'lilas', brinde: 'noite', mesa: 'laranja', amazonia: 'verde', pegadinha: 'rosa', tunel: 'azul',
};
/** g é o estado do jogo no telão ou o que o celular recebe: os dois têm ph, e e te. */
export const corDoPalco = (m, g) => {
  if (g.ph === 'x') return 'vermelho';
  if (m !== 'quiz') return m === 'podio' ? 'roxo' : (m === 'mimica' && g.ph !== 'cfg' && ['laranja', 'rosa', 'verde', 'vermelho'][g.t]) || (m === 'stop' && g.ph === 'r' ? 'roxo' : COR[m] || 'roxo');
  return { d: 'amarelo', b: 'vermelho', r: 'roxo' }[g.ph] || COR[(g.ph !== 'c' && g.te) || g.e] || 'roxo';
};

/** Nome que aparece enquanto o campo dos ajustes do telão está vazio. */
export const NOME = 'Brinde';
const EMBLEMA = '<svg class="emblema" viewBox="0 0 100 100" aria-hidden="true"><g transform="rotate(-9 50 50)"><rect x="9" y="14" width="82" height="80" rx="25" fill="#1b0640"/><rect x="9" y="7" width="82" height="80" rx="25" fill="#ff2f86" stroke="#1b0640" stroke-width="7"/><path d="M17 40a24 24 0 0 1 24-26h18a24 24 0 0 1 24 26c-20-8-46-8-66 0z" fill="#fff" opacity=".28"/><path d="M35 37c0-20 31-20 31-1 0 13-15 12-15 24" fill="none" stroke="#1b0640" stroke-width="22" stroke-linecap="round"/><circle cx="51" cy="74" r="12" fill="#1b0640"/><path d="M35 37c0-20 31-20 31-1 0 13-15 12-15 24" fill="none" stroke="#ffd21f" stroke-width="11" stroke-linecap="round"/><circle cx="51" cy="74" r="6.500" fill="#ffd21f"/></g></svg>';
/** Marca numa linha só, para o cabeçalho. */
export const marca = n => { n ||= NOME; return `<span class="logo ${n.length > 20 ? 'n3' : n.length > 11 ? 'n2' : ''}">${EMBLEMA}<span>${esc(n)}</span></span>`; };
/** Marca de abertura: "Família" em cima, o sobrenome enorme embaixo. --c é a palavra mais comprida e define o tamanho da letra. */
export const letreiro = n => {
  n = (n || NOME).trim();
  const [, a, b] = /^(fam[ií]lia)\s+(.+)$/i.exec(n) || [0, '', n];
  return `<span class="marcao" style="--c:${Math.max(4, ...b.split(/\s+/).map(p => p.length))}">${EMBLEMA}${a ? `<small>${esc(a)}</small>` : ''}<span class="${b.length > 14 ? 'longo' : ''}">${esc(b)}</span></span>`;
};
export const LETRAS = 'ABCD';
export const relogio = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
/** Um espaço fixo por algarismo, para a contagem não tremer. */
export const emCasas = t => [...t].map(c => (/\d/.test(c) ? `<i>${c}</i>` : c)).join('');
export const falta = s => {
  const z = n => String(n).padStart(2, '0'), d = Math.floor(s / 86400);
  return `${d ? d + 'd ' : ''}${z(Math.floor(s / 3600) % 24)}:${z(Math.floor(s / 60) % 60)}:${z(s % 60)}`;
};

// ---------- bingo de 75 pedras: o número da cartela gera sempre a mesma cartela
export const BINGO = 'BINGO';
export const cartela = n => {
  let a = Math.imul(n, 2654435761) >>> 0;
  const rnd = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const cols = [0, 1, 2, 3, 4].map(c => {
    const p = Array.from({ length: 15 }, (_, i) => c * 15 + i + 1);
    for (let i = 14; i; i--) { const j = Math.floor(rnd() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
    return p.slice(0, 5).sort((x, y) => x - y);
  });
  return Array.from({ length: 25 }, (_, i) => (i === 12 ? 0 : cols[i % 5][Math.floor(i / 5)]));
};
const cinco = [0, 1, 2, 3, 4];
const LINHAS = cinco.flatMap(k => [cinco.map(i => k * 5 + i), cinco.map(i => i * 5 + k)]).concat([[0, 6, 12, 18, 24], [4, 8, 12, 16, 20]]);
export const FECHA = { l: LINHAS, q: [[0, 4, 20, 24]], c: [[...Array(25).keys()]] };
export const VALE = { l: 'uma linha', q: 'quatro cantos', c: 'cartela cheia' };
/** Quantos números faltam para fechar. 0 = bingo. */
export const faltam = (c, sorteadas, vale) => Math.min(...FECHA[vale].map(w => w.filter(i => c[i] && !sorteadas.includes(c[i])).length));
export const pedra = n => (n ? `<small>${BINGO[Math.floor((n - 1) / 15)]}</small>${n}` : '–');
export const cabecaBingo = [...BINGO].map((x, i) => `<b class="c${i}">${x}</b>`).join('');

// ---------- loteria
export const LOT_N = 6, LOT_MAX = 30;
export const surpresinha = () => embaralha(Array.from({ length: LOT_MAX }, (_, i) => i + 1)).slice(0, LOT_N).sort((a, b) => a - b);

// ---------- desenho: pontos de 0 a 1, para caber em qualquer tela
export const CORES = [['Preto', '#1a1b2e'], ['Vermelho', '#d3202f'], ['Verde', '#16833b'], ['Amarelo', '#f5b400'], ['Azul', '#1c62c4'], ['Marrom', '#7a4a21'], ['Rosa', '#f08fa6'], ['Borracha', '#ffffff']];
export const quadro = (cv, tracos) => {
  const cx = cv.getContext('2d');
  const seg = (k, i) => {
    const a = k.p[Math.max(0, i - 1)], b = k.p[i], S = cv.clientWidth;
    cx.strokeStyle = k.c; cx.lineWidth = k.w * S; cx.lineCap = 'round';
    cx.beginPath(); cx.moveTo(a[0] * S, a[1] * S); cx.lineTo(b[0] * S, b[1] * S); cx.stroke();
  };
  const pinta = () => {
    const d = devicePixelRatio || 1;
    cv.width = cv.clientWidth * d; cv.height = cv.clientHeight * d; cx.scale(d, d);
    for (const k of tracos()) k.p.forEach((_, i) => seg(k, i));
  };
  return { seg, pinta };
};

// ---------- palpites do desenho
const LIGA = new Set(['de', 'do', 'da', 'dos', 'das', 'no', 'na', 'o', 'a', 'os', 'as', 'um', 'uma', 'e', 'para', 'com']);
const palavras = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().split(/[^a-z0-9]+/).filter(p => p && !LIGA.has(p));
const igual = (a, b) => a === b || a === b + 's' || b === a + 's';
/** Aceita sem acento, no plural e, em frases de 3 palavras ou mais, com uma palavra faltando. */
export const acertou = (palpite, certa) => {
  const p = palavras(palpite), c = palavras(certa);
  const n = c.filter(x => p.some(y => igual(x, y))).length;
  return c.length > 0 && n >= (c.length > 2 ? c.length - 1 : c.length);
};

// ---------- quiz: aposta da última pergunta. Quem tem pouco aposta como se tivesse 500, para ninguém ficar de fora.
export const APOSTAS = ['Nada', 'Um quarto', 'Metade', 'Tudo'];
export const valorAposta = (tot, i) => Math.round((Math.max(tot || 0, 500) * [0, 0.25, 0.5, 1][i]) / 10) * 10;
export const sinal = v => (v < 0 ? '−' : '+') + fmt(Math.abs(v));

// ---------- stop
export const LETRAS_STOP = 'ABCDEFGIJLMNOPRSTV';
const semAcento = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').trim();
/** Compara respostas sem acento, sem maiúsculas e sem o artigo do começo. */
export const chaveStop = t => semAcento(t).replace(/^(o|a|os|as|um|uma) +(?=.)/, '').replace(/ +/g, '');
export const valeStop = (t, letra) => chaveStop(t).length > 1 && (chaveStop(t)[0] === letra.toLowerCase() || semAcento(t)[0] === letra.toLowerCase());

// ---------- jogos de tocar rápido (corrida e cabo de guerra)
// A conexão gratuita aguenta 100 mensagens por segundo, e cada uma conta de novo para cada aparelho que recebe.
// Por isso o celular soma os toques e manda só o total: quanto mais gente, mais espaçado.
export const cadencia = n => Math.max(280, n * 55);
/** Batidas do cabo de guerra, em ms desde a largada: começam calmas e vão acelerando. */
export const BATIDAS = Array.from({ length: 70 }).reduce((l, _, i) => [...l, l[i] + Math.max(430, 790 - i * 6)], [0]);
/** De tempos em tempos a batida para e vale tocar sem parar: começo e fim de cada momento, em ms desde a largada. */
export const FURIA = [[8200, 11200], [19000, 22000], [29500, 34000]];
export const furia = t => FURIA.some(([a, b]) => t >= a && t < b);
/** As batidas que valem: nenhuma cai dentro ou na beira de um momento de força total. A cada oito, um nó dourado vale o dobro. */
export const NOS = BATIDAS.filter(b => !FURIA.some(([a, f]) => b > a - 250 && b < f + 500)).map((b, i) => ({ t: b, ouro: i % 8 === 7 }));

// ---------- horário: o app inteiro segue Manaus (UTC-4, sem horário de verão), seja qual for o fuso do aparelho
const MANAUS = 4 * 3600e3;
export const proximaVirada = (agora = Date.now()) => {
  const ano = new Date(agora - MANAUS).getUTCFullYear() + 1;
  return { ano, em: Date.UTC(ano, 0, 1) + MANAUS };
};

/** Mão de luva, igual à dos bichos, para mostrar os gestos. */
export const LUVA = (() => { const p = '<rect x="25" y="5" width="15" height="42" rx="7.5"/><rect x="9" y="33" width="13" height="25" rx="6.5" transform="rotate(-24 15 45)"/><rect x="16" y="32" width="37" height="33" rx="14"/>'; return `<svg class="luva" viewBox="0 0 64 72" aria-hidden="true"><g fill="#1b0640" stroke="#1b0640" stroke-width="8" stroke-linejoin="round">${p}</g><g fill="#fff">${p}</g><path d="M41 37v11M48.500 40v9" fill="none" stroke="#c9b8ea" stroke-width="3.500" stroke-linecap="round"/></svg>`; })();
/** Os três gestos da corrida: no treino do celular e no cartaz do telão. */
export const GESTOS = [['toca', 'Toque', 'sem parar para correr'], ['lados', 'Deslize', 'para os lados para desviar'], ['cima', 'Deslize', 'para cima para pular']];
export const gesto = q => `<i class="gesto g-${q}">${q === 'toca' ? '<u></u>' : q === 'lados' ? ic('seta') + ic('seta') : ic('seta')}${LUVA}</i>`;
