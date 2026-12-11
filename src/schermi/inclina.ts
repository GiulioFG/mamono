import { movimentoRidotto } from "./duello-effetti.ts";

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
  attuale = null;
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
  const { rx, ry, luce, sx, sy, px, py } = inclinazione((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
  el.style.setProperty("--rx", `${rx}deg`);
  el.style.setProperty("--ry", `${ry}deg`);
  el.style.setProperty("--luce", `${luce}%`);
  el.style.setProperty("--sx", `${sx}`);
  el.style.setProperty("--sy", `${sy}`);
  el.style.setProperty("--px", `${px}%`);
  el.style.setProperty("--py", `${py}%`);
  el.classList.add("inclinata");
  attuale = el;
}

function muovi(e: PointerEvent): void {
  // Il dito conta solo finché è giù; il mouse anche senza tasti (è il «sotto il mouse»).
  if (e.pointerType === "touch" && !e.buttons) return lascia();
  ultimo = e;
  if (!frame) frame = requestAnimationFrame(applica);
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
}
