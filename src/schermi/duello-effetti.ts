/**
 * Le animazioni del duello: carte che volano, numeri dei danni, monete, striscioni. Tutte con la
 * Web Animations API (`el.animate`), che restituisce una promessa di fine: così lo schermo può
 * aspettare un KO prima di togliere la creatura, senza contare i millisecondi a mano.
 *
 * Sono fatte solo di spostamenti (`transform`) e dissolvenze (`opacity`), niente `filter`: sono le
 * due cose che il browser muove senza ridisegnare, e sul telefono restano fluide (brief, sezione 7).
 * Le durate stanno tutte in `DURATE`.
 *
 * Le animazioni CSS si spengono da sole con «riduci movimento» (lo fa `gioco.css`), queste no:
 * ognuna guarda `movimentoRidotto()`. Con «riduci movimento» durano la metà (`durata`) e restano
 * solo le dissolvenze; quelle che sono solo movimento (il volo, lo slancio, la scossa) saltano.
 *
 * Tutto ciò che vola sta nello STRATO: un livello fisso sopra il tavolo, che non prende i tocchi.
 * Le posizioni sono quelle dello schermo (`getBoundingClientRect`), così una carta può partire
 * dalla mano e arrivare in panchina qualunque sia il layout.
 */

export function movimentoRidotto(): boolean {
  return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Quanto dura ogni movimento del duello, in ms. Evocazione, attacco e KO stanno fra 150 e 250 ms
 * (brief, sezione 7; lo controlla un test). Sono i movimenti, non i passi: quanto resta in vista
 * una mossa lo decide `durataVoce` (`duello-vista.ts`), e un tocco lo accorcia.
 */
export const DURATE = {
  /** Una carta dal mazzo alla mano (più `pescaFra` fra una carta e l'altra). */
  pesca: 240,
  pescaFra: 60,
  /** Evocazione: dalla mano (o dal mazzo) al suo posto in campo, poi l'arrivo. */
  evoca: 220,
  entra: 200,
  /** Fra una creatura e l'altra quando arrivano insieme (la preparazione). */
  entraFra: 90,
  /** Evoluzione: la carta che vola sulla creatura e la luce. */
  evolve: 240,
  luce: 250,
  /** Attacco: lo slancio dell'attaccante e la scossa di chi è colpito. */
  attacco: 240,
  colpo: 200,
  colpoForte: 250,
  ko: 250,
  /** Ciò che compare (una gemma di mana, un segno di condizione) e uno scambio di posto. */
  pop: 200,
  scambio: 240,
  /** Le carte coperte che si girano, tutto il giro: metà fino a vederle di taglio, metà dall'altra parte. */
  gira: 320,
} as const;

/** Una durata di `DURATE` com'è davvero: con «riduci movimento» la metà. */
export function durata(ms: number, ridotto = movimentoRidotto()): number {
  return ridotto ? Math.round(ms / 2) : ms;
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
    { duration: DURATE.attacco, easing: "ease-in-out" },
  );
  return fine(anim);
}

/**
 * La creatura colpita trema (più forte se il colpo è sul punto debole). Il lampo bianco di prima
 * era un `filter`: adesso il colpo si sente con un attimo di trasparenza, che costa niente.
 */
export function scossa(el: Element | null, forte = false): void {
  if (!el || movimentoRidotto()) return;
  const a = forte ? 9 : 5;
  el.animate(
    [
      { transform: "translateX(0)", opacity: 1 },
      { transform: `translateX(${-a}px)`, opacity: 0.55, offset: 0.15 },
      { transform: `translateX(${a}px)`, opacity: 1, offset: 0.4 },
      { transform: `translateX(${-a / 2}px)`, offset: 0.7 },
      { transform: "translateX(0)", opacity: 1 },
    ],
    { duration: forte ? DURATE.colpoForte : DURATE.colpo },
  );
}

/** Una creatura che arriva in campo (dall'alto, con un piccolo rimbalzo). */
export function entra(el: Element, ritardo = 0): Promise<void> {
  const anim = el.animate(
    movimentoRidotto()
      ? [{ opacity: 0 }, { opacity: 1 }]
      : [
          { transform: "translateY(-14px) scale(1.15)", opacity: 0 },
          { transform: "translateY(1px) scale(.98)", opacity: 1, offset: 0.7 },
          { transform: "none", opacity: 1 },
        ],
    { duration: durata(DURATE.entra), delay: ritardo, easing: "ease-out", fill: "backwards" },
  );
  return fine(anim);
}

/**
 * Le carte si girano, tutte insieme (in preparazione, brief del gameplay nuovo §2): mezzo giro
 * fino a vederle di taglio, lì `cambia` ridisegna il tavolo (il dorso si mette o si toglie), poi
 * l'altro mezzo giro mostra l'altra faccia. Gli elementi devono restare gli stessi: di taglio la
 * faccia cambia sotto, e nessuno la vede cambiare. Con «riduci movimento» niente giro: il cambio
 * e basta.
 */
export async function gira(elementi: Element[], cambia: () => void): Promise<void> {
  if (movimentoRidotto() || !elementi.length) {
    cambia();
    return;
  }
  const mezzo = DURATE.gira / 2;
  const andata = elementi.map((el) =>
    el.animate([{ transform: "perspective(600px) rotateY(0deg)" }, { transform: "perspective(600px) rotateY(90deg)" }], { duration: mezzo, easing: "ease-in", fill: "forwards" }),
  );
  await Promise.all(andata.map(fine));
  cambia();
  const ritorno = elementi.map((el) =>
    el.animate([{ transform: "perspective(600px) rotateY(-90deg)" }, { transform: "perspective(600px) rotateY(0deg)" }], { duration: mezzo, easing: "ease-out" }),
  );
  // L'andata le teneva di taglio (`fill`) finché non partiva il ritorno: adesso comanda lui.
  for (const a of andata) a.cancel();
  await Promise.all(ritorno.map(fine));
}

/**
 * La luce dell'evoluzione: un livello chiaro nello strato, sopra la creatura, che si accende e si
 * spegne. Prima la creatura stessa si sbiancava con un `filter`, che si ridisegna a ogni fotogramma.
 */
export function bagliore(strato: HTMLElement, el: Element | null): void {
  const r = el?.getBoundingClientRect();
  if (!r?.width) return;
  const luce = document.createElement("div");
  luce.className = "du-luce";
  Object.assign(luce.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
  strato.append(luce);
  const ridotto = movimentoRidotto();
  const anim = luce.animate(
    [
      { opacity: 0, transform: ridotto ? "none" : "scale(.85)" },
      { opacity: 1, transform: ridotto ? "none" : "scale(1.08)", offset: 0.35 },
      { opacity: 0, transform: ridotto ? "none" : "scale(1.15)" },
    ],
    { duration: durata(DURATE.luce), easing: "ease-out" },
  );
  void fine(anim).then(() => luce.remove());
}

/** Il KO: la creatura si piega, scende e si spegne. Si aspetta la fine prima di toglierla. */
export function svanisci(el: Element | null): Promise<void> {
  if (!el) return Promise.resolve();
  const ridotto = movimentoRidotto();
  const anim = el.animate(
    ridotto
      ? [{ opacity: 1 }, { opacity: 0 }]
      : [
          { opacity: 1, transform: "none" },
          { opacity: 0.85, transform: "rotate(-4deg) scale(.96)", offset: 0.3 },
          { opacity: 0, transform: "translateY(16px) rotate(6deg) scale(.7)" },
        ],
    { duration: durata(DURATE.ko, ridotto), easing: "ease-in", fill: "forwards" },
  );
  return fine(anim);
}

/** Un piccolo «pop» per ciò che compare (una gemma di mana, un segno di condizione). */
export function pop(el: Element | null): void {
  if (!el || movimentoRidotto()) return;
  el.animate([{ transform: "scale(0)" }, { transform: "scale(1.5)", offset: 0.6 }, { transform: "scale(1)" }], { duration: DURATE.pop, easing: "ease-out" });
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

/**
 * Una carta giocata, mostrata in grande al centro per qualche istante (gli aiuti, la forma in cui
 * l'avversario si evolve). Restituisce l'elemento: chi vuole farla volare altrove prima della fine
 * ne prende il posto e lo toglie.
 */
export function cartaInMostra(strato: HTMLElement, contenuto: string, ms: number): HTMLElement {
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
  return el;
}

/**
 * Una scritta grande attraverso il tavolo, con una riga sotto: il Tramonto quando comincia, l'evento
 * quando si annuncia e quando arriva. Come lo striscione si apre in altezza e si chiude, ma resta
 * `ms` (la si deve leggere: dice quanto vale); con «riduci movimento» compare e scompare soltanto.
 * `segno`: un disegno sopra il titolo (HTML già sicuro, quello dell'evento). Restituisce
 * l'animazione, per chi la vuole fermare con la pausa.
 */
export function annuncio(strato: HTMLElement, titolo: string, sotto: string, classe: string, ms: number, segno = ""): Animation {
  const el = document.createElement("div");
  el.className = `du-annuncio ${classe}`;
  el.innerHTML = `${segno}<span class="du-annuncio-titolo"></span><span class="du-annuncio-sotto"></span>`;
  el.querySelector(".du-annuncio-titolo")!.textContent = titolo;
  el.querySelector(".du-annuncio-sotto")!.textContent = sotto;
  strato.append(el);
  const anim = el.animate(
    movimentoRidotto()
      ? [{ opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 1, offset: 0.88 }, { opacity: 0 }]
      : [
          { transform: "translate(-50%, -50%) scaleY(0)", opacity: 0 },
          { transform: "translate(-50%, -50%) scaleY(1.06)", opacity: 1, offset: 0.08 },
          { transform: "translate(-50%, -50%) scaleY(1)", opacity: 1, offset: 0.12 },
          { transform: "translate(-50%, -50%) scaleY(1)", opacity: 1, offset: 0.88 },
          { transform: "translate(-50%, -50%) scaleY(0)", opacity: 0 },
        ],
    { duration: ms, easing: "ease-out" },
  );
  void fine(anim).then(() => el.remove());
  return anim;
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
      // L'origine nello stile, non nei fotogrammi: un `transformOrigin` animato porta tutta
      // l'animazione fuori dalla scheda grafica, come un `filter`.
      el.style.transformOrigin = "0 0";
      const anim = el.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${sx})` }, { transform: "none" }], {
        duration: DURATE.scambio,
        easing: "cubic-bezier(.3,.7,.3,1)",
      });
      void fine(anim).then(() => el.style.removeProperty("transform-origin"));
    }
  };
}
