/**
 * Le animazioni del duello: carte che volano, numeri dei danni, monete, striscioni. Tutte con la
 * Web Animations API (`el.animate`), che restituisce una promessa di fine: così lo schermo può
 * aspettare un KO prima di togliere la creatura, senza contare i millisecondi a mano.
 *
 * Le animazioni CSS si spengono da sole con «riduci movimento» (lo fa `gioco.css`), queste no:
 * ognuna guarda `movimentoRidotto()` e, se serve, salta il movimento e lascia solo la dissolvenza.
 *
 * Tutto ciò che vola sta nello STRATO: un livello fisso sopra il tavolo, che non prende i tocchi.
 * Le posizioni sono quelle dello schermo (`getBoundingClientRect`), così una carta può partire
 * dalla mano e arrivare in panchina qualunque sia il layout.
 */

export function movimentoRidotto(): boolean {
  return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function fine(a: Animation): Promise<void> {
  return a.finished.then(
    () => undefined,
    () => undefined,
  );
}

/** Un pezzo di HTML che va da un rettangolo all'altro e sparisce. `ms` = durata del volo. */
export async function vola(strato: HTMLElement, contenuto: string, da: DOMRect, a: DOMRect, ms: number, classe = ""): Promise<void> {
  if (movimentoRidotto() || !da.width || !a.width) return;
  const el = document.createElement("div");
  el.className = `du-volante ${classe}`;
  el.innerHTML = contenuto;
  Object.assign(el.style, { left: `${da.left}px`, top: `${da.top}px`, width: `${da.width}px`, height: `${da.height}px` });
  // Le carte dentro (`.carta`) si misurano con --w: il CSS lo prende da qui.
  el.style.setProperty("--vw", `${da.width}px`);
  strato.append(el);
  const dx = a.left + a.width / 2 - (da.left + da.width / 2);
  const dy = a.top + a.height / 2 - (da.top + da.height / 2);
  const scala = Math.min(a.width / da.width, a.height / da.height);
  const anim = el.animate(
    [
      { transform: "translate(0, 0) scale(1)", opacity: 1 },
      { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 30}px) scale(${(1 + scala) / 2 + 0.1})`, opacity: 1, offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px) scale(${scala})`, opacity: 0.9 },
    ],
    { duration: ms, easing: "cubic-bezier(.4,.1,.3,1)" },
  );
  await fine(anim);
  el.remove();
}

/** Un numero (o una parola) che sale da una creatura e svanisce: danni, cure, condizioni. */
export function numero(strato: HTMLElement, sopra: Element, testo: string, classe = ""): void {
  const r = sopra.getBoundingClientRect();
  if (!r.width) return;
  const el = document.createElement("div");
  el.className = `du-numero ${classe}`;
  el.textContent = testo;
  Object.assign(el.style, { left: `${r.left + r.width / 2}px`, top: `${r.top + r.height * 0.38}px` });
  strato.append(el);
  const ridotto = movimentoRidotto();
  const anim = el.animate(
    ridotto
      ? [{ opacity: 1 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }]
      : [
          { transform: "translate(-50%, 0) scale(.6)", opacity: 0 },
          { transform: "translate(-50%, -14px) scale(1.25)", opacity: 1, offset: 0.18 },
          { transform: "translate(-50%, -26px) scale(1)", opacity: 1, offset: 0.7 },
          { transform: "translate(-50%, -48px) scale(1)", opacity: 0 },
        ],
    { duration: 1100, easing: "ease-out" },
  );
  void fine(anim).then(() => el.remove());
}

/** L'attaccante scatta verso l'avversario e torna (verso: -1 = in su, 1 = in giù). */
export function slancio(el: Element | null, verso: 1 | -1): Promise<void> {
  if (!el || movimentoRidotto()) return Promise.resolve();
  const anim = el.animate(
    [
      { transform: "translateY(0) scale(1)" },
      { transform: `translateY(${-verso * 6}px) scale(.97)`, offset: 0.25 },
      { transform: `translateY(${verso * 34}px) scale(1.08)`, offset: 0.55 },
      { transform: "translateY(0) scale(1)" },
    ],
    { duration: 520, easing: "ease-in-out" },
  );
  return fine(anim);
}

/** La creatura colpita trema (più forte se il colpo è sul punto debole). */
export function scossa(el: Element | null, forte = false): void {
  if (!el || movimentoRidotto()) return;
  const a = forte ? 9 : 5;
  el.animate(
    [
      { transform: "translateX(0)", filter: "brightness(1)" },
      { transform: `translateX(${-a}px)`, filter: "brightness(2.2)", offset: 0.15 },
      { transform: `translateX(${a}px)`, offset: 0.35 },
      { transform: `translateX(${-a / 2}px)`, filter: "brightness(1.3)", offset: 0.6 },
      { transform: "translateX(0)", filter: "brightness(1)" },
    ],
    { duration: forte ? 520 : 400 },
  );
}

/** Una creatura che arriva in campo (dall'alto, con un piccolo rimbalzo). */
export function entra(el: Element, ritardo = 0): Promise<void> {
  const anim = el.animate(
    movimentoRidotto()
      ? [{ opacity: 0 }, { opacity: 1 }]
      : [
          { transform: "translateY(-18px) scale(1.25)", opacity: 0 },
          { transform: "translateY(2px) scale(.96)", opacity: 1, offset: 0.7 },
          { transform: "none", opacity: 1 },
        ],
    { duration: 420, delay: ritardo, easing: "ease-out", fill: "backwards" },
  );
  return fine(anim);
}

/** Il bagliore dell'evoluzione. */
export function bagliore(el: Element | null): void {
  if (!el) return;
  el.animate(
    [
      { filter: "brightness(1)", transform: "scale(1)" },
      { filter: "brightness(3) saturate(0)", transform: movimentoRidotto() ? "none" : "scale(1.1)", offset: 0.35 },
      { filter: "brightness(1)", transform: "scale(1)" },
    ],
    { duration: 900, easing: "ease-out" },
  );
}

/** Il KO: la creatura sbiadisce, scende e si spegne. Si aspetta la fine prima di toglierla. */
export function svanisci(el: Element | null): Promise<void> {
  if (!el) return Promise.resolve();
  const anim = el.animate(
    [
      { opacity: 1, transform: "none", filter: "grayscale(0)" },
      { opacity: 1, transform: "rotate(-4deg)", filter: "grayscale(1) brightness(1.6)", offset: 0.3 },
      { opacity: 0, transform: movimentoRidotto() ? "none" : "translateY(16px) rotate(6deg) scale(.7)", filter: "grayscale(1)" },
    ],
    { duration: 650, easing: "ease-in", fill: "forwards" },
  );
  return fine(anim);
}

/** Un piccolo «pop» per ciò che compare (un'icona d'energia, un segno di condizione). */
export function pop(el: Element | null): void {
  if (!el || movimentoRidotto()) return;
  el.animate([{ transform: "scale(0)" }, { transform: "scale(1.5)", offset: 0.6 }, { transform: "scale(1)" }], { duration: 380, easing: "ease-out" });
}

const SOLE =
  '<svg viewBox="0 0 40 40" aria-hidden="true"><g stroke="currentColor" stroke-width="3" stroke-linecap="round">' +
  Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4;
    return `<path d="M${20 + Math.cos(a) * 12.5} ${20 + Math.sin(a) * 12.5}L${20 + Math.cos(a) * 17} ${20 + Math.sin(a) * 17}"/>`;
  }).join("") +
  '</g><circle cx="20" cy="20" r="8.5" fill="currentColor"/></svg>';
const LUNA = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M25 6a14 14 0 1 0 9 22A11.5 11.5 0 0 1 25 6z" fill="currentColor"/></svg>';

/**
 * Il lancio della moneta: gira e cade su testa (il sole) o croce (la luna), con la parola sotto.
 * Resta visibile `ms` in tutto; il giro dura al massimo 900 ms. `dentro` = dove disegnarla
 * (lo strato del tavolo, o il riquadro dell'introduzione).
 */
export async function moneta(dentro: HTMLElement, testa: boolean, ms: number, classe = ""): Promise<void> {
  const el = document.createElement("div");
  el.className = `du-moneta-scena ${classe}`;
  el.innerHTML = `<div class="du-moneta"><span class="du-faccia du-faccia--testa">${SOLE}</span><span class="du-faccia du-faccia--croce">${LUNA}</span></div><span class="du-moneta-esito">${testa ? "Testa" : "Croce"}</span>`;
  dentro.append(el);
  const moneta = el.querySelector<HTMLElement>(".du-moneta")!;
  const esito = el.querySelector<HTMLElement>(".du-moneta-esito")!;
  const giri = 4 * 360 + (testa ? 0 : 180);
  const giro = Math.min(900, ms * 0.6);
  if (movimentoRidotto()) moneta.style.transform = `rotateY(${testa ? 0 : 180}deg)`;
  else {
    const anim = moneta.animate(
      [
        { transform: "translateY(0) rotateY(0deg) scale(.8)" },
        { transform: `translateY(-46px) rotateY(${giri * 0.55}deg) scale(1.15)`, offset: 0.5 },
        { transform: `translateY(0) rotateY(${giri}deg) scale(1)` },
      ],
      { duration: giro, easing: "cubic-bezier(.3,.6,.4,1)", fill: "forwards" },
    );
    await fine(anim);
  }
  esito.classList.add("visto");
  await new Promise((r) => setTimeout(r, Math.max(0, ms - giro - 200)));
  const via = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: "forwards" });
  await fine(via);
  el.remove();
}

/** Lo striscione che attraversa il tavolo («Tocca a te»). */
export function striscione(strato: HTMLElement, testo: string, classe = "", ms = 1100): void {
  const el = document.createElement("div");
  el.className = `du-striscione ${classe}`;
  el.innerHTML = `<span></span>`;
  el.querySelector("span")!.textContent = testo;
  strato.append(el);
  const anim = el.animate(
    movimentoRidotto()
      ? [{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }]
      : [
          { transform: "translate(-50%, -50%) scaleY(0)", opacity: 0 },
          { transform: "translate(-50%, -50%) scaleY(1)", opacity: 1, offset: 0.15 },
          { transform: "translate(-50%, -50%) scaleY(1)", opacity: 1, offset: 0.8 },
          { transform: "translate(-50%, -50%) scaleY(0)", opacity: 0 },
        ],
    { duration: ms, easing: "ease-out" },
  );
  void fine(anim).then(() => el.remove());
}

/** Una carta giocata, mostrata in grande al centro per qualche istante (gli aiuti). */
export function cartaInMostra(strato: HTMLElement, contenuto: string, ms: number): void {
  const el = document.createElement("div");
  el.className = "du-in-mostra";
  el.innerHTML = contenuto;
  strato.append(el);
  const anim = el.animate(
    movimentoRidotto()
      ? [{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }]
      : [
          { transform: "translate(-50%, -50%) scale(.5) rotate(-8deg)", opacity: 0 },
          { transform: "translate(-50%, -50%) scale(1) rotate(0)", opacity: 1, offset: 0.15 },
          { transform: "translate(-50%, -50%) scale(1)", opacity: 1, offset: 0.85 },
          { transform: "translate(-50%, -60%) scale(.9)", opacity: 0 },
        ],
    { duration: ms, easing: "ease-out" },
  );
  void fine(anim).then(() => el.remove());
}

/**
 * Le posizioni di un insieme di elementi prima di un cambiamento, per animarli DOPO dal vecchio
 * posto al nuovo (la tecnica «FLIP»): così uno scambio fra attiva e panchina si vede scorrere
 * invece di saltare. Restituisce la funzione da chiamare dopo aver cambiato il DOM.
 */
export function ricordaPosizioni(elementi: Iterable<HTMLElement>, chiave: (el: HTMLElement) => string): (dopo: Iterable<HTMLElement>) => void {
  const prima = new Map<string, DOMRect>();
  for (const el of elementi) prima.set(chiave(el), el.getBoundingClientRect());
  return (dopo) => {
    if (movimentoRidotto()) return;
    for (const el of dopo) {
      const r0 = prima.get(chiave(el));
      if (!r0 || !r0.width) continue;
      const r1 = el.getBoundingClientRect();
      if (!r1.width) continue;
      const dx = r0.left - r1.left;
      const dy = r0.top - r1.top;
      const sx = r0.width / r1.width;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(sx - 1) < 0.01) continue;
      el.animate(
        [
          { transformOrigin: "0 0", transform: `translate(${dx}px, ${dy}px) scale(${sx})` },
          { transformOrigin: "0 0", transform: "none" },
        ],
        { duration: 420, easing: "cubic-bezier(.3,.7,.3,1)" },
      );
    }
  };
}
