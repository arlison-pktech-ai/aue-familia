import { ICONES } from './icones.js';

export const $ = id => document.getElementById(id);
export const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
export const fmt = n => n.toLocaleString('pt-BR');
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
/** Medalhão do jogador. */
export const medalha = e => { const i = Math.max(0, AVATARES.indexOf(e)); return `<span class="av v${i % 5}">${ic(AVATARES[i])}</span>`; };
/** Nome que aparece enquanto o campo dos ajustes do telão está vazio. */
export const NOME = 'Brinde';
const TACAS = '<svg viewBox="8 2 48 54" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 21.5L29 17.6 29.8 31.5a7 7 0 0 1-12.5 3.400zM24.5 38.200L28.300 52.500M22.500 54L34 51M49.500 21.500L35 17.600 34.200 31.500a7 7 0 0 0 12.500 3.400zM39.500 38.200L35.700 52.500M41.500 54L30 51M32 5v6M22.500 7.500l2.500 4.500M41.500 7.500L39 12"/><path stroke="none" fill="currentColor" d="M16.500 27.500l12.900-3.400.4 7.400a7 7 0 0 1-12.500 3.400zM47.500 27.500l-12.900-3.400-.4 7.400a7 7 0 0 0 12.500 3.400z"/></svg>';
/** Marca: duas taças e o nome da festa, em letra menor quando o nome é comprido. */
export const marca = n => { n ||= NOME; return `<span class="logo ${n.length > 20 ? 'n3' : n.length > 11 ? 'n2' : ''}">${TACAS}<span>${esc(n)}</span></span>`; };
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

// ---------- horário: o app inteiro segue Manaus (UTC-4, sem horário de verão), seja qual for o fuso do aparelho
const MANAUS = 4 * 3600e3;
export const proximaVirada = (agora = Date.now()) => {
  const ano = new Date(agora - MANAUS).getUTCFullYear() + 1;
  return { ano, em: Date.UTC(ano, 0, 1) + MANAUS };
};
