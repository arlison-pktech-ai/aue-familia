// Os jogos de movimento, no celular. Tudo que é rápido (toques, tropeços, ritmo) é resolvido aqui mesmo, sem esperar a rede:
// o telão recebe só a soma, em intervalos que aumentam com o número de pessoas (veja cadencia em comum.js).
import { $, esc, fmt, poe, ic, medalha, estouro, TIMES, LETRAS, decifra, acertou, valeStop, chaveStop, NOS, furia } from './comum.js';
import { estoura, festa } from './festa.js';
import { bate, calmo } from './cena.js';
import { ESTRELAS, PISTA, RETA, TURBO, anda, corre, corredor, curso, desvia, pula, veloc } from './corrida.js';
import { pistaCelular } from './corrida-cel.js';
import { caboCelular } from './cabo-cel.js';

export function criaTelasNovas({ P, EU, eu, estado, nome, espera, pontinhos, vibra, salva, manda, envia, pinta, aviso, fimEm }) {
  const S = estado, resp = {};
  /** Respostas deste momento: somem quando a chave do jogo muda. */
  const minha = k => { if (resp.k !== k) { for (const x in resp) delete resp[x]; resp.k = k; } return resp; };
  const toque = (el, f) => { if (el && !el._t) { el._t = 1; el.addEventListener('pointerdown', e => { e.preventDefault(); f(e); }); el.addEventListener('contextmenu', e => e.preventDefault()); el.addEventListener('click', e => { if (!e.detail) f(e); }); } };

  // ---------- corrida: um dedo corre, o outro desvia e pula
  let R = null;
  const corrida = {
    foco: g => g.ids.includes(EU) && g.ph !== 'f' && !(R?.k === g.k && R.c.fim),
    html(g) {
      if (!g.ids.includes(EU)) return espera('A corrida já começou!', '<p>Torça bastante. Na próxima você entra.</p>', 'corrida');
      if (!this.foco(g)) {
        const l = g.ph === 'f' ? g.ord.indexOf(EU) + 1 : 1 + g.d.filter((d, i) => d >= 1 && g.ids[i] !== EU).length, chegou = g.ph !== 'f' || g.r[EU] != null;
        return `<div class="centro">${estouro(ic(chegou ? 'bandeira' : 'corrida'))}<h2>${chegou ? 'Você chegou!' : 'Acabou a corrida!'}</h2>${R?.k === g.k && R.c.fim > 1 ? `<p class="faz">${(R.c.fim / 1000).toFixed(1).replace('.', ',')} segundos</p>` : ''}${g.ph === 'f' ? `<b class="gigante">${l}º</b>` : '<p>Olhe o telão para ver a sua posição.</p>'}</div>`;
      }
      return `<div class="correr"><div class="cenario"><canvas id="pista" aria-label="Sua pista"></canvas><div class="painel"><b id="lugar"></b><div class="minipista"><i id="feito"></i><span id="eucorro">${medalha(eu().e)}</span></div><div id="tanque" class="tanque"></div></div><p id="grito" class="berro"></p></div>
        <div class="dedos"><button id="esq" type="button" class="leve" aria-label="Esquerda">${ic('seta')}</button><button id="pul" type="button">PULAR</button><button id="dir" type="button" class="leve" aria-label="Direita">${ic('seta')}</button></div>
        <button id="pisa" class="pisa" type="button"><i id="pique"></i><b>CORRE!</b><small>Toque sem parar</small></button></div>`;
    },
    muda(g, a) { if (g.ph === 'j' && a?.ph === 'l') vibra(80); if (g.ph === 'f' && a?.ph === 'j' && g.ord[0] === EU && g.r[EU] != null) { vibra([100, 50, 100, 50, 300]); festa(); } },
    depois(g) {
      if (!g.ids.includes(EU) || g.ph === 'f') return;
      const n = g.ids.indexOf(EU);
      if (R?.k !== g.k) {
        // quem recarregou a página no meio volta de onde o telão viu por último
        const d = g.d[n] || 0, itens = curso(g.sem), c = corredor(itens, d * PISTA);
        c.f = c.de = n % 3; c.t = g.ph === 'l' ? -Math.max(1, fimEm() - Date.now()) : g.dec;
        if (d >= 1) c.fim = 1;
        R = { k: g.k, c, itens, ini: Date.now() - c.t, env: 0, at: Math.random(), riv: new Map(), vi: null };
      }
      if (g.ph === 'l') R.ini = fimEm();
      if (R.vi !== g) {
        // os outros aparecem na pista daqui: o telão conta de vez em quando onde estão e a conta segue sozinha até o próximo aviso
        R.vi = g; const em = Date.now();
        g.ids.forEach((i, j) => { if (i === EU) return; const p = S().pl.find(q => q.i === i), v = R.riv.get(i); R.riv.set(i, { e: p?.e, n: p?.n || '', d: g.d[j] * PISTA, em, f2: +(g.fx?.[j] ?? 1), z: v?.z ?? g.d[j] * PISTA, f: v?.f ?? j % 3 }); });
      }
      // na largada, um vizinho de cada lado
      R.lado = [0, 1, 2].filter(f => f !== n % 3).map(f => R.riv.get(g.ids.find((i, j) => i !== EU && j % 3 === f))).filter(Boolean);
      R.g = g;
      const cv = $('pista');
      if (!cv) return;
      if (R.cv !== cv) { R.cena?.fecha(); R.cv = cv; R.cena = pistaCelular(cv, { cena: g.sem % 3, itens: R.itens, e: eu().e, calmo }); this.gestos(cv); R.ui = {}; }
      toque($('esq'), () => this.lado(-1)); toque($('dir'), () => this.lado(1)); toque($('pul'), () => this.salta()); toque($('pisa'), () => this.pisa());
      if (!R.anda) { R.anda = 1; const r = R, passo = q => { if (R !== r || S()?.m !== 'corrida' || S().g.k !== r.k || r.c.fim || !r.cv.isConnected) { r.anda = 0; r.cena?.fecha(); r.cv = null; return; } requestAnimationFrame(passo); this.passo(q); }; requestAnimationFrame(passo); }
    },
    // na pista também vale arrastar para os lados ou para cima; um toque solto conta como passo
    gestos(cv) {
      let a = null; const area = cv.closest('.correr');
      area.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
      area.addEventListener('contextmenu', e => e.preventDefault());
      cv.addEventListener('pointerdown', e => { a = [e.clientX, e.clientY, e.pointerId]; cv.setPointerCapture?.(e.pointerId); });
      cv.addEventListener('pointermove', e => { if (!a || e.pointerId !== a[2]) return; const x = e.clientX - a[0], y = e.clientY - a[1]; if (Math.hypot(x, y) < 26) return; a = null; if (Math.abs(x) > Math.abs(y)) this.lado(Math.sign(x)); else if (y < 0) this.salta(); });
      cv.addEventListener('pointerup', () => { if (a) this.pisa(); a = null; });
    },
    tecla(e) {
      if (!R?.anda || e.target.closest?.('input')) return;
      const f = { ArrowLeft: () => this.lado(-1), ArrowRight: () => this.lado(1), ArrowUp: () => this.salta(), ' ': () => this.pisa() }[e.key];
      if (f && !e.repeat) { e.preventDefault(); f(); }
    },
    lado(l) { if (R && !R.c.fim && desvia(R.c, l)) vibra(6); },
    salta() { if (R && !R.c.fim && pula(R.c)) vibra(12); },
    pisa() { if (!R || R.c.fim || !corre(R.c)) return; vibra(6); const b = $('pisa'); if (b && !calmo) b.style.transform = `scale(${R.pe ? 0.985 : 0.97}) rotate(${(R.pe ^= 1) ? 0.6 : -0.6}deg)`; },
    grita(t, ms = 900) { const el = $('grito'); if (!el) return; el.textContent = t; if (!calmo) bate(el, 1.9); clearTimeout(this.cala); this.cala = setTimeout(() => { if (el.textContent === t) el.textContent = ''; }, ms); },
    aconteceu(q, o) {
      const r = R; r.cena.efeito(q, o, r.c);
      if (q === 'caiu') { vibra([200, 60, 120]); this.grita('Opa!'); }
      if (q === 'turbo') { vibra([30, 20, 30, 20, 60]); this.grita('TURBO!', 1400); }
      if (q === 'estrela') vibra(5);
      if (q === 'quebrou') vibra([40, 20, 40]);
      if (q === 'fim') {
        envia({ t: 'cor', id: P.id, k: r.k, d: 1, f: r.c.f, ms: r.c.fim, e: this.eventos(1e5) });
        vibra([60, 40, 60, 40, 200]); estoura(innerWidth / 2, innerHeight * 0.4, 110); setTimeout(pinta, 350);
      }
    },
    /** O que aconteceu há pouco vai de novo na mensagem seguinte: se uma se perder, o telão não perde o pulo. */
    eventos(ms) { const c = R.c; c.ev = c.ev.filter(([, t]) => t > c.t - ms); return c.ev.filter(([, t]) => t > 0); },
    lugar() { const z = R.c.z; let l = 1; for (const v of R.riv.values()) if (v.z > z) l++; return l; },
    passo(q) {
      const r = R, c = r.c, agora = Date.now(), alvo = agora - r.ini, ui = r.ui;
      const v = veloc(c.z);
      let lider = c.z;
      for (const p of r.riv.values()) { const alvo2 = p.d <= 0 && alvo < 0 ? 0 : Math.min(PISTA + 5, p.d + (alvo > 0 && p.d < PISTA ? (Math.min(3200, agora - p.em) / 1000) * v : 0)); p.z += (alvo2 - p.z) * 0.08; p.f += (p.f2 - p.f) * 0.1; if (p.z > lider) lider = p.z; }
      // quem está para trás ganha um empurrãozinho, até 10%
      c.ajuda = Math.min(0.1, Math.max(0, (lider - c.z - 6) / 700));
      const dt = alvo - c.t;
      if (dt > 500) c.t = alvo; else if (dt > 0) anda(c, dt, (e, o) => this.aconteceu(e, o)); else c.t = alvo;
      if (!r.cv) return;
      r.cena.pinta(c, q, alvo < 0 ? r.lado : [...r.riv.values()]);
      const s = Math.ceil(-alvo / 1000);
      if (alvo < 0 && s <= 3 && ui.s !== s) { ui.s = s; this.grita(String(s), 950); }
      if (alvo >= 0 && !ui.foi) { ui.foi = 1; this.grita('CORRE!', 900); }
      if (c.z > PISTA - RETA && !ui.reta) { ui.reta = 1; vibra([50, 30, 50]); this.grita('Reta final! Toque!', 1500); }
      if (agora - (ui.em || 0) > 80) {
        ui.em = agora; const l = this.lugar(), tq = c.t - c.turbo < TURBO ? 'turbo' : c.es;
        if (ui.l !== l && alvo > 1200) { ui.l = l; $('lugar').innerHTML = `${l}<small>º</small>`; if (alvo > 1500 && !calmo) bate($('lugar'), 1.5); }
        const k = `translateX(${((c.z / PISTA) * 100).toFixed(1)}cqw)`; $('eucorro').style.transform = k; $('feito').style.transform = `scaleX(${(c.z / PISTA).toFixed(3)})`;
        if (ui.tq !== tq) { ui.tq = tq; poe($('tanque'), tq === 'turbo' ? `<b>${ic('raio')} TURBO</b>` : Array.from({ length: ESTRELAS }, (_, i) => `<i class="${i < tq ? 'on' : ''}">${ic('estrela')}</i>`).join('')); }
        const b = $('pisa'), n = c.pique > 0.8 ? 3 : c.pique > 0.5 ? 2 : c.pique > 0.2 ? 1 : 0; $('pique').style.transform = `scaleX(${c.pique.toFixed(3)})`; if (ui.n !== n) { ui.n = n; b.dataset.n = n; }
      }
      // cada celular começa a contar de um ponto sorteado, para os envios não chegarem todos juntos
      if (alvo > 0 && !c.fim && agora - Math.max(r.env, r.ini - r.at * r.g.ca) >= r.g.ca) { r.env = agora; manda({ t: 'cor', id: P.id, k: r.k, d: +(c.z / PISTA).toFixed(4), f: c.f, ms: Math.round(c.t), e: this.eventos(Math.max(1500, r.g.ca * 2.6)) }); }
    },
  };
  addEventListener('keydown', e => corrida.tecla(e));

  // o botão afunda sem piscar, porque aqui se toca muitas vezes por segundo
  const aperta = p => { if (!calmo) p.animate?.([{ transform: 'scale(.96)' }, { transform: 'none' }], { duration: 130 }); };

  // ---------- cabo de guerra: puxe quando o nó chegar nas luvas
  let C = null;
  const cabo = {
    foco(g) { return this.time(g) >= 0 && (g.ph === 'l' || g.ph === 'j'); },
    time: g => g.times.findIndex(t => t.g.includes(EU)),
    html(g) {
      const m = this.time(g), T = `Time ${TIMES[m]}`;
      if (m < 0) return espera('O jogo já começou!', '<p>Você entra na próxima rodada.</p>', 'cabo');
      const pl = `<div class="faixa">${g.times.map((t, i) => `<div class="t${i} ${i === m ? 'vez' : ''}"><span>${TIMES[i]}</span><b>${t.pt}</b></div>`).join('')}</div>`;
      if (g.ph === 'cfg') return `<div class="centro"><h2>Você está no ${T}</h2><div class="colegas t${m}">${g.times[m].g.map(i => `<p>${esc(nome(i))}</p>`).join('')}</div><p>Toque quando o nó da corda chegar nas suas luvas. O jogo já vai começar.</p></div>`;
      if (g.ph === 'r') return espera(g.gan < 0 ? 'Empate!' : g.gan === m ? 'Seu time venceu a rodada!' : 'Vocês caíram na lama!', pl, g.gan === m ? 'trofeu' : 'cabo');
      return `<div class="correr puxar t${m}x" data-k="${g.k}"><div class="cenario"><canvas id="cordao" aria-label="A corda"></canvas><div class="painel2"><span>${T}</span><div class="pende"><b id="pino"></b></div></div><p id="grito" class="berro"></p></div>
        <button id="puxa" class="pisa" type="button"><i id="pique"></i><b id="pq">PUXA!</b><small id="ps">Toque quando o nó chegar</small></button></div>`;
    },
    muda(g, a) { if (g.ph === 'j' && a?.ph === 'l') vibra(80); if (g.ph === 'r' && a?.ph === 'j') { const v = g.gan === this.time(g); vibra(v ? [80, 40, 80, 40, 200] : 350); if (v) estoura(innerWidth / 2, innerHeight * 0.35, 110); } },
    depois(g) {
      const m = this.time(g);
      if ((g.ph !== 'l' && g.ph !== 'j') || m < 0) return;
      if (C?.k !== g.k) C = { k: g.k, ini: g.ph === 'l' ? 0 : Date.now() - g.dec, f: g.ph === 'l' ? 0 : -1, bat: -1, env: 0, at: Math.random(), desvio: 0, forca: 0, seq: 0, feitos: new Set(), toque: 0, q: 0, ui: {} };
      // voltou no meio da rodada: soma a partir de um valor maior que o último que o telão viu
      if (C.f < 0) C.f = (P.cabo?.k === g.k && P.cabo.f) || 0;
      if (g.ph === 'l') C.ini = fimEm();
      C.g = g; C.lado = m ? 1 : -1;
      const cv = $('cordao');
      if (C.cv !== cv) {
        C.cena?.fecha(); C.cv = cv; C.ui = {};
        C.cena = caboCelular(cv, { cena: g.cen, e: eu().e, calmo, rivais: g.times[1 - m].g.map(i => ({ e: S().pl.find(p => p.i === i)?.e })) });
        const area = cv.closest('.correr'); area.addEventListener('touchstart', e => e.preventDefault(), { passive: false }); area.addEventListener('contextmenu', e => e.preventDefault());
      }
      // vale tocar no botão ou em qualquer lugar da corda
      toque($('puxa'), () => this.puxa()); toque(cv, () => this.puxa());
      if (!C.anda) { C.anda = 1; const c = C, passo = q => { if (C !== c || S()?.m !== 'cabo' || S().g.k !== c.k || S().g.ph === 'r' || !c.cv.isConnected) { c.anda = 0; c.cena?.fecha(); c.cv = null; return; } requestAnimationFrame(passo); this.passo(q); }; requestAnimationFrame(passo); }
    },
    puxa() {
      const c = C, agora = Date.now(), t = agora - (c?.ini || 1e15);
      if (!c?.cena || t < -250 || agora - c.toque < 60) return;
      let q, ouro = false, diz;
      if (furia(t)) { q = 1; c.f += 0.22; c.seq = 0; c.forca = Math.min(1, c.forca + 0.13); diz = 'PUXA!'; }
      else {
        let i = 0; while (i < NOS.length - 1 && Math.abs(NOS[i + 1].t + c.desvio - t) < Math.abs(NOS[i].t + c.desvio - t)) i++;
        const erro = t - NOS[i].t - c.desvio, d = Math.abs(erro); ouro = NOS[i].ouro;
        q = d < 95 ? 1 : d < 160 ? 0.7 : d < 230 ? 0.35 : 0;
        // apertar sem parar não ajuda: o segundo toque no mesmo nó desconta
        const outra = i === c.bat; if (outra) q = -Math.min(0.35, c.qb || 0);
        c.qb = outra ? 0 : q; c.bat = i;
        // aprende o atraso de cada pessoa
        if (d < 260) c.desvio = Math.max(-200, Math.min(200, c.desvio + erro * 0.14));
        if (q > 0) c.feitos.add(i);
        c.seq = q >= 0.7 ? c.seq + 1 : 0;
        diz = q >= 1 ? (ouro ? 'DOBRO!' : 'Perfeito!') : q >= 0.7 ? 'Boa!' : q > 0 ? 'Quase!' : q < 0 ? 'Uma vez só!' : erro < 0 && d < 500 ? 'Cedo!' : 'Fora do ritmo';
        const vale = q * (ouro && q > 0 ? 2 : 1) * (c.seq > 4 ? 1.2 : 1); c.f = Math.max(0, c.f + vale);
        c.forca = Math.max(0, Math.min(1, c.forca + (q > 0 ? q * 0.2 : -0.15)));
      }
      c.toque = agora; c.q = q; P.cabo = { k: c.k, f: c.f };
      c.cena.efeito(q, ouro && q > 0);
      const b = $('pq'); if (b && b.textContent !== diz) b.textContent = diz;
      const p = $('puxa'); if (p) { p.dataset.q = q >= 0.7 ? 'bom' : q > 0 ? 'meio' : 'ruim'; aperta(p); }
      vibra(ouro && q > 0 ? [40, 20, 40] : q >= 0.7 ? 25 : 8);
    },
    grita(t, ms) { corrida.grita(t, ms); },
    passo(q) {
      const c = C, agora = Date.now(), t = agora - (c.ini || agora + 4000), ui = c.ui;
      if (!c.cv) return;
      const fur = furia(t); c.forca = Math.max(0, c.forca - 0.0012);
      const i0 = NOS.findIndex(n => n.t > t - 160);
      c.cena.pinta(q, { t, pos: (c.g.ph === 'j' ? c.g.x : 0) * c.lado, nos: t < -1500 || i0 < 0 ? [] : NOS.slice(i0, i0 + 6).filter((n, j) => !c.feitos.has(i0 + j)), toque: agora - c.toque, q: c.q, furia: fur, sorte: c.seq });
      const s = Math.ceil(-t / 1000);
      if (t < 0 && s <= 3 && ui.s !== s) { ui.s = s; this.grita(String(s), 950); }
      if (t >= 0 && !ui.foi) { ui.foi = 1; this.grita('PUXA!', 800); }
      if (ui.fur !== fur) { ui.fur = fur; const p = $('puxa'); p.classList.toggle('furia', fur); $('pq').textContent = 'PUXA!'; poe($('ps'), fur ? 'Toque sem parar!' : 'Toque quando o nó chegar'); if (fur) { this.grita('FORÇA TOTAL!', 2600); vibra([60, 40, 60]); } }
      if (agora - (ui.em || 0) > 90) { ui.em = agora; $('pique').style.transform = `scaleX(${c.forca.toFixed(3)})`; $('pino').style.left = `${50 + Math.max(-1, Math.min(1, c.g.x * c.lado)) * 46}%`; }
      if (t > 0 && agora - Math.max(c.env, c.ini - c.at * c.g.ca) >= c.g.ca && c.f !== c.ef) { c.env = agora; c.ef = c.f; salva(); manda({ t: 'cab', id: P.id, k: c.k, f: +c.f.toFixed(2) }); }
    },
  };
  addEventListener('keydown', e => { if (e.key === ' ' && C?.cv && S()?.m === 'cabo' && !e.repeat) { e.preventDefault(); cabo.puxa(); } });

  // ---------- bomba-relógio
  const bomba = {
    foco: g => g.ph === 'j' && g.a === EU,
    html(g) {
      const v = g.vid[EU], vidas = v > 0 ? `<p class="vidas">${ic('vida').repeat(v)}</p>` : '';
      if (g.ph === 'cfg') return espera('Bomba-relógio', `<p>${g.fala ? 'Quando a bomba chegar, responda em voz alta e aperte para passar.' : 'Quando a bomba chegar, escreva a resposta rápido para passar adiante.'}</p>`, 'bombinha');
      if (g.ph === 'x') return g.x === EU ? `<div class="centro result ruim explodiu">${estouro(ic('bomba'), 'verm')}<h2>BUM!</h2><p class="faz">${v > 0 ? 'Você perdeu uma vida.' : 'Você saiu do jogo.'}</p>${vidas}</div>` : espera(`A bomba explodiu com ${nome(g.x)}!`, vidas, 'bomba');
      if (g.ph === 'l') return espera(g.a === EU ? 'A bomba começa com você!' : `A bomba começa com ${nome(g.a)}`, `${pontinhos}${vidas}`, 'bombinha');
      if (g.a === EU) {
        const pede = `<p class="pede"><small>Rápido!</small>${esc(g.q)}${g.l ? `<em>com a letra <b>${g.l}</b></em>` : ''}</p>`;
        return `<div class="comigo">${estouro(ic('bombinha'), 'verm')}${pede}${g.fala ? '<button class="grita" data-falei="1">Falei! Passar</button>' : '<form id="fbo"><input id="bo" maxlength="24" autocomplete="off" autocapitalize="sentences" spellcheck="false" enterkeyhint="send" aria-label="Sua resposta"><button class="grita">Passar a bomba!</button></form>'}<p class="msg" id="msg" aria-live="polite"></p></div>`;
      }
      const u = g.ult, meu = u?.i === EU, ja = g.con.includes(EU);
      return `<div class="centro"><h2>A bomba está com ${esc(nome(g.a))}</h2>${v > 0 ? `<p>Fique de olho: ela pode vir para você.</p>${vidas}` : `<p>${v == null ? 'Você joga na próxima partida, mas já pode' : 'Você já explodiu, mas ainda pode'} contestar respostas.</p>`}${u ? `<div class="cartao conte"><p>${esc(u.q)}</p><h2>${meu ? 'Você' : esc(nome(u.i))}: ${u.t ? esc(u.t) : 'respondeu falando'}</h2>${meu ? '' : `<button class="leve" data-conte="1" ${ja ? 'disabled' : ''}>${ja ? 'Contestado!' : 'Não valeu!'}</button>`}</div>` : ''}</div>`;
    },
    muda(g, a) {
      if (g.ph === 'j' && g.a === EU && (a?.ph !== 'j' || a.vz !== g.vz)) vibra([120, 60, 120, 60, 120]);
      if (g.ph === 'x' && a?.ph === 'j') vibra(g.x === EU ? [600, 80, 400] : 120);
    },
    depois(g) {
      const c = $('bo'), r = minha(g.k + g.vz);
      if (c && c._v !== g.vz) { c._v = g.vz; c.value = ''; c.focus(); }
      if (c && g.rep && !r.avisou) { r.avisou = 1; r.foi = 0; aviso('Já disseram essa. Outra!'); c.value = ''; vibra(120); }
    },
    responde() {
      const g = S().g, c = $('bo'), t = c.value.trim(), r = minha(g.k + g.vz);
      if (!t) return c.focus();
      if (g.l ? !valeStop(t, g.l) : chaveStop(t).length < 2) { vibra(120); aviso(g.l ? `Precisa começar com ${g.l}.` : 'Resposta muito curta.'); return c.focus(); }
      r.avisou = 0; vibra(30); aviso('Passando…'); envia({ t: 'bom', id: P.id, k: g.k, v: g.vz, w: t }); c.focus();
    },
    clica(g, d, b) {
      if (d.falei) { b.disabled = true; vibra(30); envia({ t: 'bom', id: P.id, k: g.k, v: g.vz, w: '' }); }
      if (d.conte) { b.disabled = true; vibra(20); envia({ t: 'con', id: P.id, k: g.k, v: g.vz }); }
    },
  };

  // ---------- impostor
  const impostor = {
    segredo: g => (g.sg?.[EU] ? decifra(g.sg[EU], P.id + g.k).trim() : ''),
    html(g) {
      const r = minha(g.k), w = this.segredo(g), sou = w === '!', dentro = g.ids.includes(EU);
      const lembra = dentro ? `<button class="espia" type="button" id="espia"><span>${ic('olho')} Segure para rever</span><b>${sou ? 'Você é o impostor!' : esc(w)}</b></button>` : '';
      if (!dentro && 'edv'.includes(g.ph)) return espera('A rodada já começou', '<p>Tente descobrir quem é o impostor. Na próxima você joga.</p>', 'impostor');
      if (g.ph === 'e') return `<div class="cartao cofre ${r.abriu ? 'aberto' : ''}"><p class="fio"><span>${ic(g.te)} ${esc(g.tema)}</span></p>${r.abriu ? `<div class="carta ${sou ? 'mau' : ''}">${sou ? `${ic('impostor')}<h2>Você é o impostor!</h2><p>Os outros receberam uma palavra do tema ${esc(g.tema)}. Finja que sabe e tente descobrir qual é.</p>` : `<small>A palavra secreta é</small><h2>${esc(w)}</h2><p>Dê uma dica que mostre que você sabe, sem entregar a palavra ao impostor.</p>`}</div><button data-viu="1" ${g.viu.includes(EU) || r.viu ? 'disabled' : ''}>${g.viu.includes(EU) || r.viu ? 'Esperando os outros…' : 'Já vi, pode esconder'}</button>` : `<div class="carta verso">${ic('impostor')}<p>Não deixe ninguém ver a sua tela!</p></div><button data-abre="1">Ver minha palavra</button>`}</div>`;
      if (g.ph === 'd') {
        if (g.a !== EU) return `<div class="centro"><span class="av-eu">${medalha(S().pl.find(p => p.i === g.a)?.e)}</span><h2>Vez de ${esc(nome(g.a))}</h2><p>Preste atenção na dica. Quem está enrolando?</p>${lembra}</div>`;
        return `<div class="cartao"><p class="fio"><span>Sua vez!</span><b id="tm"></b></p><div class="trilho"><i id="bar"></i></div><h2>Dê uma dica com uma palavra só</h2>${lembra}<form id="fdi"><input id="di" maxlength="18" autocomplete="off" spellcheck="false" enterkeyhint="send" aria-label="Sua dica" placeholder="Sua dica"><button>Mostrar na TV</button></form><button class="leve" data-falou="1">Já falei em voz alta</button><p class="msg" id="msg" aria-live="polite"></p></div>`;
      }
      if (g.ph === 'v') { const v = r.v, foi = v || g.dn.includes(EU); return `<div class="cartao"><h2>Quem é o impostor?</h2><p>${foi ? 'Voto enviado! Olhe o telão.' : 'Vote em quem deu a dica mais suspeita.'}</p><div class="gente2 ${g.ids.length > 7 ? 'denso' : ''}">${g.ids.filter(i => i !== EU && nome(i)).map(i => `<button data-v="${i}" class="${v === i ? 'on' : ''}" ${foi ? 'disabled' : ''}>${medalha(S().pl.find(p => p.i === i)?.e)}<b>${esc(nome(i))}</b>${g.dic[i]?.some(Boolean) ? `<small>${esc(g.dic[i].filter(Boolean).join(', '))}</small>` : ''}</button>`).join('')}</div></div>`; }
      if (g.ph === 's') return espera('A família decidiu…', pontinhos, 'impostor');
      if (g.ph === 'a') return espera(!g.sus ? 'Votos divididos!' : g.pego ? (g.sus === EU ? 'Pegaram você!' : `${nome(g.sus)} era o impostor!`) : g.sus === EU ? 'Acusaram você à toa!' : `${nome(g.sus)} é inocente!`, `<p>${g.pego ? 'Mas ainda há uma última chance.' : 'O impostor escapou!'}</p>`, g.pego ? 'certo' : 'errado');
      if (g.ph === 'c') return sou ? `<div class="perg"><div class="trilho"><i id="bar"></i></div><h2>Última chance: qual era a palavra?</h2><div class="ops">${g.op.map((x, i) => `<button class="op o${i % 4}" data-chu="${i}" ${r.ch != null ? 'disabled' : ''}><span>${esc(x)}</span></button>`).join('')}</div></div>` : espera(`${nome(g.imp)} tenta adivinhar a palavra`, pontinhos, 'impostor');
      const v = g.gn[EU] || 0;
      return espera(g.imp === EU ? (g.pego ? (g.adiv ? 'Pego, mas adivinhou!' : 'Você foi pego!') : 'Você enganou todo mundo!') : `O impostor era ${nome(g.imp)}`, `<p class="faz">A palavra era ${esc(g.w)}</p>${v ? `<b class="ganho2">+${fmt(v)}</b>` : ''}`, v ? 'trofeu' : 'impostor');
    },
    muda(g, a) {
      if (g.ph === 'e' && a?.k !== g.k) vibra([60, 40, 60]);
      if (g.ph === 'd' && g.a === EU && (a?.vz !== g.vz || a.ph !== 'd')) vibra([80, 50, 80]);
      if (g.ph === 'f' && a?.ph !== 'f' && g.gn[EU]) { vibra([80, 40, 160]); estoura(innerWidth / 2, innerHeight * 0.32, 90); }
    },
    depois() {
      const b = $('espia');
      if (b && !b._t) { b._t = 1; const v = s => e => { e.preventDefault(); b.classList.toggle('mostra', s); }; b.onpointerdown = v(true); b.onpointerup = b.onpointercancel = b.onpointerleave = v(false); b.oncontextmenu = e => e.preventDefault(); }
    },
    dica(t) {
      const g = S().g, w = this.segredo(g);
      if (t && w !== '!' && acertou(t, w)) { vibra(120); return aviso('Não vale dizer a própria palavra!'); }
      envia({ t: 'dic', id: P.id, k: g.k, v: g.vz, w: t }); vibra(20); aviso('Enviando…');
    },
    clica(g, d, b) {
      const r = minha(g.k);
      if (d.abre) { r.abriu = 1; vibra(20); return pinta(); }
      if (d.viu && !r.viu) { r.viu = 1; vibra(20); envia({ t: 'viu', id: P.id, k: g.k }); return pinta(); }
      if (d.falou) { b.disabled = true; return this.dica(''); }
      if (d.v && !r.v) { r.v = d.v; vibra(20); envia({ t: 'vot', id: P.id, k: g.k, o: d.v }); return pinta(); }
      if (d.chu != null && r.ch == null) { r.ch = +d.chu; vibra(30); envia({ t: 'chu', id: P.id, k: g.k, o: r.ch }); return pinta(); }
    },
  };

  const formularios = {
    fbo: () => bomba.responde(),
    fdi: () => { const t = $('di').value.trim(); if (!t) return $('di').focus(); impostor.dica(t); },
  };
  return { telas: { corrida, cabo, bomba, impostor }, formularios };
}
