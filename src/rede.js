// Transporte entre telão e celulares.
// O telão manda o estado pelo canal "tela"; os celulares respondem pelo canal "cel", que só o telão escuta.
// Com ?local na URL, tudo passa por BroadcastChannel (serve para testar em abas do mesmo navegador).
import { RealtimeClient } from '@supabase/realtime-js';
import { URL_TEMPO_REAL, CHAVE } from './config.js';

const LOCAL = new URLSearchParams(location.search).has('local');
export const sufixoLocal = LOCAL ? '&local' : '';
const canal = (sala, lado) => `aue-${sala}-${lado}`;
const espera = ms => new Promise(f => setTimeout(f, ms));

let cliente;
const rt = () => (cliente ??= new RealtimeClient(`${URL_TEMPO_REAL.replace(/^http/, 'ws')}/realtime/v1`, {
  params: { apikey: CHAVE },
}));

/** Escuta um canal. Devolve { envia, fecha }. */
function escuta(nome, aoReceber, aoMudar) {
  if (LOCAL) {
    const b = new BroadcastChannel(nome);
    b.onmessage = e => aoReceber(e.data);
    setTimeout(() => aoMudar(true));
    return { envia: m => b.postMessage(m), fecha: () => b.close() };
  }
  let ch, viva = true, tentativa = 0, espera;
  const liga = () => {
    const este = (ch = rt().channel(nome, { config: { broadcast: { self: false, ack: false } } }));
    este.on('broadcast', { event: 'm' }, m => aoReceber(m.payload));
    este.subscribe(st => {
      if (!viva || este !== ch) return;
      if (st === 'SUBSCRIBED') { tentativa = 0; return aoMudar(true); }
      aoMudar(false);
      clearTimeout(espera);
      espera = setTimeout(() => {
        if (!viva) return;
        const velho = ch;
        ch = null;
        rt().removeChannel(velho).catch(() => {}).then(() => viva && liga());
      }, Math.min(8000, 700 * 2 ** tentativa++));
    });
  };
  liga();
  return {
    envia: m => { if (ch?.state === 'joined') ch.send({ type: 'broadcast', event: 'm', payload: m }); },
    fecha: () => { viva = false; clearTimeout(espera); if (ch) rt().removeChannel(ch); },
  };
}

export function telao(sala, { mensagem, conexao }) {
  const tela = escuta(canal(sala, 'tela'), () => {}, conexao);
  // guarda os últimos ids: o celular repete o envio quando a rede falha
  const vistos = new Set();
  const cel = escuta(canal(sala, 'cel'), m => {
    if (!m || typeof m !== 'object' || vistos.has(m.mid)) return;
    vistos.add(m.mid);
    if (vistos.size > 500) vistos.delete(vistos.values().next().value);
    mensagem(m);
  }, () => {});
  return { publica: tela.envia, fecha() { tela.fecha(); cel.fecha(); } };
}

export function celular(sala, { estado, conexao }) {
  const tela = escuta(canal(sala, 'tela'), estado, conexao);
  const nome = canal(sala, 'cel');
  const b = LOCAL && new BroadcastChannel(nome);
  let fila = Promise.resolve();
  let falou = 0;
  const posta = async (m, vezes = 5) => {
    falou = Date.now();
    if (b) return b.postMessage(m);
    for (let i = 0; i < vezes; i++) {
      try {
        const r = await fetch(`${URL_TEMPO_REAL}/realtime/v1/api/broadcast`, {
          method: 'POST',
          headers: { apikey: CHAVE, 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: [{ topic: nome, event: 'm', payload: m, private: false }] }),
          signal: AbortSignal.timeout(vezes > 1 ? 6000 : 2500),
        });
        if (r.ok || (r.status >= 400 && r.status < 500 && r.status !== 429)) return;
      } catch { /* tenta de novo */ }
      if (vezes > 1) await espera(400 * (i + 1));
    }
  };
  /** Só a mais nova importa (corrida, cabo de guerra): enquanto uma viaja, as seguintes se substituem em vez de formar fila. */
  let novinha = null, viajando = false;
  const manda = async m => {
    novinha = m;
    if (viajando) return;
    viajando = true;
    while (novinha) { const x = novinha; novinha = null; await posta({ ...x, mid: Math.random().toString(36).slice(2) }, 1); }
    viajando = false;
  };
  // uma mensagem por vez, na ordem
  const envia = m => (fila = fila.then(() => posta({ ...m, mid: Math.random().toString(36).slice(2) })));
  return { envia, manda, falou: () => falou, fecha() { tela.fecha(); if (b) b.close(); } };
}
