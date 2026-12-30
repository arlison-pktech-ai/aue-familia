// Um controle só, na tela inteira: encostar é um passo, deslizar para os lados desvia e deslizar para cima pula.
const PUXAO = 24;   // px até um toque virar deslize: um dedo batendo rápido escorrega uns 10
const VOLTA = 34;   // px para emendar outro gesto sem tirar o dedo da tela

/**
 * Cada dedo é lido por si, então dá para correr com um polegar enquanto o outro desvia.
 * passo(x, y, quando) sai na hora em que o dedo encosta; desliza('e' | 'd' | 'c', x, y) sai assim que o sentido fica claro, sem esperar soltar.
 * Um deslize comprido vale uma pista só; para andar duas, são dois deslizes.
 */
export function leitor(passo, desliza) {
  const dedos = new Map();
  return {
    desce(id, x, y, quando) { dedos.set(id, { x, y, foi: '' }); passo(x, y, quando); },
    move(id, x, y) {
      const a = dedos.get(id);
      if (!a) return;
      const dx = x - a.x, dy = y - a.y;
      // enquanto o dedo continua no mesmo sentido, ou desce, a conta recomeça de onde ele está
      if (a.foi === 'c' ? dy < 0 : a.foi && dx * (a.foi === 'd' ? 1 : -1) > 0) { a.x = x; a.y = y; return; }
      if (dy > 0 && dy > Math.abs(dx)) { a.x = x; a.y = y; return; }
      const min = a.foi ? VOLTA : PUXAO, lado = Math.abs(dx);
      if (Math.max(lado, -dy) < min) return;
      a.foi = lado > -dy ? (dx > 0 ? 'd' : 'e') : 'c'; a.x = x; a.y = y;
      desliza(a.foi, x, y);
    },
    sobe(id) { dedos.delete(id); },
    solta() { dedos.clear(); },
  };
}

/** Liga o leitor a um elemento. As coordenadas saem em px a partir do canto dele. */
export function gestos(el, passo, desliza) {
  const l = leitor(passo, desliza), em = e => { const q = el.getBoundingClientRect(); return [e.pointerId, e.clientX - q.left, e.clientY - q.top]; };
  // sem isto o navegador rola, dá zoom ou volta de página no meio da corrida
  for (const t of ['touchstart', 'touchmove']) el.addEventListener(t, e => { if (e.cancelable) e.preventDefault(); }, { passive: false });
  el.addEventListener('contextmenu', e => e.preventDefault());
  el.addEventListener('pointerdown', e => { if (!(e.button > 0)) l.desce(...em(e), e.timeStamp); });
  el.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !e.buttons) return l.sobe(e.pointerId); for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) l.move(...em(q)); });
  for (const t of ['pointerup', 'pointercancel']) el.addEventListener(t, e => l.sobe(e.pointerId));
}
