import { aspettoDelLato, cartaDisegnata, htmlCarta, htmlRegole, type QualeAspetto } from "./carta-vista.ts";
import { movimentoRidotto } from "./duello-effetti.ts";

/**
 * L'ANTEPRIMA SOTTO IL MOUSE: fermo il mouse su una carta piccola, accanto compare la stessa carta
 * in grande e, se è col disegno, le sue regole (`htmlRegole`), perché il disegno non le dice. Così
 * nell'album, nell'editor dei mazzi e nel duello (le tue carte e quelle dell'avversario in campo)
 * si sa cosa fa una carta senza aprirla.
 *
 * Un solo ascoltatore per tutta la pagina, come l'inclinazione (`inclina.ts`): le carte nascono e
 * muoiono di continuo e non sanno niente di questo. Solo col MOUSE: col dito il passaggio non
 * esiste, e lì vale il tocco (la carta in grande, i dettagli del duello). L'anteprima non prende
 * tocchi (`pointer-events: none`) e sparisce appena premi, scorri o usi un tasto: è una cosa da
 * guardare, mai una che sta in mezzo a quello che fai.
 *
 * Niente anteprima sulle carte mai viste, su quelle coperte del duello (si vedrebbe la faccia),
 * mentre trascini, e dove la carta è già grande: la carta in grande e il dettaglio del duello.
 */

/** Quanto deve restare fermo il mouse su una carta prima che l'anteprima si apra, in ms. */
export const ATTESA_ANTEPRIMA = 280;
/** Sopra questa larghezza, in px, una carta provvisoria si legge già da sé: niente anteprima. */
export const LEGGIBILE_DA_SOLA = 200;
/** Spazio fra la carta sotto il mouse e l'anteprima, e dai bordi della finestra, in px. */
const STACCO = 14;

/** Le carte che hanno l'anteprima: quelle disegnate da `htmlCarta` e le creature in campo. */
const SELETTORE = ".carta, .du-tavolo .cr[data-carta]";
/** Dove la carta è già in grande (o ha le regole accanto), o non si deve vedere. */
const ESCLUSE = ".carta--ignota, .cr--coperta, .col-velo-carta, .du-modale--carta, .du-foglio-anteprima, .anteprima-carta, .trascinando";

export interface Rettangolo {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/**
 * Dove va un'anteprima larga `w` e alta `h` (px) accanto alla carta `r`, in una finestra
 * `larga`×`alta`: a destra se ci sta, se no a sinistra, all'altezza della carta e dentro la
 * finestra. Se non ci sta da nessuna parte sta sopra la carta, centrata: meglio coprirla che
 * tagliare l'anteprima, tanto il mouse ce l'hai già sopra e sai qual è.
 */
export function posizioneAnteprima(r: Rettangolo, w: number, h: number, larga: number, alta: number): { x: number; y: number } {
  const destra = r.right + STACCO;
  const sinistra = r.left - STACCO - w;
  const x =
    destra + w <= larga - STACCO
      ? destra
      : sinistra >= STACCO
        ? sinistra
        : Math.max(STACCO, Math.min(larga - STACCO - w, (r.left + r.right) / 2 - w / 2));
  const y = Math.max(STACCO, Math.min(alta - STACCO - h, (r.top + r.bottom) / 2 - h / 2));
  return { x: Math.round(x), y: Math.round(y) };
}

/**
 * L'HTML dell'anteprima di `el`, o null se non ne ha. Una carta col disegno si COPIA com'è
 * (aspetto, segni della Scalata, «nuova!»): rifarla con `htmlCarta` perderebbe la cromatica appena
 * trovata in una busta, che non è ancora quella scelta. La provvisoria piccola invece ha solo la
 * testa, e si rifà intera. Le creature in campo sono un ritaglio e si rifanno sempre, con l'aspetto
 * del loro lato (le carte dell'avversario normali, come nel resto del duello).
 */
export function htmlAnteprima(el: HTMLElement): string | null {
  const id = el.dataset.carta;
  if (!id) return null;
  const lato = el.closest<HTMLElement>("[data-lato]")?.dataset.lato === "1" ? 1 : 0;
  const aspetto: QualeAspetto = aspettoDelLato(lato);
  const eCarta = el.classList.contains("carta");
  const disegnata = eCarta ? el.classList.contains("carta--immagine") : cartaDisegnata(id, aspetto);
  // Una provvisoria già grande si legge: l'anteprima la ripeterebbe e basta.
  if (eCarta && !disegnata && el.getBoundingClientRect().width >= LEGGIBILE_DA_SOLA) return null;
  let carta: string;
  if (eCarta && disegnata) {
    const copia = el.cloneNode(true) as HTMLElement;
    copia.classList.remove("inclinata", "carta--piccola");
    for (const v of ["--rx", "--ry", "--luce"]) copia.style.removeProperty(v);
    carta = copia.outerHTML;
  } else {
    carta = htmlCarta(id, { aspetto });
  }
  const segni = el.dataset.potenziata ? { stelle: 0, potenziata: true } : undefined;
  const regole = disegnata ? htmlRegole(id, { segni, classe: "riquadro anteprima-regole" }) : "";
  return `<div class="anteprima-carta${regole ? " anteprima-carta--regole" : ""}" aria-hidden="true">${carta}${regole}</div>`;
}

let attesa = 0;
let sotto: HTMLElement | null = null;
let mostrata: HTMLElement | null = null;
let aperta: HTMLElement | null = null;
/** La carta su cui hai premesso: niente anteprima finché non ne esci. */
let premuta: HTMLElement | null = null;
let controllo = 0;

/** Toglie l'anteprima e quella in attesa. */
export function chiudiAnteprima(): void {
  clearTimeout(attesa);
  attesa = 0;
  cancelAnimationFrame(controllo);
  controllo = 0;
  aperta?.remove();
  aperta = null;
  mostrata = null;
}

function cartaSotto(e: Event): HTMLElement | null {
  const t = e.target;
  const el = t instanceof Element ? t.closest<HTMLElement>(SELETTORE) : null;
  if (!el || el.closest(ESCLUSE)) return null;
  return el;
}

function apri(el: HTMLElement): void {
  attesa = 0;
  if (!el.isConnected || el === premuta) return;
  const contenuto = htmlAnteprima(el);
  if (!contenuto) return;
  chiudiAnteprima();
  const box = document.createElement("div");
  box.innerHTML = contenuto;
  const a = box.firstElementChild as HTMLElement;
  a.classList.toggle("anteprima-carta--ferma", movimentoRidotto());
  document.body.append(a);
  const r = el.getBoundingClientRect();
  const { x, y } = posizioneAnteprima(r, a.offsetWidth, a.offsetHeight, window.innerWidth, window.innerHeight);
  a.style.left = `${x}px`;
  a.style.top = `${y}px`;
  aperta = a;
  mostrata = el;
  // Se la carta sparisce sotto il mouse fermo (si cambia schermata, il duello ridisegna la mano)
  // nessun evento lo dice: l'anteprima controlla a ogni fotogramma che la carta ci sia ancora.
  const guarda = () => {
    if (!mostrata?.isConnected) return chiudiAnteprima();
    controllo = requestAnimationFrame(guarda);
  };
  controllo = requestAnimationFrame(guarda);
}

function sopra(e: PointerEvent): void {
  if (e.pointerType !== "mouse") return;
  const el = cartaSotto(e);
  if (el === sotto) return;
  sotto = el;
  if (premuta && el !== premuta) premuta = null;
  if (el && el === mostrata) return;
  chiudiAnteprima();
  if (el && !e.buttons) attesa = window.setTimeout(() => apri(el), ATTESA_ANTEPRIMA);
}

function via(e: PointerEvent): void {
  // Il mouse esce dalla finestra: nessun pointerover lo dirà.
  if (e.relatedTarget) return;
  sotto = null;
  premuta = null;
  chiudiAnteprima();
}

function premi(): void {
  premuta = sotto;
  chiudiAnteprima();
}

let installata = false;

/** Accende l'anteprima sotto il mouse su tutte le carte della pagina, una volta sola. */
export function installaAnteprima(doc: Document = document): void {
  if (installata) return;
  installata = true;
  doc.addEventListener("pointerover", sopra, { passive: true });
  doc.addEventListener("pointerout", via, { passive: true });
  doc.addEventListener("pointerdown", premi, { passive: true, capture: true });
  for (const chiudi of ["keydown", "wheel"] as const) doc.addEventListener(chiudi, () => chiudiAnteprima(), { passive: true, capture: true });
  // Lo scorrimento di un contenitore non sale fino al documento: si ascolta in cattura.
  doc.addEventListener("scroll", () => chiudiAnteprima(), { passive: true, capture: true });
  window.addEventListener("blur", () => chiudiAnteprima());
}
