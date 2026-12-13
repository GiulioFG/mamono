/**
 * Le animazioni del duello: carte che volano, numeri dei danni, monete, fasce. Tutte con la
 * Web Animations API (`el.animate`), che restituisce una promessa di fine: così lo schermo può
 * aspettare un KO prima di togliere la creatura, senza contare i millisecondi a mano.
 *
 * Dal 12/12/2026 (il giro quasi finale, «pixel art più ricco») vanno A SCATTI: ogni movimento salta
 * da una posa all'altra invece di scivolare, come in un gioco di una volta. Due modi, secondo il
 * caso: `scatti(n)` taglia in `n` pose un movimento che resta descritto da pochi fotogrammi (un
 * volo, un arrivo); `posa(...)` tiene ferma una posa fino alla successiva, dove le pose si
 * scelgono una per una (il numero del danno, la moneta, il colpo).
 *
 * Sono fatte solo di spostamenti (`transform`) e dissolvenze (`opacity`), niente `filter`: sono le
 * due cose che il browser muove senza ridisegnare, e sul telefono restano fluide (brief, sezione 7).
 * Le durate stanno tutte in `DURATE`.
 *
 * Le animazioni CSS si spengono da sole con «riduci movimento» (lo fa `gioco.css`), queste no:
 * ognuna guarda `movimentoRidotto()`. Con «riduci movimento» durano la metà (`durata`) e restano
 * solo le dissolvenze; quelle che sono solo movimento (il volo, lo slancio, la scossa, i frantumi,
 * le scintille, i coriandoli) saltano.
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

/** Il ritmo a scatti di un movimento intero: `n` pose dall'inizio alla fine. */
const scatti = (n: number): string => `steps(${n}, end)`;

/** Un fotogramma che resta fermo fino al prossimo (le pose scelte una per una). */
function posa(f: Keyframe, offset?: number): Keyframe {
  return offset === undefined ? { ...f, easing: "step-end" } : { ...f, offset, easing: "step-end" };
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
      { transform: `translate(${dx}px, ${dy}px) scale(${scala})`, opacity: 1 },
    ],
    { duration: ms, easing: scatti(6) },
  );
  await fine(anim);
  el.remove();
}

/**
 * Un numero (o una parola) che salta fuori da una creatura: danni, cure, condizioni. Compare
 * grande, rimbalza due volte e sale a gradini prima di spegnersi. Non si aspetta: va per conto suo.
 */
export function numero(strato: HTMLElement, sopra: Element, testo: string, classe = ""): void {
  const r = sopra.getBoundingClientRect();
  if (!r.width) return;
  const el = document.createElement("div");
  el.className = `du-numero ${classe}`;
  el.textContent = testo;
  Object.assign(el.style, { left: `${r.left + r.width / 2}px`, top: `${r.top + r.height * 0.38}px` });
  strato.append(el);
  const p = (y: number, s: number, o: number, offset: number) => posa({ transform: `translate(-50%, ${y}px) scale(${s})`, opacity: o }, offset);
  const anim = el.animate(
    movimentoRidotto()
      ? [{ opacity: 1 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }]
      : [p(0, 1.8, 1, 0), p(-8, 1.3, 1, 0.06), p(-18, 1, 1, 0.12), p(-12, 1, 1, 0.19), p(-16, 1, 1, 0.26), p(-14, 1, 1, 0.33), p(-20, 1, 1, 0.72), p(-28, 1, 1, 0.8), p(-36, 1, 0.5, 0.9), p(-44, 1, 0, 1)],
    { duration: 1100 },
  );
  void fine(anim).then(() => el.remove());
}

/** L'attaccante carica, scatta verso l'avversario e torna (verso: -1 = in su, 1 = in giù). */
export function slancio(el: Element | null, verso: 1 | -1): Promise<void> {
  if (!el || movimentoRidotto()) return Promise.resolve();
  const p = (y: number, s: number, offset: number) => posa({ transform: `translateY(${y}px) scale(${s})` }, offset);
  const anim = el.animate([p(0, 1, 0), p(-verso * 8, 0.96, 0.12), p(-verso * 8, 0.96, 0.3), p(verso * 22, 1.06, 0.42), p(verso * 38, 1.1, 0.54), p(verso * 20, 1.04, 0.72), p(0, 1, 0.86), p(0, 1, 1)], {
    duration: DURATE.attacco,
  });
  return fine(anim);
}

/**
 * La creatura colpita trema a scatti (più forte se il colpo è sul punto debole) e lampeggia. Con lo
 * strato, sopra le si accende anche il lampo bianco del colpo (`lampo`): un livello a parte, perché
 * sbiancare la creatura stessa vorrebbe un `filter`, che si ridisegna a ogni fotogramma.
 */
export function scossa(el: Element | null, forte = false, strato?: HTMLElement): void {
  if (!el || movimentoRidotto()) return;
  const a = forte ? 10 : 6;
  const p = (x: number, o: number, offset: number) => posa({ transform: `translateX(${x}px)`, opacity: o }, offset);
  el.animate([p(0, 1, 0), p(-a, 0.4, 0.1), p(a, 1, 0.26), p(-a, 0.4, 0.42), p(a / 2, 1, 0.58), p(-a / 2, 1, 0.74), p(0, 1, 0.88), p(0, 1, 1)], { duration: forte ? DURATE.colpoForte : DURATE.colpo });
  if (strato) lampo(strato, el);
}

/** Il lampo del colpo: un rettangolo bianco sopra chi è colpito, acceso e spento due volte. */
function lampo(strato: HTMLElement, el: Element): void {
  const r = el.getBoundingClientRect();
  if (!r.width) return;
  const luce = document.createElement("div");
  luce.className = "du-lampo";
  Object.assign(luce.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
  strato.append(luce);
  const anim = luce.animate([posa({ opacity: 0.9 }, 0), posa({ opacity: 0 }, 0.3), posa({ opacity: 0.6 }, 0.55), posa({ opacity: 0 }, 0.8), { opacity: 0 }], { duration: 140 });
  void fine(anim).then(() => luce.remove());
}

/**
 * Una creatura che arriva in campo: cala dall'alto, schiaccia sul tavolo, rimbalza e si assesta, e
 * sotto le si allarga un anello di luce. Fluida, non a scatti: è una carta, e le carte si muovono
 * lisce (scelta di Giulio, 13/12/2026; il resto del duello resta a quadretti). La promessa finisce
 * con la carta: l'anello dura un poco di più e nessuno lo aspetta.
 */
export function entra(el: Element, ritardo = 0): Promise<void> {
  const ridotto = movimentoRidotto();
  const ms = durata(DURATE.entra, ridotto);
  const anim = el.animate(
    ridotto
      ? [{ opacity: 0 }, { opacity: 1 }]
      : [
          { transform: "translateY(-30%) scale(1.16)", opacity: 0 },
          { transform: "translateY(0) scale(1.07, .9)", opacity: 1, offset: 0.55 },
          { transform: "scale(.97, 1.03)", offset: 0.8 },
          { transform: "none", opacity: 1 },
        ],
    { duration: ms, delay: ritardo, easing: ridotto ? "linear" : "cubic-bezier(.3,.7,.4,1)", fill: "backwards" },
  );
  if (!ridotto) anello(el, ritardo + ms * 0.55);
  return fine(anim);
}

/** L'anello sotto la carta che tocca il tavolo: un figlio della carta, che si toglie da sé. */
function anello(el: Element, ritardo: number): void {
  const giro = document.createElement("span");
  giro.className = "du-anello";
  el.append(giro);
  const anim = giro.animate(
    [
      { opacity: 0.9, transform: "scale(.92)" },
      { opacity: 0, transform: "scale(1.28)" },
    ],
    { duration: 380, delay: ritardo, easing: "ease-out", fill: "both" },
  );
  void fine(anim).then(() => giro.remove());
}

/**
 * Le carte si girano, tutte insieme (in preparazione, brief del gameplay nuovo §2): mezzo giro
 * fino a vederle di taglio, lì `cambia` ridisegna il tavolo (il dorso si mette o si toglie), poi
 * l'altro mezzo giro mostra l'altra faccia. Gli elementi devono restare gli stessi: di taglio la
 * faccia cambia sotto, e nessuno la vede cambiare. Tre pose per mezzo giro. Con «riduci movimento»
 * niente giro: il cambio e basta.
 */
export async function gira(elementi: Element[], cambia: () => void): Promise<void> {
  if (movimentoRidotto() || !elementi.length) {
    cambia();
    return;
  }
  const mezzo = DURATE.gira / 2;
  const andata = elementi.map((el) => el.animate([{ transform: "perspective(600px) rotateY(0deg)" }, { transform: "perspective(600px) rotateY(90deg)" }], { duration: mezzo, easing: scatti(3), fill: "forwards" }));
  await Promise.all(andata.map(fine));
  cambia();
  const ritorno = elementi.map((el) => el.animate([{ transform: "perspective(600px) rotateY(-90deg)" }, { transform: "perspective(600px) rotateY(0deg)" }], { duration: mezzo, easing: scatti(3) }));
  // L'andata le teneva di taglio (`fill`) finché non partiva il ritorno: adesso comanda lui.
  for (const a of andata) a.cancel();
  await Promise.all(ritorno.map(fine));
}

/**
 * La luce dell'evoluzione e del Risveglio: un livello bianco pieno nello strato, sopra la creatura,
 * che lampeggia tre volte allargandosi di un filo. Sotto, la creatura ha già la forma nuova: quando
 * la luce si spegne la cornice è cambiata. Le scintille intorno le mette `scintille`.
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
    ridotto
      ? [{ opacity: 0 }, { opacity: 1, offset: 0.35 }, { opacity: 0 }]
      : [
          posa({ opacity: 1, transform: "scale(1)" }, 0),
          posa({ opacity: 0.35, transform: "scale(1.04)" }, 0.22),
          posa({ opacity: 1, transform: "scale(1.08)" }, 0.4),
          posa({ opacity: 0.35, transform: "scale(1.08)" }, 0.6),
          posa({ opacity: 0.8, transform: "scale(1.12)" }, 0.78),
          { opacity: 0, transform: "scale(1.12)" },
        ],
    { duration: durata(DURATE.luce, ridotto) },
  );
  void fine(anim).then(() => luce.remove());
}

/**
 * Le scintille di una creatura che cambia forma: otto quadretti che partono dai suoi bordi e si
 * allontanano in quattro pose. Solo movimento: con «riduci movimento» non ci sono.
 */
export function scintille(strato: HTMLElement, el: Element | null, classe = ""): void {
  const r = el?.getBoundingClientRect();
  if (!r?.width || movimentoRidotto()) return;
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  for (let k = 0; k < 8; k++) {
    const ang = (k * Math.PI) / 4;
    const s = document.createElement("i");
    s.className = `du-scintilla ${classe}`;
    Object.assign(s.style, { left: `${cx + Math.cos(ang) * r.width * 0.46}px`, top: `${cy + Math.sin(ang) * r.height * 0.46}px` });
    strato.append(s);
    const dx = Math.cos(ang) * 34;
    const dy = Math.sin(ang) * 34;
    const anim = s.animate(
      [
        { transform: "translate(-50%, -50%) scale(1.6)", opacity: 1 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1)`, opacity: 1, offset: 0.75 },
        { transform: `translate(calc(-50% + ${dx * 1.3}px), calc(-50% + ${dy * 1.3}px)) scale(.5)`, opacity: 0 },
      ],
      { duration: 380, delay: (k % 2) * 60, easing: scatti(4), fill: "backwards" },
    );
    void fine(anim).then(() => s.remove());
  }
}

/**
 * Il KO: la creatura lampeggia e sparisce. Si aspetta la fine prima di toglierla. Con lo strato,
 * intanto si sbriciola (`frantumi`): i quadretti cadono per conto loro, anche dopo che è sparita.
 */
export function svanisci(el: Element | null, strato?: HTMLElement): Promise<void> {
  if (!el) return Promise.resolve();
  const ridotto = movimentoRidotto();
  if (strato && !ridotto) frantumi(strato, el);
  const p = (o: number, offset: number) => posa({ opacity: o, transform: "none" }, offset);
  const anim = el.animate(ridotto ? [{ opacity: 1 }, { opacity: 0 }] : [p(1, 0), p(0.15, 0.2), p(0.9, 0.4), p(0.15, 0.6), p(0.5, 0.8), { opacity: 0, transform: "none" }], {
    duration: durata(DURATE.ko, ridotto),
    fill: "forwards",
  });
  return fine(anim);
}

/**
 * La creatura messa KO va in pezzi: una griglia di quadretti grande quanto lei (i colori sono il
 * suo tipo, la notte e il chiaro del disegno, a scacchi) che si allarga e cade a scatti. I numeri
 * sono fissi, non a caso: lo stesso KO si sbriciola sempre uguale.
 */
function frantumi(strato: HTMLElement, el: Element): void {
  const r = el.getBoundingClientRect();
  if (!r.width) return;
  const colonne = 5;
  const righe = Math.max(3, Math.round((r.height / r.width) * colonne));
  const w = r.width / colonne;
  const h = r.height / righe;
  const tipo = getComputedStyle(el).getPropertyValue("--tipo").trim() || "#8a90a2";
  const colori = [tipo, "#0a061e", "#fff8e6", tipo, "#43366f"];
  for (let y = 0; y < righe; y++) {
    for (let x = 0; x < colonne; x++) {
      const q = document.createElement("i");
      q.className = "du-frantume";
      Object.assign(q.style, { left: `${r.left + x * w}px`, top: `${r.top + y * h}px`, width: `${Math.ceil(w)}px`, height: `${Math.ceil(h)}px`, background: colori[(x * 3 + y * 2) % colori.length] });
      strato.append(q);
      const dx = (x - (colonne - 1) / 2) * 9 + (((x * 7 + y * 13) % 5) - 2) * 3;
      const su = 6 + ((x * 5 + y * 3) % 4) * 4;
      const giu = 46 + (righe - y) * 5 + ((x * 11 + y * 7) % 3) * 8;
      const anim = q.animate(
        [
          { transform: "translate(0, 0) scale(1)", opacity: 1 },
          { transform: `translate(${dx * 0.5}px, ${-su}px) scale(.8)`, opacity: 1, offset: 0.3 },
          { transform: `translate(${dx}px, ${giu * 0.6}px) scale(.6)`, opacity: 1, offset: 0.75 },
          { transform: `translate(${dx * 1.2}px, ${giu}px) scale(.4)`, opacity: 0 },
        ],
        { duration: 460, delay: ((x + y) % 3) * 30, easing: scatti(6), fill: "backwards" },
      );
      void fine(anim).then(() => q.remove());
    }
  }
}

/** Un piccolo «pop» per ciò che compare (una gemma di mana, un segno di condizione). */
export function pop(el: Element | null): void {
  if (!el || movimentoRidotto()) return;
  el.animate([posa({ transform: "scale(0)" }, 0), posa({ transform: "scale(1.6)" }, 0.25), posa({ transform: "scale(1.3)" }, 0.5), posa({ transform: "scale(.9)" }, 0.75), { transform: "scale(1)" }], { duration: DURATE.pop });
}

/** Una fila di quadretti di un colore: `[riga, da, a]` (colonne comprese), in una griglia a pixel. */
function quadretti(colore: string, file: Array<[number, number, number]>): string {
  return `<path fill="${colore}" d="${file.map(([y, a, b]) => `M${a} ${y}h${b - a + 1}v1h-${b - a + 1}z`).join("")}"/>`;
}

/**
 * Il tondo di una moneta di 16 quadretti, rientrato di `m` dal bordo (0 il contorno, 1 il bordo
 * del metallo, 2 il metallo): si parte dal tondo pieno e lo si rosicchia di un quadretto per volta.
 */
function tondo(colore: string, m: number): string {
  const rientro = [5, 3, 2, 1, 1, 0, 0, 0];
  let dentro = (x: number, y: number): boolean => y >= 0 && y < 16 && x >= rientro[Math.min(y, 15 - y)] && x <= 15 - rientro[Math.min(y, 15 - y)];
  for (let k = 0; k < m; k++) {
    const prima = dentro;
    dentro = (x, y) => prima(x, y) && prima(x - 1, y) && prima(x + 1, y) && prima(x, y - 1) && prima(x, y + 1);
  }
  const file: Array<[number, number, number]> = [];
  for (let y = 0; y < 16; y++) {
    const xs = Array.from({ length: 16 }, (_, x) => x).filter((x) => dentro(x, y));
    if (xs.length) file.push([y, xs[0], xs[xs.length - 1]]);
  }
  return quadretti(colore, file);
}

/** Una faccia della moneta, disegnata a pixel: contorno, metallo, la luce in alto a sinistra e il segno. */
function faccia(metallo: string, luce: string, ombra: string, segno: string): string {
  return (
    '<svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">' +
    tondo("#0a061e", 0) +
    tondo(ombra, 1) +
    tondo(metallo, 2) +
    quadretti(luce, [
      [2, 5, 8],
      [3, 3, 4],
      [4, 3, 3],
      [5, 2, 2],
      [6, 2, 2],
    ]) +
    segno +
    "</svg>"
  );
}

/** Testa: il sole (un quadrato coi raggi) sull'oro. */
const SOLE = faccia(
  "#f2c94c",
  "#fff0a8",
  "#a8791a",
  quadretti("#8a5a10", [
    [6, 6, 9],
    [7, 6, 9],
    [8, 6, 9],
    [9, 6, 9],
    [3, 7, 8],
    [12, 7, 8],
    [7, 3, 3],
    [8, 3, 3],
    [7, 12, 12],
    [8, 12, 12],
    [4, 4, 4],
    [4, 11, 11],
    [11, 4, 4],
    [11, 11, 11],
  ]),
);
/** Croce: la falce di luna sull'argento azzurro. */
const LUNA = faccia(
  "#9fb0e6",
  "#e2e8ff",
  "#4a5490",
  quadretti("#232a5a", [
    [4, 7, 9],
    [5, 6, 7],
    [6, 5, 6],
    [7, 5, 6],
    [8, 5, 6],
    [9, 5, 6],
    [9, 10, 10],
    [10, 6, 10],
    [11, 7, 9],
  ]),
);

/** Le pose di mezzo giro della moneta: di faccia, inclinata, di taglio, inclinata dall'altra parte. */
const MEZZO_GIRO = [1, 0.6, 0.14, 0.6];

/**
 * Il lancio della moneta: sale, gira DAVVERO (a ogni mezzo giro si vede l'altra faccia: di taglio
 * la faccia cambia) e ricade su testa (il sole) o croce (la luna), con un rimbalzo e la parola
 * sotto. Resta visibile `ms` in tutto; il giro dura al massimo 900 ms. `dentro` = dove disegnarla
 * (il riquadro della presentazione). Con «riduci movimento» compare già ferma sulla faccia uscita.
 */
export async function moneta(dentro: HTMLElement, testa: boolean, ms: number): Promise<void> {
  const el = document.createElement("div");
  el.className = "du-moneta-scena";
  el.innerHTML = `<div class="du-moneta-volo"><div class="du-moneta"><span class="du-faccia du-faccia--testa">${SOLE}</span><span class="du-faccia du-faccia--croce">${LUNA}</span></div></div><span class="du-moneta-terra"></span><span class="du-moneta-esito">${testa ? "Testa" : "Croce"}</span>`;
  dentro.append(el);
  const volo = el.querySelector<HTMLElement>(".du-moneta-volo")!;
  const disco = el.querySelector<HTMLElement>(".du-moneta")!;
  const facce = [el.querySelector<HTMLElement>(".du-faccia--testa")!, el.querySelector<HTMLElement>(".du-faccia--croce")!];
  const esito = el.querySelector<HTMLElement>(".du-moneta-esito")!;
  const giro = Math.min(900, ms * 0.6);
  if (movimentoRidotto()) {
    facce[0].style.opacity = testa ? "1" : "0";
    facce[1].style.opacity = testa ? "0" : "1";
  } else {
    // Parte di testa: dopo un numero pari di mezzi giri è ancora testa, dopo uno dispari è croce.
    // Sotto i 600 ms di giro la metà dei mezzi giri: otto in 300 ms vorrebbero dire una posa ogni
    // 8 ms, meno di un fotogramma, e la moneta diventerebbe una macchia invece di girare.
    const corto = giro < 600;
    const mezzi = testa ? (corto ? 4 : 8) : corto ? 3 : 7;
    const pose = mezzi * MEZZO_GIRO.length;
    const schiaccia: Keyframe[] = [];
    const vista: [Keyframe[], Keyframe[]] = [[], []];
    for (let k = 0; k < mezzi; k++) {
      MEZZO_GIRO.forEach((s, j) => {
        const offset = (k * MEZZO_GIRO.length + j) / pose;
        schiaccia.push(posa({ transform: `scaleY(${s})` }, offset));
        // Di taglio (la terza posa) la faccia è già quella del mezzo giro dopo.
        const quale = (k + (j >= 2 ? 1 : 0)) % 2;
        vista[0].push(posa({ opacity: quale === 0 ? 1 : 0 }, offset));
        vista[1].push(posa({ opacity: quale === 1 ? 1 : 0 }, offset));
      });
    }
    schiaccia.push({ transform: "scaleY(1)" });
    vista[0].push({ opacity: testa ? 1 : 0 });
    vista[1].push({ opacity: testa ? 0 : 1 });
    const salita = [0, -34, -58, -72, -78, -72, -58, -34, 0, -10, 0];
    volo.animate(
      salita.map((y, i) => posa({ transform: `translateY(${y}px)` }, i / (salita.length - 1))),
      { duration: giro },
    );
    facce.forEach((f, i) => f.animate(vista[i], { duration: giro * 0.82, fill: "forwards" }));
    await fine(disco.animate(schiaccia, { duration: giro * 0.82, fill: "forwards" }));
    await new Promise((r) => setTimeout(r, giro * 0.18));
  }
  esito.classList.add("visto");
  await new Promise((r) => setTimeout(r, Math.max(0, ms - giro - 200)));
  const via = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: scatti(3), fill: "forwards" });
  await fine(via);
  el.remove();
}

/**
 * La fascia del cambio di turno («Tocca a te»): attraversa il tavolo. Entra da un lato in cinque
 * pose, si ferma al centro il tempo di leggerla ed esce dall'altro. `verso`: 1 = da sinistra a
 * destra (il tuo turno), -1 = da destra a sinistra (quello dell'avversario). Con «riduci
 * movimento» compare e scompare al centro.
 */
export function striscione(strato: HTMLElement, testo: string, classe = "", ms = 1100, verso: 1 | -1 = 1): void {
  const el = document.createElement("div");
  el.className = `du-striscione ${classe}`;
  el.innerHTML = `<span></span>`;
  el.querySelector("span")!.textContent = testo;
  strato.append(el);
  const a = (x: number) => `translate(${x}%, -50%)`;
  const anim = el.animate(
    movimentoRidotto()
      ? [{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }]
      : [
          { transform: a(-100 * verso), easing: scatti(5) },
          { transform: a(0), offset: 0.2, easing: "step-end" },
          { transform: a(0), offset: 0.8, easing: scatti(5) },
          { transform: a(100 * verso) },
        ],
    { duration: ms },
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
          { transform: "translate(-50%, -30%) scale(.4)", opacity: 0, easing: scatti(4) },
          { transform: "translate(-50%, -50%) scale(1)", opacity: 1, offset: 0.15, easing: "step-end" },
          { transform: "translate(-50%, -50%) scale(1)", opacity: 1, offset: 0.85, easing: scatti(3) },
          { transform: "translate(-50%, -64%) scale(.9)", opacity: 0 },
        ],
    { duration: ms },
  );
  void fine(anim).then(() => el.remove());
  return el;
}

/**
 * Una scritta grande attraverso il tavolo, con una riga sotto: il Tramonto quando comincia, l'evento
 * quando si annuncia e quando arriva. Si apre in altezza in quattro pose e si chiude, ma resta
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
          { transform: "translate(-50%, -50%) scaleY(0)", opacity: 1, easing: scatti(4) },
          { transform: "translate(-50%, -50%) scaleY(1.1)", opacity: 1, offset: 0.08, easing: "step-end" },
          { transform: "translate(-50%, -50%) scaleY(1)", opacity: 1, offset: 0.12, easing: "step-end" },
          { transform: "translate(-50%, -50%) scaleY(1)", opacity: 1, offset: 0.9, easing: scatti(3) },
          { transform: "translate(-50%, -50%) scaleY(0)", opacity: 1 },
        ],
    { duration: ms },
  );
  void fine(anim).then(() => el.remove());
  return anim;
}

/**
 * I coriandoli della vittoria: quadretti colorati che cadono a scatti dentro `dentro` (la scena
 * dell'esito) finché resta sullo schermo. Li muove il CSS (`.du-coriandolo`), qui si decidono solo
 * posto, colore, velocità e anticipo, con numeri fissi: niente caso, così due vittorie sono uguali.
 * Con «riduci movimento» non ci sono.
 */
export function coriandoli(dentro: HTMLElement, quanti = 44): void {
  if (movimentoRidotto()) return;
  const colori = ["var(--mm-rosa)", "var(--mm-oro)", "var(--mm-oro-luce)", "#7fc4e8", "var(--mm-verde)", "var(--mm-chiaro)"];
  const pezzi = Array.from({ length: quanti }, (_, k) => {
    const stile = `left:${(k * 37 + 11) % 100}%;--c:${colori[k % colori.length]};--t:${1500 + ((k * 53) % 9) * 140}ms;--r:${-((k * 71) % 17) * 120}ms;--d:${((k * 29) % 7) - 3}`;
    return `<i class="du-coriandolo${k % 3 === 0 ? " du-coriandolo--lungo" : ""}" style="${stile}"></i>`;
  }).join("");
  dentro.insertAdjacentHTML("afterbegin", `<div class="du-coriandoli" aria-hidden="true">${pezzi}</div>`);
}

/**
 * Le posizioni di un insieme di elementi prima di un cambiamento, per animarli DOPO dal vecchio
 * posto al nuovo (la tecnica «FLIP»): così uno scambio fra attiva e panchina si vede passare da un
 * posto all'altro (in cinque pose) invece di saltare. Restituisce la funzione da chiamare dopo aver
 * cambiato il DOM.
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
        easing: scatti(5),
      });
      void fine(anim).then(() => el.style.removeProperty("transform-origin"));
    }
  };
}
