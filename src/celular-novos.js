// Os jogos de movimento, no celular. Tudo que é rápido (toques, tropeços, ritmo) é resolvido aqui mesmo, sem esperar a rede:
// o telão recebe só a soma, em intervalos que aumentam com o número de pessoas (veja cadencia em comum.js).
import { $, esc, fmt, poe, ic, medalha, estouro, TIMES, LETRAS, decifra, acertou, valeStop, chaveStop, BATIDAS, CREME } from './comum.js';
import { estoura, festa } from './festa.js';
import { bate, calmo } from './cena.js';

export function criaTelasNovas({ P, EU, eu, estado, nome, espera, pontinhos, vibra, salva, manda, envia, pinta, aviso, fimEm }) {
  const S = estado, resp = {};
  /** Respostas deste momento: somem quando a chave do jogo muda. */
  const minha = k => { if (resp.k !== k) { for (const x in resp) delete resp[x]; resp.k = k; } return resp; };
  const toque = (el, f) => { if (el && !el._t) { el._t = 1; el.addEventListener('pointerdown', e => { e.preventDefault(); f(e); }); el.addEventListener('contextmenu', e => e.preventDefault()); el.addEventListener('click', e => { if (!e.detail) f(e); }); } };
  const contar = ms => { const s = Math.ceil(ms / 1000); return s > 3 ? '' : String(s); };

  // ---------- corrida: cada toque é um passo
  const PASSOS = 150;
  let R = null;
  const corrida = {
    foco: g => g.ids.includes(EU) && g.ph !== 'f',
    html(g) {
      if (!g.ids.includes(EU)) return espera('A corrida já começou!', '<p>Torça bastante. Na próxima você entra.</p>', 'corrida');
      if (g.ph === 'f' || (R?.k === g.k && R.fim)) {
        const l = g.ph === 'f' ? g.ord.indexOf(EU) + 1 : 1 + g.d.filter((d, i) => d >= 1 && g.ids[i] !== EU).length, chegou = g.ph !== 'f' || g.r[EU] != null;
        return `<div class="centro">${estouro(ic(chegou ? 'bandeira' : 'corrida'))}<h2>${chegou ? 'Você chegou!' : 'Acabou a corrida!'}</h2>${R?.k === g.k && R.fim ? `<p class="faz">${(R.fim / 1000).toFixed(1).replace('.', ',')} segundos</p>` : ''}${g.ph === 'f' ? `<b class="gigante">${l}º</b>` : '<p>Olhe o telão para ver a sua posição.</p>'}</div>`;
      }
      return `<div class="correr"><div class="minipista"><span id="eucorro">${medalha(eu().e)}</span>${g.it.map(([d, t]) => `<u style="left:${d * 100}%" class="${t}">${ic(t === 'b' ? 'banana' : 'raio')}</u>`).join('')}<i>${ic('bandeira')}</i></div>
        <p class="fio"><span id="lugar">Prepare os dedos!</span><b id="pct">0%</b></p>
        <div class="tablado"><button id="pisa" class="pisa" type="button"><b id="pt">Toque sem parar!</b><small id="ps">Cada toque é um passo</small></button><button id="extra" class="extra-b" type="button" hidden></button></div></div>`;
    },
    muda(g, a) { if (g.ph === 'j' && a?.ph === 'l') vibra(80); if (g.ph === 'f' && a?.ph === 'j' && g.ord[0] === EU && g.r[EU] != null) { vibra([100, 50, 100, 50, 300]); festa(); } },
    depois(g) {
      if (!g.ids.includes(EU) || g.ph === 'f') return;
      if (R?.k !== g.k) {
        // quem recarregou a página no meio volta de onde o telão viu por último
        const d = g.d[g.ids.indexOf(EU)] || 0;
        R = { k: g.k, d, ini: g.ph === 'l' ? 0 : Date.now() - g.dec, it: g.it.filter(([x]) => x <= d).length, ev: null, turbo: 0, caiu: 0, ult: 0, env: 0, at: Math.random(), fim: 0, pe: 0, e: null };
        if (d >= 1) R.fim = 1;
      }
      R.g = g; if (g.ph === 'l') R.ini = fimEm();
      toque($('pisa'), () => this.pisa()); toque($('extra'), () => this.extra());
      if (!R.anda) { R.anda = 1; const r = R, passo = () => { if (R !== r || S()?.m !== 'corrida' || S().g.k !== r.k || r.fim) { r.anda = 0; return; } this.passo(); requestAnimationFrame(passo); }; requestAnimationFrame(passo); }
    },
    pisa() {
      const t = Date.now(), r = R;
      if (!r || !r.ini || t < r.ini || r.fim || t < r.caiu || t - r.ult < 55) return;
      r.ult = t; r.pe ^= 1; vibra(8);
      if (r.ev?.t === 'b') {
        if (t - r.ev.em < 280) return;
        r.caiu = t + 1300; r.ev = null; r.e = ['b', t - r.ini]; vibra([200, 60, 120]); return;
      }
      r.d = Math.min(1, r.d + (r.turbo > t ? 2 : 1) / PASSOS);
      const b = $('pisa'); if (b && !calmo) b.style.transform = `scale(.985) rotate(${r.pe ? 0.7 : -0.7}deg)`;
      if (r.d >= 1) { r.fim = t - r.ini; envia({ t: 'cor', id: P.id, k: r.k, d: 1, ms: r.fim, e: r.e }); vibra([60, 40, 60, 40, 200]); estoura(innerWidth / 2, innerHeight * 0.4, 110); pinta(); }
    },
    extra() {
      const t = Date.now(), r = R;
      if (!r?.ev) return;
      if (r.ev.t === 'b') { r.d = Math.min(0.995, r.d + 2 / PASSOS); r.e = ['p', t - r.ini]; vibra(30); }
      // quem está da metade para trás ganha um turbo mais longo
      else { r.turbo = t + (this.lugar() > r.g.ids.length / 2 ? 3000 : 2200); r.e = ['t', t - r.ini]; vibra([30, 20, 30, 20, 60]); }
      r.ev = null;
    },
    lugar: () => 1 + R.g.d.filter((d, i) => R.g.ids[i] !== EU && d > R.d).length,
    passo() {
      const t = Date.now(), r = R, b = $('pisa'), x = $('extra');
      if (!b) return;
      const falta = r.ini - t, pronto = r.ini && falta <= 0;
      if (pronto && !r.ev && r.it < r.g.it.length && r.d >= r.g.it[r.it][0]) { r.ev = { t: r.g.it[r.it][1], em: t }; r.it++; r.lado = Math.floor(Math.random() * 3); vibra(40); }
      if (r.ev && t - r.ev.em > 1700) r.ev = null;
      const caiu = t < r.caiu, tb = r.turbo > t, m = !r.ini || falta > 3000 ? 'espera' : falta > 0 ? 'conta' + Math.ceil(falta / 1000) : caiu ? 'caiu' : r.ev ? r.ev.t : tb ? 'turbo' : 'corre';
      if (r.modo !== m || b.dataset.m === undefined) {
        r.modo = m; b.dataset.m = m; b.style.transform = '';
        const T = { espera: ['Prepare os dedos!', 'Cada toque é um passo'], caiu: ['Escorregou!', 'Levantando…'], b: ['Pare! Casca de banana', 'Não toque aqui'], t: ['Toque sem parar!', 'Pegue o raio!'], turbo: ['TURBO!', 'Cada toque vale dois passos'], corre: ['Toque sem parar!', ''] }[m] || [String(Math.ceil(falta / 1000)), ''];
        poe($('pt'), esc(T[0])); poe($('ps'), esc(T[1])); if (m.startsWith('conta') && !calmo) bate($('pt'), 2);
        x.hidden = m !== 'b' && m !== 't'; if (!x.hidden) { x.dataset.l = r.lado; x.className = `extra-b ${m}`; poe(x, m === 'b' ? 'PULAR!' : `${ic('raio')} TURBO!`); }
      }
      if (!pronto) return;
      if (t - (r.ui || 0) > 90) { r.ui = t; $('eucorro').style.transform = `translateX(${(r.d * 100).toFixed(1)}cqw)`; $('pct').textContent = `${Math.floor(r.d * 100)}%`; $('lugar').textContent = r.g.ph === 'j' && r.g.dec > 2500 ? `Você está em ${this.lugar()}º` : 'Corra!'; }
      // cada celular começa a contar de um ponto sorteado, para os envios não chegarem todos juntos
      if (t - Math.max(r.env, r.ini - r.at * r.g.ca) >= r.g.ca) { r.env = t; manda({ t: 'cor', id: P.id, k: r.k, d: +r.d.toFixed(4), ms: t - r.ini, e: r.e || undefined }); }
    },
  };

  // ---------- cabo de guerra: vale tocar junto com a batida
  let C = null;
  const cabo = {
    foco(g) { return this.time(g) >= 0 && (g.ph === 'l' || g.ph === 'j'); },
    time: g => g.times.findIndex(t => t.g.includes(EU)),
    html(g) {
      const m = this.time(g), T = `Time ${TIMES[m]}`;
      if (m < 0) return espera('O jogo já começou!', '<p>Você entra na próxima rodada.</p>', 'cabo');
      const pl = `<div class="faixa">${g.times.map((t, i) => `<div class="t${i} ${i === m ? 'vez' : ''}"><span>${TIMES[i]}</span><b>${t.pt}</b></div>`).join('')}</div>`;
      if (g.ph === 'cfg') return `<div class="centro"><h2>Você está no ${T}</h2><div class="colegas t${m}">${g.times[m].g.map(i => `<p>${esc(nome(i))}</p>`).join('')}</div><p>Toque no ritmo do tambor. O jogo já vai começar.</p></div>`;
      if (g.ph === 'r') return espera(g.gan < 0 ? 'Empate!' : g.gan === m ? 'Seu time venceu a rodada!' : 'Caíram na lama!', pl, g.gan === m ? 'trofeu' : 'cabo');
      return `<div class="puxar t${m}x"><p class="fio"><span>${T}</span><span id="ganha"></span></p><button id="puxa" class="pisa redondo" type="button"><i id="aro"></i><b id="pq">Espere…</b><small>Toque junto com a batida</small></button><div class="trilho"><i id="forca" style="transform:scaleX(0)"></i></div></div>`;
    },
    muda(g, a) { if (g.ph === 'j' && a?.ph === 'l') vibra(80); if (g.ph === 'r' && a?.ph === 'j') { const v = g.gan === this.time(g); vibra(v ? [80, 40, 80, 40, 200] : 350); if (v) estoura(innerWidth / 2, innerHeight * 0.35, 110); } },
    depois(g) {
      if ((g.ph !== 'l' && g.ph !== 'j') || this.time(g) < 0) return;
      if (C?.k !== g.k) C = { k: g.k, ini: g.ph === 'l' ? 0 : Date.now() - g.dec, f: g.ph === 'l' ? 0 : -1, bat: -1, env: 0, at: Math.random(), desvio: 0, forca: 0, som: -1 };
      // voltou no meio da rodada: soma a partir de um valor maior que o último que o telão viu
      if (C.f < 0) C.f = (P.cabo?.k === g.k && P.cabo.f) || 0;
      if (g.ph === 'l') C.ini = fimEm();
      C.g = g; toque($('puxa'), () => this.puxa());
      if (g.ph === 'j') { const m = this.time(g), v = (m ? 1 : -1) * g.x; poe($('ganha'), v > 0.06 ? 'Vocês estão na frente!' : v < -0.06 ? 'Puxem mais forte!' : 'Empatado!'); }
      if (!C.anda) { C.anda = 1; const c = C, passo = () => { if (C !== c || S()?.m !== 'cabo' || S().g.k !== c.k || S().g.ph === 'r') { c.anda = 0; return; } this.passo(); requestAnimationFrame(passo); }; requestAnimationFrame(passo); }
    },
    puxa() {
      const c = C, t = Date.now() - (c?.ini || 1e15);
      if (t < -250) return;
      let i = 0; while (i < BATIDAS.length - 1 && Math.abs(BATIDAS[i + 1] + c.desvio - t) < Math.abs(BATIDAS[i] + c.desvio - t)) i++;
      const erro = t - BATIDAS[i] - c.desvio, d = Math.abs(erro);
      let q = d < 95 ? 1 : d < 160 ? 0.7 : d < 230 ? 0.35 : 0;
      // apertar sem parar não ajuda: o segundo toque na mesma batida desconta
      if (i === c.bat) q = -Math.min(0.35, c.qb || 0);
      c.qb = i === c.bat ? 0 : q; c.bat = i;
      // aprende o atraso de cada pessoa em relação ao som da TV
      if (d < 260) c.desvio = Math.max(-240, Math.min(240, c.desvio + erro * 0.16));
      if (q > 0) c.f += q; else if (q < 0) c.f = Math.max(0, c.f + q);
      c.forca = Math.max(0, Math.min(1, c.forca + (q > 0 ? q * 0.2 : -0.15)));
      P.cabo = { k: c.k, f: c.f };
      const b = $('pq'); if (b) { b.textContent = q >= 1 ? 'Perfeito!' : q >= 0.7 ? 'Boa!' : q > 0 ? 'Quase!' : q < 0 ? 'Uma vez só!' : 'Fora do ritmo'; if (!calmo) bate(b, 1.4); $('puxa').dataset.q = q >= 0.7 ? 'bom' : q > 0 ? 'meio' : 'ruim'; }
      vibra(q >= 0.7 ? 25 : 8);
    },
    passo() {
      const c = C, a = $('aro'), t = Date.now() - c.ini;
      if (!a || !c.ini) return;
      const p = $('pq');
      if (t < -900) { const s = contar(-t); if (s && p.textContent !== s) { p.textContent = s; p.className = 'num'; bate(p, 1.8); } a.style.transform = 'scale(1.9)'; a.style.opacity = 0; return; }
      let i = 0; while (i < BATIDAS.length - 1 && BATIDAS[i] < t) i++;
      const antes = BATIDAS[i - 1] ?? -800, f = Math.max(0, Math.min(1, (t - antes) / (BATIDAS[i] - antes)));
      // o aro fecha no botão exatamente na batida
      a.style.transform = `scale(${(1.9 - 0.9 * f).toFixed(3)})`; a.style.opacity = 0.25 + f * 0.75;
      if (i !== c.som) { c.som = i; if (t > 0) { p.className = ''; if (p.textContent.length < 2 || p.textContent === 'Espere…') p.textContent = 'Agora!'; if (!calmo) bate($('puxa'), 1.05); } }
      $('forca').style.transform = `scaleX(${c.forca})`;
      if (t > 0 && Date.now() - Math.max(c.env, c.ini - c.at * c.g.ca) >= c.g.ca && c.f !== c.ef) { c.env = Date.now(); c.ef = c.f; salva(); manda({ t: 'cab', id: P.id, k: c.k, f: +c.f.toFixed(2) }); }
    },
  };

  // ---------- torta na cara
  const torta = {
    foco: g => g.d.includes(EU) && 'pbo'.includes(g.ph),
    html(g) {
      const r = minha(g.k), joga = g.d.includes(EU), outro = nome(g.d.find(i => i !== EU)), [a, b] = g.d;
      if (g.ph === 't') {
        const v = g.gn[EU] || 0;
        if (g.vit.includes(EU)) return `<div class="centro result ruim levou">${CREME}<span class="av-eu">${medalha(eu().e)}</span><h2>Torta na cara!</h2><p>${g.vit.length > 1 ? 'Ninguém apertou a tempo: torta nos dois!' : g.pr === EU ? `A resposta certa era ${esc(g.certa)}.` : `${esc(nome(g.gan))} acertou primeiro.`}</p></div>`;
        if (joga) return `<div class="centro result boa">${estouro(ic('certo'), 'verde')}<h2>Você escapou!</h2><b class="ganho">+${fmt(v)}</b><p>A torta foi para ${esc(outro)}.</p></div>`;
        return espera(g.vit.length > 1 ? 'Torta nos dois!' : `Torta em ${nome(g.vit[0])}!`, v ? `<b class="ganho2">+${fmt(v)}</b><p>Você acertou o palpite!</p>` : g.ap[EU] ? '<p>Seu palpite não deu certo desta vez.</p>' : '', 'torta');
      }
      if (g.ph === 'w') return espera('Lá vem a torta…', joga ? '<p>Será na sua cara?</p>' : '<p>Olhe o telão!</p>', 'torta');
      if (!joga) {
        const foi = r.ap || g.ap[EU];
        if (g.ph === 'o' || g.ph === 's') return espera(`${nome(g.pr)} apertou primeiro!`, '<p>Agora é acertar ou levar torta na cara.</p>', 'torta');
        return `<div class="cartao"><p class="fio"><span>Duelo ${g.i + 1} de ${g.n}</span><span>Vale 200</span></p><h2>${foi ? 'Palpite dado! Olhe o telão.' : 'Quem vai ganhar o duelo?'}</h2><div class="gente2">${[a, b].map(i => `<button data-ap2="${i}" class="${foi === i ? 'on' : ''}" ${foi ? 'disabled' : ''}>${medalha(S().pl.find(p => p.i === i)?.e)}${esc(nome(i))}</button>`).join('')}</div></div>`;
      }
      if (g.ph === 'v') return espera('Você está no duelo!', `<p class="faz">Contra ${esc(outro)}</p><p>Quem apertar primeiro responde. Quem perder leva torta na cara!</p>`, 'torta');
      const titulo = `<h2 class="${g.t.length > 85 ? 'g' : ''}">${esc(g.t)}</h2>`;
      if (g.ph === 'p' || g.ph === 'b') return `<div class="perg buz">${titulo}<button id="buz" class="pisa redondo ${g.ph === 'b' ? 'vai' : ''}" type="button"><b>${g.ph === 'b' ? (r.bz != null ? 'Apertou!' : 'APERTE!') : 'Espere…'}</b><small>${g.ph === 'b' ? '' : 'Apertar antes da hora trava o botão'}</small></button></div>`;
      if (g.pr !== EU) return espera(`${outro} foi mais rápido!`, `<p>${g.ph === 's' ? 'E a resposta é…' : 'Torça para a resposta sair errada.'}</p>${g.ph === 's' ? pontinhos : ''}`, 'relogio');
      const m = r.o ?? g.r;
      if (m != null) return `<div class="centro travada"><h2>E a resposta é…</h2><div class="op o${m}"><b>${LETRAS[m]}</b><span>${esc(g.o[m])}</span></div>${pontinhos}</div>`;
      return `<div class="perg"><p class="fio"><span>Você apertou primeiro!</span></p><div class="trilho"><i id="bar"></i></div>${titulo}<div class="ops">${g.o.map((x, i) => `<button class="op o${i}" data-rsp="${i}"><b>${LETRAS[i]}</b><span>${esc(x)}</span></button>`).join('')}</div></div>`;
    },
    muda(g, a) {
      const joga = g.d.includes(EU), novo = g.ph !== a?.ph || g.k !== a?.k;
      if (!novo) return;
      if (g.ph === 'v' && joga) vibra([80, 50, 80, 50, 80]);
      if (g.ph === 'b' && joga) { minha(g.k).abriu = Date.now(); vibra(60); }
      if (g.ph === 'o' && g.pr === EU) vibra([40, 40, 40]);
      if (g.ph === 't') { if (g.vit.includes(EU)) vibra([400, 80, 200]); else if (g.gn[EU]) { vibra([60, 40, 60]); estoura(innerWidth / 2, innerHeight * 0.32, 80); } }
    },
    depois(g) {
      toque($('buz'), () => {
        const r = minha(g.k), h = S().g, t = Date.now();
        if (h.ph === 'p') { r.cedo = t; vibra(150); const b = $('buz'); b.classList.add('preso'); setTimeout(() => b.classList.remove('preso'), 900); return; }
        if (h.ph !== 'b' || r.bz != null || t - (r.cedo || 0) < 900) return;
        r.bz = t - (r.abriu || t); vibra(100); envia({ t: 'bz', id: P.id, k: h.k, ms: r.bz }); pinta();
      });
    },
    clica(g, d) {
      const r = minha(g.k);
      if (d.ap2 && !r.ap) { r.ap = d.ap2; vibra(20); envia({ t: 'apt', id: P.id, k: g.k, o: d.ap2 }); pinta(); }
      if (d.rsp != null && r.o == null) { r.o = +d.rsp; vibra(30); envia({ t: 'rsp', id: P.id, k: g.k, o: r.o }); pinta(); }
    },
  };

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
  return { telas: { corrida, cabo, torta, bomba, impostor }, formularios };
}
