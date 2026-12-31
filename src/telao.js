import './estilo.css';
import './telao-menu.css';
import './telao.css';
import './telao-novos.css';
import qrcode from 'qrcode-generator';
import { telao as abreRede, sufixoLocal } from './rede.js';
import { TEMAS, MOSCA, DESENHOS, QUEM, BARALHOS, CATEGORIAS } from './conteudo.js';
import { som, fala, calaVoz, usaVoz, festa, estoura, paraFesta, musica, trilha, somLigado, vozLigada, musicaVale } from './festa.js';
import { VOZ } from './voz.js';
import { calmo, pintaPalco, agita, enfeita, bate, conta } from './cena.js';
import { criaJogosNovos } from './telao-novos.js';
import {
  $, esc, fmt, fmtAno, sorteia, embaralha, novoId, lista, guarda, carrega, poe, publico, AVATARES, REACOES, LETRAS, relogio, falta, emCasas,
  BINGO, cartela, faltam, VALE, pedra, cabecaBingo, LOT_N, LOT_MAX, surpresinha, CORES, quadro, acertou, cifra, TIMES, ic, medalha, tom, estouro, COR, corDoPalco, marca, letreiro, NOME, proximaVirada, APOSTAS, valorAposta, sinal, LETRAS_STOP, chaveStop, valeStop,
} from './comum.js';

const temVoz = usaVoz(VOZ);
// O telão é quem manda: guarda jogadores e pontos, aplica as regras e publica o estado para os celulares.
const novaSala = () => Array.from({ length: 4 }, () => sorteia([...'ABCDEFGHJKLMNPRSTUVXZ'])).join('');
const H = carrega('aue-telao', {
  sala: novaSala(), festa: '', pl: [], sd: 0, ctl: '', log: [], usadas: {}, minhas: [], bk: 0, dn: -1, G: null,
  menu: '', qtd: 8, prova: {}, brinde: '', som: true, voz: true, mus: true, vol: 0.3, ritmo: 8,
});
// antes havia um campo só para a família: vira o nome único
if (H.fam) { H.festa ||= /^fam[ií]lia\b/i.test(H.fam) ? H.fam : `Família ${H.fam}`; }
delete H.fam;
const nossoTema = () => H.festa || 'Nossa família';
// c: abertura do tema · b: apostas · d: vale em dobro · p: só a pergunta · q: respostas · s: suspense · a: acerto · r: ranking
const DUR = { c: 5400, b: 20000, d: 3000, q: 20000, vf: 12000, s: 1350, a: 5200, r: 6500 };
/** Tema de cada pergunta, para o "Tudo misturado" trocar de cor e de selo a cada uma. */
const TEMA_DE = new Map(TEMAS.flatMap(t => [...t.q, ...t.v].map(q => [q, t])));
const vistoEm = new Map();
const vivo = p => p.bot || Date.now() - (vistoEm.get(p.p) || 0) < 26000;
const acha = pid => H.pl.find(p => p.p === pid);
const nome = pid => acha(pid)?.n || '';
const ordem = () => [...H.pl].sort((a, b) => b.x - a.x);
const lugar = p => 1 + H.pl.filter(q => q.x > p.x).length;
const pessoa = p => `${medalha(p.e)}<span class="nm ${p.n.length > 10 ? 'lg' : ''}">${esc(p.n)}</span>`;
const pontos = (rotulo, g) => {
  if (!Object.keys(g).length) return;
  for (const [i, v] of Object.entries(g)) { const p = acha(i); if (p) p.x += v; }
  for (const [i, v] of Object.entries(g)) H.prova[i] = (H.prova[i] || 0) + v;
  H.log.push({ l: rotulo, g }); if (H.log.length > 40) H.log.shift();
};
/** Sorteia n números de 0 a total - 1 sem repetir os que já saíram; quando acabam, recomeça. origem(i) diz em que lista e posição o item fica marcado. */
const inedito = (chave, total, n = 1, origem = i => [chave, i]) => {
  const todos = Array.from({ length: total }, (_, i) => [i, ...origem(i)]);
  let l = todos.filter(([, c, k]) => !H.usadas[c]?.includes(k));
  if (l.length < n) { for (const [, c] of todos) delete H.usadas[c]; l = todos; }
  return embaralha(l).slice(0, n).map(([i, c, k]) => { (H.usadas[c] ||= []).push(k); return i; });
};
/** Cada pergunta fica marcada na lista do próprio tema: a que saiu num tema não volta no Tudo misturado. */
const ORIGEM = new Map(TEMAS.flatMap(t => [...t.q.map((q, i) => [q, ['q' + t.nome, i]]), ...t.v.map((v, i) => [v, ['v' + t.nome, i]])]));
const ineditas = (chave, l, n) => inedito(chave, l.length, n, i => ORIGEM.get(l[i]) || [chave, i]).map(i => l[i]);
// até dezembro de 2026, o Tudo misturado marcava numa lista só, com 10 perguntas e 6 frases por tema
for (const [c, n] of [['q', 10], ['v', 6]]) {
  for (const i of H.usadas[c + 'Tudo misturado'] || []) { const k = c + TEMAS[Math.floor(i / n)]?.nome; if (!H.usadas[k]?.includes(i % n)) (H.usadas[k] ||= []).push(i % n); }
  delete H.usadas[c + 'Tudo misturado'];
}
const resta = G => (G?.pa ?? Math.max(0, (G?.end || 0) - Date.now()));
const fase = (ph, ms) => { H.G.ph = ph; H.G.end = Date.now() + ms; };
let ultimoAviso;
const avisa = (t, e = '') => { const a = $('aviso'); a.innerHTML = (e && medalha(e)) + esc(t); a.style.animation = 'none'; void a.offsetWidth; a.style.animation = ''; clearTimeout(ultimoAviso); ultimoAviso = setTimeout(() => { a.innerHTML = ''; }, 5000); };

// ---------- rede
let rede, noAr = false, marcado = 0, sai = 0, ultima = 0, momentoNoAr = '';
const publicaJa = () => {
  clearTimeout(marcado); marcado = 0;
  const G = H.G, j = G && jogos[G.m];
  ultima = Date.now(); momentoNoAr = momentoDe();
  rede?.publica({
    m: G?.m || 'espera', festa: H.festa, ctl: H.ctl, left: resta(G), pausa: G?.pa != null,
    pl: H.pl.map(p => ({ i: p.p, n: p.n, e: p.e, x: p.x - (j?.oculta?.(G, p.p) || 0), sd: p.sd })),
    ac: H.ctl ? acoes().filter(a => !a.tv).map(a => [a.id, a.l, a.p ? 1 : 0, a.i || '']) : [],
    g: j ? j.pub(G) : null,
  });
};
/**
 * Cada envio conta uma vez por aparelho ligado, e a conexão gratuita derruba todo mundo acima de 100 por segundo.
 * Mudança de fase, bola ou vez sai na hora; o resto (mais um voto, mais uma resposta) espera e vai junto.
 */
const momentoDe = () => { const G = H.G; return [G?.m, H.menu, G?.k, G?.i, G?.ph, G?.pa != null, G?.ci, G?.vz, G?.n?.length, G?.feito, G?.trocou, H.ctl].join(); };
const publica = (logo = 0) => {
  const agora = Date.now(), ritmo = 350 + H.pl.filter(p => !p.bot && vivo(p)).length * 25 + (['corrida', 'cabo'].includes(H.G?.m) ? 900 : 0);
  const em = momentoDe() !== momentoNoAr ? agora + 40 : Math.max(agora + 40, ultima + (logo === 1 ? 350 : ritmo));
  if (marcado && em >= sai) return;
  clearTimeout(marcado); sai = em; marcado = setTimeout(publicaJa, em - agora);
};
const muda = () => { guarda('aue-telao', H); desenha(); publica(); };
const conecta = () => {
  rede?.fecha();
  rede = abreRede(H.sala, { mensagem: recebe, conexao: ok => { noAr = ok; topo(); if (ok) publica(); } });
};
setInterval(publica, 4000);

function recebe(m) {
  const id = String(m.id || '');
  if (!id) return;
  const pid = publico(id);
  let p = acha(pid);
  if (m.t === 'join') {
    const base = String(m.n || '').trim().slice(0, 16);
    if (!base || (!p && H.pl.length >= 60)) return;
    let n = base, k = 2;
    while (H.pl.some(x => x.p !== pid && x.n.toLowerCase() === n.toLowerCase())) n = `${base} ${k++}`;
    const e = AVATARES.includes(m.e) ? m.e : AVATARES[0];
    if (p) Object.assign(p, { n, e });
    else { H.pl.push({ p: pid, s: id, n, e, sd: ++H.sd, x: 0 }); if (H.G?.m === 'mimica') jogos.mimica.acerta(H.G); if (H.G) jogos[H.G.m].chegou?.(H.G, acha(pid)); som.entra(); avisa(`${n} entrou no jogo!`, e); }
    vistoEm.set(pid, Date.now());
    return muda();
  }
  // "q" é pedido de estado: quem acabou de abrir ou voltou para a página. Os outros "oi" só avisam que o celular está ligado.
  if (!p) return m.q && publica();
  const estava = vivo(p);
  vistoEm.set(pid, Date.now()); p.s = id;
  // quem acabou de abrir a página está sem nada na tela: responde logo
  if (m.t === 'oi') { if (m.q || !estava) publica(1); if (!estava) desenha(); return; }
  if (m.t === 're') return REACOES.includes(m.e) && voa(m.e, p.n);
  if (m.t === 'cmd') return pid === H.ctl && acoes().some(a => a.id === m.c && !a.tv) && executa(m.c);
  const G = H.G;
  if (G) jogos[G.m].msg?.(G, p, m);
}
const voa = (e, n) => {
  if ($('voa').childElementCount > 25) return;
  const d = document.createElement('div');
  d.className = 're-' + e; d.innerHTML = `${ic(e, 'fig')}<small>${esc(n)}</small>`; d.style.left = 5 + Math.random() * 85 + '%';
  d.onanimationend = () => d.remove(); $('voa').append(d); setTimeout(() => d.remove(), 5000);
};

// ---------- jogos
const todosJa = f => H.pl.filter(vivo).every(f);
const anel = '<div class="anel"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="bg" cx="60" cy="60" r="47"/><circle class="tr" cx="60" cy="60" r="47"/><circle id="arco" cx="60" cy="60" r="47" pathLength="1"/></svg><b id="tm"></b></div>';
const cartaz = (t, c = '') => `<div class="cartaz pergunta ${c}"><div><h2>${esc(t)}</h2></div></div>`;
/** Quem já respondeu, para as carinhas do rodapé. */
const prontos = {
  quiz: G => (G.ph === 'q' ? Object.keys(G.an) : G.ph === 'b' ? Object.keys(G.ap) : null), quem: G => (G.ph === 'q' ? Object.keys(G.an) : null),
  mosca: G => (G.ph === 'q' ? Object.keys(G.an) : null), loteria: G => (G.ph === 'e' ? Object.keys(G.tk) : null),
};
// ---------- pódio da prova: aparece no fim de cada jogo, só com o resultado daquele jogo
const lugares = l => {
  const o = [...l].sort((a, b) => b.k - a.k);
  return o.slice(0, 30).map(x => ({ ...x, pos: 1 + o.filter(y => y.k > x.k).length }));
};
const dePontos = tot => Object.entries(tot).filter(([i, v]) => v > 0 && acha(i)).map(([i, v]) => ({ i, k: v, v: `${fmt(v)} pontos` }));
const NOMES = { quiz: 'do quiz', bingo: 'do bingo', desenho: 'do desenho', loteria: 'da loteria', quem: 'do Quem é?', mosca: 'do Na mosca', mimica: 'do Imagem e ação', stop: 'do Stop', corrida: 'da Corrida dos bichos', bomba: 'da Bomba-relógio', cabo: 'do Cabo de guerra', impostor: 'do Impostor' };
const resultado = G => (NOMES[G.m] ? (jogos[G.m].final ? jogos[G.m].final(G) : dePontos(H.prova)) : []);
const abrePodio = G => { H.G = { m: 'podio', de: G.m, tit: `Pódio ${NOMES[G.m]}${G.m === 'quiz' ? ` ${G.tema}` : ''}`, l: lugares(resultado(G)), t0: Date.now(), feito: 0 }; };
const volta = G => (resultado(G).length ? { id: 'sair', l: 'Encerrar e ver o pódio', i: 'podio' } : { id: 'sair', l: 'Voltar aos jogos' });

const jogos = {
  // Cada pergunta: (aviso de dobro) → pergunta → resposta → ranking deste quiz. Antes da última, cada um aposta os pontos que fez.
  quiz: {
    titulo: G => G.tema,
    icone: G => G.e,
    monta(t) {
      const tema = q => { const x = TEMA_DE.get(q); return x ? { te: x.e, tn: x.nome } : { te: t.e, tn: t.nome }; };
      const vf = t.v || [], nv = Math.min(vf.length, Math.max(Math.round(H.qtd * 0.35), H.qtd - t.q.length)), nq = Math.min(t.q.length, H.qtd - nv);
      const qs = embaralha([
        ...ineditas('q' + t.nome, t.q, nq).map(q => { const [p, ...o] = q, m = embaralha(o); return { t: p, o: m, c: m.indexOf(o[0]), ...tema(q) }; }),
        ...ineditas('v' + t.nome, vf, nv).map(q => ({ t: q[0], o: ['Verdadeiro', 'Falso'], c: q[1] ? 0 : 1, vf: 1, ...tema(q) })),
      ]);
      // a cada quatro perguntas, uma surpresa em dobro no meio; a última é a da aposta
      if (qs.length > 2) { for (const i of embaralha([...Array(qs.length - 1).keys()].slice(1)).slice(0, Math.floor(qs.length / 4))) qs[i].x2 = 1; qs.at(-1).ap = 1; }
      return qs;
    },
    acts: G => [{ id: 'pausa', l: G.pa != null ? 'Continuar' : 'Pausar', p: G.pa != null }, { id: 'pula', l: G.ph === 'r' ? (G.i === G.qs.length - 1 ? 'Ver o pódio' : G.qs[G.i + 1].ap ? 'Ir para a aposta' : 'Próxima pergunta') : G.ph === 'b' ? 'Fechar apostas' : 'Pular', p: G.ph === 'r' && G.pa == null }, { id: 'encerra', l: 'Encerrar quiz' }],
    faz(G, a) {
      if (a === 'pausa') { if (G.pa != null) { G.end = Date.now() + G.pa; G.pa = null; } else G.pa = Math.max(300, resta(G)); }
      if (a === 'pula') { G.pa = null; this.avanca(G); }
      if (a === 'encerra') { G.pa = null; this.fim(G); }
    },
    ordem: G => H.pl.map(p => p.p).sort((a, b) => (G.tot[b] || 0) - (G.tot[a] || 0) || acha(a).sd - acha(b).sd),
    pergunta(G) { const q = G.qs[G.i]; G.dur = q.vf ? DUR.vf : DUR.q; fase('p', Math.min(5200, 1900 + q.t.length * 27)); som.pergunta(); },
    proxima(G) { G.an = {}; G.gn = {}; G.meia = {}; if (G.qs[G.i].ap) { G.ap = {}; G.dur = DUR.b; fase('b', DUR.b); som.aposta(); } else if (G.qs[G.i].x2) { fase('d', DUR.d); som.dobro(); } else this.pergunta(G); },
    avanca(G) {
      const q = G.qs[G.i];
      if (G.ph === 'c') return this.proxima(G);
      if (G.ph === 'd') return this.pergunta(G);
      // quem não escolheu aposta um quarto
      if (G.ph === 'b') { for (const p of H.pl) G.ap[p.p] ??= 1; return this.pergunta(G); }
      if (G.ph === 'p') { fase('q', G.dur); som.larga(); return; }
      if (G.ph === 'q') { fase('s', DUR.s); som.rufo(DUR.s / 1000); return; }
      if (G.ph === 's') {
        G.ant = this.ordem(G);
        for (const p of H.pl) {
          const a = G.an[p.p];
          if (q.ap) {
            const t = G.tot[p.p] || 0, w = valorAposta(t, G.ap[p.p] ?? 1), v = a?.o === q.c ? w : -Math.min(t, w);
            G.seg[p.p] = 0; if (!v) continue;
            G.gn[p.p] = v; G.tot[p.p] = t + v; p.x += v; continue;
          }
          if (!a || a.o !== q.c) { G.seg[p.p] = 0; continue; }
          G.seg[p.p] = (G.seg[p.p] || 0) + 1;
          const v = (500 + Math.round(a.l * 50) * 10 + Math.min(3, G.seg[p.p] - 1) * 100) * (q.x2 ? 2 : 1);
          G.gn[p.p] = v; G.tot[p.p] = (G.tot[p.p] || 0) + v; p.x += v;
        }
        fase('a', DUR.a); if (Object.values(G.an).some(a => a.o === q.c)) som.certo(); else som.ninguem(); return;
      }
      if (G.ph === 'a') { fase('r', DUR.r); G.ord = this.ordem(G); return; }
      if (G.i < G.qs.length - 1) { G.i++; this.proxima(G); } else this.fim(G);
    },
    final: G => dePontos(G.tot),
    fim(G) {
      if (Object.keys(G.tot).length) H.log.push({ l: `Quiz ${G.tema}`, g: G.tot });
      abrePodio(G);
    },
    tick(G) { if (G.pa == null && resta(G) <= 0) { this.avanca(G); muda(); } },
    msg(G, p, m) {
      if (G.pa != null || m.k !== `${G.k}-${G.i}`) return;
      if (G.ph === 'b' && m.t === 'apo' && APOSTAS[m.v] && G.ap[p.p] == null) {
        G.ap[p.p] = m.v; if (todosJa(x => G.ap[x.p] != null)) G.end = Math.min(G.end, Date.now() + 700);
        return muda();
      }
      if (G.ph !== 'q' || G.an[p.p]) return;
      const q = G.qs[G.i];
      if (m.t === 'meia' && !q.vf && G.cor[p.p] == null) { G.cor[p.p] = G.i; G.meia[p.p] = embaralha([0, 1, 2, 3].filter(i => i !== q.c)).slice(0, 2); return muda(); }
      if (m.t !== 'ans' || !Number.isInteger(m.o) || !q.o[m.o] || G.meia[p.p]?.includes(m.o)) return;
      G.an[p.p] = { o: m.o, l: Math.min(1, resta(G) / G.dur) };
      som.trava(); if (todosJa(x => G.an[x.p])) G.end = Math.min(G.end, Date.now() + 700);
      muda();
    },
    info: G => (G.ph === 'b' ? 'Rodada final' : ''),
    /** Bolinhas do cabeçalho: uma por pergunta, a última é a da aposta. */
    passos: G => `<span class="passos-q" role="img" aria-label="Pergunta ${G.i + 1} de ${G.qs.length}">${G.qs.map((q, i) => `<i class="${i < G.i || (i === G.i && G.ph === 'r') ? 'foi' : i === G.i && G.ph !== 'c' ? 'agora' : ''} ${q.ap ? 'fim' : ''}">${q.ap ? ic('aposta') : i === G.i && G.ph !== 'c' && G.ph !== 'r' ? i + 1 : ''}</i>`).join('')}</span>`,
    html(G) {
      if (G.pa != null) return `<div class="meio">${estouro(ic('pausa'))}<h2>Jogo pausado</h2><p>Aproveitem para encher o copo.</p></div>`;
      if (G.ph === 'c') return `<div class="meio abre">${estouro(`<b id="tm"></b>${ic(G.e)}`)}<h2>${esc(G.tema)}</h2><p>${G.qs.length} perguntas. Quem responde mais rápido ganha mais!</p></div>`;
      if (G.ph === 'b') return `<div class="meio"><h2>Façam suas apostas!</h2><div class="duo">${estouro(ic('aposta'))}<p>Escolham no celular quanto arriscar. Quem acertar a última pergunta ganha o que apostou, quem errar perde.</p>${anel}</div></div>`;
      if (G.ph === 'd') return `<div class="meio dobro">${ic('raio', 'raio e fig')}${ic('raio', 'raio d fig')}${estouro('Esta vale<strong>2x</strong>pontos!')}</div>`;
      if (G.ph === 'r') return this.ranking(G);
      const q = G.qs[G.i], T = q.t.length, longa = q.o.some(o => o.length > 24) ? 'g' : '';
      // da pergunta até o acerto é a mesma página: o que muda são as classes, para as animações se emendarem
      return `<div class="quiz" data-k="${G.k}-${G.i}"><div class="cartaz"><p class="selos">${q.tn && q.tn !== G.tema ? `<span class="x2 tema">${ic(q.te)}${esc(q.tn)}</span>` : ''}${q.vf ? '<span class="x2 vf">Verdadeiro ou falso?</span>' : ''}${q.x2 ? `<span class="x2">${ic('raio')}Vale 2x</span>` : ''}${q.ap ? `<span class="x2">${ic('aposta')}Valendo a aposta</span>` : ''}</p><div><h2 class="${T > 95 ? 'g' : T > 58 ? 'm' : ''}">${esc(q.t)}</h2></div><p class="veredito" id="ver" aria-live="polite"></p></div>
        <div class="ops ${q.vf ? 'vf' : ''}">${q.o.map((x, i) => `<div class="op ${q.vf ? 'f' : 'o'}${i} ${longa}"><b>${q.vf ? ic(i ? 'errado' : 'certo') : LETRAS[i]}</b><span>${esc(x)}</span><em></em></div>`).join('')}${anel}</div></div>`;
    },
    depois(G) {
      const ver = $('ver');
      if (!ver) return;
      const q = G.qs[G.i], a = G.ph === 'a', votos = Object.entries(G.an).filter(([i]) => acha(i)), certos = votos.filter(([, x]) => x.o === q.c).length;
      document.querySelectorAll('.quiz .op').forEach((el, i) => {
        el.classList.toggle('ok', a && i === q.c); el.classList.toggle('erro', a && i !== q.c);
        const l = votos.filter(([, x]) => x.o === i).map(([p]) => acha(p));
        poe(el.lastElementChild, a && l.length ? `${l.slice(0, 4).map(p => medalha(p.e)).join('')}${l.length > 4 ? `<u>+${l.length - 4}</u>` : ''}` : '');
      });
      const melhor = a && Object.entries(G.gn).sort((x, y) => y[1] - x[1])[0], m = melhor && acha(melhor[0]);
      poe(ver, !a ? '' : !certos ? '<span class="nao">Ninguém acertou essa!</span>' : q.ap ? `<span>${ic('aposta')}${certos} ${certos === 1 ? 'pessoa ganhou' : 'pessoas ganharam'} a aposta!</span>` : m ? `<span>${medalha(m.e)}${esc(m.n)} respondeu mais rápido: <b>+${fmt(melhor[1])}</b></span>` : '');
    },
    entra(G) {
      if (G.ph !== 'a') return;
      const b = document.querySelector('.quiz .op.ok')?.getBoundingClientRect();
      if (b && Object.values(G.an).some(a => a.o === G.qs[G.i].c)) estoura(b.x + b.width / 2, b.y + b.height / 2, 130);
    },
    ranking(G) {
      const max = Math.max(1, ...Object.values(G.tot)), l = G.ord.filter(acha).slice(0, 8);
      return `<div class="rkq"><h2>${G.m === 'stop' ? 'Ranking do Stop' : 'Ranking do quiz'}</h2><ol>${l.map((i, n) => {
        const antes = G.ant.indexOf(i), d = antes - n, t = G.tot[i] || 0, era = Math.max(0, t - (G.gn[i] || 0)), pos = 1 + G.ord.filter(j => (G.tot[j] || 0) > t).length, p = acha(i);
        return `<li style="--d:${antes < 0 ? 0 : Math.max(-8, Math.min(8, d))};--v:${t / max};--w:${era / max}" class="v${tom(p.e)}"><span class="pos">${t ? pos + 'º' : '·'}</span>${pessoa(p)}${t && pos === 1 ? ic('coroa', 'coroa fig') : ''}${G.seg[i] > 1 ? `<span class="serie">${ic('fogo')}${G.seg[i]}</span>` : ''}<span class="muda ${d > 0 ? 'sobe' : d < 0 ? 'desce' : ''}">${G.i && d ? `${ic('seta')}${Math.abs(d)}` : ''}</span><span class="mais ${G.gn[i] < 0 ? 'menos' : ''}">${G.gn[i] ? sinal(G.gn[i]) : ''}</span><b data-de="${era}" data-ate="${t}">${fmt(era)}</b></li>`;
      }).join('')}</ol></div>`;
    },
    pub(G) {
      const r = { k: `${G.k}-${G.i}`, ph: G.ph, tema: G.tema, e: G.e, i: G.i, n: G.qs.length, dur: G.dur, x2: G.qs[G.i].x2, ap: G.qs[G.i].ap, te: G.qs[G.i].te };
      const q = G.qs[G.i];
      if (G.pa == null && G.ph === 'p') Object.assign(r, { t: q.t, vf: q.vf });
      if (G.pa == null && 'qsa'.includes(G.ph)) Object.assign(r, { t: q.t, o: q.o, vf: q.vf, meia: G.meia, cor: Object.keys(G.cor), dn: Object.fromEntries(Object.entries(G.an).map(([i, a]) => [i, a.o])) });
      if (G.ph === 'b') Object.assign(r, { tot: G.tot, dn: Object.keys(G.ap) });
      if (G.ph !== 'b' && q.ap) r.apv = G.ap;
      if (G.ph === 'a') { r.c = q.c; r.gn = G.gn; r.seg = G.seg; }
      if (G.ph === 'r') Object.assign(r, { ord: G.ord, ant: G.ant, tot: G.tot, gn: G.gn });
      return r;
    },
    bot(G, p) { if (G.ph === 'b' && Math.random() < 0.05) this.msg(G, p, { t: 'apo', k: `${G.k}-${G.i}`, v: Math.floor(Math.random() * 4) }); if (G.ph === 'q' && !G.an[p.p] && Math.random() < 0.05) { const q = G.qs[G.i], n = q.o.length; this.msg(G, p, { t: 'ans', k: `${G.k}-${G.i}`, o: Math.random() < 0.6 ? q.c : (q.c + 1 + Math.floor(Math.random() * (n - 1))) % n }); } },
  },

  bingo: {
    novo: () => ({ m: 'bingo', k: ++H.bk, vale: 'l', n: [], auto: false, nx: 0, w: {}, cl: '', fim: false }),
    titulo: G => `Bingo · vale ${VALE[G.vale]}${H.brinde ? ` · prêmio: ${H.brinde}` : ''}`,
    acts(G) {
      const r = [];
      if (!G.fim) {
        r.push({ id: 'auto', l: G.auto ? 'Pausar sorteio' : G.n.length ? 'Continuar sorteio' : 'Começar sorteio', p: 1 }, { id: 'pedra', l: 'Próxima pedra' });
        if (!G.n.length) r.push({ id: 'vale', l: `Mudar para ${VALE[{ l: 'q', q: 'c', c: 'l' }[G.vale]]}` });
      }
      if (G.n.length) r.push({ id: 'novo', l: 'Novo bingo' });
      return [...r, ...(G.fim ? [] : [{ id: 'brinde', l: H.brinde ? 'Trocar prêmio' : 'Definir prêmio', tv: 1 }]), { ...volta(G), p: G.fim }];
    },
    faz(G, a) {
      if (a === 'auto') { G.auto = !G.auto; if (G.auto) this.tira(G); }
      if (a === 'pedra') this.tira(G);
      if (a === 'vale') G.vale = { l: 'q', q: 'c', c: 'l' }[G.vale];
      if (a === 'novo') { H.brinde = ''; H.G = this.novo(); }
    },
    tira(G) {
      // depois de um vencedor, o sorteio seguinte já vale cartela cheia
      if (G.sobe) { G.vale = 'c'; G.sobe = false; }
      const l = Array.from({ length: 75 }, (_, i) => i + 1).filter(n => !G.n.includes(n));
      if (!l.length) { G.auto = false; return; }
      const n = sorteia(l); G.n.push(n); G.cl = ''; G.nx = Date.now() + H.ritmo * 1000;
      som.pedra(); setTimeout(() => fala([`letra-${BINGO[Math.floor((n - 1) / 15)].toLowerCase()}`, `n${n}`]), 250);
    },
    tick(G) {
      if (G.auto && Date.now() >= G.nx) { this.tira(G); muda(); }
      if (G.fim && Date.now() > G.fimEm) { abrePodio(G); muda(); }
    },
    /** Quem fechou primeiro; depois, quem ficou mais perto da cartela cheia. */
    final(G) {
      if (!Object.keys(G.w).length) return [];
      return H.pl.map(p => {
        const f = faltam(cartela(p.sd * 1000 + G.k), G.n, 'c'), c = G.w['c-' + p.p], l = G.w['l-' + p.p] || G.w['q-' + p.p];
        return { i: p.p, k: (c ? 1000 : 0) + (l ? 100 : 0) - f, v: c ? 'Cartela cheia' : `${l ? `Fechou ${VALE[G.w['l-' + p.p] ? 'l' : 'q']}` : ''}${l && f ? ', ' : ''}${f ? `${l ? 'f' : 'F'}${f === 1 ? 'altou 1' : `altaram ${f}`}` : ''}` };
      });
    },
    msg(G, p, m) {
      if (m.t !== 'bingo' || m.k !== G.k) return;
      const f = faltam(cartela(p.sd * 1000 + G.k), G.n, G.vale), chave = `${G.vale}-${p.p}`;
      if (G.w[chave]) return;
      if (f) G.cl = `${p.n} gritou bingo, mas ${f === 1 ? 'falta 1 número' : `faltam ${f} números`}.`;
      else {
        G.w[chave] = 1; G.auto = false; G.ult = p.p; pontos('Bingo', { [p.p]: 2000 });
        G.cl = `BINGO! ${p.n} fechou ${VALE[G.vale]}: +2.000${H.brinde ? ` e ${H.brinde}` : ''}`;
        if (G.vale === 'c') { G.fim = true; G.fimEm = Date.now() + 9000; } else G.sobe = true;
        som.vitoria(); festa(); fala('bingo');
      }
      muda();
    },
    info: G => `${G.n.length} de 75 pedras`,
    html(G) {
      const at = G.n.at(-1), ganhou = (G.sobe || G.fim) && acha(G.ult), c = ganhou && cartela(ganhou.sd * 1000 + G.k);
      return `<div class="bingo"><div class="bolas"><div class="bola b1 ${at ? 'c' + Math.floor((at - 1) / 15) : ''}">${pedra(at)}</div><div class="ant">${G.n.slice(-5, -1).reverse().map(n => `<div class="bola c${Math.floor((n - 1) / 15)}">${pedra(n)}</div>`).join('')}</div></div>
        <div class="lado">${G.cl ? `<p class="grito ${ganhou ? 'fez' : ''}">${esc(G.cl)}</p>` : G.n.length ? '' : '<p class="grito">A cartela já está no celular de cada um. Fechou? Aperte BINGO!</p>'}
        ${c ? `<div class="cartela">${cabecaBingo}${c.map(x => `<span class="${!x || G.n.includes(x) ? 'on' : ''}">${x || ic('estrela')}</span>`).join('')}</div>`
    : `<div class="mesa">${[0, 1, 2, 3, 4].map(k => `<div class="c${k}"><b>${BINGO[k]}</b>${Array.from({ length: 15 }, (_, i) => { const n = k * 15 + i + 1; return `<span class="${n === at ? 'agora' : G.n.includes(n) ? 'on' : ''}">${n}</span>`; }).join('')}</div>`).join('')}</div>`}</div></div>`;
    },
    /** A bola só rola quando acabou de sair. */
    depois(G) { if (this.visto !== G.n.length) { this.visto = G.n.length; if (G.n.length) document.querySelector('.bingo')?.classList.add('rola'); } },
    pub: G => ({ k: G.k, vale: G.vale, n: G.n, cl: G.cl, brinde: H.brinde, w: Object.keys(G.w).filter(x => x[0] === G.vale).map(x => x.slice(2)), fim: G.fim }),
    bot(G, p) { if (G.n.length && !G.fim && !G.sobe && !faltam(cartela(p.sd * 1000 + G.k), G.n, G.vale) && Math.random() < 0.05) this.msg(G, p, { t: 'bingo', k: G.k }); },
  },

  desenho: {
    novo() {
      H.dn = (H.dn + 1) % H.pl.length;
      tracos = [];
      const us = inedito('desenho', DESENHOS.length, 3);
      return { m: 'desenho', k: novoId().slice(0, 8), a: H.pl[H.dn].p, ph: 'w', end: 0, op: us.map(i => DESENHOS[i]), w: '', gs: [], ms: '' };
    },
    titulo: G => `Desenho de ${nome(G.a)}`,
    acts: G => (G.ph === 'w' ? [{ id: 'novo', l: 'Passar a vez' }, volta(G)]
      : G.ph === 'r' ? [{ id: 'encerra', l: 'Parar o tempo' }]
        : [{ id: 'novo', l: 'Próximo desenho', p: 1 }, volta(G), ...(G.win ? [] : H.pl.filter(p => p.p !== G.a).slice(0, 12).map(p => ({ id: 'falou:' + p.p, l: H.pl.length > 6 ? `${p.n} acertou` : `${p.n} acertou falando` })))]),
    faz(G, a) {
      if (a === 'novo') H.G = this.novo();
      if (a === 'encerra') this.fim(G, `Era: ${G.w}`);
      if (a.startsWith('falou:')) this.ganha(G, acha(a.slice(6)));
    },
    fim(G, t) { G.ph = 'f'; G.end = 0; G.ms = t; },
    ganha(G, p) {
      if (!p || G.win) return;
      G.win = p.p; pontos('Desenho', { [p.p]: 1000, [G.a]: 500 });
      this.fim(G, `${p.n} acertou: ${G.w}! +1.000, e +500 para ${nome(G.a)}`); som.vitoria(); festa();
    },
    tick(G) { if (G.ph === 'r' && resta(G) <= 0) { this.fim(G, `Tempo! Era: ${G.w}`); muda(); } },
    msg(G, p, m) {
      if (m.k !== G.k) return;
      if (p.p === G.a) {
        if (m.t === 'word' && G.ph === 'w' && G.op.includes(m.w)) { G.w = m.w; fase('r', 75000); som.larga(); muda(); }
        if (m.t === 'dr' && G.ph === 'r' && Array.isArray(m.b)) this.risca(m.b);
      } else if (m.t === 'gue' && G.ph === 'r') {
        const g = String(m.g || '').slice(0, 40);
        if (acertou(g, G.w)) this.ganha(G, p); else G.gs = [...G.gs, { i: p.p, g }].slice(-30);
        muda();
      }
    },
    risca(b) {
      for (const x of b) {
        if (x.a === 'n') tracos.push({ c: CORES.some(c => c[1] === x.c) ? x.c : CORES[0][1], w: Math.min(0.2, +x.w || 0.018), p: [] });
        if (x.a === 'u') { tracos.pop(); tela?.pinta(); continue; }
        if (x.a === 'l') { tracos = []; tela?.pinta(); continue; }
        const s = tracos.at(-1);
        if (s) for (const q of x.p || []) { s.p.push([+q[0], +q[1]]); tela?.seg(s, s.p.length - 1); }
      }
    },
    info: G => (G.ph === 'r' ? 'Mandem os palpites pelo celular' : ''),
    html: G => `<div class="desenho" data-k="${G.k}"><canvas id="cv" aria-label="Desenho"></canvas><div class="lado">${anel}<p id="dms" class="grito" aria-live="polite"></p><div id="dgs"></div></div></div>`,
    depois(G) {
      ligaTela();
      $('dms').textContent = G.ph === 'w' ? `${nome(G.a)} está escolhendo o que desenhar no celular…` : G.ph === 'r' ? 'O que é isto?' : G.ms;
      $('tm').parentNode.hidden = G.ph !== 'r';
      poe($('dgs'), G.gs.slice(-7).reverse().map(x => `<p>${esc(nome(x.i))}: <b>${esc(x.g)}</b></p>`).join(''));
    },
    pub: G => ({ k: G.k, a: G.a, ph: G.ph, op: G.ph === 'w' ? G.op : [], ms: G.ms, gs: G.gs }),
    bot(G, p) {
      if (p.p === G.a) {
        if (G.ph === 'w') { G.op[0] = 'Árvore de Natal'; this.msg(G, p, { t: 'word', k: G.k, w: G.op[0] }); robo = 0; }
        else if (G.ph === 'r') for (let i = 0; i < 3 && robo < ARVORE.length; i++) this.risca([ARVORE[robo++]]);
      } else if (G.ph === 'r' && Math.random() < 0.012) this.msg(G, p, { t: 'gue', k: G.k, g: resta(G) < 40000 && Math.random() < 0.4 ? G.w : sorteia(DESENHOS) });
    },
  },

  loteria: {
    novo: () => ({ m: 'loteria', k: novoId().slice(0, 8), ph: 'e', tk: {}, n: [], w: [], em: null, auto: false, nx: 0 }),
    titulo: () => `Loteria da família${H.brinde ? ` · prêmio: ${H.brinde}` : ''}`,
    acts: G => [
      ...(G.ph === 'e' ? [{ id: 'sorteia', l: 'Encerrar apostas e sortear', p: 1 }] : G.ph === 's' ? [{ id: 'auto', l: G.auto ? 'Pausar' : 'Continuar' }, { id: 'bolinha', l: 'Próxima bolinha', p: 1 }] : [{ id: 'novo', l: 'Nova loteria' }]),
      ...(G.ph === 'f' ? [] : [{ id: 'brinde', l: H.brinde ? 'Trocar prêmio' : 'Definir prêmio', tv: 1 }]), { ...volta(G), p: G.ph === 'f' }],
    faz(G, a) {
      if (a === 'sorteia') { if (!Object.keys(G.tk).length) return avisa('Ninguém apostou ainda.'); G.ph = 's'; G.auto = true; G.nx = Date.now() + 1500; }
      if (a === 'auto') { G.auto = !G.auto; G.nx = Date.now(); }
      if (a === 'bolinha') this.tira(G);
      if (a === 'novo') { H.brinde = ''; H.G = this.novo(); }
    },
    ac: (G, i) => G.tk[i].filter(n => G.n.includes(n)).length,
    tira(G) {
      const l = Array.from({ length: LOT_MAX }, (_, i) => i + 1).filter(n => !G.n.includes(n));
      G.n.push(sorteia(l)); G.nx = Date.now() + 3200; som.pedra(); fala(`n${G.n.at(-1)}`);
      if (G.n.length < LOT_N) return;
      // empate: bolinhas extras até sobrar um; só continua empatado quem fez apostas iguais
      const g = (G.em || Object.keys(G.tk)).filter(acha), m = Math.max(0, ...g.map(i => this.ac(G, i)));
      G.em = g.filter(i => this.ac(G, i) === m);
      if (G.em.length < 2 || G.em.every(i => G.tk[i].join() === G.tk[G.em[0]].join())) {
        G.ph = 'f'; G.fimEm = Date.now() + 8000; G.auto = false; G.w = m ? G.em : [];
        if (G.w.length) { pontos('Loteria', Object.fromEntries(G.w.map(i => [i, 2000]))); som.vitoria(); festa(); }
      }
    },
    tick(G) {
      if (G.ph === 's' && G.auto && Date.now() >= G.nx) { this.tira(G); muda(); }
      if (G.ph === 'f' && G.w.length && Date.now() > G.fimEm) { abrePodio(G); muda(); }
    },
    final(G) {
      if (G.ph !== 'f' || !G.w.length) return [];
      return Object.keys(G.tk).filter(acha).map(i => { const n = this.ac(G, i); return { i, k: n + (G.w.includes(i) ? 100 : 0), v: `${n} ${n === 1 ? 'acerto' : 'acertos'}` }; });
    },
    msg(G, p, m) {
      if (m.t !== 'lot' || G.ph !== 'e' || m.k !== G.k || !Array.isArray(m.n)) return;
      const n = [...new Set(m.n)].filter(x => Number.isInteger(x) && x > 0 && x <= LOT_MAX).sort((a, b) => a - b);
      if (n.length === LOT_N) { G.tk[p.p] = n; muda(); }
    },
    info: G => `${Object.keys(G.tk).length} de ${H.pl.length} apostaram`,
    html(G) {
      const e = G.ph === 'e', q = H.pl.filter(p => G.tk[p.p]);
      const msg = e ? `Escolham ${LOT_N} números no celular` : G.ph === 's' ? (G.em ? `Empate entre ${lista(G.em.map(nome))}! Bolinha extra…` : 'Sorteando…')
        : G.w.length ? `${lista(G.w.map(nome))} ${G.w.length > 1 ? 'ganharam' : 'ganhou'} com ${this.ac(G, G.w[0])} ${this.ac(G, G.w[0]) === 1 ? 'acerto' : 'acertos'}!` : 'Ninguém acertou nenhum número!';
      const bolas = Array.from({ length: Math.max(LOT_N, G.n.length) }, (_, i) => `<div class="bola ${G.n[i] ? 'on' : ''} ${i === G.n.length - 1 ? 'b1' : ''}">${G.n[i] || '?'}</div>`).join('');
      const l = e ? q : [...q].sort((a, b) => G.w.includes(b.p) - G.w.includes(a.p) || this.ac(G, b.p) - this.ac(G, a.p));
      return `<div class="loteria"><h2>${esc(msg)}</h2><div class="bolinhas">${bolas}</div><div class="bilhetes">${l.slice(0, 16).map(p => `<div class="${G.w.includes(p.p) ? 'w' : ''}">${pessoa(p)}${e ? '<b>Aposta feita</b>' : `<span class="nb">${G.tk[p.p].map(n => `<i class="${G.n.includes(n) ? 'on' : ''}">${n}</i>`).join('')}</span>`}</div>`).join('')}</div></div>`;
    },
    pub: G => ({ k: G.k, ph: G.ph, n: G.n, dn: Object.keys(G.tk), w: G.w, brinde: H.brinde }),
    bot(G, p) { if (G.ph === 'e' && !G.tk[p.p] && Math.random() < 0.05) this.msg(G, p, { t: 'lot', k: G.k, n: surpresinha() }); },
  },

  quem: {
    novo: () => ({ m: 'quem', k: novoId().slice(0, 8), t: QUEM[inedito('quem', QUEM.length)[0]], ph: 'q', end: Date.now() + 25000, an: {}, c: {}, w: [], gn: [] }),
    titulo: G => 'Quem é?',
    acts: G => [G.ph === 'q' ? { id: 'mostra', l: 'Mostrar resultado', p: 1 } : { id: 'novo', l: 'Próxima', p: 1 }, volta(G)],
    faz(G, a) { if (a === 'mostra') this.fim(G); if (a === 'novo') { H.G = this.novo(); som.larga(); } },
    fim(G) {
      if (G.ph !== 'q') return;
      G.ph = 'a'; G.end = 0;
      for (const x of Object.values(G.an)) G.c[x] = (G.c[x] || 0) + 1;
      const m = Math.max(0, ...Object.values(G.c));
      G.w = m > 1 ? Object.keys(G.c).filter(i => G.c[i] === m) : [];
      G.gn = Object.keys(G.an).filter(i => G.w.includes(G.an[i]));
      pontos('Quem é?', Object.fromEntries(G.gn.map(i => [i, 500]))); som.certo();
    },
    tick(G) { if (G.ph === 'q' && resta(G) <= 0) { this.fim(G); muda(); } },
    msg(G, p, m) {
      if (m.t !== 'vot' || G.ph !== 'q' || m.k !== G.k || G.an[p.p] || !acha(m.o)) return;
      G.an[p.p] = m.o; if (todosJa(x => G.an[x.p])) this.fim(G); muda();
    },
    info: G => (G.ph === 'q' ? `${Object.keys(G.an).length} de ${H.pl.length} votaram` : G.gn.length ? '+500 para quem votou com a maioria' : 'Votos divididos, ninguém pontuou'),
    html(G) {
      if (G.ph === 'q') return `<div class="meio">${cartaz(G.t)}<div class="duo">${anel}<p>Votem no celular. Quem votar com a maioria ganha 500 pontos.</p></div></div>`;
      const l = Object.entries(G.c).sort((a, b) => b[1] - a[1]).slice(0, 6).filter(x => acha(x[0]));
      return `<div class="meio">${cartaz(G.t, 'p')}<ol class="linhas">${l.map(([i, c], n) => `<li style="--n:${n}" class="${G.w.includes(i) ? 'w' : ''}">${pessoa(acha(i))}${G.w.includes(i) ? ic('coroa') : ''}<span class="barra v${tom(acha(i).e)}"><i style="--v:${c / l[0][1]}"></i></span><b>${c} ${c === 1 ? 'voto' : 'votos'}</b></li>`).join('') || '<li>Ninguém votou.</li>'}</ol></div>`;
    },
    pub: G => ({ k: G.k, t: G.t, ph: G.ph, dn: Object.keys(G.an), w: G.w, gn: G.gn }),
    bot(G, p) { if (G.ph === 'q' && !G.an[p.p] && Math.random() < 0.05) this.msg(G, p, { t: 'vot', k: G.k, o: sorteia(H.pl.slice(0, 3)).p }); },
  },

  mosca: {
    novo() { const [t, v] = MOSCA[inedito('mosca', MOSCA.length)[0]]; return { m: 'mosca', k: novoId().slice(0, 8), t, v, ph: 'q', end: Date.now() + 30000, an: {}, gn: {} }; },
    titulo: () => 'Na mosca',
    acts: G => [G.ph === 'q' ? { id: 'mostra', l: 'Mostrar resposta', p: 1 } : { id: 'novo', l: 'Próxima', p: 1 }, volta(G)],
    faz(G, a) { if (a === 'mostra') this.fim(G); if (a === 'novo') { H.G = this.novo(); som.larga(); } },
    dist: (G, i) => Math.abs(G.an[i] - G.v),
    fim(G) {
      if (G.ph !== 'q') return;
      G.ph = 'a'; G.end = 0;
      const l = Object.keys(G.an).filter(acha);
      for (const i of l) {
        const v = [1000, 600, 300][l.filter(j => this.dist(G, j) < this.dist(G, i)).length];
        if (v) G.gn[i] = v + (this.dist(G, i) ? 0 : 500);
      }
      pontos('Na mosca', G.gn); som.certo();
    },
    tick(G) { if (G.ph === 'q' && resta(G) <= 0) { this.fim(G); muda(); } },
    msg(G, p, m) {
      if (m.t !== 'num' || G.ph !== 'q' || m.k !== G.k || !Number.isFinite(m.n) || Math.abs(m.n) > 1e9) return;
      G.an[p.p] = Math.round(m.n); if (todosJa(x => G.an[x.p] != null)) this.fim(G); muda();
    },
    info: G => `${Object.keys(G.an).length} de ${H.pl.length} chutaram`,
    html(G) {
      if (G.ph === 'q') return `<div class="meio">${cartaz(G.t)}<div class="duo">${anel}<p>Mandem um número pelo celular. Quem chegar mais perto ganha.</p></div></div>`;
      const l = Object.keys(G.an).filter(acha).sort((a, b) => this.dist(G, a) - this.dist(G, b)).slice(0, 5);
      return `<div class="meio">${cartaz(G.t, 'p')}<div class="duo">${estouro(`<b style="--n:${fmtAno(G.v).length}" data-de="0" data-ate="${G.v}"${G.v < 1e4 ? ' data-cru="1"' : ''}>${fmtAno(G.v)}</b>`, 'num')}<ol class="linhas">${l.map((i, n) => `<li style="--n:${n + 6}" class="${G.gn[i] ? 'w' : ''}">${pessoa(acha(i))}<b>chutou ${fmtAno(G.an[i])}</b><b>${G.gn[i] ? '+' + fmt(G.gn[i]) : ''}</b></li>`).join('') || '<li>Ninguém chutou.</li>'}</ol></div></div>`;
    },
    pub: G => ({ k: G.k, t: G.t, ph: G.ph, an: G.ph === 'a' ? G.an : {}, dn: Object.keys(G.an), v: G.ph === 'a' ? G.v : null, gn: G.gn }),
    bot(G, p) { if (G.ph === 'q' && G.an[p.p] == null && Math.random() < 0.05) this.msg(G, p, { t: 'num', k: G.k, n: Math.round(G.v * (0.6 + Math.random() * 0.8)) }); },
  },

  // Imagem e ação: uma equipe por vez; a palavra vai cifrada e só aparece no celular de quem está na vez
  mimica: {
    novo() {
      H.mim ??= { temas: BARALHOS.map((_, i) => i), n: BARALHOS.length, des: false, times: 2, rod: 3, seg: 60 };
      // baralhos que chegaram depois da última visita entram já escolhidos
      for (let i = H.mim.n ?? 10; i < BARALHOS.length; i++) H.mim.temas.push(i);
      H.mim.n = BARALHOS.length;
      H.mim.times = Math.min(H.mim.times, this.maxTimes());
      const G = { m: 'mimica', k: novoId().slice(0, 8), ph: 'cfg', times: [], end: 0 };
      this.divide(G);
      return G;
    },
    maxTimes: () => Math.max(2, Math.min(4, Math.floor(H.pl.length / 2))),
    divide(G) {
      G.times = Array.from({ length: H.mim.times }, () => ({ g: [], pt: 0, ix: 0 }));
      embaralha(H.pl).forEach((p, i) => G.times[i % G.times.length].g.push(p.p));
    },
    /** Tira quem saiu e põe quem chegou no menor time. */
    acerta(G) {
      for (const t of G.times) t.g = t.g.filter(acha);
      for (const p of H.pl) if (!G.times.some(t => t.g.includes(p.p))) [...G.times].sort((a, b) => a.g.length - b.g.length)[0].g.push(p.p);
    },
    vez(G) {
      this.acerta(G);
      const T = G.times[G.t];
      // pula quem está com o celular desconectado, se houver outra pessoa no time
      for (let i = 0; i < T.g.length; i++) { G.a = T.g[T.ix++ % T.g.length]; if (vivo(acha(G.a))) break; }
      Object.assign(G, { k: novoId().slice(0, 8), ph: 'v', end: 0, w: '', trocou: false, ok: false, tipo: H.mim.des && Math.random() < 0.5 ? 'd' : 'm' });
      tracos = [];
    },
    palavra(G) {
      const b = BARALHOS[sorteia(H.mim.temas)];
      G.te = b.e; G.tema = b.nome; G.w = b.w[inedito('mim' + b.nome, b.w.length)[0]];
    },
    titulo: G => `Imagem e ação${G.ph === 'cfg' ? '' : ` · rodada ${Math.min(G.r, H.mim.rod)} de ${H.mim.rod}`}`,
    info: () => '',
    acts(G) {
      const C = H.mim, enc = { id: 'encerra', l: 'Encerrar jogo' };
      if (G.ph === 'cfg') return [
        ...BARALHOS.map((b, i) => ({ id: 'tm:' + i, l: b.nome, i: b.e, p: C.temas.includes(i), palco: 1 })),
        { id: 'des', l: C.des ? 'Com desenho' : 'Só mímica', i: C.des ? 'desenho' : 'mimica', p: C.des, palco: 1 }, { id: 'times', l: `${C.times} times`, palco: 1 },
        { id: 'rod', l: `${C.rod} ${C.rod === 1 ? 'rodada' : 'rodadas'}`, palco: 1 }, { id: 'seg', l: `${C.seg} segundos`, palco: 1 },
        { id: 'sorteia', l: 'Sortear times de novo' }, { id: 'comeca', l: 'Começar', p: 1 }, volta(G)];
      if (G.ph === 'v') return [{ id: 'ok', l: 'OK, mostrar a palavra', p: 1 }, { id: 'outra', l: 'Trocar pessoa' }, enc];
      if (G.ph === 'r') return [{ id: 'acertou', l: 'Acertaram!', p: 1 }, { id: 'para', l: 'Parar o tempo' }];
      return [{ id: 'segue', l: G.ultima ? 'Ver o pódio' : 'Próxima equipe', p: 1 }, enc];
    },
    faz(G, a) {
      const C = H.mim, gira = (l, v) => l[(l.indexOf(v) + 1) % l.length];
      if (a.startsWith('tm:')) {
        const i = +a.slice(3), l = C.temas.includes(i) ? C.temas.filter(x => x !== i) : [...C.temas, i];
        if (l.length) C.temas = l; else avisa('Deixe pelo menos um tema.');
      }
      if (a === 'des') C.des = !C.des;
      if (a === 'times') { C.times = C.times >= this.maxTimes() ? 2 : C.times + 1; this.divide(G); if (this.maxTimes() === 2) avisa('Para três times, são precisas pelo menos seis pessoas.'); }
      if (a === 'rod') C.rod = gira([1, 2, 3, 5], C.rod);
      if (a === 'seg') C.seg = gira([45, 60, 90], C.seg);
      if (a === 'sorteia') this.divide(G);
      if (a === 'comeca') { G.t = 0; G.r = 1; this.vez(G); som.larga(); }
      if (a === 'ok') { this.palavra(G); G.ph = 'r'; G.end = Date.now() + C.seg * 1000; som.larga(); }
      if (a === 'outra') this.vez(G);
      if (a === 'acertou') this.fim(G, true);
      if (a === 'para') this.fim(G, false);
      if (a === 'segue') { if (G.ultima) this.placar(G); else { if (++G.t >= G.times.length) { G.t = 0; G.r++; } this.vez(G); } }
      if (a === 'encerra') this.placar(G);
    },
    fim(G, ok) {
      if (G.ph !== 'r') return;
      const T = G.times[G.t];
      Object.assign(G, { ph: 'f', end: 0, ok, ultima: G.r >= H.mim.rod && G.t === G.times.length - 1 });
      if (ok) { T.pt++; pontos('Imagem e ação', Object.fromEntries(T.g.map(i => [i, 500]))); som.vitoria(); festa(); } else som.tambor();
    },
    final: G => (G.times.some(t => t.pt) ? G.times.map((t, i) => ({ t: i, g: t.g, k: t.pt, v: `${t.pt} ${t.pt === 1 ? 'ponto' : 'pontos'}` })) : []),
    placar(G) { if (G.times.some(t => t.pt)) abrePodio(G); else { H.G = null; avisa('Nenhum time pontuou desta vez.'); } },
    tick(G) { if (G.ph === 'r' && resta(G) <= 0) { this.fim(G, false); muda(); } },
    msg(G, p, m) {
      if (p.p !== G.a || m.k !== G.k || G.ph !== 'r') return;
      if (m.t === 'dr' && G.tipo === 'd' && Array.isArray(m.b)) return jogos.desenho.risca(m.b);
      if (m.t !== 'mim') return;
      if (m.a === 'ok') this.fim(G, true);
      if (m.a === 'troca' && !G.trocou) { G.trocou = true; this.palavra(G); }
      muda();
    },
    faixa: G => `<div class="faixa">${G.times.map((t, i) => `<div class="t${i} ${i === G.t ? 'vez' : ''}"><span>${TIMES[i]}</span><b>${t.pt}</b></div>`).join('')}</div>`,
    html(G) {
      const bot = a => `<button class="${a.p ? '' : 'leve'}" data-a="${a.id}" aria-pressed="${!!a.p}">${ic(a.i)}${esc(a.l)}</button>`;
      if (G.ph === 'cfg') {
        const l = this.acts(G).filter(a => a.palco), tm = l.filter(a => a.id.startsWith('tm:')), re = l.filter(a => !a.id.startsWith('tm:'));
        return `<div class="mcfg"><section><h2>Temas</h2><div class="chips">${tm.map(bot).join('')}</div><h2>Regras</h2><div class="chips">${re.map(bot).join('')}</div></section>
          <section><h2>Times sorteados</h2><div class="times">${G.times.map((t, i) => `<div class="t${i}"><h3>Time ${TIMES[i]}</h3>${t.g.map(acha).filter(Boolean).map(p => `<p>${pessoa(p)}</p>`).join('')}</div>`).join('')}</div></section></div>`;
      }
      const p = acha(G.a) || { e: '', n: '' }, T = `Time ${TIMES[G.t]}`, d = G.tipo === 'd';
      if (G.ph === 'v') return `<div class="mvez">${this.faixa(G)}<div class="cara t${G.t}"><p>${T} · ${d ? 'desenho' : 'mímica'} ${ic(d ? 'desenho' : 'mimica')}</p>${medalha(p.e)}<h2>${esc(p.n)}</h2><p>É a sua vez! A palavra vai aparecer no seu celular depois do OK do organizador.</p></div></div>`;
      if (G.ph === 'f') return `<div class="mvez">${this.faixa(G)}<div class="meio"><p class="tag">${ic(G.te)} ${esc(G.tema)}</p><h2 class="era">${esc(G.w)}</h2><h2>${G.ok ? `${T} acertou!` : 'Não deu tempo!'}</h2>${G.ok ? '<p>+1 para o time e +500 para cada um</p>' : ''}</div></div>`;
      return `<div class="mvez">${this.faixa(G)}${d ? `<div class="desenho" data-k="${G.k}"><canvas id="cv" aria-label="Desenho"></canvas><div class="lado">${anel}<p class="grito">${T}, o que ${esc(p.n)} está desenhando?</p><p class="x2">${ic(G.te)} ${esc(G.tema)}</p></div></div>`
        : `<div class="meio"><p class="tag">${ic(G.te)} ${esc(G.tema)}</p>${anel}<h2>${T}, adivinhem a mímica de ${esc(p.n)}!</h2></div>`}</div>`;
    },
    depois() { ligaTela(); },
    pub(G) {
      const s = acha(G.a)?.s, r = G.ph === 'r';
      return { k: G.k, ph: G.ph, a: G.ph === 'cfg' ? '' : G.a, tipo: G.tipo, t: G.t, times: G.times.map(t => ({ g: t.g, pt: t.pt })), tema: r || G.ph === 'f' ? G.tema : '', te: G.te, ok: G.ok, trocou: G.trocou, w: G.ph === 'f' ? G.w : '', sg: r && s ? cifra(G.w, s + G.k + (G.trocou ? 1 : 0)) : null, gs: [] };
    },
    bot(G, p) { if (G.ph === 'r' && p.p === G.a) { if (G.tipo === 'd') for (let i = 0; i < 2; i++) { robo %= ARVORE.length; if (!tracos.length) robo = 0; jogos.desenho.risca([ARVORE[robo++]]); } if (Math.random() < 0.03) this.msg(G, p, { t: 'mim', a: 'ok', k: G.k }); } },
  },

  // Stop: sorteia a letra → todos escrevem → alguém grita STOP → a família confere uma categoria por vez → ranking
  stop: {
    novo() {
      H.stp ??= { cats: CATEGORIAS.flatMap((c, i) => (c.p ? [i] : [])), rod: 3, seg: 90 };
      return { m: 'stop', k: '', ph: 'cfg', r: 0, l: '', cats: [], re: {}, x: {}, ci: 0, quem: '', tot: {}, gn: {}, seg: {}, ant: [], ord: [], end: 0 };
    },
    letra(G) {
      G.i = G.r++;
      Object.assign(G, { k: novoId().slice(0, 8), l: LETRAS_STOP[inedito('stop', LETRAS_STOP.length)[0]], cats: [...H.stp.cats].sort((a, b) => a - b), re: {}, x: {}, ci: 0, quem: '', gn: {}, dur: H.stp.seg * 1000 });
      fase('l', 2600); som.tambor();
    },
    /** Junta respostas iguais de uma categoria. Sozinha na categoria vale 150, única vale 100, repetida vale 50. */
    grupos(G, ci) {
      const m = new Map();
      for (const p of H.pl) {
        const t = G.re[p.p]?.[ci];
        if (!t) continue;
        const c = chaveStop(t) || t;
        if (!m.has(c)) m.set(c, { c, t, q: [] });
        m.get(c).q.push(p.p);
      }
      const l = [...m.values()].map(g => {
        const x = G.x[`${ci}:${g.c}`] || {}, votos = (x.v || []).filter(acha), outros = H.pl.filter(p => vivo(p) && !g.q.includes(p.p)).length;
        // quem organiza decide; sem decisão, vale a contestação de metade dos outros
        const cai = !valeStop(g.t, G.l) || (votos.length > 0 && votos.length >= outros / 2);
        return { ...g, votos, vale: x.d ?? !cai };
      });
      const bons = l.filter(g => g.vale);
      for (const g of l) g.pts = !g.vale ? 0 : g.q.length > 1 ? 50 : bons.length === 1 ? 150 : 100;
      return l.sort((a, b) => b.pts - a.pts);
    },
    soma(G) {
      G.ant = jogos.quiz.ordem(G);
      G.cats.forEach((_, ci) => { for (const g of this.grupos(G, ci)) for (const i of g.q) if (g.pts) G.gn[i] = (G.gn[i] || 0) + g.pts; });
      for (const [i, v] of Object.entries(G.gn)) G.tot[i] = (G.tot[i] || 0) + v;
      pontos(`Stop, letra ${G.l}`, { ...G.gn });
      G.ord = jogos.quiz.ordem(G); G.ph = 'r'; G.end = 0; som.certo();
    },
    decide(G, c) {
      const g = this.grupos(G, G.ci).find(y => y.c === c);
      if (g) G.x[`${G.ci}:${c}`] = { v: g.votos, d: !g.vale };
    },
    fecha(G, pid = '') { G.quem = pid; fase('f', 3200); som.vitoria(); fala(pid ? 'stop-quem' : 'stop-tempo'); },
    titulo: G => (G.ph === 'cfg' ? 'Stop' : `Stop · rodada ${G.r} de ${H.stp.rod}${G.ph === 'l' ? '' : ` · letra ${G.l}`}`),
    info: G => (G.ph === 'v' ? `Categoria ${G.ci + 1} de ${G.cats.length}` : ''),
    acts(G) {
      const C = H.stp, enc = { id: 'encerra', l: 'Encerrar jogo' };
      if (G.ph === 'cfg') return [
        ...CATEGORIAS.map((c, i) => ({ id: 'ct:' + i, l: c.nome, i: c.e, p: C.cats.includes(i), palco: 1 })),
        { id: 'rod', l: `${C.rod} ${C.rod === 1 ? 'rodada' : 'rodadas'}`, palco: 1 }, { id: 'seg', l: `${C.seg} segundos`, palco: 1 },
        { id: 'comeca', l: 'Começar', p: 1 }, volta(G)];
      if (G.ph === 'l') return [{ id: 'outra', l: 'Sortear outra letra' }, enc];
      if (G.ph === 'w') return [{ id: 'para', l: 'Parar o tempo' }, { id: 'outra', l: 'Sortear outra letra' }, enc];
      if (G.ph === 'f') return [];
      if (G.ph === 'v') return [...(G.ci ? [{ id: 'antes', l: 'Voltar' }] : []), { id: 'segue', l: G.ci < G.cats.length - 1 ? 'Próxima categoria' : 'Ver o ranking', p: 1 }, enc];
      return [{ id: 'nova', l: G.r < C.rod ? 'Próxima letra' : 'Ver o pódio', p: 1 }, ...(G.r < C.rod ? [enc] : [])];
    },
    faz(G, a) {
      const C = H.stp, gira = (l, v) => l[(l.indexOf(v) + 1) % l.length];
      if (a.startsWith('ct:') && G.ph === 'cfg') {
        const i = +a.slice(3), l = C.cats.includes(i) ? C.cats.filter(x => x !== i) : [...C.cats, i];
        if (l.length < 3) avisa('Deixe pelo menos três categorias.'); else if (l.length > 8) avisa('São no máximo oito categorias.'); else C.cats = l;
      }
      if (a.startsWith('jul:') && G.ph === 'v') this.decide(G, a.slice(4));
      if (a === 'rod') C.rod = gira([1, 2, 3, 5], C.rod);
      if (a === 'seg') C.seg = gira([60, 90, 120], C.seg);
      if (a === 'comeca') this.letra(G);
      if (a === 'outra') { G.r--; this.letra(G); }
      if (a === 'para' && G.ph === 'w') this.fecha(G);
      if (a === 'antes' && G.ci) G.ci--;
      if (a === 'segue' && G.ph === 'v') { if (G.ci < G.cats.length - 1) G.ci++; else this.soma(G); }
      if (a === 'nova' && G.ph === 'r') { if (G.r < C.rod) this.letra(G); else this.termina(G); }
      if (a === 'encerra') { if (G.ph === 'v') this.soma(G); this.termina(G); }
    },
    termina(G) { if (resultado(G).length) abrePodio(G); else { H.G = null; avisa('Ninguém pontuou desta vez.'); } },
    tick(G) {
      if (G.ph === 'l') { const el = $('sorte'); if (el) el.textContent = sorteia([...LETRAS_STOP]); }
      if (!G.end || resta(G) > 0) return;
      if (G.ph === 'l') { fase('w', G.dur); som.larga(); fala(`letra-${G.l.toLowerCase()}`); muda(); }
      else if (G.ph === 'w') { this.fecha(G); muda(); }
      else if (G.ph === 'f') { G.ph = 'v'; G.end = 0; muda(); }
    },
    msg(G, p, m) {
      if (m.k !== G.k) return;
      if ((m.t === 'sto' || m.t === 'stop') && (G.ph === 'w' || G.ph === 'f') && Array.isArray(m.r)) {
        const r = G.re[p.p] = G.cats.map((_, i) => String(m.r[i] || '').trim().slice(0, 30));
        if (m.t === 'stop' && G.ph === 'w' && r.every(t => valeStop(t, G.l))) { this.fecha(G, p.p); muda(); }
        return;
      }
      if (m.t !== 'con' || G.ph !== 'v' || m.ci !== G.ci) return;
      const g = this.grupos(G, G.ci).find(y => y.c === m.c);
      if (!g) return;
      if (p.p === H.ctl) this.decide(G, g.c);
      else if (!g.q.includes(p.p)) { const x = G.x[`${G.ci}:${g.c}`] ??= {}, v = x.v || []; x.v = v.includes(p.p) ? v.filter(i => i !== p.p) : [...v, p.p]; }
      muda();
    },
    html(G) {
      if (G.ph === 'cfg') {
        const l = this.acts(G).filter(a => a.palco), ct = l.filter(a => a.id.startsWith('ct:')), re = l.filter(a => !a.id.startsWith('ct:'));
        const bot = a => `<button class="${a.p ? '' : 'leve'}" data-a="${a.id}" aria-pressed="${!!a.p}">${ic(a.i)}${esc(a.l)}</button>`;
        return `<div class="mcfg"><section><h2>Categorias</h2><div class="chips">${ct.map(bot).join('')}</div><h2>Regras</h2><div class="chips">${re.map(bot).join('')}</div></section>
          <section><h2>Como joga</h2><ol class="passos"><li>Sai uma letra, e todos preenchem as categorias no celular.</li><li>Quem terminar primeiro grita STOP, e o tempo para.</li><li>A família confere as respostas e contesta pelo celular o que não vale.</li><li>Resposta única vale 100, repetida vale 50 e a única válida da categoria vale 150.</li></ol></section></div>`;
      }
      if (G.ph === 'l') return '<div class="meio"><h2>A letra é…</h2><div class="placa"><b><u id="sorte"></u></b></div></div>';
      if (G.ph === 'w') return `<div class="stp ${G.cats.length > 5 ? 'muitas' : ''}"><div class="placa"><b><u>${G.l}</u></b></div><div class="lado"><ul>${G.cats.map((i, n) => `<li style="--n:${n}">${ic(CATEGORIAS[i].e)}<span>${esc(CATEGORIAS[i].nome)}</span></li>`).join('')}</ul><div class="tempo"><div class="trilho"><i id="bar"></i></div><b id="tm"></b></div></div></div>`;
      if (G.ph === 'f') return `<div class="meio"><div class="placa"><b><u class="stop">STOP!</u></b></div><h2>${G.quem ? `${esc(nome(G.quem))} terminou primeiro` : 'Acabou o tempo'}</h2></div>`;
      if (G.ph === 'r') return jogos.quiz.ranking(G);
      const c = CATEGORIAS[G.cats[G.ci]], l = this.grupos(G, G.ci);
      return `<div class="conf"><h2>${ic(c.e)} ${esc(c.nome)} com ${G.l}</h2><div class="resps">${l.map(g => `<button class="${g.vale ? '' : 'nao'}" data-a="jul:${esc(g.c)}" title="${g.vale ? 'Anular resposta' : 'Aceitar resposta'}"><b>${esc(g.t)}</b><em>${g.vale ? '+' + g.pts : 'não vale'}</em><span>${g.q.map(i => pessoa(acha(i))).join('')}</span>${g.votos.length ? `<small>${g.votos.length} ${g.votos.length === 1 ? 'contestou' : 'contestaram'}</small>` : ''}</button>`).join('')}</div>${l.length ? '<p>Não concorda? Conteste pelo celular. Quem organiza decide tocando na resposta.</p>' : '<p class="vazio">Ninguém respondeu esta.</p>'}</div>`;
    },
    pub(G) {
      const r = { k: G.k, ph: G.ph, l: G.ph === 'l' || G.ph === 'cfg' ? '' : G.l, i: G.i, dur: G.dur, ct: G.ph === 'cfg' ? H.stp.cats.map(i => CATEGORIAS[i].nome) : G.cats.map(i => [CATEGORIAS[i].nome, CATEGORIAS[i].e]), quem: G.quem, ci: G.ci };
      if (G.ph === 'v') r.gr = this.grupos(G, G.ci).map(({ c, t, q, pts, vale, votos }) => ({ c, t, q, pts, vale, votos }));
      if (G.ph === 'r') Object.assign(r, { ord: G.ord, ant: G.ant, tot: G.tot, gn: G.gn });
      return r;
    },
    bot(G, p) { if (G.ph === 'w' && !G.re[p.p] && Math.random() < 0.05) this.msg(G, p, { t: 'sto', k: G.k, r: G.cats.map(() => (Math.random() < 0.7 ? G.l + sorteia(['aná', 'olino', 'icota', 'arela']) : '')) }); },
  },

  // Pódio de uma prova (G.de) ou do ranking geral
  podio: {
    novo: () => ({ m: 'podio', de: '', tit: 'Pódio geral', l: lugares(ordem().filter(p => p.x).map(p => ({ i: p.p, k: p.x, v: `${fmt(p.x)} pontos` }))), t0: Date.now(), feito: 0 }),
    titulo: G => G.tit,
    acts: G => [...(G.de ? [{ id: 'denovo', l: 'Jogar de novo', p: 1 }] : []), { id: 'sair', l: 'Voltar aos jogos' }],
    faz(G, a) { if (a === 'denovo') { H.G = null; paraFesta(); executa(G.de === 'quiz' ? 'temas' : G.de); } },
    info: () => '',
    tick(G) {
      const n = Math.max(0, Math.min(3, Math.floor((Date.now() - G.t0) / 1500)));
      if (G.l.length && n > G.feito) { G.feito = n; if (n === 3) { som.vitoria(); setTimeout(festa, 450); } else if (G.l[3 - n]) som.sobe(); muda(); }
    },
    html(G) {
      if (!G.l.length) return '<div class="meio"><h2>Ninguém pontuou desta vez</h2><p>Bora tentar de novo?</p></div>';
      const quem = x => (x.i ? acha(x.i) : { n: `Time ${TIMES[x.t]}` }), rosto = x => (x.i ? medalha(quem(x)?.e) : `<span class="av t${x.t}">${ic('trofeu')}</span>`);
      const resto = G.l.slice(3, 11);
      return `<div class="fimprova"><div class="podio">${[1, 0, 2].map(i => { const x = G.l[i]; return x && quem(x) ? `<div class="d${i}">${i ? '' : ic('coroa', 'coroa fig')}${rosto(x)}<b>${esc(quem(x).n)}</b><p>${esc(x.v)}</p><i>${x.pos}º</i></div>` : '<div></div>'; }).join('')}</div>
        ${resto.length && G.feito === 3 ? `<ol class="resto">${resto.map((x, n) => `<li class="${x.v.length > 14 ? 'duas' : ''}" style="--n:${n}"><span class="pos">${x.pos}º</span>${x.i && acha(x.i) ? pessoa(acha(x.i)) : `<span class="nm">Time ${TIMES[x.t]}</span>`}<b>${esc(x.v)}</b></li>`).join('')}</ol>` : ''}</div>`;
    },
    depois(G) { for (const i of [0, 1, 2]) document.querySelector(`.podio .d${i}`)?.classList.toggle('sim', G.feito >= 3 - i); },
    pub: G => ({ feito: G.feito >= 3 || !G.l.length, de: G.de, tit: G.tit, l: G.l.map(({ i, g, t, pos, v }) => ({ i, g, t, pos, v })) }),
  },

  virada: {
    novo() { const v = proximaVirada(); return { m: 'virada', ano: v.ano, end: v.em, foi: false, s: 0 }; },
    titulo: () => 'Contagem para a virada',
    acts: () => [{ id: 'teste', l: 'Testar os 10 segundos', tv: 1 }, { id: 'sair', l: 'Voltar aos jogos' }],
    info: () => 'Horário de Manaus',
    faz(G, a) { if (a === 'teste') { paraFesta(); Object.assign(G, { end: Date.now() + 10900, foi: false }); } },
    tick(G) {
      const s = Math.ceil((G.end - Date.now()) / 1000);
      if (s <= 0 && !G.foi) { G.foi = true; som.vitoria(); setTimeout(som.vitoria, 1700); fala('virada'); festa(true); return muda(); }
      if (s > 0 && s !== G.s) { G.s = s; if (s <= 10) som[s > 3 ? 'conta' : 'ja'](); const el = $('vt'); if (el) { const t = s <= 10 ? String(s) : falta(s); el.innerHTML = emCasas(t); el.style.setProperty('--n', t.length); el.className = s <= 10 ? 'ultimos' : ''; if (s <= 10) { bate(el, 2.4); pintaPalco(['rosa', 'azul', 'laranja', 'verde', 'lilas', 'vermelho', 'turquesa'][s % 7]); agita(5); } } }
    },
    html: G => `<div class="meio virada"><h2>${G.foi ? `Feliz Ano Novo, ${esc(H.festa || 'família')}!` : `Falta pouco para ${G.ano}`}</h2><b id="vt" class="${G.foi ? 'foi' : ''}">${G.foi ? G.ano : ''}</b></div>`,
    pub: G => ({ ano: G.ano, foi: G.foi }),
  },
};

Object.assign(jogos, criaJogosNovos({ H, acha, nome, vivo, pessoa, pontos, muda, publica, fase, resta, inedito, abrePodio, volta, avisa, anel, cartaz }));
// uma partida guardada por uma versão antiga do app, de um jogo que saiu ou mudou, não tem como continuar
if (H.G && (!jogos[H.G.m] || (H.G.m === 'corrida' && !H.G.sem))) H.G = null;

let tracos = [], tela = null, robo = 0;
function ligaTela() {
  const cv = $('cv');
  if (!cv || tela?.cv === cv) return;
  tela = { cv, ...quadro(cv, () => tracos) };
  new ResizeObserver(() => tela?.cv === cv && cv.isConnected && tela.pinta()).observe(cv);
}
const ARVORE = [['#16833b', [[0.5, 0.1], [0.3, 0.38], [0.7, 0.38], [0.5, 0.1]]], ['#16833b', [[0.5, 0.3], [0.22, 0.6], [0.78, 0.6], [0.5, 0.3]]], ['#16833b', [[0.5, 0.5], [0.14, 0.84], [0.86, 0.84], [0.5, 0.5]]], ['#7a4a21', [[0.45, 0.84], [0.45, 0.96], [0.55, 0.96], [0.55, 0.84]]], ['#f5b400', [[0.44, 0.08], [0.56, 0.08], [0.47, 0.15], [0.5, 0.02], [0.53, 0.15], [0.44, 0.08]]], ['#d3202f', [[0.4, 0.52], [0.42, 0.53]]], ['#1c62c4', [[0.6, 0.7], [0.62, 0.71]]]]
  .flatMap(([c, p]) => p.flatMap((a, n) => Array.from({ length: 6 }, (_, s) => { const z = p[n + 1] || a, q = [a[0] + ((z[0] - a[0]) * s) / 6, a[1] + ((z[1] - a[1]) * s) / 6]; return !n && !s ? { a: 'n', c, w: 0.018, p: [q] } : { a: 'p', p: [q] }; })));

// ---------- menu e ações: a mesma lista vira botão no telão e no celular que tem o controle
// o último campo é o tamanho do cartão na abertura: gd ocupa quatro casas, lg ocupa duas
const MENU = [
  ['temas', 'quiz', 'Quiz', 'Perguntas rápidas e aposta no final', 1, 'gd'], ['corrida', 'corrida', 'Corrida', 'Desvie, pule e corra', 1], ['bomba', 'bombinha', 'Bomba-relógio', 'Responda e passe', 2],
  ['cabo', 'cabo', 'Cabo de guerra', 'No ritmo', 2], ['impostor', 'impostor', 'Impostor', 'Quem não sabe?', 3], ['mimica', 'mimica', 'Imagem e ação', 'Em times', 4],
  ['bingo', 'bingo', 'Bingo', 'Cartela no celular', 1], ['desenho', 'desenho', 'Desenho', 'Adivinhe', 2], ['stop', 'stop', 'Stop', 'Uma letra só', 2],
  ['mosca', 'mosca', 'Na mosca', 'O mais perto', 1], ['quem', 'quem', 'Quem é?', 'Vote em alguém', 2], ['loteria', 'loteria', 'Loteria', '6 números', 1], ['podio', 'podio', 'Pódio geral', 'A soma de todos os jogos', 1], ['virada', 'virada', 'Virada', 'Até a meia-noite', 0],
];
const temas = () => {
  const l = TEMAS.map((t, i) => ({ id: 'tema:' + i, ...t }));
  l.unshift({ id: 'tema:x', nome: 'Tudo misturado', e: 'misturado', q: TEMAS.flatMap(t => t.q), v: TEMAS.flatMap(t => t.v) });
  if (H.minhas.length) l.unshift({ id: 'tema:m', nome: nossoTema(), e: 'familia', q: H.minhas.filter(q => q.length > 2), v: H.minhas.filter(q => q.length === 2) });
  return l;
};
const acoes = () => {
  if (H.G) return jogos[H.G.m].acts(H.G);
  if (H.menu === 'temas') return [...temas().map(t => ({ id: t.id, l: t.nome, i: t.e, p: 1 })), { id: 'qtd', l: `${H.qtd} perguntas` }, { id: 'sair', l: 'Voltar aos jogos' }];
  return MENU.map(([id, e, l]) => ({ id, l, i: e, p: 1 }));
};
function executa(a) {
  if (a === 'sair' && H.G && resultado(H.G).length) { paraFesta(); abrePodio(H.G); return muda(); }
  if (a === 'sair') { H.G = null; H.menu = ''; H.brinde = ''; paraFesta(); calaVoz(); return muda(); }
  if (a === 'brinde') return dlgBrinde();
  if (a === 'qtd') { H.qtd = { 5: 8, 8: 10, 10: 15, 15: 5 }[H.qtd] || 8; return muda(); }
  if (a === 'temas') { H.G = null; H.menu = 'temas'; paraFesta(); return muda(); }
  if (a.startsWith('tema:')) {
    const t = temas().find(x => x.id === a);
    if (!t) return;
    H.G = { m: 'quiz', k: novoId().slice(0, 8), tema: t.nome, e: t.e, ap: {}, qs: jogos.quiz.monta(t), i: 0, pa: null, dur: DUR.q, an: {}, gn: {}, seg: {}, tot: {}, cor: {}, meia: {}, ant: [], ord: [] };
    H.menu = ''; fase('c', DUR.c); return muda();
  }
  if (!H.G) {
    const x = MENU.find(m => m[0] === a);
    if (!x) return;
    if (H.pl.length < x[4]) return avisa(x[4] > 1 ? `Este jogo precisa de pelo menos ${{ 2: 'duas', 3: 'três' }[x[4]] || 'quatro'} pessoas.` : 'Espere alguém entrar pelo QR code.');
    if (a === 'podio' && !ordem()[0]?.x) return avisa('O pódio aparece quando alguém tiver pontos.');
    H.prova = {}; H.G = jogos[a].novo(); return muda();
  }
  jogos[H.G.m].faz(H.G, a);
  muda();
}

// ---------- tela
const link = () => `${location.origin}/?s=${H.sala}${sufixoLocal}`;
const qr = t => { const q = qrcode(0, 'M'); q.addData(t); q.make(); return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); };
const ICQR = '<svg class="ic" viewBox="0 0 21 21" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M0 0h9v9H0zm2 2v5h5V2zM12 0h9v9h-9zm2 2v5h5V2zM0 12h9v9H0zm2 2v5h5v-5z"/><path d="M3.500 3.500h2v2h-2zM15.500 3.500h2v2h-2zM3.500 15.500h2v2h-2zM12 12h3v3h-3zM18 12h3v3h-3zM15 15h3v3h-3zM12 18h3v3h-3zM18 18h3v3h-3z"/></svg>';
const codigo = () => `<span class="codigo" aria-label="Sala ${H.sala}">${[...H.sala].map(x => `<i>${x}</i>`).join('')}</span>`;
const topo = () => {
  const G = H.G, j = G && jogos[G.m];
  document.title = `${H.festa || NOME} · Telão`;
  const semrede = noAr ? '' : '<span class="semrede">Conectando…</span>', bt = (d, i, l) => `<button class="leve" data-d="${d}">${ic(i)}${l}</button>`;
  // no menu, o site e o código ficam colados no botão do QR code: são os três jeitos de entrar
  poe($('topo'), G
    ? `${marca(H.festa)}<span class="qual">${ic(j.icone?.(G) || (G.m === 'bomba' ? 'bombinha' : G.m))}<h1>${esc(j.titulo(G))}</h1></span>${j.passos?.(G) || ''}<span class="info">${esc(j.info(G))}</span>
      <span class="sala"><span class="host">${esc(location.host)} · </span>sala<b>${H.sala}</b></span>${semrede}<button class="leve" data-d="cheia" aria-label="Tela cheia">${ic('cheia')}</button>`
    : `<h1 class="nome">${letreiro(H.festa)}</h1>${semrede}${bt('pessoas', 'quem', 'Pessoas')}${bt('ajustes', 'ajustes', 'Ajustes')}${bt('cheia', 'cheia', 'Tela cheia')}<p class="onde"><b>${esc(location.host)}</b><span>sala ${codigo()}</span></p><button class="abreqr" data-d="qr">${ICQR}QR code</button>`);
};
/** QR code grande, em foco. Fica por cima do menu até alguém tocar nele ou um jogo começar. */
let convidando = false;
const convite = v => {
  if (v != null) convidando = v;
  if (H.G) convidando = false;
  const el = $('convite');
  el.hidden = !convidando;
  poe(el, convidando ? `<div class="cartaz" role="dialog" aria-label="Entrar na sala"><div><div class="qr">${qr(link())}</div><div class="jeito"><h2>Aponte a câmera e entre!</h2><p>ou abra no celular<br><b>${esc(location.host)}</b></p><p>e digite a sala</p>${codigo()}<button class="leve" data-d="qr">Fechar</button></div></div></div>` : '');
};
const cartao = (id, cor, icone, nome, sub, n, tam = '') => `<button class="jogo ${tam}" data-a="${id}" data-cor="${cor}" style="--n:${n}"><i>${ic(icone)}</i><span><b>${esc(nome)}</b><br><small>${sub}</small></span></button>`;
const inicio = () => {
  const l = ordem(), t = H.menu === 'temas', carta = ([id, e, n, d, , tam], i) => cartao(id, COR[id], e, n, d, i, tam), geral = MENU.findIndex(m => m[0] === 'podio');
  let html;
  if (t) {
    // o primeiro tema se alarga para a última linha fechar certinha
    const l = temas(), larga = 4 * Math.ceil(l.length / 4) - l.length + 1;
    html = `<div class="tit"><h2>Escolha o tema</h2><button class="leve" data-a="qtd">${H.qtd} perguntas</button><button class="leve" data-a="sair">Voltar</button></div><div class="grade temas" style="--larga:${larga}">${l.map((x, i) => cartao(x.id, COR[x.e], x.e, x.nome, `${x.q.length + x.v.length} ${x.q.length + x.v.length === 1 ? 'pergunta' : 'perguntas'}`, i)).join('')}</div>${H.minhas.length ? '' : '<p class="dica">Dica: em Ajustes, dá para criar perguntas sobre a própria família.</p>'}`;
  } else html = `<div class="grade">${MENU.map((m, i) => (i === geral ? '' : carta(m, i))).join('')}</div>`;
  return `<div class="inicio ${l.length > 10 ? 'cheia' : ''}"><section class="menu">${html}</section>
    <section class="rank">${carta(MENU[geral], geral)}<ol aria-label="Ranking">${l.map(p => `<li class="${p.x && lugar(p) === 1 ? 'um' : ''} ${vivo(p) ? '' : 'fora'}"><span class="pos">${p.x ? lugar(p) + 'º' : '·'}</span>${pessoa(p)}<b>${fmt(p.x)}</b></li>`).join('') || '<li class="vazio">Quem entrar aparece aqui</li>'}<li class="demais"></li></ol></section></div>`;
};

// ---------- troca de cena: a cortina cobre a tela, a página muda por baixo e a cortina sai
let onde, coberto = 0, momento = '', fimNova;
const cortina = m => {
  const v = $('vinheta'), [, e, n] = MENU.find(x => x[0] === (m === 'quiz' ? 'temas' : m)) || ['', 'quiz', ''];
  v.dataset.cor = m === 'menu' ? 'roxo' : COR[m] === 'amarelo' ? 'rosa' : COR[m];
  v.innerHTML = `<i></i><i></i><i></i>${m === 'menu' ? '' : `<div>${ic(e, 'fig')}${n}</div>`}`;
  v.className = ''; void v.offsetWidth; v.className = 'vai';
  setTimeout(() => { v.className = ''; v.innerHTML = ''; }, 1300);
  som.passa(); coberto = Date.now() + 380; setTimeout(desenha, 390);
};
/** Carinhas do rodapé: apagadas até a pessoa responder. Mexe só na classe, para cada uma pular uma vez. */
const turma = () => {
  const G = H.G, el = $('turma'), f = G && G.pa == null && prontos[G.m]?.(G);
  if (!f || !H.pl.length) return poe(el, '');
  const l = H.pl.slice(0, 16);
  poe(el, `<b></b>${l.map(p => `<span data-p="${p.p}">${medalha(p.e)}</span>`).join('')}`);
  el.firstChild.textContent = `${f.length}/${H.pl.length}`;
  for (const p of l) el.querySelector(`[data-p="${p.p}"] .av`)?.classList.toggle('foi', f.includes(p.p));
};
const ENFEITES = { quiz: G => ['?', G.ph === 'c' || !G.qs[G.i].te ? G.e : G.qs[G.i].te, '?'], podio: () => ['estrela', 'trofeu', 'coroa'], virada: () => ['estrela', 'brilho', 'brinde'], bingo: () => ['bingo', 'estrela'], loteria: () => ['aposta', 'loteria'], mimica: () => ['mimica', 'desenho'], stop: () => ['stop', 'relogio'], mosca: () => ['mosca', '?'], quem: () => ['quem', '?'], desenho: () => ['desenho', '?'], corrida: () => ['corrida', 'raio', 'banana'], bomba: () => ['bombinha', 'relogio'], cabo: () => ['cabo', 'bandeira'], impostor: () => ['impostor', 'olho', '?'] };
/** Rede de segurança: pergunta comprida diminui até caber no letreiro, e se o resto não couber (muita gente, muitos botões) o palco inteiro encolhe. */
const naoCabe = p => {
  const q = p.firstElementChild, px = parseFloat;
  if (!q) return false;
  const c = getComputedStyle(p), m = getComputedStyle(q);
  return q.offsetHeight + px(m.marginTop) + px(m.marginBottom) > p.clientHeight - px(c.paddingTop) - px(c.paddingBottom) + 2;
};
/** Diminui a letra de um elemento, passo a passo, enquanto ele não couber. */
const aperta = (el, sobra, min = 0.5) => {
  el.style.fontSize = '';
  const t = parseFloat(getComputedStyle(el).fontSize);
  for (let z = 0.96; z >= min && sobra(); z -= 0.04) el.style.fontSize = `${t * z}px`;
};
/** Jeitos de arrumar o ranking, da maior letra para a menor: colunas, tamanho e se os pontos vão embaixo do nome. */
const LISTA = [1.75, 1.6, 1.45, 1.3, 1.2, 1.1, 1.05, 1, 0.95, 0.9, 0.84, 0.76].flatMap(z => [false, true].flatMap(duas => [1, 2, 3].map(c => [c, z, duas])));
/** Abertura: o nome encolhe até caber ao lado dos botões, e o ranking usa a maior letra em que cabe todo mundo; se nem na menor couber, resume quem ficou de fora. */
const cabeInicio = p => {
  const h1 = document.querySelector('#topo .nome'), ol = p.querySelector('.rank ol'), demais = ol.lastElementChild;
  if (h1) { const nome = h1.firstElementChild; aperta(nome, () => nome.offsetHeight > h1.clientHeight + 1 || nome.scrollWidth > h1.clientWidth + 1, 0.3); }
  const l = [...ol.children].slice(0, -1), sobra = () => ol.scrollHeight > ol.clientHeight + 1;
  const partido = li => { const e = li.querySelector('.nm'); return e && (e.scrollWidth > e.clientWidth + 1 || e.offsetHeight > parseFloat(getComputedStyle(e).fontSize) * 2.4); };
  demais.textContent = ''; for (const li of l) li.hidden = false;
  // de cima para baixo: a segunda coluna continua a primeira
  const poe = ([c, z, duas]) => { ol.style.setProperty('--lin', Math.ceil(l.length / c)); ol.style.fontSize = `${z / 1.3}em`; ol.classList.toggle('duas', duas); };
  // com a classe "mede" o nome não é cortado nem partido no meio da palavra; nome comprido demais não encolhe a lista inteira: ganha reticências
  ol.classList.add('mede'); poe(l.length > 10 ? [2, 0.84, true] : [1, 1.2, true]);
  const conta = l.filter(li => !partido(li)), bom = (l.length > 10 ? [...LISTA.filter(f => f[2]), ...LISTA] : LISTA).find(f => { if (f[0] > l.length) return false; poe(f); return !sobra() && !conta.some(partido); });
  ol.classList.remove('mede');
  if (!bom) poe([3, 0.76, true]);
  for (let n = l.length - 1; n > 0 && sobra(); n--) { l[n].hidden = true; demais.textContent = `e mais ${l.length - n}`; }
};
/** Cabeçalho: primeiro sai o endereço, depois a letra diminui, até o nome, o jogo e o código da sala caberem inteiros. */
const cabeTopo = () => {
  const t = $('topo'), corta = () => t.scrollWidth > t.clientWidth + 1 || [...t.querySelectorAll('.logo > span, .qual h1')].some(e => e.scrollWidth > e.clientWidth + 1);
  t.classList.remove('curto'); t.style.fontSize = '';
  if (innerWidth <= 900 || !H.G || !corta()) return;
  t.classList.add('curto');
  aperta(t, corta, 0.6);
};
const cabe = () => {
  cabeTopo();
  const p = $('palco'), h = p.querySelector('.quiz h2'), carta = h?.parentNode;
  p.style.fontSize = '';
  if (innerWidth <= 900) { for (const el of p.querySelectorAll('[style*=font-size]')) el.style.fontSize = ''; return; }
  if (p.querySelector('.inicio')) return cabeInicio(p);
  for (let z = 0.95; z >= 0.4 && naoCabe(p); z -= 0.05) p.style.fontSize = `${z}em`;
  if (!h) return;
  const c = getComputedStyle(carta), folga = parseFloat(c.paddingTop) + parseFloat(c.paddingBottom);
  aperta(h, () => h.offsetHeight > carta.clientHeight - folga);
};
addEventListener('resize', cabe);
// a letra do programa chega depois da primeira pintura e muda as medidas
document.fonts?.ready.then(cabe); document.fonts?.addEventListener?.('loadingdone', cabe);
function desenha() {
  const G = H.G, j = G && jogos[G.m], aqui = G ? G.m : 'menu', antes = onde;
  onde = aqui;
  if (antes && antes !== aqui && !calmo) cortina(aqui);
  if (Date.now() < coberto) return;
  topo(); convite();
  document.body.classList.toggle('jogando', !!G);
  pintaPalco(G ? corDoPalco(G.m, { ...G, te: G.qs?.[G.i]?.te }) : 'roxo');
  enfeita(G ? ENFEITES[G.m](G) : ['?', 'estrela', 'trofeu', '?', 'raio', 'musica']);
  // "nova" liga as animações de entrada só quando o momento muda, e não a cada atualização da página
  const k = [aqui, H.menu, G?.k, G?.i, G?.ph, G?.pa != null, G?.ci].join(), virou = k !== momento;
  if (virou) {
    momento = k; document.body.classList.add('nova'); clearTimeout(fimNova); fimNova = setTimeout(() => document.body.classList.remove('nova'), 1500);
    agita({ c: 3, d: 8, a: 5, b: 2 }[G?.m === 'quiz' && G.ph] || (aqui === 'podio' ? 3 : 1));
  }
  $('palco').dataset.ph = G?.m === 'quiz' && G.pa == null ? G.ph : '';
  poe($('palco'), j ? j.html(G) : inicio());
  j?.depois?.(G);
  if (virou) j?.entra?.(G);
  conta(); turma();
  poe($('acoes'), G ? acoes().filter(a => !a.palco).map(a => `<button class="${a.p ? '' : 'leve'}" data-a="${esc(a.id)}">${ic(a.i)}${esc(a.l)}</button>`).join('') : '');
  cabe(); relogios();
}
let seg = -1;
/** Momentos em que o suspense toca ao fundo. */
const tenso = G => (G.ph === 'q' && ['quiz', 'quem', 'mosca'].includes(G.m)) || (G.m === 'stop' && G.ph === 'w');
/** A trilha toca o tempo todo e só se cala no suspense, no rufo, nos dez segundos finais da virada e nos jogos que têm batida própria. */
const calada = G => tenso(G) || (G.m === 'quiz' && G.ph === 's') || (['cabo', 'bomba'].includes(G.m) && G.ph === 'j') || (G.m === 'virada' && !G.foi && G.end - Date.now() <= 10500);
const fundo = G => (G && G.pa == null && calada(G) ? 0 : H.vol);
function relogios() {
  const G = H.G;
  if (!G || G.pa != null) { document.body.classList.remove('urge'); return musica(0); }
  const l = resta(G), s = Math.ceil(l / 1000), tm = $('tm'), b = $('bar'), arco = $('arco'), abre = G.m === 'quiz' && G.ph === 'c';
  if (tm) {
    const t = abre ? (s > 3 || s < 1 ? '' : String(s)) : G.m === 'desenho' ? relogio(s) : String(s);
    if (tm.textContent !== t) { tm.textContent = t; tm.classList.toggle('longo', t.length > 2); if (abre && t) { bate(tm, 2.6); som.conta(); } else if (s <= 5) bate(tm, 1.5); }
  }
  const total = G.dur || { quem: 25000, mosca: 30000, desenho: 75000, mimica: (H.mim?.seg || 60) * 1000 }[G.m];
  if (b) b.style.width = Math.min(100, l / total * 100) + '%';
  if (arco) arco.style.strokeDashoffset = 1 - Math.min(1, l / total);
  const corre = !!tm && tm.offsetParent !== null && s > 0 && (G.m !== 'quiz' || G.ph === 'q' || G.ph === 'b');
  document.body.classList.toggle('urge', corre && s <= 5);
  musica(tenso(G) ? (s <= 5 ? 2 : 1) : 0);
  if (s !== seg) { seg = s; if (corre && s <= 5) som.tique(); }
}
let voltas = 0;
setInterval(() => {
  const G = H.G;
  trilha(fundo(G));
  if (G) {
    jogos[G.m].tick?.(G); relogios();
    if (++voltas % 3 === 0) for (const p of H.pl) if (p.bot && H.G === G && G.pa == null) jogos[G.m].bot?.(G, p);
  } else if (++voltas % 50 === 0) desenha();
}, 100);

document.addEventListener('click', e => {
  const b = e.target.closest('[data-a],[data-d]');
  if (!b) return;
  if (b.dataset.a) return executa(b.dataset.a);
  const d = b.dataset.d;
  if (d === 'cheia') return document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => avisa('Use a tecla F11.'));
  if (d === 'qr') return convite(!convidando);
  ({ pessoas: dlgPessoas, ajustes: dlgAjustes })[d]?.();
});

document.addEventListener('keydown', e => { if (e.key === 'Escape' && convidando) convite(false); });

// ---------- janelas
const dlg = $('dlg');
const abre = (html, ao) => { dlg.innerHTML = `<form method="dialog"><button class="x leve" aria-label="Fechar">${ic('errado')}</button></form>${html}`; dlg.onclick = e => { if (e.target === dlg) dlg.close(); else { const b = e.target.closest('[data-x]'); if (b) ao(b.dataset.x, b); } }; if (!dlg.open) dlg.showModal(); };
const certeza = (b, f) => { if (b.dataset.ok) return f(); b.dataset.ok = 1; const t = b.textContent; b.textContent = 'Clique de novo para confirmar'; setTimeout(() => { delete b.dataset.ok; b.textContent = t; }, 4000); };

function dlgPessoas() {
  const temBot = H.pl.some(p => p.bot);
  abre(`<h2>Pessoas</h2><p>Dê o controle a alguém para comandar os jogos pelo celular, sem levantar do sofá.</p>
    <ul class="gente">${H.pl.map(p => `<li>${pessoa(p)}${p.bot ? '<small>robô</small>' : `<button class="${H.ctl === p.p ? '' : 'leve'}" data-x="ctl:${p.p}">${H.ctl === p.p ? 'Com o controle' : 'Dar controle'}</button>`}<button class="leve" data-x="tira:${p.p}">Remover</button></li>`).join('') || '<li>Ninguém entrou ainda.</li>'}</ul>
    <button data-x="robos">${temBot ? 'Tirar os robôs' : 'Testar com 3 robôs'}</button>`, (x, b) => {
    const [a, pid] = x.split(':');
    if (a === 'ctl') H.ctl = H.ctl === pid ? '' : pid;
    if (a === 'robos') { if (temBot) H.pl = H.pl.filter(p => !p.bot); else for (const [n, e] of [['Vó Lúcia', 'coruja'], ['Tio Caio', 'leao'], ['Prima Bia', 'flamingo']]) H.pl.push({ p: publico(novoId()), n, e, sd: ++H.sd, x: 0, bot: true }); }
    if (a === 'tira') return certeza(b, () => { H.pl = H.pl.filter(p => p.p !== pid); if (H.ctl === pid) H.ctl = ''; saiu(); });
    saiu();
  });
  const saiu = () => { if (H.G?.m === 'desenho' && !acha(H.G.a)) { if (H.pl.length > 1) H.G = jogos.desenho.novo(); else H.G = null; } if (H.G?.m === 'mimica') { const g = H.G; jogos.mimica.acerta(g); if (H.pl.length < 4) H.G = null; else if (g.ph !== 'cfg' && !acha(g.a)) jogos.mimica.vez(g); } if (H.G) jogos[H.G.m].saiu?.(H.G); muda(); dlgPessoas(); };
}

function dlgBrinde() {
  abre(`<h2>Qual é o prêmio?</h2><form id="fb"><input id="ib" maxlength="40" value="${esc(H.brinde)}" placeholder="Ex.: uma caixa de bombom" autocomplete="off"><button>Guardar</button></form>`, () => {});
  $('fb').onsubmit = e => { e.preventDefault(); H.brinde = $('ib').value.trim(); dlg.close(); muda(); };
  $('ib').focus();
}

let tipoNovo = 'm';
function dlgAjustes() {
  const u = H.log.at(-1);
  abre(`<h2>Ajustes</h2>
    <label>Nome<input id="festa" maxlength="30" value="${esc(H.festa)}" placeholder="Ex.: Família Souza" autocomplete="off"></label><p>Aparece no telão e no celular de todo mundo. Vazio, fica “${NOME}”.</p>
    <div class="linha"><button class="${H.som ? '' : 'leve'}" data-x="som">Som ${H.som ? 'ligado' : 'desligado'}</button><button class="${H.mus ? '' : 'leve'}" data-x="mus">Música ${H.mus ? 'ligada' : 'desligada'}</button>${temVoz ? `<button class="${H.voz ? '' : 'leve'}" data-x="voz">Narração ${H.voz ? 'ligada' : 'desligada'}</button>` : ''}
    <label class="lado">Volume da música<select id="vol">${[[0.15, 'Baixo'], [0.3, 'Médio'], [0.6, 'Alto']].map(([v, t]) => `<option value="${v}" ${v === H.vol ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
    <label class="lado">Pedra do bingo a cada<select id="rit">${[5, 8, 12].map(n => `<option value="${n}" ${n === H.ritmo ? 'selected' : ''}>${n} segundos</option>`).join('')}</select></label></div>
    <h3>Perguntas da família</h3><p>Viram um tema próprio no quiz. Ficam guardadas só neste computador.</p>
    <form id="fq"><select name="tipo" aria-label="Tipo de pergunta"><option value="m">Quatro opções</option><option value="v" ${tipoNovo === 'v' ? 'selected' : ''}>Verdadeiro ou falso</option></select><input name="t" maxlength="140" required placeholder="${tipoNovo === 'v' ? 'Ex.: O vô já foi goleiro.' : 'Ex.: Em que cidade a vó nasceu?'}" aria-label="Pergunta">${tipoNovo === 'v' ? '<select name="vf" aria-label="Resposta"><option value="1">É verdadeiro</option><option value="0">É falso</option></select>' : `<input name="a" maxlength="50" required placeholder="Resposta certa" aria-label="Resposta certa"><input name="b" maxlength="50" required placeholder="Resposta errada" aria-label="Resposta errada 1"><input name="c" maxlength="50" required placeholder="Outra errada" aria-label="Resposta errada 2"><input name="d" maxlength="50" required placeholder="Mais uma errada" aria-label="Resposta errada 3">`}<button>Adicionar pergunta</button><p id="eq" role="alert"></p></form>
    <ul class="gente">${H.minhas.map((q, i) => `<li><span class="nm">${esc(q[0])}</span><button class="leve" data-x="apaga:${i}">Apagar</button></li>`).join('')}</ul>
    <h3>Placar</h3><div class="linha">${u ? `<button class="leve" data-x="desfaz">Desfazer pontos: ${esc(u.l)}</button>` : ''}<button class="leve" data-x="zera">Zerar pontos</button><button class="leve" data-x="sala">Criar outra sala</button></div><p class="credito">Ícones de <a href="https://game-icons.net" target="_blank" rel="noopener">game-icons.net</a>, por Lorc, Delapouite e colaboradores (CC BY 3.0).</p>`, (x, b) => {
    const [a, i] = x.split(':');
    if (a === 'som') somLigado(H.som = !H.som);
    if (a === 'voz') vozLigada(H.voz = !H.voz);
    if (a === 'mus') musicaVale(H.mus = !H.mus);
    if (a === 'apaga') { H.minhas.splice(+i, 1); delete H.usadas[`q${nossoTema()}`]; delete H.usadas[`v${nossoTema()}`]; }
    if (a === 'desfaz') { const l = H.log.pop(); for (const [p, v] of Object.entries(l.g)) { const q = acha(p); if (q) q.x -= v; } }
    if (a === 'zera') return certeza(b, () => { H.pl.forEach(p => { p.x = 0; }); H.log = []; muda(); dlgAjustes(); });
    if (a === 'sala') return certeza(b, () => { Object.assign(H, { sala: novaSala(), pl: [], log: [], ctl: '', G: null, menu: '' }); conecta(); muda(); dlg.close(); });
    muda(); dlgAjustes();
  });
  $('festa').onchange = e => { e.target.value = H.festa = e.target.value.trim(); muda(); };
  $('vol').onchange = e => { H.vol = +e.target.value; muda(); };
  $('rit').onchange = e => { H.ritmo = +e.target.value; muda(); };
  $('fq').elements.tipo.onchange = e => { tipoNovo = e.target.value; dlgAjustes(); $('fq').elements.t.focus(); };
  $('fq').onsubmit = e => {
    e.preventDefault();
    const f = new FormData(e.target);
    if (tipoNovo === 'v') { const t = f.get('t').trim(); if (t) { H.minhas.push([t, f.get('vf') === '1']); muda(); dlgAjustes(); $('fq').elements.t.focus(); } return; }
    const q = ['t', 'a', 'b', 'c', 'd'].map(k => f.get(k).trim());
    if (q.some(x => !x) || new Set(q.slice(1).map(x => x.toLowerCase())).size < 4) { $('eq').textContent = 'Preencha tudo com quatro respostas diferentes.'; return; }
    H.minhas.push(q); muda(); dlgAjustes(); $('fq').elements.t.focus();
  };
}

// ---------- início: um telão por navegador, para dois não disputarem a mesma sala
const comeca = () => {
  somLigado(H.som); vozLigada(H.voz); musicaVale(H.mus); conecta(); muda();
  const acorda = () => navigator.wakeLock?.request('screen').catch(() => {});
  acorda(); document.addEventListener('visibilitychange', () => { if (!document.hidden) { acorda(); publica(); } });
};
if (navigator.locks) {
  navigator.locks.request('aue-telao', { ifAvailable: true }, trava => {
    if (!trava) { $('palco').innerHTML = '<div class="meio"><h2>O telão já está aberto em outra aba</h2><p>Use aquela aba ou feche-a e recarregue esta página.</p></div>'; return; }
    comeca(); return new Promise(() => {});
  });
} else comeca();
