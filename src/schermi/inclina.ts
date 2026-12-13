import { movimentoRidotto } from "./duello-effetti.ts";
import { impostazioni, quandoCambianoImpostazioni } from "./stato.ts";
import { vestiStrati } from "./strati-vista.ts";

/**
 * La carta reagisce (brief, sezione 7): sotto il mouse, o sotto il dito finché lo tieni giù, una
 * carta si inclina appena, come se la premessi nel punto in cui la tocchi, e il riflesso della
 * cromatica smette di scorrere da solo e segue il puntatore.
 *
 * Un solo ascoltatore per tutta la pagina (`installaInclinazione`, chiamata da `gioco.ts`): le
 * carte nascono e muoiono di continuo e non devono sapere niente di questo. Qui si scrivono solo
 * variabili CSS e la classe `inclinata`; il movimento lo fa `gioco.css` con un `transform`,
 * che il browser muove senza ridisegnare. I piccoli sollevamenti dell'album e dell'editor usano
 * `translate` e `scale`, proprietà a parte: così si sommano all'inclinazione invece di cancellarla.
 *
 * Niente inclinazione con «riduci movimento», sulle sagome delle carte mai viste e mentre trascini
 * una carta nel duello (la carta che si muove è un'altra, nello strato, e non prende i tocchi).
 */

/** Di quanto si inclina al massimo una carta, in gradi, col puntatore su un bordo. */
export const INCLINAZIONE_MASSIMA = 7;

/**
 * L'inclinazione col puntatore nel punto (`x`, `y`) della carta, in frazioni da 0 a 1 (0, 0 =
 * l'angolo in alto a sinistra; fuori da lì vale il bordo). `rx`/`ry` sono gradi per
 * `rotateX`/`rotateY`: il punto toccato va indietro. `luce` è la `background-position` del
 * riflesso, in %, che mette la striscia chiara sotto il puntatore: il gradiente è largo il triplo
 * della carta con la striscia a metà, quindi la posizione giusta è (1,4 − x) / 2.
 *
 * Per la cromatica (dall'11/12/2026) servono altre due cose: `sx`/`sy`, da −1 a 1, quanto il
 * puntatore sta lontano dal centro (il disegno scorre di tanto dietro il bordo arcobaleno: è il
 * 3D), e `px`/`py`, in %, il punto in cui cade la luce sul velo olografico.
 */
export function inclinazione(
  x: number,
  y: number,
): { rx: number; ry: number; luce: number; sx: number; sy: number; px: number; py: number } {
  const cx = Math.min(1, Math.max(0, x));
  const cy = Math.min(1, Math.max(0, y));
  const tondo = (n: number) => Math.round(n * 100) / 100 || 0;
  return {
    rx: tondo((0.5 - cy) * 2 * INCLINAZIONE_MASSIMA),
    ry: tondo((cx - 0.5) * 2 * INCLINAZIONE_MASSIMA),
    luce: Math.round((1.4 - cx) * 50),
    sx: tondo((cx - 0.5) * 2),
    sy: tondo((cy - 0.5) * 2),
    px: Math.round(cx * 100),
    py: Math.round(cy * 100),
  };
}

let attuale: HTMLElement | null = null;
let ultimo: PointerEvent | null = null;
let frame = 0;

function lascia(): void {
  ultimo = null;
  if (!attuale) return;
  attuale.classList.remove("inclinata");
  // Se la segue anche il telefono, al prossimo fotogramma torna sua (le variabili del dito erano altre).
  scritte.delete(attuale);
  attuale = null;
}

/** I valori di `inclinazione` come variabili CSS della carta: le legge `gioco.css`. */
function scrivi(el: HTMLElement, v: ReturnType<typeof inclinazione>): void {
  el.style.setProperty("--rx", `${v.rx}deg`);
  el.style.setProperty("--ry", `${v.ry}deg`);
  el.style.setProperty("--luce", `${v.luce}%`);
  el.style.setProperty("--sx", `${v.sx}`);
  el.style.setProperty("--sy", `${v.sy}`);
  el.style.setProperty("--px", `${v.px}%`);
  el.style.setProperty("--py", `${v.py}%`);
}

/**
 * La carta da inclinare sotto un evento, se ce n'è una che può. Col dito non vale `e.target`: il
 * browser tiene il dito attaccato all'elemento toccato per primo, quindi scorrendo la mano del
 * duello restava inclinata quella carta mentre il dito era già su un'altra.
 */
function cartaSotto(e: PointerEvent): HTMLElement | null {
  const sotto = e.pointerType === "touch" ? document.elementFromPoint(e.clientX, e.clientY) : e.target;
  const el = sotto instanceof Element ? sotto.closest<HTMLElement>(".carta") : null;
  if (!el || el.classList.contains("carta--ignota") || el.closest(".trascinando")) return null;
  return el;
}

function applica(): void {
  frame = 0;
  const e = ultimo;
  if (!e) return;
  const el = cartaSotto(e);
  // Anche la carta già inclinata torna dritta se «riduci movimento» si accende sotto il puntatore.
  const ridotto = movimentoRidotto();
  if (el !== attuale || ridotto) lascia();
  if (!el || ridotto) return;
  const r = el.getBoundingClientRect();
  if (!r.width || !r.height) return;
  scrivi(el, inclinazione((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height));
  vestiStrati(el);
  el.classList.add("inclinata");
  attuale = el;
}

function muovi(e: PointerEvent): void {
  // Il dito conta solo finché è giù; il mouse anche senza tasti (è il «sotto il mouse»).
  if (e.pointerType === "touch" && !e.buttons) return lascia();
  ultimo = e;
  if (!frame) frame = requestAnimationFrame(applica);
}

// ── Il telefono ───────────────────────────────────────────────────────────────────────────────

/*
 * IL TELEFONO CHE SI MUOVE (dall'11/12/2026, richiesta di Giulio): inclinando il telefono, le
 * carte CROMATICHE s'inclinano come sotto il dito, il disegno scorre dietro il bordo arcobaleno e
 * la fascia olografica va dove batte la luce. Le altre carte restano ferme: il 3D è della cromatica.
 *
 * Conta il MOVIMENTO, non come tieni il telefono: il punto di riposo lo segue piano (`RIPOSO_MS`),
 * quindi da fermo la carta torna dritta in qualunque posizione, in piedi come sdraiati. Il dito
 * vince sul telefono: la carta che stai toccando segue il dito, e quando lo alzi torna al telefono.
 *
 * Il sensore arriva solo su https (il sito pubblicato; dal telefono su `http://192.168…` niente).
 * Su iPhone Safari vuole il permesso, e lo si può chiedere solo dentro un tocco: lo si chiede al
 * primo tocco con una cromatica sullo schermo, o scegliendo «Seguono il telefono» nelle Opzioni.
 * Su Android non serve. Sul computer non arriva nessun evento e non succede niente.
 */

/** Di quanti gradi va mosso il telefono per portare la carta all'inclinazione massima. */
export const GRADI_TELEFONO = 16;

/** In quanto il punto di riposo raggiunge (per il 63%) come tieni il telefono adesso, in ms. */
export const RIPOSO_MS = 1500;

/**
 * Da beta e gamma del sensore (gradi: beta avanti/indietro, gamma di lato, col telefono dritto) ai
 * due assi DELLO SCHERMO, secondo quanto è girato (`screen.orientation.angle`: 0, 90, 180, 270).
 * `avanti` cresce quando il bordo alto dello schermo va indietro, `lato` quando ci va il destro.
 */
export function assiDelloSchermo(beta: number, gamma: number, angolo: number): { avanti: number; lato: number } {
  switch (((Math.round(angolo / 90) * 90) % 360 + 360) % 360) {
    case 90:
      return { avanti: -gamma, lato: beta };
    case 180:
      return { avanti: -beta, lato: -gamma };
    case 270:
      return { avanti: gamma, lato: -beta };
    default:
      return { avanti: beta, lato: gamma };
  }
}

/** Il punto di riposo dopo `dtMs`: si avvicina a `ora` piano, tanto più quanto più tempo è passato. */
export function avvicina(riposo: number, ora: number, dtMs: number): number {
  return riposo + (ora - riposo) * (1 - Math.exp(-Math.max(0, dtMs) / RIPOSO_MS));
}

/**
 * Il punto della carta (0–1, come quello del puntatore per `inclinazione`) per un telefono mosso di
 * `avanti`/`lato` gradi dal riposo. Come col dito, il bordo che va indietro va indietro anche sullo
 * schermo: il bordo alto indietro è il puntatore in alto, il destro è il puntatore a destra.
 */
export function puntoDalTelefono(avanti: number, lato: number): { x: number; y: number } {
  return { x: 0.5 + lato / (2 * GRADI_TELEFONO), y: 0.5 - avanti / (2 * GRADI_TELEFONO) };
}

/** Le carte già scritte col telefono, coi valori di allora: si riscrive solo chi è cambiato. */
let scritte = new WeakMap<HTMLElement, string>();
let riposo: { avanti: number; lato: number } | null = null;
let quando = 0;
let meta = { x: 0.5, y: 0.5 };
const liscio = { x: 0.5, y: 0.5 };
let giroFrame = 0;
let inAscolto = false;
let permessoChiesto = false;
/** È arrivato almeno un evento vero: il sensore c'è e il permesso pure, non serve chiedere. */
let ricevuto = false;

function suOrientamento(e: DeviceOrientationEvent): void {
  // Spento dalle Opzioni: le carte le ha già raddrizzate `fermaTelefono` (vedi `installaInclinazione`).
  if (e.beta == null || e.gamma == null || !impostazioni().telefono) return;
  ricevuto = true;
  const angolo = screen.orientation?.angle ?? Number((window as unknown as { orientation?: number }).orientation ?? 0);
  const ora = assiDelloSchermo(e.beta, e.gamma, angolo);
  // Un salto (lo schermo che gira, gamma che scavalca ±90° col telefono in piedi): si riparte da qui.
  if (!riposo || Math.abs(ora.avanti - riposo.avanti) > 45 || Math.abs(ora.lato - riposo.lato) > 45) riposo = { ...ora };
  else {
    const dt = e.timeStamp - quando;
    riposo = { avanti: avvicina(riposo.avanti, ora.avanti, dt), lato: avvicina(riposo.lato, ora.lato, dt) };
  }
  quando = e.timeStamp;
  meta = puntoDalTelefono(ora.avanti - riposo.avanti, ora.lato - riposo.lato);
  if (!giroFrame) giroFrame = requestAnimationFrame(seguiTelefono);
}

/** Un fotogramma: le cromatiche sullo schermo (tranne quella sotto il dito) prendono il telefono. */
function seguiTelefono(): void {
  giroFrame = 0;
  if (!impostazioni().telefono || movimentoRidotto() || document.hidden) return fermaTelefono();
  // Un po' di morbidezza: il sensore trema, e la carta non deve tremare con lui.
  liscio.x += (meta.x - liscio.x) * 0.35;
  liscio.y += (meta.y - liscio.y) * 0.35;
  const v = inclinazione(liscio.x, liscio.y);
  const chiave = `${v.rx} ${v.ry} ${v.luce}`;
  for (const el of document.querySelectorAll<HTMLElement>(".carta.cromatica")) {
    if (el === attuale || scritte.get(el) === chiave || el.classList.contains("carta--ignota") || el.closest(".trascinando")) continue;
    scrivi(el, v);
    vestiStrati(el);
    el.classList.add("inclinata", "al-telefono");
    scritte.set(el, chiave);
  }
}

/** Le carte tornano dritte e smettono di seguire il telefono (finché non si muove di nuovo). */
function fermaTelefono(): void {
  for (const el of document.querySelectorAll<HTMLElement>(".al-telefono")) {
    if (el !== attuale) el.classList.remove("inclinata");
    el.classList.remove("al-telefono");
  }
  scritte = new WeakMap();
  riposo = null;
  liscio.x = liscio.y = meta.x = meta.y = 0.5;
}

function ascoltaTelefono(): void {
  if (inAscolto || typeof window === "undefined") return;
  inAscolto = true;
  window.addEventListener("deviceorientation", suOrientamento, { passive: true });
}

/**
 * Si mette in ascolto del telefono e, su iPhone, chiede il permesso. La domanda va fatta DENTRO un
 * tocco: fuori Safari rifiuta senza chiedere niente, e quel rifiuto bruciava la domanda vera. Per
 * questo l'ascolto parte comunque (se il permesso c'è già, gli eventi arrivano) e la domanda si fa
 * solo finché non è arrivato niente. `ancora`: dalle Opzioni si richiede anche dopo un primo
 * tentativo (un «no» Safari lo ricorda finché non lo si chiude, e allora la risposta è subito no).
 */
export function chiediTelefono(ancora = false): void {
  ascoltaTelefono();
  const D = (globalThis as { DeviceOrientationEvent?: { requestPermission?: () => Promise<string> } }).DeviceOrientationEvent;
  if (typeof D?.requestPermission !== "function" || ricevuto || (permessoChiesto && !ancora)) return;
  permessoChiesto = true;
  D.requestPermission().catch(() => {});
}

let installata = false;

/** Accende l'inclinazione su tutte le carte della pagina, una volta sola. */
export function installaInclinazione(doc: Document = document): void {
  if (installata) return;
  installata = true;
  doc.addEventListener("pointermove", muovi, { passive: true });
  doc.addEventListener("pointerdown", muovi, { passive: true });
  for (const fine of ["pointerup", "pointercancel"] as const) {
    doc.addEventListener(fine, (e) => e.pointerType !== "mouse" && lascia(), { passive: true });
  }
  // Il mouse esce dalla finestra: nessun pointermove lo dirà.
  doc.addEventListener("pointerout", (e) => !e.relatedTarget && lascia(), { passive: true });

  // Il telefono: si ascolta da subito (su Android basta). Il permesso di iPhone si chiede al primo
  // tocco con una cromatica in vista, che è il momento in cui la domanda ha un senso.
  if (impostazioni().telefono) ascoltaTelefono();
  doc.addEventListener(
    "click",
    () => impostazioni().telefono && !ricevuto && doc.querySelector(".carta.cromatica") && chiediTelefono(),
    { capture: true, passive: true },
  );
  quandoCambianoImpostazioni((i) => {
    if (!i.telefono) fermaTelefono();
  });
}
