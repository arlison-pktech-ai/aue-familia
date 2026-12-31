import './estilo.css';
import './celular.css';
import './celular-novos.css';
import { celular as abreRede } from './rede.js';
import {
  $, esc, fmt, fmtAno, novoId, guarda, carrega, poe, publico, AVATARES, REACOES, LETRAS, relogio, falta, emCasas, sorteia,
  cartela, faltam, VALE, pedra, cabecaBingo, LOT_N, LOT_MAX, surpresinha, CORES, quadro, decifra, TIMES, ic, medalha, estouro, corDoPalco, marca, letreiro, NOME, APOSTAS, valorAposta, sinal, valeStop,
} from './comum.js';
import { pintaPalco, enfeita, conta } from './cena.js';
import { estoura, festa, paraFesta } from './festa.js';
import { criaTelasNovas } from './celular-novos.js';

const URLP = new URLSearchParams(location.search);
// ?eu=2 separa jogadores em abas do mesmo navegador, só para testes
const CHAVE = 'aue-celular' + (URLP.get('eu') || '');
const P = carrega(CHAVE, { id: '', n: '', e: '', sala: '', marcas: null, bilhete: null, stop: null });
P.id ||= novoId();
if (!AVATARES.includes(P.e)) P.e = sorteia(AVATARES);
const salva = () => guarda(CHAVE, P);
salva();
const EU = publico(P.id);
const limpa = s => String(s || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
const sala = limpa(URLP.get('s'));

let S = null, fim = 0, rede, pedindo = 0, falhou = false, sumida = false, ultimo = 0, resp = {};
const eu = () => S?.pl.find(p => p.i === EU);
const nome = i => S.pl.find(p => p.i === i)?.n || '';
const lugar = () => 1 + S.pl.filter(p => p.x > eu().x).length;
const vibra = p => { try { navigator.vibrate?.(p); } catch { /* sem vibração */ } };
const aviso = t => { const m = $('msg'); if (m) m.textContent = t; };

// ---------- entrada
const abertura = () => `<section class="capa"><h1>${letreiro()}</h1><p class="sub">O show de jogos da família</p></section>
  <form class="cartao" id="fs"><h2>Entrar numa sala</h2><label>Código que está no telão<input id="cod" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" class="cod" placeholder="ABCD"></label><button>Entrar</button></form>
  <div class="cartao"><h2>Vai mostrar na TV?</h2><p>Abra o telão no computador ligado à TV ou ao projetor. A família entra pelo QR code.</p><a class="botao leve" href="/telao">Abrir o telão</a></div>`;
const capa = () => `<h1>${S ? letreiro(S.festa) : ''}</h1><p class="sub">sala<b>${sala}</b></p>`;
// o botão vem logo abaixo do nome, antes dos personagens: com o teclado aberto, os dois ficam à vista
const ficha = () => `<section class="capa deitada" id="capa"></section>
  <form class="cartao" id="fn"><div class="quem-sou"><div id="meuav">${medalha(P.e)}</div><label>Seu nome<input id="nome" maxlength="16" autocomplete="off" autocapitalize="words" enterkeyhint="go" value="${esc(P.n)}"></label></div><button>Entrar no jogo</button><div id="outro"></div><fieldset><legend>Escolha seu personagem</legend><div class="avs">${AVATARES.map(a => `<button type="button" data-av="${a}" aria-label="${a}" aria-pressed="${a === P.e}">${medalha(a)}</button>`).join('')}</div></fieldset></form>`;
const outro = () => (falhou ? '<p>Não deu para entrar. Toque no botão de novo.</p>' : sumida && !S ? `<p>Não encontrei a sala ${sala}. Confira o código e se o telão está aberto.</p><a class="botao leve" href="/">Digitar outro código</a>` : '');
const espera = (t, extra = '', icone = '') => `<div class="centro">${icone ? estouro(ic(icone)) : ''}<h2>${esc(t)}</h2>${extra}</div>`;
const pontinhos = '<div class="pontinhos" aria-hidden="true"><i></i><i></i><i></i></div>';

// ---------- telas de cada jogo. Só "html" recria a página; "depois" atualiza o que muda sem perder o que a pessoa digitou.
const placar = () => `<ol class="rk">${[...S.pl].sort((a, b) => b.x - a.x).map(p => `<li class="${p.i === EU ? 'eu' : ''}">${medalha(p.e)}<span class="nm">${esc(p.n)}</span><b>${fmt(p.x)}</b></li>`).join('')}</ol>`;
const pincel = () => `<canvas id="cv" aria-label="Quadro para desenhar"></canvas><div class="cores">${CORES.map((c, i) => `<button data-c="${c[1]}" style="--c:${c[1]}" aria-label="${c[0]}" aria-pressed="${i === 0}">${i === 7 ? ic('borracha') : ''}</button>`).join('')}</div><div class="linha"><button class="leve" data-u="u">Desfazer</button><button class="leve" data-u="l">Limpar</button></div>`;
const nova = k => { if (resp.k !== k) resp = { k }; };
const telas = {
  espera: { html: () => `<div class="cartao"><div class="oi">${medalha(eu().e)}<div><h2>Oi, ${esc(eu().n)}!</h2><p>${eu().x ? `${lugar()}º lugar, com ${fmt(eu().x)} pontos` : 'Você está no jogo. Fique de olho no telão.'}</p></div></div>${placar()}</div>` },

  quiz: {
    html(g) {
      if (S.pausa) return espera('Jogo pausado', '<p>Já vai voltar!</p>', 'pausa');
      if (g.ph === 'c') return espera(g.tema, '<p>Prepare o dedo!</p>', g.e);
      if (g.ph === 'd') return `<div class="centro">${estouro('<b class="maior">2x</b>')}<h2>Esta vale em dobro!</h2></div>`;
      if (g.ph === 'r') return this.ranking(g);
      nova(g.k);
      if (g.ph === 'b') {
        const t = g.tot[EU] || 0, foi = resp.ap != null || g.dn.includes(EU);
        return `<div class="cartao"><p class="fio"><span>Rodada final</span><span>Você tem ${fmt(t)}</span></p><div class="trilho"><i id="bar"></i></div><h2>Quanto você aposta na última pergunta?</h2><p>${t < 500 ? 'Você joga com 500 emprestados: se acertar, ganha; se errar, não fica devendo.' : 'Se acertar, ganha o que apostou. Se errar, perde.'}</p>
          <div class="apostas">${APOSTAS.map((n, i) => `<button data-ap="${i}" class="${resp.ap === i ? 'on' : ''}" ${foi ? 'disabled' : ''}><b>${fmt(valorAposta(t, i))}</b>${n}</button>`).join('')}</div><p class="msg" aria-live="polite">${foi ? 'Aposta feita! A pergunta já vem.' : ''}</p></div>`;
      }
      const selos = `<p class="fio"><span>Pergunta ${g.i + 1} de ${g.n}</span>${g.x2 ? `<span class="x2">${ic('raio')}Vale 2x</span>` : ''}${g.ap ? `<span class="x2">${ic('aposta')}Valendo a aposta</span>` : ''}</p>`;
      const titulo = `<h2 class="${g.t.length > 85 ? 'g' : ''}">${esc(g.t)}</h2>`;
      if (g.ph === 'p') return `<div class="centro">${selos}${titulo}${pontinhos}<p>${g.vf ? 'Verdadeiro ou falso?' : 'As respostas já vêm!'}</p></div>`;
      const m = resp.o ?? g.dn[EU], foi = m != null, fora = g.meia[EU] || [], cor = !g.vf && !foi && !g.cor.includes(EU);
      if (g.ph === 'a') return this.acerto(g, m);
      const letra = i => (g.vf ? ic(i ? 'errado' : 'certo') : LETRAS[i]);
      if (foi) return `<div class="centro travada"><span class="av-eu">${medalha(eu().e).replace('av ', 'av eu ')}</span><h2>${g.ph === 's' ? 'E a resposta é…' : 'Resposta travada!'}</h2><div class="op ${g.vf ? 'f' : 'o'}${m}"><b>${letra(m)}</b><span>${esc(g.o[m])}</span></div>${g.ph === 's' ? pontinhos : '<p>Agora é torcer. Olhe o telão!</p>'}</div>`;
      if (g.ph === 's') return espera('O tempo acabou!', '<p>Você não respondeu a tempo.</p>', 'relogio');
      return `<div class="perg">${selos}<div class="trilho"><i id="bar"></i></div>${titulo}
        <div class="ops ${g.vf ? 'vf' : ''}">${g.o.map((x, i) => `<button class="op ${g.vf ? 'f' : 'o'}${i} ${fora.includes(i) ? 'fora' : ''}" data-o="${i}" ${fora.includes(i) ? 'disabled' : ''}><b>${letra(i)}</b><span>${esc(x)}</span></button>`).join('')}</div>
        ${cor ? `<button class="leve coringa" data-meia="1" ${resp.meia ? 'disabled' : ''}>${ic('coringa')}Coringa: tirar duas erradas</button>` : ''}</div>`;
    },
    /** Tela cheia de acerto ou erro. */
    acerto(g, m) {
      const v = g.gn[EU] || 0, bom = m === g.c, certa = `<p class="certa"><small>Resposta certa</small>${esc(g.o[g.c])}</p>`;
      const extra = g.ap ? `<p>${v ? `Você ${v > 0 ? 'ganhou' : 'perdeu'} a aposta` : 'Seus pontos não mudaram.'}</p>` : g.seg[EU] > 1 ? `<p class="faz">${ic('fogo')} ${g.seg[EU]} seguidas!</p>` : '';
      return `<div class="centro result ${bom ? 'boa' : 'ruim'}">${estouro(ic(bom ? 'certo' : m == null ? 'relogio' : 'errado'), bom ? 'verde' : 'verm')}<h2>${bom ? 'Acertou!' : m == null ? 'Acabou o tempo!' : 'Errou!'}</h2>${v ? `<b class="ganho">${sinal(v)}</b>` : ''}${extra}${bom ? '' : certa}</div>`;
    },
    ranking(g) {
      const t = i => g.tot[i] || 0, pos = 1 + g.ord.filter(i => t(i) > t(EU)).length, d = g.ant.indexOf(EU) - g.ord.indexOf(EU), acima = g.ord.filter(i => t(i) > t(EU)).at(-1);
      const l = g.ord.map(i => S.pl.find(p => p.i === i)).filter(Boolean);
      return `<div class="centro">${t(EU) ? estouro(`<b class="maior">${pos}º</b>`) : ''}<h2>${!t(EU) ? 'Você ainda não pontuou' : pos === 1 ? 'Você está na frente!' : pos < 4 ? 'Você está no pódio!' : 'Dá para subir!'}</h2>${acima ? `<p>${fmt(t(acima) - t(EU))} pontos atrás de ${esc(nome(acima))}</p>` : ''}${g.i && d ? `<p class="faz">${d > 0 ? `Subiu ${d} ${d > 1 ? 'posições' : 'posição'}!` : `Caiu ${-d} ${d < -1 ? 'posições' : 'posição'}.`}</p>` : ''}<ol class="rk">${l.map(p => `<li class="${p.i === EU ? 'eu' : ''}">${medalha(p.e)}<span class="nm">${esc(p.n)}</span><b>${fmt(t(p.i))}</b></li>`).join('')}</ol></div>`;
    },
    muda(g, a) { if (g.ph === 'a' && a?.ph !== 'a') vibra(g.gn[EU] > 0 ? [60, 40, 60] : 200); if (g.ph === 'a' && a?.ph !== 'a' && (resp.o ?? g.dn[EU]) === g.c) estoura(innerWidth / 2, innerHeight * 0.32, 80); if (g.ph === 'q' && a?.ph !== 'q') vibra(40); if ((g.ph === 'd' || g.ph === 'b') && a?.ph !== g.ph) vibra([40, 40, 40, 40, 120]); },
    clica(g, d) {
      if (g.ph === 'b' && d.ap && resp.ap == null) { resp.ap = +d.ap; vibra(20); rede.envia({ t: 'apo', id: P.id, k: g.k, v: resp.ap }); return pinta(); }
      if (g.ph !== 'q') return;
      if (d.meia && !resp.meia) { resp.meia = 1; vibra(20); rede.envia({ t: 'meia', id: P.id, k: g.k }); return pinta(); }
      if (d.o == null || resp.o != null) return;
      resp.o = +d.o; vibra(20); rede.envia({ t: 'ans', id: P.id, k: g.k, o: resp.o }); pinta();
    },
  },

  bingo: {
    html(g) {
      const n = eu().sd * 1000 + g.k;
      if (P.marcas?.c !== n) { P.marcas = { c: n, m: [] }; salva(); }
      const m = P.marcas.m, at = g.n.at(-1);
      return `<div class="cartao bingo"><p class="fio">Vale ${VALE[g.vale]}${g.brinde ? ` · prêmio: ${esc(g.brinde)}` : ''}</p>
        <div class="saiu"><div class="bola ${at ? 'c' + Math.floor((at - 1) / 15) : ''}">${pedra(at)}</div><p>${g.n.length ? `Antes: ${g.n.slice(-5, -1).reverse().join(', ') || '–'}` : 'Cartela pronta. Boa sorte!'}</p></div>
        <div class="cartela">${cabecaBingo}${cartela(n).map(x => (x ? `<button data-n="${x}" class="${m.includes(x) ? 'on' : ''} ${x === this.toque ? 'pop' : ''}" aria-pressed="${m.includes(x)}">${x}</button>` : `<span class="on">${ic('estrela')}</span>`)).join('')}</div>
        <button class="grita ${!faltam(cartela(n), m, g.vale) && !g.w.includes(EU) && !g.fim ? 'ja' : ''}" data-g="1" ${g.w.includes(EU) || g.fim ? 'disabled' : ''}>BINGO!</button><p class="msg" id="msg" aria-live="polite"></p></div>`;
    },
    depois(g) { aviso(g.cl || (g.n.length ? 'Toque nos números que saíram.' : '')); },
    clica(g, d) {
      if (d.n) { const m = P.marcas.m, n = +d.n; P.marcas.m = m.includes(n) ? m.filter(x => x !== n) : [...m, n]; this.toque = m.includes(n) ? 0 : n; salva(); vibra(15); pinta(); this.toque = 0; }
      if (d.g) {
        const c = cartela(eu().sd * 1000 + g.k), f = faltam(c, P.marcas.m, g.vale);
        if (f) return aviso(`Na sua cartela ${f === 1 ? 'ainda falta marcar 1 número' : `ainda faltam ${f} números`}.`);
        aviso('Conferindo…'); rede.envia({ t: 'bingo', id: P.id, k: g.k });
      }
    },
  },

  desenho: {
    html(g) {
      if (g.a !== EU) {
        if (g.ph === 'w') return espera(`${nome(g.a)} vai desenhar`, `<p>Prepare-se para adivinhar!</p>${pontinhos}`, 'desenho');
        if (g.ph === 'f') return espera(g.ms, '', 'desenho');
        return `<div class="cartao"><h2>O que ${esc(nome(g.a))} está desenhando?</h2><b id="tm" class="cont"></b><form id="fg"><input id="gue" maxlength="40" autocomplete="off" aria-label="Seu palpite" placeholder="Seu palpite"><button>Enviar palpite</button></form><p class="msg" id="msg" aria-live="polite"></p></div>`;
      }
      if (g.ph === 'w') return `<div class="cartao"><h2>Sua vez! Escolha o que desenhar</h2><p>Só você está vendo. O tempo começa quando você tocar.</p><div class="esc">${g.op.map(w => `<button data-w="${esc(w)}">${esc(w)}</button>`).join('')}</div></div>`;
      if (g.ph === 'f') return espera(g.ms, '', 'desenho');
      return `<div class="cartao des"><p class="fio"><b>${esc(resp.w || 'Desenhe!')}</b><b id="tm"></b></p>${pincel()}</div>`;
    },
    muda(g, a) { if (g.k !== a?.k) { if (resp.k !== g.k) { resp = { k: g.k }; tr = []; cor = CORES[0][1]; } if (g.a === EU) vibra([80, 50, 80]); } },
    depois(g) {
      const cv = $('cv');
      if (cv && !cv._ok) prepara(cv);
      const u = g.gs.filter(x => x.i === EU).at(-1);
      if (g.a !== EU && g.ph === 'r') aviso(u ? `“${u.g}” não é. Tente de novo!` : '');
    },
    clica(g, d, b) {
      if (d.w && !resp.w) { resp.w = d.w; rede.envia({ t: 'word', id: P.id, k: g.k, w: d.w }); $('app').querySelectorAll('.esc button').forEach(x => { x.disabled = true; }); }
      if (d.c) { cor = d.c; for (const x of b.parentNode.children) x.setAttribute('aria-pressed', x === b); }
      if (d.u) { if (d.u === 'u') tr.pop(); else tr = []; buf.push({ a: d.u }); pn.pinta(); }
    },
  },

  mimica: {
    html(g) {
      const meu = g.times.findIndex(t => t.g.includes(EU)), T = i => `Time ${TIMES[i]}`, d = g.tipo === 'd';
      const pl = `<div class="faixa">${g.times.map((t, i) => `<div class="t${i} ${i === meu ? 'vez' : ''}"><span>${TIMES[i]}</span><b>${t.pt}</b></div>`).join('')}</div>`;
      if (g.ph === 'cfg') return `<div class="centro"><h2>Você está no ${T(meu)}</h2><div class="colegas t${meu}">${(g.times[meu]?.g || []).map(i => `<p>${esc(nome(i))}</p>`).join('')}</div><p>O jogo já vai começar.</p></div>`;
      if (g.ph === 'f') return espera(g.w, `<p class="faz">${g.ok ? `${T(g.t)} acertou!` : 'Não deu tempo!'}</p>${pl}`, g.ok ? 'certo' : 'relogio');
      if (g.a !== EU) {
        const p = esc(nome(g.a)), faz = d ? 'desenhar' : 'fazer mímica';
        if (g.t === meu) return espera(g.ph === 'v' ? `${nome(g.a)} vai ${faz} para o seu time` : 'Adivinhe em voz alta!', `${g.ph === 'v' ? `<p>Prepare-se para adivinhar!</p>${pontinhos}` : `<p>${p} está na vez.</p><p class="faz">${ic(g.te)} ${esc(g.tema)}</p><b id="tm" class="gigante"></b>`}${pl}`);
        return espera(`Vez do ${T(g.t)}`, `<p>${p} vai ${faz}. Agora só o time dessa pessoa pode adivinhar.</p>${g.ph === 'r' ? '<b id="tm" class="gigante"></b>' : ''}${pl}`);
      }
      if (g.ph === 'v') return espera('É a sua vez!', `<p class="faz">${d ? 'Desenho' : 'Mímica'}</p><p>Vá para a frente. A palavra aparece aqui, só para você, quando o organizador der o OK.</p>`, d ? 'desenho' : 'mimica');
      const w = g.sg ? decifra(g.sg, P.id + g.k + (g.trocou ? 1 : 0)) : '…';
      return `<div class="cartao ${d ? 'des' : ''}"><p class="fio"><span>${ic(g.te)} ${esc(g.tema)}</span><b id="tm"></b></p><h2 class="segredo">${esc(w)}</h2>${d ? pincel() : '<p>Só gestos: não vale falar nem fazer som.</p>'}<button data-mim="ok" class="grita">Acertaram!</button>${g.trocou ? '' : '<button class="leve" data-mim="troca">Trocar palavra (só uma vez)</button>'}</div>`;
    },
    muda(g, a) { telas.desenho.muda(g, a); if (g.ph === 'r' && a?.ph === 'v' && g.a === EU) vibra([60, 40, 120]); },
    depois(g) { const cv = $('cv'); if (cv && !cv._ok) prepara(cv); },
    clica(g, d, b) { if (d.mim) { vibra(20); b.disabled = true; rede.envia({ t: 'mim', id: P.id, k: g.k, a: d.mim }); } else telas.desenho.clica(g, d, b); },
  },

  stop: {
    html(g) {
      if (g.ph === 'cfg') return espera('Stop!', `<p>Nesta partida valem:</p><p class="faz">${g.ct.map(esc).join('<br>')}</p><p>O jogo já vai começar.</p>`, 'stop');
      if (g.ph === 'l') return espera('Sorteando a letra…', '<p>Prepare os dedos!</p>', 'stop');
      if (g.ph === 'f') return espera('STOP!', `<p>${g.quem === EU ? 'Você terminou primeiro!' : g.quem ? `${esc(nome(g.quem))} terminou primeiro.` : 'Acabou o tempo.'}</p>`, 'stop');
      if (g.ph === 'r') return telas.quiz.ranking(g);
      if (g.ph === 'w') return `<form class="cartao stf" id="fst"><p class="fio"><span>Tudo com a letra</span><b id="tm"></b></p><b class="letra">${g.l}</b><div class="trilho"><i id="bar"></i></div>
        ${g.ct.map(([n, e], i) => `<label><span>${ic(e)} ${esc(n)}</span><input data-st="${i}" maxlength="30" autocomplete="off" autocapitalize="sentences" spellcheck="false" enterkeyhint="${i < g.ct.length - 1 ? 'next' : 'done'}"></label>`).join('')}
        <button type="button" class="grita" data-stop="1">STOP!</button><p class="msg" id="msg" aria-live="polite"></p></form>`;
      const [n, e] = g.ct[g.ci], dono = S.ctl === EU;
      return `<div class="cartao"><p class="fio"><span>Categoria ${g.ci + 1} de ${g.ct.length}</span><span>Letra ${g.l}</span></p><h2>${ic(e)} ${esc(n)}</h2><p>${dono ? 'Você organiza: toque para aceitar ou anular uma resposta.' : 'Alguma resposta não vale? Conteste.'}</p>
        <ul class="julga">${g.gr.map(x => { const meu = x.q.includes(EU), v = x.votos.includes(EU); return `<li class="${x.vale ? '' : 'nao'}"><div><b>${esc(x.t)}</b><small>${x.q.map(i => esc(nome(i))).join(', ')}</small></div><em>${x.vale ? '+' + x.pts : 'não vale'}</em>${dono || !meu ? `<button class="${v ? '' : 'leve'}" data-con="${esc(x.c)}">${dono ? (x.vale ? 'Anular' : 'Aceitar') : v ? 'Contestada' : 'Contestar'}</button>` : ''}</li>`; }).join('') || '<li>Ninguém respondeu esta.</li>'}</ul></div>`;
    },
    guarda(g) { if (P.stop?.k !== g.k) { P.stop = { k: g.k, r: g.ct.map(() => '') }; salva(); } return P.stop.r; },
    manda(g, t = 'sto') { clearTimeout(this.pe); rede.envia({ t, id: P.id, k: g.k, r: P.stop.r }); },
    muda(g, a) {
      if (a?.ph === 'w' && g.k === a.k && g.ph !== 'w' && P.stop?.k === g.k) this.manda(g);
      if (g.ph === 'w' && a?.ph !== 'w') vibra([60, 40, 60]);
      if (g.ph === 'f' && a?.ph !== 'f') vibra(400);
    },
    depois(g) {
      const f = $('fst');
      if (!f || f._k === g.k) return;
      f._k = g.k;
      // guarda cada letra digitada: se o celular recarregar, nada se perde
      const r = this.guarda(g);
      for (const c of f.querySelectorAll('[data-st]')) {
        c.value = r[c.dataset.st];
        c.oninput = () => { r[c.dataset.st] = c.value; salva(); clearTimeout(this.pe); this.pe = setTimeout(() => S.g?.k === g.k && S.g.ph === 'w' && this.manda(g), 1200); };
      }
    },
    proximo() { const l = [...document.querySelectorAll('[data-st]')], i = l.indexOf(document.activeElement); (l.slice(i + 1).find(x => !x.value) || document.activeElement).focus(); if (i === l.length - 1) document.activeElement.blur(); },
    clica(g, d) {
      if (d.stop) {
        const falta = g.ct.findIndex((_, i) => !valeStop(P.stop.r[i], g.l));
        if (falta < 0) { vibra(100); aviso('Enviando…'); return this.manda(g, 'stop'); }
        aviso(`${g.ct[falta][0]}: ${P.stop.r[falta].trim() ? `precisa começar com ${g.l}` : 'falta preencher'}.`);
        document.querySelector(`[data-st="${falta}"]`).focus();
      }
      if (d.con) { vibra(20); rede.envia({ t: 'con', id: P.id, k: g.k, ci: g.ci, c: d.con }); }
    },
  },

  loteria: {
    html(g) {
      if (P.bilhete?.k !== g.k) { P.bilhete = { k: g.k, n: [], ok: false }; salva(); }
      const T = P.bilhete, foi = g.dn.includes(EU), h = T.n.filter(n => g.n.includes(n)).length, ac = `${h} ${h === 1 ? 'acerto' : 'acertos'}`;
      const nums = `<div class="nb">${T.n.map(n => `<i class="${g.n.includes(n) ? 'on' : ''}">${n}</i>`).join('')}</div>`;
      if (g.ph === 'e') {
        return T.ok ? `<div class="centro">${estouro(ic('aposta'))}<h2>Aposta feita. Boa sorte!</h2>${nums}<button class="leve" data-l="muda">Mudar números</button></div>`
          : `<div class="cartao"><h2>Escolha ${LOT_N} números</h2><p>Você marcou ${T.n.length}.${g.brinde ? ` Prêmio: ${esc(g.brinde)}.` : ''}</p><div class="volante">${Array.from({ length: LOT_MAX }, (_, i) => `<button data-n="${i + 1}" class="${T.n.includes(i + 1) ? 'on' : ''}" aria-pressed="${T.n.includes(i + 1)}">${i + 1}</button>`).join('')}</div><button data-l="manda" ${T.n.length === LOT_N ? '' : 'disabled'}>Apostar</button><button class="leve" data-l="sorte">Surpresinha</button></div>`;
      }
      if (!foi) return espera('O sorteio começou sem a sua aposta', '<p>Entre na próxima!</p>', 'loteria');
      if (g.ph === 's') return espera(`Você tem ${ac}`, nums + `<p>Saíram: ${g.n.join(', ') || '…'}</p>`, 'loteria');
      return espera(g.w.includes(EU) ? `Você ganhou! +2.000${g.brinde ? ` e ${g.brinde}` : ''}` : `Você fez ${ac}. Não foi desta vez.`, nums, g.w.includes(EU) ? 'trofeu' : 'loteria');
    },
    muda(g, a) { if (g.ph === 'f' && a?.ph === 's' && g.w.includes(EU)) vibra([100, 50, 100, 50, 200]); },
    clica(g, d) {
      const T = P.bilhete;
      if (d.n && !T.ok) { const n = +d.n; T.n = T.n.includes(n) ? T.n.filter(x => x !== n) : T.n.length < LOT_N ? [...T.n, n].sort((a, b) => a - b) : T.n; }
      if (d.l === 'sorte') T.n = surpresinha();
      if (d.l === 'muda') T.ok = false;
      if (d.l === 'manda') { T.ok = true; rede.envia({ t: 'lot', id: P.id, k: g.k, n: T.n }); }
      salva(); pinta();
    },
  },

  quem: {
    html(g) {
      nova(g.k);
      const v = resp.v, foi = v || g.dn.includes(EU);
      if (g.ph === 'a') { const n = g.w.map(nome).filter(Boolean).join(' e '); return espera(n ? `A família escolheu: ${n}!` : 'Votos divididos, ninguém pontuou.', g.gn.includes(EU) ? '<b class="gigante" style="font-size:68px">+500</b><p>Você votou com a maioria!</p>' : '', 'quem'); }
      return `<div class="cartao"><h2>${esc(g.t)}</h2><p>${foi ? 'Voto enviado! Olhe o telão.' : 'Vote em quem a maioria vai votar.'}</p><div class="gente2">${S.pl.map(p => `<button data-v="${p.i}" class="${v === p.i ? 'on' : ''}" ${foi ? 'disabled' : ''}>${medalha(p.e)}${esc(p.n)}</button>`).join('')}</div></div>`;
    },
    clica(g, d) { if (!d.v || resp.v) return; resp.v = d.v; vibra(20); rede.envia({ t: 'vot', id: P.id, k: g.k, o: d.v }); pinta(); },
  },

  mosca: {
    html(g) {
      nova(g.k);
      if (g.ph === 'a') return espera(`A resposta é ${fmtAno(g.v)}`, `<p class="faz">${g.an[EU] != null ? `Seu chute: ${fmtAno(g.an[EU])}` : 'Você não chutou.'}</p>${g.gn[EU] ? `${g.an[EU] === g.v ? '<p>Na mosca!</p>' : ''}<b class="gigante" style="font-size:68px">+${fmt(g.gn[EU])}</b>` : ''}`, 'mosca');
      return `<div class="cartao"><h2>${esc(g.t)}</h2><b id="tm" class="cont"></b><form id="fm"><input id="num" inputmode="numeric" pattern="[0-9.]*" maxlength="10" autocomplete="off" aria-label="Seu chute" placeholder="Só o número" class="cod"><button>Mandar chute</button></form><p class="msg" id="msg" aria-live="polite"></p></div>`;
    },
    depois(g) { if (g.ph === 'q') aviso(resp.n != null ? `Seu chute: ${fmtAno(resp.n)}. Dá para trocar até o tempo acabar.` : ''); },
  },

  podio: {
    html(g) {
      if (!g.feito) return espera('Olhe o telão!', '<p>O pódio vai aparecer.</p>', 'podio');
      const x = g.l.find(y => y.i === EU || y.g?.includes(EU)), time = x?.g ? `<p>Time ${TIMES[x.t]}</p>` : '';
      const geral = g.de && eu().x ? `<p>No ranking geral, você está em ${lugar()}º, com ${fmt(eu().x)} pontos.</p>` : '';
      if (!x) return espera('Valeu por jogar!', geral, 'palmas');
      return espera(x.pos === 1 ? 'Vitória!' : x.pos < 4 ? 'Você está no pódio!' : 'Valeu por jogar!', `<b class="gigante">${x.pos}º lugar</b>${time}<p class="faz">${esc(x.v)}</p>${geral}`, x.pos === 1 ? 'coroa' : x.pos < 4 ? 'trofeu' : 'palmas');
    },
    muda(g, a) { if (g.feito && a && !a.feito && g.l.some(x => x.pos === 1 && (x.i === EU || x.g?.includes(EU)))) { vibra([100, 50, 100, 50, 300]); festa(); } },
  },
  virada: { html: g => espera(g.foi ? `Feliz Ano Novo, ${S.festa || 'família'}!` : `Falta pouco para ${g.ano}`, `<b id="vt" class="gigante">${g.foi ? g.ano : ''}</b>`), muda(g, a) { if (g.foi && a && !a.foi) { vibra([200, 100, 200, 100, 400]); festa(true); } } },
};

const novas = criaTelasNovas({ P, EU, eu, estado: () => S, nome, espera, pontinhos, vibra, salva, manda: m => rede.manda(m), envia: m => rede.envia(m), pinta: () => pinta(), aviso, fimEm: () => fim });
Object.assign(telas, novas.telas);

// ---------- quadro de desenho
let tr = [], cor = CORES[0][1], buf = [], pn;
function prepara(cv) {
  cv._ok = 1; pn = quadro(cv, () => tr);
  let t = null;
  const em = e => { const b = cv.getBoundingClientRect(); return [+((e.clientX - b.left) / b.width).toFixed(3), +((e.clientY - b.top) / b.height).toFixed(3)]; };
  cv.onpointerdown = e => { e.preventDefault(); cv.setPointerCapture(e.pointerId); t = { c: cor, w: cor === '#ffffff' ? 0.07 : 0.018, p: [em(e)] }; tr.push(t); buf.push({ a: 'n', c: t.c, w: t.w, p: [t.p[0]] }); pn.seg(t, 0); };
  cv.onpointermove = e => { if (!t) return; const p = em(e); t.p.push(p); const b = buf.at(-1); if (b?.p) b.p.push(p); else buf.push({ a: 'p', p: [p] }); pn.seg(t, t.p.length - 1); };
  cv.onpointerup = cv.onpointercancel = () => { t = null; };
  new ResizeObserver(() => cv.isConnected && pn.pinta()).observe(cv);
}
setInterval(() => { if (buf.length && S?.g) { rede.envia({ t: 'dr', id: P.id, k: S.g.k, b: buf }); buf = []; } }, 200);

// ---------- pintura
let antes = null, momento = '', fimNova;
/** A cor do palco acompanha o telão; no acerto fica verde e no erro, vermelha. */
const corAgora = g => {
  if (S.m === 'espera' || S.pausa) return 'roxo';
  if (S.m === 'quiz' && g.ph === 'a') return (resp.o ?? g.dn[EU]) === g.c ? 'verde' : 'vermelho';
  return corDoPalco(S.m, g);
};
/** "nova" liga as animações de entrada só quando o momento muda. */
const vira = k => { if (k === momento) return; momento = k; document.body.classList.add('nova'); clearTimeout(fimNova); fimNova = setTimeout(() => document.body.classList.remove('nova'), 1100); };
function pinta() {
  if (!eu()) enfeita(['?', 'estrela', '?', 'trofeu'], 7);
  if (!sala) { poe($('app'), abertura()); return; }
  const u = eu();
  document.title = S?.festa || NOME;
  if (u && P.sala !== sala) { P.sala = sala; salva(); }
  poe($('cab'), u ? `${marca(S.festa)}<span class="quem">${medalha(u.e)}<span class="nm">${esc(u.n)}</span></span><b id="meup"></b>` : '');
  const pts = $('meup');
  if (pts && pts.dataset.ate !== String(u.x)) { pts.dataset.de = pts.dataset.ate ?? u.x; pts.dataset.ate = u.x; delete pts.dataset.ok; pts.className = ''; void pts.offsetWidth; pts.className = 'pula'; conta(); }
  // nos momentos de tocar rápido, a barra de reações sai de baixo dos dedos
  const foco = !!u && !!telas[S.m]?.foco?.(S.g);
  $('rea').hidden = !u || foco; document.body.classList.toggle('foco', foco);
  const manda = u && S.ctl === EU && S.ac.length;
  $('ctl').hidden = !manda;
  if (manda) poe($('ctl'), `<details open><summary>${ic('controle')} Você está no controle</summary><div>${S.ac.map(([id, l, p, i]) => `<button class="${p ? '' : 'leve'}" data-cmd="${esc(id)}">${ic(i)}${esc(l)}</button>`).join('')}</div></details>`);
  if (!u) {
    if (pedindo) poe($('app'), espera('Entrando no jogo…'));
    // quem já está na sala só recarregou a página
    else if (!S && P.sala === sala) poe($('app'), espera('Voltando ao jogo…', '<div id="outro"></div>'));
    // a ficha aparece antes mesmo de o telão responder, e não é recriada enquanto a pessoa digita: isso tiraria o foco e fecharia o teclado
    else { if (!$('fn')) poe($('app'), ficha()); poe($('capa'), capa()); }
    if ($('outro')) poe($('outro'), outro());
    return;
  }
  const t = telas[S.m];
  if (!t) return;
  const g = S.g;
  pintaPalco(corAgora(g));
  enfeita(S.m === 'espera' ? ['?', 'estrela', 'trofeu'] : S.m === 'podio' ? ['estrela', 'coroa'] : [], 7);
  vira([S.m, g?.k, g?.i, g?.ph, S.pausa, g?.ci, g?.vz, g?.feito, S.m === 'bingo' && g.n.length, S.m === 'quiz' && (resp.o != null || resp.ap != null)].join());
  if (antes && antes.m !== S.m) paraFesta();
  if (antes?.g !== g) { t.muda?.(g, antes?.m === S.m ? antes.g : null); antes = S; }
  poe($('app'), t.html(g));
  t.depois?.(g);
  relogios();
}
function relogios() {
  if (!S || S.pausa) return;
  const l = Math.max(0, fim - Date.now()), s = Math.ceil(l / 1000), tm = $('tm'), b = $('bar'), v = $('vt');
  if (tm) tm.textContent = S.m === 'desenho' ? relogio(s) : s;
  if (b) b.style.width = Math.min(100, l / (S.g?.dur || 20000) * 100) + '%';
  document.body.classList.toggle('urge', !!b && s <= 5);
  if (v && S.g && !S.g.foi) { v.style.fontSize = s <= 10 ? '46vw' : ''; poe(v, emCasas(s <= 10 ? String(s) : falta(s))); }
}
setInterval(relogios, 100);

// ---------- toques
let ultRea = 0;
$('rea').innerHTML = REACOES.map(e => `<button data-re="${e}" class="re-${e}" aria-label="Reagir: ${e}">${ic(e)}</button>`).join('');
document.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  const d = b.dataset;
  if (d.re) { if (Date.now() - ultRea < 1200) return; ultRea = Date.now(); vibra(10); b.classList.remove('pula'); void b.offsetWidth; b.classList.add('pula'); return void rede.envia({ t: 're', id: P.id, e: d.re }); }
  if (d.cmd) { vibra(15); return void rede.envia({ t: 'cmd', id: P.id, c: d.cmd }); }
  if (d.av) { P.e = d.av; salva(); poe($('meuav'), medalha(P.e)); for (const x of b.parentNode.children) x.setAttribute('aria-pressed', x === b); return; }
  if (S?.g && eu()) telas[S.m]?.clica?.(S.g, d, b);
});
document.addEventListener('input', e => { if (e.target.id === 'nome') { P.n = e.target.value; salva(); } });
/** Pede para entrar e repete a cada 3 segundos, porque o telão pode estar se reconectando. Depois de 12, devolve a ficha com um aviso. */
let insiste;
function entra() {
  const pede = () => rede.envia({ t: 'join', id: P.id, n: P.n, e: P.e });
  pedindo = Date.now(); falhou = false; clearInterval(insiste); pede();
  insiste = setInterval(() => {
    if (!eu() && Date.now() - pedindo < 11500) return pede();
    clearInterval(insiste); falhou = !eu(); pedindo = 0; pinta();
  }, 3000);
  pinta();
}
/** Com o teclado aberto, rola só o bastante para o botão de enviar aparecer, sem esconder o campo. */
function mostraBotao() {
  const v = visualViewport, c = document.activeElement, b = c?.matches('input') && c.closest('form')?.querySelector('button:not([type])');
  // se a página cabe inteira, não haveria para onde rolar: sobra embaixo o tanto que o teclado cobre
  const tampa = b ? document.documentElement.clientHeight - v.height : 0;
  $('app').style.paddingBottom = tampa > 120 ? `${tampa}px` : '';
  if (!b || v.scale > 1.05) return;
  const desce = Math.min(b.getBoundingClientRect().bottom + 14 - v.offsetTop - v.height, c.getBoundingClientRect().top - v.offsetTop - 34);
  if (desce > 0) scrollBy({ top: desce, behavior: 'smooth' });
}
if (window.visualViewport) {
  visualViewport.addEventListener('resize', mostraBotao);
  document.addEventListener('focusin', () => setTimeout(mostraBotao, 350));
}
document.addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target.id;
  if (f === 'fs') { const c = limpa($('cod').value); if (c.length === 4) location.href = `/?s=${c}`; else $('cod').focus(); }
  if (f === 'fn') { P.n = $('nome').value.trim(); if (!P.n) return $('nome').focus(); salva(); document.activeElement?.blur(); scrollTo(0, 0); navigator.wakeLock?.request('screen').catch(() => {}); entra(); }
  if (f === 'fst') telas.stop.proximo();
  novas.formularios[f]?.();
  if (f === 'fg') { const g = $('gue').value.trim(); if (!g) return; $('gue').value = ''; aviso('Enviado…'); rede.envia({ t: 'gue', id: P.id, k: S.g.k, g }); }
  if (f === 'fm') { const v = $('num').value.replace(/\D/g, ''); if (!v) return $('num').focus(); resp.n = +v; $('num').blur(); rede.envia({ t: 'num', id: P.id, k: S.g.k, n: +v }); pinta(); }
});

// ---------- conexão
pinta();
if (sala) {
  const semTelao = () => { $('rede').hidden = false; $('rede').textContent = 'O telão parou de responder. Aguarde…'; };
  let caiu = false;
  rede = abreRede(sala, {
    estado: s => {
      if (!s?.pl) return;
      S = s; fim = Date.now() + (s.left || 0); ultimo = Date.now();
      if (!caiu) $('rede').hidden = true;
      pinta();
    },
    conexao: ok => { caiu = !ok; $('rede').hidden = ok; $('rede').textContent = 'Sem conexão. Tentando de novo…'; if (ok) oi(); },
  });
  const oi = (q = 1) => rede.envia({ t: 'oi', id: P.id, q });
  // quem acabou de mandar outra coisa já mostrou que está aqui
  setInterval(() => { if (!document.hidden && Date.now() - rede.falou() > 6000) oi(S ? 0 : 1); }, 10000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { oi(); if (eu()) navigator.wakeLock?.request('screen').catch(() => {}); } });
  setInterval(() => {
    if (caiu || document.hidden) return;
    if (ultimo && Date.now() - ultimo > 13000) semTelao();
    if (!ultimo && !sumida && performance.now() > 9000) { sumida = true; pinta(); }
  }, 2000);
}
