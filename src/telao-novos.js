// Os jogos de movimento, no telão: corrida dos bichos, torta na cara, bomba-relógio, cabo de guerra e impostor.
// O movimento é todo desenhado aqui, a partir de poucos dados: os celulares só mandam somas, e a TV preenche o caminho entre uma e outra.
import { TEMAS, PEDIDOS, BARALHOS } from './conteudo.js';
import { som, fala, festa, estoura } from './festa.js';
import { calmo, agita, bate } from './cena.js';
import { $, esc, fmt, sorteia, embaralha, novoId, poe, ic, medalha, tom, estouro, TIMES, LETRAS, cifra, acertou, chaveStop, valeStop, cadencia, BATIDAS, CREME, TORTA } from './comum.js';

const id8 = () => novoId().slice(0, 8);
const seg1 = ms => (ms / 1000).toFixed(1).replace('.', ',');
const limita = (v, a, b) => Math.min(b, Math.max(a, v));
/** Bichinho de corpo inteiro: a carinha da pessoa com corpo e pernas. */
const bicho = e => `<span class="corpo v${tom(e)}"><i class="pe a"></i><i class="pe b"></i><i class="tronco"></i>${medalha(e)}</span>`;

export function criaJogosNovos({ H, acha, nome, vivo, pessoa, pontos, muda, publica, fase, resta, inedito, ineditas, TEMA_DE, abrePodio, volta, avisa, anel, cartaz }) {
  const ligados = () => { const l = H.pl.filter(vivo); return l.length ? l : H.pl; };
  const contam = l => l.filter(i => acha(i));
  const eh = (G, ph) => H.G === G && G.ph === ph;
  /** Contagem 3, 2, 1 antes de largar: devolve o que mostrar e toca o som uma vez por número. */
  let contado = '';
  const contagem = (G, el, ja) => {
    const s = Math.ceil(resta(G) / 1000), t = s > 3 ? '' : s > 0 ? String(s) : ja;
    if (contado === G.k + G.r + t) return;
    contado = G.k + G.r + t;
    if (el && t) { el.textContent = t; bate(el, 2.6); }
    if (t) som[s > 0 ? 'conta' : 'ja']();
  };
  /** Todos em volta da mesa: os lugares ficam numa elipse, com mais folga na horizontal, onde os nomes ficam lado a lado. */
  const lugares = n => {
    const N = 720, p = i => { const a = (i / N) * 2 * Math.PI - Math.PI / 2; return [50 + 44 * Math.cos(a), 50 + 41 * Math.sin(a)]; }, soma = [0];
    for (let i = 1; i <= N; i++) { const [x, y] = p(i), [u, v] = p(i - 1); soma.push(soma[i - 1] + Math.hypot((x - u) / 11.5, (y - v) / 22)); }
    return Array.from({ length: n }, (_, i) => p(soma.findIndex(s => s >= (i / n) * soma[N])));
  };
  const roda = (l, html, onde2 = lugares(l.length)) => `<div class="roda ${l.length > 20 ? 'cheia' : l.length > 12 ? 'muita' : l.length > 7 ? 'media' : ''}">${l.map((i, n) => {
    const [x, y] = onde2[n], p = acha(i);
    return p ? `<div class="lugar" data-p="${i}" style="left:${x.toFixed(2)}%;top:${y.toFixed(2)}%;--n:${n}">${medalha(p.e)}<b>${esc(p.n)}</b><span class="extra"></span></div>` : '';
  }).join('')}${html}</div>`;
  const noLugar = i => document.querySelector(`.roda [data-p="${i}"]`);

  // ---------- corrida dos bichos: quem toca mais rápido corre mais
  // Cada celular mede a própria corrida e manda a distância de tempos em tempos. A TV mostra tudo com um pequeno atraso fixo
  // e completa o movimento entre dois avisos, então ninguém dá pulos e quem cruza a linha primeiro na tela é quem ganhou.
  let trilha = new Map(), nar = { em: 0, lider: '' };
  const rastro = i => { if (!trilha.has(i)) trilha.set(i, { l: [[0, 0]], ev: [], visto: 0 }); return trilha.get(i); };
  const onde = (l, t) => {
    const n = l.length, u = l[n - 1];
    if (t >= u[0]) {
      if (n < 2 || u[1] >= 1) return u[1];
      const a = l[n - 2], v = (u[1] - a[1]) / Math.max(1, u[0] - a[0]);
      return Math.min(0.985, u[1] + v * Math.min(900, t - u[0]) * 0.7);
    }
    let i = n - 1; while (i > 0 && l[i - 1][0] > t) i--;
    const a = l[i - 1] || [0, 0], b = l[i], f = (t - a[0]) / Math.max(1, b[0] - a[0]);
    return a[1] + (b[1] - a[1]) * limita(f, 0, 1);
  };
  const corrida = {
    novo() {
      trilha = new Map(); nar = { em: 0, lider: '' };
      const z = () => (Math.random() - 0.5) * 0.07;
      const it = [[0.19 + z(), 'b'], [0.36 + z(), 't'], [0.53 + z(), 'b'], [0.69 + z(), 't'], [0.85 + z(), 'b']].map(([d, t]) => [+d.toFixed(3), t]);
      return { m: 'corrida', k: id8(), ph: 'l', end: Date.now() + 8000, t0: Date.now() + 8000, dur: 8000, ids: embaralha(ligados().map(p => p.p)), it, r: {}, fd: {} };
    },
    titulo: () => 'Corrida dos bichos',
    info: () => '',
    acts: G => (G.ph === 'f' ? [] : [{ id: 'encerra', l: 'Encerrar corrida' }]),
    faz(G, a) { if (a === 'encerra') { if (Object.keys(G.r).length) this.fim(G); else H.G = null; } },
    atraso: G => cadencia(G.ids.length) + 450,
    ordem(G) {
      const d = i => rastro(i).l.at(-1)[1];
      return contam(G.ids).sort((a, b) => (G.r[a] ?? 1e9) - (G.r[b] ?? 1e9) || d(b) - d(a));
    },
    msg(G, p, m) {
      if (m.t !== 'cor' || m.k !== G.k || !G.ids.includes(p.p) || (G.ph !== 'j' && G.ph !== 'l')) return;
      const ms = Math.round(+m.ms), d = Math.min(1, +m.d), c = rastro(p.p), u = c.l.at(-1);
      if (!(ms > u[0]) || !(d >= u[1]) || ms > Date.now() - G.t0 + 2500) return;
      c.l.push([ms, d]); if (c.l.length > 60) c.l.shift();
      if (Array.isArray(m.e) && 'btp'.includes(m.e[0]) && m.e[1] > (c.ev.at(-1)?.[1] ?? -1)) c.ev.push([m.e[0], +m.e[1]]);
      if (d >= 1 && G.r[p.p] == null) { G.r[p.p] = ms; publica(); }
    },
    tick(G) {
      if (G.ph === 'l') { contagem(G, $('sem'), 'JÁ!'); if (resta(G) <= 0) { G.ph = 'j'; G.end = 0; muda(); } return; }
      if (G.ph === 'f') { if (resta(G) <= 0) { abrePodio(G); muda(); } return; }
      const agora = Date.now() - G.t0, at = this.atraso(G), corre = contam(G.ids).filter(i => vivo(acha(i))), ch = contam(Object.keys(G.r)).map(i => G.r[i]).sort((a, b) => a - b);
      if (agora - (G.pub || 0) > 2000) { G.pub = agora; publica(); }
      // espera os três primeiros e dá mais um tempo para o resto chegar
      const alvo = limita(corre.length, 1, 3), prazo = ch.length >= alvo ? ch[alvo - 1] + 11000 : 90000;
      if ((ch.length && corre.every(i => G.r[i] != null) && agora > ch.at(-1) + at + 1500) || agora > prazo + at) { this.fim(G); muda(); }
    },
    fim(G) {
      const o = this.ordem(G);
      G.fd = Object.fromEntries(o.map(i => [i, +rastro(i).l.at(-1)[1].toFixed(3)]));
      const g = {};
      o.forEach((i, n) => { if (G.r[i] != null) g[i] = [1000, 700, 500][n] || 250; else if (G.fd[i] > 0.3) g[i] = 100; });
      pontos('Corrida dos bichos', g);
      if (G.r[o[0]] != null) { fala(`${nome(o[0])} venceu a corrida!`); som.certo(); }
      fase('f', 2600);
    },
    final: G => (G.ph === 'f' ? chegada(G) : []),
    html(G) {
      const n = G.ids.length;
      return `<div class="corrida" style="--q:${n}" data-k="${G.k}"><p class="narra" id="nar"></p><div class="pista"><div class="raias">${G.ids.map((i, r) => { const p = acha(i); return p ? `<div class="raia ${r % 2 ? 'par' : ''}" data-p="${i}"><b class="dono">${esc(p.n)}</b><div class="reta">${G.it.map(([d, t]) => `<u class="it ${t}" style="--x:${d}">${ic(t === 'b' ? 'banana' : 'raio')}</u>`).join('')}<div class="corre">${bicho(p.e)}<em>${ic('raio')}</em></div></div><strong class="lug"></strong></div>` : ''; }).join('')}</div></div>
        <div class="largando"><div class="cartaz"><div><h2>Toquem no celular o mais rápido que puderem!</h2><p>${ic('banana')} Casca de banana: pare de tocar e aperte PULAR.</p><p>${ic('raio')} Raio: aperte rápido e corra em dobro.</p></div></div><b id="sem"></b></div></div>`;
    },
    depois(G) {
      const c = document.querySelector('.corrida');
      if (!c) return;
      c.classList.toggle('foi', G.ph !== 'l'); c.classList.toggle('acabou', G.ph === 'f');
      if (G.ph !== 'l') this.anima(G);
    },
    narra(G, t, voz) {
      if (Date.now() - nar.em < 2600) return;
      nar.em = Date.now(); const el = $('nar'); if (!el) return;
      el.textContent = t; bate(el, 1.3);
      if (voz && Date.now() - (nar.voz || 0) > 7000) { nar.voz = Date.now(); fala(t); }
    },
    anima(G) {
      const c = document.querySelector('.corrida');
      if (!c || c._anda) return;
      c._anda = 1;
      const at = this.atraso(G), raias = [...c.querySelectorAll('.raia')].map(el => ({ i: el.dataset.p, el, b: el.querySelector('.corre'), lug: el.querySelector('.lug'), cl: '', d: 0, v: 0 }));
      let larg = 0, ant = 0;
      const mede = () => { const r = raias[0]; larg = r ? r.el.querySelector('.reta').clientWidth - r.b.offsetWidth : 0; };
      mede(); const ob = new ResizeObserver(mede); ob.observe(c);
      const passo = agora => {
        if (H.G !== G || !c.isConnected) return ob.disconnect();
        requestAnimationFrame(passo);
        if (calmo && agora - ant < 200) return;
        const dt = Math.min(100, agora - ant); ant = agora;
        const t = Date.now() - G.t0 - at, chegou = Object.values(G.r).filter(ms => ms <= t).length;
        let prim = null;
        for (const r of raias) {
          const k = rastro(r.i), d = onde(k.l, t), fim = G.r[r.i];
          // a chegada fica a 92% da reta; depois dela o bicho ainda dá uma corridinha
          const passou = fim != null && t >= fim, x = Math.max(r.x, passou ? Math.min(1, 0.92 + (t - fim) / 9000) : d * 0.92);
          const vel = (x - r.x) / Math.max(1, dt) * 1000; r.v += (vel - r.v) * 0.12; r.x = x;
          r.b.style.transform = `translate3d(${(x * larg).toFixed(1)}px,0,0)`;
          while (k.visto < k.ev.length && k.ev[k.visto][1] <= t) {
            const [e, em] = k.ev[k.visto++]; k.ef = e; k.ate = em + (e === 'b' ? 1200 : e === 't' ? 2200 : 500);
            if (e === 'b') { som.escorrega(); this.narra(G, `${nome(r.i)} escorregou na banana!`, 1); }
            if (e === 't') { som.turbo(); this.narra(G, `${nome(r.i)} ligou o turbo!`); }
          }
          const ef = k.ef && t < k.ate ? k.ef : '', cl = `raia ${ef ? 'ef-' + ef : ''} ${passou ? 'fim' : r.v > 0.004 ? (r.v > 0.055 ? 'voa' : 'anda') : ''}`;
          if (cl !== r.cl) { r.cl = cl; r.el.className = cl; }
          if (passou && !r.lug.textContent) {
            const n = 1 + Object.values(G.r).filter(ms => ms < fim).length;
            r.lug.textContent = `${n}º`; r.el.classList.add('fim'); som[n === 1 ? 'vitoria' : 'entra']();
            const q = r.b.getBoundingClientRect(); if (n < 4) estoura(q.x + q.width, q.y + q.height / 2, n === 1 ? 160 : 60);
            if (n === 1) { nar.em = 0; this.narra(G, `${nome(r.i)} cruzou a linha de chegada!`); agita(5); }
          }
          if (!prim || x > prim.x) prim = r;
        }
        if (G.ph === 'j' && !chegou && prim && prim.x > 0.08 && t > 2500 && prim.i !== nar.lider) {
          const outro = raias.find(r => r.i === nar.lider);
          if (!outro || prim.x - outro.x > 0.012) { nar.lider = prim.i; this.narra(G, `${nome(prim.i)} ${outro ? 'passou' : 'saiu'} na frente!`, 1); }
        }
      };
      for (const r of raias) r.x = 0;
      requestAnimationFrame(passo);
    },
    pub(G) {
      const r = { k: G.k, ph: G.ph, it: G.it, ids: G.ids, ca: cadencia(G.ids.length), dec: G.ph === 'j' ? Date.now() - G.t0 : 0, d: G.ids.map(i => +rastro(i).l.at(-1)[1].toFixed(2)) };
      if (G.ph === 'f') { r.ord = this.ordem(G); r.r = G.r; }
      return r;
    },
    bot(G, p) {
      if (G.ph !== 'j' || G.r[p.p] != null || !G.ids.includes(p.p)) return;
      const c = rastro(p.p), ms = Date.now() - G.t0; c.vel ??= 0.036 + Math.random() * 0.016;
      if (ms - (c.bm || 0) < cadencia(G.ids.length)) return;
      const dt = ms - (c.bm || 0); c.bm = ms;
      const u = c.l.at(-1)[1], e = Math.random() < 0.07 ? ['b', ms - 200] : Math.random() < 0.07 ? ['t', ms - 200] : undefined;
      const d = u + (dt / 1000) * c.vel * (e?.[0] === 'b' ? 0.2 : e ? 1.8 : 0.8 + Math.random() * 0.4);
      this.msg(G, p, { t: 'cor', k: G.k, ms: d >= 1 ? Math.round(ms - dt * ((d - 1) / (d - u))) : ms, d: Math.min(1, d), e });
    },
    saiu(G) { if (!contam(G.ids).length) H.G = null; },
  };
  const chegada = G => corrida.ordem(G).filter(i => G.r[i] != null || G.fd[i] > 0).map((i, n) => ({ i, k: 1000 - n, v: G.r[i] != null ? `${seg1(G.r[i])} segundos` : `Parou em ${Math.round(G.fd[i] * 100)}%` }));

  // ---------- cabo de guerra: cada toque no ritmo da batida puxa a corda
  let corda = { f: {}, alvo: 0, x: 0, prox: 0, tam: [1, 1] };
  const cabo = {
    novo() {
      const G = { m: 'cabo', k: id8(), ph: 'cfg', times: [], r: 1, end: 0, gan: -1 };
      this.divide(G);
      return G;
    },
    divide(G) { G.times = [{ g: [], pt: 0 }, { g: [], pt: 0 }]; embaralha(ligados()).forEach((p, i) => G.times[i % 2].g.push(p.p)); },
    entra1(G, pid) { if (!G.times.some(t => t.g.includes(pid))) [...G.times].sort((a, b) => contam(a.g).length - contam(b.g).length)[0].g.push(pid); },
    titulo: G => `Cabo de guerra${G.ph === 'cfg' ? '' : ` · rodada ${G.r}`}`,
    info: G => (G.ph === 'cfg' ? '' : 'Melhor de três'),
    acts: G => (G.ph === 'cfg' ? [{ id: 'sorteia', l: 'Sortear times de novo' }, { id: 'comeca', l: 'Começar', p: 1 }, volta(G)]
      : [...(G.ph === 'r' ? [{ id: 'segue', l: Math.max(G.times[0].pt, G.times[1].pt) > 1 ? 'Ver o pódio' : 'Próxima rodada', p: 1 }] : []), { id: 'encerra', l: 'Encerrar jogo' }]),
    faz(G, a) {
      if (a === 'sorteia') this.divide(G);
      if (a === 'comeca') this.larga(G);
      if (a === 'segue') this.segue(G);
      if (a === 'encerra') this.termina(G);
    },
    larga(G) {
      corda = { f: {}, alvo: 0, x: 0, prox: 0, tam: G.times.map(t => Math.max(1, contam(t.g).filter(i => vivo(acha(i))).length)) };
      G.ph = 'l'; G.end = Date.now() + 5600; G.t0 = G.end; G.gan = -1;
    },
    segue(G) { if (Math.max(G.times[0].pt, G.times[1].pt) > 1 || G.r >= 5) return this.termina(G); G.r++; this.larga(G); },
    msg(G, p, m) {
      if (m.t !== 'cab' || m.k !== `${G.k}-${G.r}` || G.ph !== 'j') return;
      const t = G.times.findIndex(x => x.g.includes(p.p)), a = corda.f[p.p] || 0, f = +m.f;
      if (t < 0 || !(f > a)) return;
      corda.f[p.p] = f;
      // a corda fica mais leve com o tempo, para a rodada não empacar
      const s = (Date.now() - G.t0) / 1000;
      corda.alvo = limita(corda.alvo + (t ? 1 : -1) * Math.min(6, f - a) / corda.tam[t] / 6.5 * (1 + s / 30), -1.15, 1.15);
    },
    tick(G) {
      if (G.ph === 'l') { contagem(G, $('sem'), 'PUXA!'); if (resta(G) <= 0) { G.ph = 'j'; G.end = G.t0 + 34000; G.dur = 34000; muda(); } return; }
      if (G.ph === 'r' && resta(G) <= 0) { this.segue(G); muda(); return; }
      if (G.ph !== 'j') return;
      const agora = Date.now() - G.t0;
      while (corda.prox < BATIDAS.length && BATIDAS[corda.prox] < agora + 220) {
        const falta = BATIDAS[corda.prox] - agora, forte = corda.prox % 4 === 0; corda.prox++;
        if (falta < -150) continue;
        som.batida(Math.max(0, falta) / 1000, forte);
        setTimeout(() => { if (eh(G, 'j')) this.puxao(); }, Math.max(0, falta));
      }
      if (agora - (G.pub || 0) > 2000 || agora < (G.pub || 0)) { G.pub = agora; publica(); }
      if (Math.abs(corda.x) >= 0.985) this.venceu(G, corda.x > 0 ? 1 : 0);
      else if (resta(G) <= 0) this.venceu(G, Math.abs(corda.alvo) < 0.004 ? -1 : corda.alvo > 0 ? 1 : 0);
    },
    venceu(G, t) {
      G.gan = t; if (t >= 0) G.times[t].pt++;
      fase('r', 6500); G.x = corda.x;
      if (t >= 0) { som.vitoria(); if (Math.abs(corda.x) > 0.9) som.splat(); festa(); fala(`Time ${TIMES[t]} venceu a rodada!`); } else som.ninguem();
      muda();
    },
    termina(G) {
      const [a, b] = G.times.map(t => t.pt);
      if (!a && !b) { H.G = null; return avisa('Nenhum time venceu desta vez.'); }
      const g = {};
      G.times.forEach((t, i) => { const v = a === b ? 600 : t.pt === Math.max(a, b) ? 1000 : 300; for (const x of contam(t.g)) g[x] = v; });
      pontos('Cabo de guerra', g); abrePodio(G);
    },
    final: G => (G.times.some(t => t.pt) ? G.times.map((t, i) => ({ t: i, g: t.g, k: t.pt, v: `${t.pt} ${t.pt === 1 ? 'rodada' : 'rodadas'}` })) : []),
    html(G) {
      const [A, B] = G.times;
      if (G.ph === 'cfg') return `<div class="mcfg um"><section><h2>Times sorteados</h2><div class="times">${G.times.map((t, i) => `<div class="t${i}"><h3>Time ${TIMES[i]}</h3><div class="lt ${t.g.length > 10 ? 'dois' : ''}">${contam(t.g).map(x => `<p>${pessoa(acha(x))}</p>`).join('')}</div></div>`).join('')}</div></section>
        <section><h2>Como joga</h2><ol class="passos"><li>Toque no celular junto com a batida do tambor.</li><li>Quanto mais no ritmo o time estiver, mais forte ele puxa. Apertar sem parar não adianta.</li><li>A batida acelera! Ganha quem vencer duas rodadas.</li></ol></section></div>`;
      const lado = (t, i) => `<div class="lado l${i} ${contam(t.g).length > 8 ? 'muitos' : contam(t.g).length > 4 ? 'varios' : ''}" style="--q:${contam(t.g).length || 1}">${contam(t.g).map((x, n) => `<span class="puxa" style="--n:${n}">${bicho(acha(x).e)}<small>${esc(nome(x))}</small></span>`).join('')}</div>`;
      return `<div class="cabo" data-k="${G.k}-${G.r}"><div class="faixa">${[A, B].map((t, i) => `<div class="t${i}"><span>Time ${TIMES[i]}</span><b>${t.pt}</b></div>`).join('')}</div>
        <div class="campo"><div class="medidor"><i></i><b></b><i></i></div><div class="lama"></div><div class="corda" id="corda"><u></u><s>${ic('bandeira')}</s>${lado(A, 0)}${lado(B, 1)}</div><b id="sem"></b><h2 id="res"></h2></div>
        <div class="ritmo"><i id="bumbo">${ic('mao')}</i><div class="trilho"><i id="bar"></i></div></div></div>`;
    },
    depois(G) {
      const c = document.querySelector('.cabo');
      if (!c) return;
      c.dataset.ph = G.ph; c.dataset.gan = G.ph === 'r' ? G.gan : '';
      poe($('res'), G.ph !== 'r' ? '' : G.gan < 0 ? 'Empate! Ninguém puxou.' : `Time ${TIMES[G.gan]} venceu a rodada!`);
      if (G.ph === 'r') $('sem').textContent = '';
      this.anima(G);
    },
    puxao() {
      if (calmo) return;
      for (const [i, el] of document.querySelectorAll('.cabo .lado').entries()) el.animate([{ transform: 'none' }, { transform: `translateX(${i ? '' : '-'}.5em) rotate(${i ? 2.5 : -2.5}deg)`, offset: 0.3 }, { transform: 'none' }], { duration: 330, easing: 'ease-out' });
      bate($('bumbo'), 1.35);
    },
    anima(G) {
      const el = $('corda'), c = document.querySelector('.cabo');
      if (!el || el._anda) return;
      el._anda = 1;
      if (G.ph === 'r') corda.x = corda.alvo = G.x || 0;
      const ponteiro = c.querySelector('.medidor b'); let ant = performance.now();
      const passo = agora => {
        if (H.G !== G || !el.isConnected) return;
        requestAnimationFrame(passo);
        const dt = Math.min(100, agora - ant); ant = agora;
        if (G.ph === 'j') corda.x += (corda.alvo - corda.x) * (1 - Math.exp(-dt / 480));
        else if (G.ph === 'r' && G.gan >= 0) corda.x += ((G.gan ? 1.2 : -1.2) - corda.x) * (1 - Math.exp(-dt / 700));
        el.style.transform = `translate3d(${(corda.x * 6.9).toFixed(3)}em,0,0)`;
        ponteiro.style.left = `${50 + limita(corda.x, -1, 1) * 48}%`;
      };
      requestAnimationFrame(passo);
    },
    pub: G => ({ k: `${G.k}-${G.r}`, ph: G.ph, times: G.times.map(t => ({ g: t.g, pt: t.pt })), ca: cadencia(G.times[0].g.length + G.times[1].g.length), dec: G.ph === 'j' ? Date.now() - G.t0 : 0, dur: 34000, x: G.ph === 'j' ? +corda.alvo.toFixed(2) : 0, gan: G.gan }),
    bot(G, p) { if (G.ph !== 'j') return; const f = corda.f[p.p] || 0; if (Math.random() < 0.4) this.msg(G, p, { t: 'cab', k: `${G.k}-${G.r}`, f: f + 0.4 + Math.random() * 0.9 }); },
    chegou(G, p) { this.entra1(G, p.p); },
    saiu(G) { if (H.pl.length < 2) H.G = null; else if (G.ph === 'cfg' && G.times.some(t => !contam(t.g).length)) this.divide(G); },
  };

  // ---------- torta na cara: duelo de dois, quem aperta primeiro responde
  const TODAS = TEMAS.flatMap(t => t.q);
  // a torta voa rápido, chega perto e entra em câmera lenta; os celulares só ficam sabendo de quem levou na hora da batida
  const BATE = calmo ? 60 : 2450;
  const torta = {
    oculta: (G, i) => (G.ph === 't' && Date.now() < G.bate ? G.gn[i] || 0 : 0),
    novo() {
      const G = { m: 'torta', k: id8(), i: -1, n: Math.max(5, Math.ceil(ligados().length / 2)), jog: {}, lev: {}, end: 0 };
      this.duelo(G);
      return G;
    },
    /** Chama os dois que menos jogaram, de preferência com o celular ligado. */
    duelo(G) {
      const l = embaralha(ligados().length > 1 ? ligados() : H.pl).sort((a, b) => (G.jog[a.p] || 0) - (G.jog[b.p] || 0));
      const [q] = ineditas('', TODAS, 1), x = TEMA_DE.get(q), [t, ...o] = q, m = embaralha(o);
      Object.assign(G, { i: G.i + 1, d: [l[0].p, l[1].p], ap: {}, bz: {}, pr: '', o: null, vit: [], gan: '', q: { t, o: m, c: m.indexOf(o[0]), te: x.e, tn: x.nome } });
      for (const i of G.d) G.jog[i] = (G.jog[i] || 0) + 1;
      G.ph = 'v'; G.dur = 7000; G.end = Date.now() + 7000; som.sobe();
      fala(`${nome(G.d[0])} contra ${nome(G.d[1])}!`);
    },
    titulo: G => `Torta na cara · duelo ${G.i + 1} de ${G.n}`,
    info: G => (G.ph === 'v' || G.ph === 'p' ? `${Object.keys(G.ap).length} ${Object.keys(G.ap).length === 1 ? 'palpite' : 'palpites'}` : ''),
    acts: G => [{ id: 'pula', l: G.ph === 't' ? (G.i >= G.n - 1 ? 'Ver o pódio' : 'Próximo duelo') : 'Pular', p: G.ph === 't' }, { id: 'encerra', l: 'Encerrar jogo' }],
    faz(G, a) { if (a === 'pula') this.avanca(G); if (a === 'encerra') this.termina(G); },
    termina(G) { if (Object.values(H.prova).some(v => v > 0)) abrePodio(G); else { H.G = null; avisa('Ninguém pontuou desta vez.'); } },
    avanca(G) {
      if (G.ph === 'v') { fase('p', Math.min(5600, 2000 + G.q.t.length * 32)); som.pergunta(); return; }
      if (G.ph === 'p') { G.dur = 12000; fase('b', 12000); som.buzina(); return; }
      if (G.ph === 'b') {
        const l = Object.entries(G.bz).sort((a, b) => a[1] - b[1]);
        if (!l.length) { G.vit = [...G.d]; return this.joga(G); }
        G.pr = l[0][0]; G.dur = 10000; fase('o', 10000); som.trava(); return;
      }
      if (G.ph === 'o') { fase('s', 1500); som.rufo(1.5); return; }
      if (G.ph === 's') {
        const bom = G.o === G.q.c, outro = G.d.find(i => i !== G.pr);
        G.gan = bom ? G.pr : outro; G.vit = [bom ? outro : G.pr]; return this.joga(G);
      }
      if (G.i < G.n - 1 && H.pl.length > 1) this.duelo(G); else this.termina(G);
    },
    joga(G) {
      for (const i of G.vit) G.lev[i] = (G.lev[i] || 0) + 1;
      const g = {}; if (G.gan) { g[G.gan] = 500; for (const [i, v] of Object.entries(G.ap)) if (v === G.gan && acha(i)) g[i] = 200; }
      G.gn = g; pontos('Torta na cara', g);
      G.bate = Date.now() + BATE; fase('t', 6600 + BATE); som.voo(); setTimeout(() => { if (eh(G, 't')) { som.splat(); agita(5); publica(); } }, BATE);
      setTimeout(() => { if (eh(G, 't')) fala(G.vit.length > 1 ? 'Torta nos dois!' : `Torta na cara de ${nome(G.vit[0])}!`); }, BATE + 550);
    },
    tick(G) { if (resta(G) <= 0) { this.avanca(G); muda(); } },
    msg(G, p, m) {
      if (m.k !== `${G.k}-${G.i}`) return;
      const joga = G.d.includes(p.p);
      if (m.t === 'apt' && !joga && 'vpb'.includes(G.ph) && G.d.includes(m.o) && !G.ap[p.p]) { G.ap[p.p] = m.o; return muda(); }
      if (m.t === 'bz' && joga && G.ph === 'b' && G.bz[p.p] == null && +m.ms >= 0) {
        // vale o tempo medido no celular: quem tem internet mais lenta não perde por isso
        G.bz[p.p] = Math.round(+m.ms); som.trava(); G.end = Object.keys(G.bz).length > 1 ? Date.now() : Math.min(G.end, Date.now() + 500);
        return;
      }
      if (m.t === 'rsp' && p.p === G.pr && G.ph === 'o' && G.q.o[m.o] != null) { G.o = m.o; this.avanca(G); muda(); }
    },
    html(G) {
      const [a, b] = G.d.map(i => acha(i) || { n: '', e: '' }), q = G.q;
      if (G.ph === 'v') return `<div class="versus"><div class="lut a">${medalha(a.e)}<h2>${esc(a.n)}</h2></div><div class="xis">${estouro('<b>X</b>')}</div><div class="lut b">${medalha(b.e)}<h2>${esc(b.n)}</h2></div><p>Quem ganha o duelo? Dê o seu palpite no celular e leve 200 pontos.</p></div>`;
      if (G.ph === 't') {
        const v = G.vit.map(acha).filter(Boolean), g = acha(G.gan), aps = Object.values(G.ap).filter(x => x === G.gan).length;
        return `<div class="cenatorta ${v.length > 1 ? 'dois' : ''}"><div class="alvos">${v.map(p => `<div class="alvo"><div class="rosto">${medalha(p.e)}${CREME}</div>${TORTA}<h2>${esc(p.n)}</h2></div>`).join('')}</div>
          <div class="placas"><h2 class="grita2">${v.length > 1 ? 'Torta nos dois!' : 'Torta na cara!'}</h2><p class="era2"><small>${esc(q.t)}</small>${ic('certo')}${esc(q.o[q.c])}</p>${g ? `<p class="livre">${medalha(g.e)}<span>${esc(g.n)} escapou: <b>+500</b></span></p>` : '<p class="livre"><span>Ninguém apertou a tempo!</span></p>'}${aps ? `<p class="ap2">${aps} ${aps === 1 ? 'pessoa acertou' : 'pessoas acertaram'} o palpite: +200</p>` : ''}</div></div>`;
      }
      const lut = (p, i) => `<div class="canto c${i} ${G.pr ? (G.pr === G.d[i] ? 'vez' : 'fora') : ''}">${medalha(p.e)}<b>${esc(p.n)}</b>${G.pr && G.bz[G.d[i]] != null ? `<small>${(G.bz[G.d[i]] / 1000).toFixed(2).replace('.', ',')} s</small>` : ''}</div>`;
      const meio = G.ph === 'p' ? '<div class="farol"><i></i><p>Esperem a luz verde…</p></div>' : G.ph === 'b' ? `<div class="farol vai"><i></i><p>Apertem!</p></div>${anel}`
        : `<div class="ops duelo4">${q.o.map((x, i) => `<div class="op o${i} ${G.o === i ? 'marcada' : ''} ${x.length > 24 ? 'g' : ''}"><b>${LETRAS[i]}</b><span>${esc(x)}</span></div>`).join('')}</div>${G.ph === 'o' ? anel : ''}`;
      return `<div class="tpq" data-fase="${G.ph}">${cartaz(q.t)}<div class="ringue">${lut(a, 0)}<div class="miolo">${meio}</div>${lut(b, 1)}</div></div>`;
    },
    entra(G) {
      if (G.ph !== 't') return;
      setTimeout(() => { if (!eh(G, 't')) return; for (const el of document.querySelectorAll('.cenatorta .rosto')) { const q = el.getBoundingClientRect(); respinga(q.x + q.width / 2, q.y + q.height / 2, q.width); } }, BATE);
    },
    pub(G) {
      const r = { k: `${G.k}-${G.i}`, i: G.i, n: G.n, ph: G.ph === 't' && Date.now() < G.bate ? 'w' : G.ph, d: G.d, ap: G.ap, pr: G.pr, dur: G.dur, te: G.q.te };
      if (G.ph !== 'v') r.t = G.q.t;
      if (G.ph === 'o' || G.ph === 's') { r.o = G.q.o; r.r = G.o; }
      if (r.ph === 't') Object.assign(r, { vit: G.vit, gan: G.gan, gn: G.gn, certa: G.q.o[G.q.c] });
      return r;
    },
    bot(G, p) {
      const k = `${G.k}-${G.i}`, joga = G.d.includes(p.p);
      if (!joga && Math.random() < 0.1) this.msg(G, p, { t: 'apt', k, o: sorteia(G.d) });
      if (joga && G.ph === 'b' && Math.random() < 0.3) this.msg(G, p, { t: 'bz', k, ms: Date.now() - (G.end - G.dur) });
      if (G.ph === 'o' && p.p === G.pr && Math.random() < 0.12) this.msg(G, p, { t: 'rsp', k, o: Math.random() < 0.6 ? G.q.c : Math.floor(Math.random() * 4) });
    },
    saiu(G) { if (H.pl.length < 2) H.G = null; else if (G.d.some(i => !acha(i)) && G.ph !== 't') { G.n++; this.duelo(G); } },
  };
  /** Pingos de creme voando a partir do rosto. */
  const respinga = (x, y, w) => {
    if (calmo) return;
    for (let i = 0; i < 16; i++) {
      const p = document.createElement('i'), a = Math.random() * 6.283, d = w * (0.6 + Math.random() * 1.3), t = w * (0.04 + Math.random() * 0.1);
      p.className = 'pingo'; p.style.cssText = `left:${x}px;top:${y}px;width:${t}px;height:${t}px`;
      $('voa').append(p);
      p.animate([{ transform: 'translate(-50%,-50%)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d - w * 0.2}px)`, opacity: 1, offset: 0.45 }, { transform: `translate(${Math.cos(a) * d * 1.15}px, ${Math.sin(a) * d + w * 0.9}px)`, opacity: 0 }], { duration: 1300 + Math.random() * 500, easing: 'cubic-bezier(.1,.7,.5,1)' }).onfinish = () => p.remove();
    }
  };

  // ---------- bomba-relógio: quem está com a bomba responde rápido e passa adiante
  const ROBOS = ['Abacaxi', 'Amora', 'Avião', 'Bola', 'Bolo', 'Banana', 'Casa', 'Caju', 'Café', 'Dado', 'Doce', 'Escada', 'Ervilha', 'Farofa', 'Fita', 'Feijão', 'Gato', 'Goiaba', 'Jabuti', 'Jaca', 'Laranja', 'Lua', 'Limão', 'Manga', 'Mala', 'Melancia', 'Navio', 'Ovo', 'Pato', 'Pipoca', 'Panela', 'Rabanada', 'Rede', 'Sapo', 'Sorvete', 'Tapioca', 'Tatu', 'Uva', 'Vaca', 'Violão'];
  const bomba = {
    novo: () => ({ m: 'bomba', k: id8(), ph: 'cfg', ids: ligados().map(p => p.p), vid: {}, fora: [], us: [], vz: 0, a: '', ult: null, con: [], end: 0, q: '', l: '' }),
    cfg: () => (H.bmb ??= { fala: false, vid: H.pl.length > 7 ? 1 : 2 }),
    vivas: G => contam(G.ids).filter(i => G.vid[i] > 0),
    titulo: () => 'Bomba-relógio',
    info: G => (G.ph === 'cfg' ? '' : `${bomba.vivas(G).length} no jogo`),
    acts(G) {
      const C = this.cfg();
      if (G.ph === 'cfg') return [{ id: 'modo', l: C.fala ? 'Responder falando' : 'Responder digitando', i: C.fala ? 'fala' : 'celular', palco: 1 }, { id: 'vidas', l: `${C.vid} ${C.vid === 1 ? 'vida' : 'vidas'}`, i: 'vida', palco: 1 }, { id: 'comeca', l: 'Começar', p: 1 }, volta(G)];
      return [...(G.ph === 'j' && G.ult ? [{ id: 'nao', l: 'Não valeu! Devolver' }] : []), { id: 'encerra', l: 'Encerrar jogo' }];
    },
    faz(G, a) {
      const C = this.cfg();
      if (a === 'modo') C.fala = !C.fala;
      if (a === 'vidas') C.vid = (C.vid % 3) + 1;
      if (a === 'comeca') { G.ids = embaralha(ligados().map(p => p.p)); if (G.ids.length < 2) return avisa('A bomba precisa de pelo menos duas pessoas.'); G.vid = Object.fromEntries(G.ids.map(i => [i, C.vid])); G.vmax = C.vid; this.rodada(G); }
      if (a === 'nao') this.devolve(G);
      if (a === 'encerra') this.termina(G);
    },
    rodada(G, quem) {
      const l = this.vivas(G); G.a = quem && l.includes(quem) ? quem : sorteia(l);
      Object.assign(G, pedido()); G.ult = null; G.con = []; G.vz++;
      fase('l', 3000); som.sobe();
    },
    passa(G, t) {
      const de = G.a, l = this.vivas(G), op = l.filter(i => i !== de && vivo(acha(i))), outros = op.length > 1 && G.ult ? op.filter(i => i !== G.ult.i) : op;
      G.ult = { i: de, t, q: G.q }; G.con = []; G.vz++;
      G.a = sorteia(outros.length ? outros : op.length ? op : l.filter(i => i !== de));
      Object.assign(G, pedido()); G.pas = Date.now();
      // quem acabou de receber tem pelo menos três segundos
      G.boom = Math.max(G.boom, Date.now() + 3000); som.passou();
    },
    devolve(G) {
      if (G.ph !== 'j' || !G.ult || !(G.vid[G.ult.i] > 0)) return;
      avisa(`Não valeu! A bomba voltou para ${nome(G.ult.i)}.`); G.a = G.ult.i; G.ult = null; G.con = []; G.vz++;
      Object.assign(G, pedido()); G.boom = Math.max(G.boom, Date.now() + 3500); som.ninguem();
    },
    tick(G) {
      if (G.ph === 'l' && resta(G) <= 0) {
        const n = this.vivas(G).length, a = n > 9 ? 9000 : 14000, b = n > 9 ? 13000 : 19000;
        G.ph = 'j'; G.end = 0; G.t0 = Date.now(); G.boom = Date.now() + a + Math.random() * b; G.tq = 0; som.larga(); return muda();
      }
      if (G.ph === 'j') {
        // o tique-taque acelera com o tempo de jogo, sem entregar a hora da explosão
        const s = Date.now() - G.t0, passo = s < 9000 ? 900 : s < 17000 ? 560 : s < 25000 ? 330 : 190;
        if (Date.now() - G.tq >= passo) { G.tq = Date.now(); som.tictac(G.tac = !G.tac); const b = $('bomba'); if (b) { b.style.setProperty('--p', `${passo}ms`); b.dataset.n = s < 9000 ? 0 : s < 17000 ? 1 : s < 25000 ? 2 : 3; } }
        if (Date.now() >= G.boom) this.explode(G);
      }
      if (G.ph === 'x' && resta(G) <= 0) { if (this.vivas(G).length < 2) this.termina(G); else this.rodada(G, G.a); muda(); }
    },
    explode(G) {
      G.vid[G.a]--; G.x = G.a; if (G.vid[G.a] <= 0) G.fora.push(G.a);
      fase('x', 4600); som.explode(); agita(6); muda();
      setTimeout(() => { if (eh(G, 'x')) fala(G.vid[G.x] > 0 ? `Bum! ${nome(G.x)} perdeu uma vida.` : `Bum! ${nome(G.x)} saiu do jogo.`); }, 900);
    },
    final(G) {
      if (!G.fora.length && !Object.values(G.vid).some(v => v < G.vmax)) return [];
      const v = this.vivas(G);
      return contam(G.ids).map(i => { const n = G.fora.indexOf(i), s = G.vid[i] || 0; return { i, k: s ? 1000 + s : n, v: s ? (v.length < 2 ? 'Sobreviveu!' : `${s} ${s === 1 ? 'vida' : 'vidas'}`) : 'Explodiu' }; });
    },
    termina(G) {
      const l = this.final(G).sort((a, b) => b.k - a.k), g = {};
      if (!l.length) { H.G = null; return; }
      l.forEach(x => { const n = l.filter(y => y.k > x.k).length; if ([1000, 600, 300][n]) g[x.i] = [1000, 600, 300][n]; });
      pontos('Bomba-relógio', g); abrePodio(G);
    },
    msg(G, p, m) {
      if (m.k !== G.k || G.ph !== 'j') return;
      if (m.t === 'bom' && p.p === G.a && m.v === G.vz) {
        const t = String(m.w || '').trim().slice(0, 24);
        if (this.cfg().fala) { this.passa(G, ''); return muda(); }
        const c = `${G.q}|${chaveStop(t)}`;
        if (G.l ? !valeStop(t, G.l) : chaveStop(t).length < 2) return;
        if (G.us.includes(c)) { G.rep = G.vz; return muda(); }
        G.us.push(c); this.passa(G, t); return muda();
      }
      // a família derruba uma resposta ruim: com até três pessoas basta uma, depois um terço dos outros
      if (m.t === 'con' && G.ult && m.v === G.vz && p.p !== G.ult.i && !G.con.includes(p.p)) {
        G.con.push(p.p);
        if (G.con.length >= Math.max(H.pl.filter(vivo).length > 3 ? 2 : 1, Math.ceil((H.pl.filter(vivo).length - 1) / 3))) this.devolve(G);
        muda();
      }
    },
    html(G) {
      if (G.ph === 'cfg') return `<div class="mcfg um"><section><h2>Regras</h2><div class="chips">${this.acts(G).filter(a => a.palco).map(a => `<button data-a="${a.id}">${ic(a.i)}${esc(a.l)}</button>`).join('')}</div><div class="mostrabomba">${BOMBA}</div></section>
        <section><h2>Como joga</h2><ol class="passos"><li>A bomba aparece no celular de alguém, com um pedido como “uma fruta com M”.</li><li>${this.cfg().fala ? 'Responda em voz alta e aperte para passar.' : 'Escreva a resposta e a bomba pula para outra pessoa.'}</li><li>Resposta repetida ou inventada não vale: a família contesta e a bomba volta.</li><li>Ela explode sem aviso. Quem perder todas as vidas sai do jogo.</li></ol></section></div>`;
      return `<div class="arena bmb" data-k="${G.k}">${roda(G.ids, `<div class="centro2"><p id="bq"></p><p id="bult" class="ult"></p></div><div id="bomba" class="abomba"><div>${BOMBA}</div></div>`)}</div>`;
    },
    depois(G) {
      const b = $('bomba');
      if (!b) return;
      for (const el of document.querySelectorAll('.roda .lugar')) {
        const i = el.dataset.p, v = G.vid[i] || 0;
        el.classList.toggle('vez', i === G.a && G.ph !== 'x'); el.classList.toggle('morto', !v); el.classList.toggle('bum', G.ph === 'x' && i === G.x);
        poe(el.querySelector('.extra'), v ? (G.vmax > 1 ? ic('vida').repeat(v) : '') : ic('caveira'));
      }
      const l = noLugar(G.a); if (l) { b.style.left = l.style.left; b.style.top = l.style.top; }
      b.classList.toggle('boom', G.ph === 'x');
      poe($('bq'), G.ph === 'x' ? `<b class="bum2">BUM!</b><span>${G.vid[G.x] > 0 ? `${esc(nome(G.x))} perdeu uma vida` : `${esc(nome(G.x))} saiu do jogo`}</span>` : G.ph === 'l' ? `<small>A bomba começa com</small><b>${esc(nome(G.a))}</b>` : `<small>${esc(nome(G.a))}, diga rápido:</small><b>${esc(G.q)}</b>${G.l ? `<em>com a letra <i>${G.l}</i></em>` : ''}`);
      poe($('bult'), G.ph === 'j' && G.ult ? `${esc(nome(G.ult.i))}: <b>${G.ult.t ? esc(G.ult.t) : 'passou!'}</b>` : '');
    },
    entra(G) { if (G.ph !== 'x') return; const q = noLugar(G.x)?.getBoundingClientRect(); if (q) estoura(q.x + q.width / 2, q.y + q.height / 2, 150); if (!calmo) $('palco').animate([0, 1, -1, 0.7, -0.6, 0.3, 0].map(v => ({ transform: `translate(${v * 1.6}em, ${-v * 0.9}em)` })), { duration: 600 }); },
    pub(G) {
      return { k: G.k, ph: G.ph, a: G.a, vz: G.vz, q: G.ph === 'j' ? G.q : '', l: G.l, fala: this.cfg().fala, ult: G.ult && { i: G.ult.i, t: G.ult.t, q: G.ult.q }, con: G.con, rep: G.rep === G.vz, vid: G.vid, x: G.ph === 'x' ? G.x : '' };
    },
    bot(G, p) {
      if (G.ph !== 'j' || G.a !== p.p || Date.now() - (G.pas || G.t0) < 1500 || Math.random() > 0.25) return;
      this.msg(G, p, { t: 'bom', k: G.k, v: G.vz, w: sorteia(ROBOS.filter(w => (!G.l || valeStop(w, G.l)) && !G.us.includes(`${G.q}|${chaveStop(w)}`))) || `${G.l}${id8()}` });
    },
    saiu(G) { if (H.pl.length < 2) { H.G = null; return; } if (G.ph === 'cfg') return; if (this.vivas(G).length < 2) this.termina(G); else if (!acha(G.a)) this.rodada(G); },
  };
  /** Um pedido: tema e, quando tem, uma letra que dá para responder. */
  const pedido = () => { const [q, l] = PEDIDOS[inedito('pedidos', PEDIDOS.length)[0]]; return { q, l: l ? sorteia([...l]) : '' }; };
  const BOMBA = `<svg viewBox="0 0 200 220" aria-hidden="true"><path class="pavio" d="M128 62c4-26 26-34 40-22" fill="none"/><g class="faisca"><path d="M170 14l6 16 16-4-10 14 12 12-17 0-4 17-10-14-15 8 5-16-14-9 17-4z"/></g><rect x="104" y="50" width="44" height="30" rx="8" transform="rotate(24 126 65)"/><circle cx="92" cy="130" r="78"/><path class="luz2" d="M44 116c4-26 22-42 46-46"/><g class="cara2"><circle cx="70" cy="130" r="9"/><circle cx="112" cy="130" r="9"/><path d="M68 160c12-12 32-12 44 0" fill="none"/><path d="M56 112l24 8M126 112l-24 8" fill="none"/></g></svg>`;

  // ---------- impostor: todos sabem a palavra, menos um
  const SECRETAS = BARALHOS.filter(b => ['Animais', 'Profissões', 'Objetos', 'Esportes e brincadeiras', 'Comidas', 'Lugares', 'Personagens'].includes(b.nome));
  const impostor = {
    novo() {
      const b = sorteia(SECRETAS), w = b.w[inedito('mim' + b.nome, b.w.length)[0]], ids = embaralha(ligados().map(p => p.p));
      return { m: 'impostor', k: id8(), ph: 'e', end: 0, w, te: b.e, tema: b.nome, ids, imp: sorteia(ids), viu: [], vz: 0, volta: ids.length < 5 ? 2 : 1, dic: {}, an: {}, op: embaralha([w, ...embaralha(b.w.filter(x => x !== w)).slice(0, 5)]), ch: null, gn: {} };
    },
    titulo: () => 'Impostor',
    info: G => ({ e: `${G.viu.length} de ${contam(G.ids).length} viram`, v: `${Object.keys(G.an).length} de ${contam(G.ids).length} votaram` }[G.ph] || ''),
    acts: G => (G.ph === 'e' ? [{ id: 'dicas', l: 'Começar as dicas', p: 1 }, volta(G)] : G.ph === 'd' ? [{ id: 'pula', l: 'Próxima pessoa', p: 1 }, { id: 'votar', l: 'Ir para a votação' }, { id: 'encerra', l: 'Encerrar jogo' }]
      : G.ph === 'v' ? [{ id: 'mostra', l: 'Encerrar votação', p: 1 }] : G.ph === 'f' ? [{ id: 'novo', l: 'Próxima rodada', p: 1 }, volta(G)] : []),
    faz(G, a) {
      if (a === 'dicas') this.dicas(G);
      if (a === 'pula') this.proxima(G);
      if (a === 'votar') this.votar(G);
      if (a === 'mostra') this.apura(G);
      if (a === 'novo') { if (ligados().length < 3) return avisa('O Impostor precisa de pelo menos três pessoas.'); H.G = this.novo(); som.larga(); }
      if (a === 'encerra') { if (Object.keys(H.prova).length) abrePodio(G); else H.G = null; }
    },
    fila: G => Array.from({ length: G.volta }).flatMap(() => G.ids),
    tempo: G => (G.ids.length > 10 ? 18000 : 25000),
    vez(G) { const f = this.fila(G); while (G.vz < f.length && !acha(f[G.vz])) G.vz++; if (G.vz >= f.length) return this.votar(G); G.a = f[G.vz]; G.dur = this.tempo(G); G.ph = 'd'; G.end = Date.now() + G.dur; som.sobe(); },
    dicas(G) { G.vz = 0; this.vez(G); },
    proxima(G) { G.vz++; this.vez(G); },
    votar(G) { G.a = ''; G.dur = 40000; fase('v', 40000); som.pergunta(); fala('Quem é o impostor? Votem no celular!'); },
    apura(G) {
      const c = {}; for (const x of Object.values(G.an)) c[x] = (c[x] || 0) + 1;
      const m = Math.max(0, ...Object.values(c)), l = Object.keys(c).filter(i => c[i] === m && acha(i));
      G.c = c; G.sus = l.length === 1 ? l[0] : ''; G.pego = G.sus === G.imp;
      fase('s', 3600); som.rufo(3);
    },
    tick(G) {
      if (!G.end || resta(G) > 0) return;
      if (G.ph === 'd') this.proxima(G);
      else if (G.ph === 'v') this.apura(G);
      else if (G.ph === 's') { fase('a', 5200); if (G.pego) { som.vitoria(); festa(); } else som.ninguem(); fala(!G.sus ? 'Votos divididos. O impostor escapou!' : G.pego ? `${nome(G.sus)} era o impostor!` : `${nome(G.sus)} é inocente!`); }
      else if (G.ph === 'a') { if (G.pego) { G.dur = 15000; fase('c', 15000); som.aposta(); } else this.fim(G); }
      else if (G.ph === 'c') this.fim(G);
      else return;
      muda();
    },
    /** Pego: quem votou certo ganha; se o impostor adivinhar a palavra, divide a festa. Escapou: ele leva tudo. */
    fim(G) {
      const certo = G.pego && G.ch != null && G.op[G.ch] === G.w, g = {};
      if (!G.pego) g[G.imp] = 1000;
      else { for (const [i, v] of Object.entries(G.an)) if (v === G.imp && i !== G.imp && acha(i)) g[i] = certo ? 300 : 500; if (certo) g[G.imp] = 600; }
      G.gn = g; G.adiv = certo; pontos('Impostor', g); G.ph = 'f'; G.end = 0; som[certo || !G.pego ? 'ninguem' : 'certo']();
    },
    msg(G, p, m) {
      if (m.k !== G.k || !G.ids.includes(p.p)) return;
      if (m.t === 'viu' && G.ph === 'e' && !G.viu.includes(p.p)) { G.viu.push(p.p); som.trava(); if (contam(G.ids).every(i => G.viu.includes(i) || !vivo(acha(i)))) this.dicas(G); return muda(); }
      if (m.t === 'dic' && G.ph === 'd' && p.p === G.a && m.v === G.vz) {
        const t = String(m.w || '').trim().slice(0, 18);
        if (p.p !== G.imp && t && acertou(t, G.w)) return;
        (G.dic[p.p] ??= []).push(t); som.trava(); this.proxima(G); return muda();
      }
      if (m.t === 'vot' && G.ph === 'v' && !G.an[p.p] && G.ids.includes(m.o) && m.o !== p.p) { G.an[p.p] = m.o; som.trava(); if (contam(G.ids).every(i => G.an[i] || !vivo(acha(i)))) G.end = Math.min(G.end, Date.now() + 600); return muda(); }
      if (m.t === 'chu' && G.ph === 'c' && p.p === G.imp && G.op[m.o] != null) { G.ch = m.o; this.fim(G); muda(); }
    },
    html(G) {
      const nm = i => esc(nome(i));
      if (G.ph === 's' || G.ph === 'a') {
        const p = acha(G.sus);
        return `<div class="julgado ${G.ph} ${G.ph === 'a' ? (G.pego ? 'pego' : 'livre2') : ''}">${p ? `<p class="tag2">A família acusou</p><div class="foco2">${medalha(p.e)}${G.ph === 'a' ? `<span class="carimbo">${G.pego ? 'Impostor!' : 'Inocente!'}</span>` : ''}</div><h2>${esc(p.n)}</h2>` : `<div class="foco2">${estouro(ic('impostor'))}</div><h2>Votos divididos!</h2>`}<p>${G.ph === 's' ? '…' : G.pego ? 'Mas ainda há uma última chance de escapar.' : 'O impostor continua à solta.'}</p></div>`;
      }
      if (G.ph === 'c') return `<div class="meio chute"><div class="duo">${medalha(acha(G.imp)?.e)}<h2>${nm(G.imp)}, qual era a palavra?</h2>${anel}</div><div class="ops duelo4 seis">${G.op.map((x, i) => `<div class="op o${i % 4}"><span>${esc(x)}</span></div>`).join('')}</div></div>`;
      if (G.ph === 'f') {
        const l = Object.entries(G.gn).filter(([i]) => acha(i)).sort((a, b) => b[1] - a[1]).slice(0, 8);
        return `<div class="meio fimimp"><p class="tag">${ic(G.te)} A palavra era</p><h2 class="era">${esc(G.w)}</h2><div class="quemera">${medalha(acha(G.imp)?.e)}<p>${G.pego ? (G.adiv ? `<b>${nm(G.imp)}</b> foi pego, mas adivinhou a palavra!` : `<b>${nm(G.imp)}</b> era o impostor e foi pego!`) : `<b>${nm(G.imp)}</b> era o impostor e enganou a família!`}</p></div><div class="ganhos2">${l.map(([i, v]) => `<span>${medalha(acha(i).e)}${nm(i)} <b>+${fmt(v)}</b></span>`).join('') || '<span>Ninguém votou certo.</span>'}</div></div>`;
      }
      return `<div class="arena imp" data-k="${G.k}">${roda(G.ids, `<div class="centro2"><p id="iq"></p>${G.ph === 'e' ? '' : anel}</div>`)}</div>`;
    },
    depois(G) {
      const q = $('iq');
      if (!q) return;
      for (const el of document.querySelectorAll('.roda .lugar')) {
        const i = el.dataset.p; el.classList.toggle('vez', G.ph === 'd' && i === G.a); el.classList.toggle('apagado', G.ph === 'e' && !G.viu.includes(i)); el.classList.toggle('votou', G.ph === 'v' && !!G.an[i]);
        poe(el.querySelector('.extra'), G.ph === 'e' ? '' : (G.dic[i] || []).filter(Boolean).map(t => `<q>${esc(t)}</q>`).join('') || (G.dic[i] ? ic('fala') : ''));
      }
      poe(q, G.ph === 'e' ? `<small>Vejam a palavra secreta no celular</small><b>Tema: ${esc(G.tema)}</b><span>Uma pessoa recebeu só o aviso: “você é o impostor”.</span>` : G.ph === 'd' ? `<small>Dê uma dica com uma palavra só</small><b>${esc(nome(G.a))}</b>` : '<small>Votem no celular</small><b>Quem é o impostor?</b>');
    },
    pub(G) {
      const r = { k: G.k, ph: G.ph, ids: G.ids, te: G.te, tema: G.tema, viu: G.viu, a: G.a, vz: G.vz, dur: G.dur, dic: G.dic, dn: Object.keys(G.an), an: 'saf'.includes(G.ph) ? G.an : {} };
      if ('edvc'.includes(G.ph)) r.sg = Object.fromEntries(contam(G.ids).map(i => [i, cifra(i === G.imp ? '!'.padEnd(G.w.length) : G.w, (acha(i).s || '') + G.k)]));
      if (G.ph === 'c') r.op = G.op;
      if ('sacf'.includes(G.ph)) r.sus = G.sus;
      if ('acf'.includes(G.ph)) { r.pego = G.pego; if (G.pego || G.ph === 'f') r.imp = G.imp; }
      if (G.ph === 'f') Object.assign(r, { w: G.w, gn: G.gn, adiv: G.adiv });
      return r;
    },
    bot(G, p) {
      if (Math.random() > 0.12) return;
      if (G.ph === 'e') this.msg(G, p, { t: 'viu', k: G.k });
      if (G.ph === 'd' && G.a === p.p) this.msg(G, p, { t: 'dic', k: G.k, v: G.vz, w: sorteia(['Grande', 'Verão', 'Barulho', 'Família', 'Redondo', 'Criança', 'Rápido', 'Domingo']) });
      if (G.ph === 'v') this.msg(G, p, { t: 'vot', k: G.k, o: sorteia(G.ids.filter(i => i !== p.p)) });
      if (G.ph === 'c' && p.p === G.imp) this.msg(G, p, { t: 'chu', k: G.k, o: Math.floor(Math.random() * 6) });
    },
    saiu(G) { if (H.pl.length < 3) H.G = null; else if (G.ph === 'f') return; else if (!acha(G.imp)) { avisa('O impostor saiu. Começando outra rodada.'); H.G = this.novo(); } else if (G.ph === 'd' && !acha(G.a)) this.vez(G); },
  };

  return { corrida, torta, bomba, cabo, impostor };
}
