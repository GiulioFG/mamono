/**
 * I comandi, come su una console portatile: frecce, A, B e START.
 *
 *   frecce / WASD          → spostare il cursore
 *   Z, J, Spazio, Invio    → A (conferma, avanti)
 *   X, K, Backspace        → B (indietro, annulla)
 *   Esc, M, P              → START (menu)
 *
 * Sul telefono si tocca: ogni schermata ha i suoi pulsanti. Fino al 06/12/2026 c'era anche una
 * pulsantiera a schermo (croce, A, B) per camminare nel mondo; se n'è andata col movimento. I
 * tasti non arrivano quando si sta scrivendo in un campo di testo.
 */

export type Tasto = "su" | "giu" | "sinistra" | "destra" | "a" | "b" | "start";

const MAPPA: Record<string, Tasto> = {
  ArrowUp: "su",
  ArrowDown: "giu",
  ArrowLeft: "sinistra",
  ArrowRight: "destra",
  w: "su",
  s: "giu",
  a: "sinistra",
  d: "destra",
  z: "a",
  j: "a",
  " ": "a",
  Enter: "a",
  x: "b",
  k: "b",
  Backspace: "b",
  Escape: "start",
  m: "start",
  p: "start",
};

type Ascoltatore = (t: Tasto, ripetuto: boolean) => void;
const ascoltatori: Ascoltatore[] = [];

function inUnCampo(e: Event): boolean {
  const t = e.target as HTMLElement | null;
  return !!t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable);
}

function emetti(t: Tasto, ripetuto: boolean): void {
  // L'ultimo arrivato ascolta per primo e solo lui: una scheda aperta sopra la regione si prende i
  // tasti, e la regione li riavrà quando la scheda smette di ascoltare.
  const f = ascoltatori[ascoltatori.length - 1];
  f?.(t, ripetuto);
}

/**
 * Il comando di un tasto premuto, o null se non è un comando (o si scrive in un campo, o c'è un
 * modificatore). Fuori da qui lo usa chi deve sapere che si sta usando la tastiera anche quando
 * i tasti vanno a un altro ascoltatore della pila (il modo tastiera del duello).
 */
export function tastoDi(e: KeyboardEvent): Tasto | null {
  if (inUnCampo(e) || e.ctrlKey || e.metaKey || e.altKey) return null;
  return MAPPA[e.key] ?? MAPPA[e.key.toLowerCase()] ?? null;
}

window.addEventListener("keydown", (e) => {
  const t = tastoDi(e);
  if (!t) return;
  e.preventDefault();
  emetti(t, e.repeat);
});

/**
 * Ascolta i comandi. Solo l'ultimo ascoltatore registrato li riceve (una pila: menu sopra
 * schermata, conferma sopra menu). Restituisce come smettere.
 */
export function ascolta(f: Ascoltatore): () => void {
  ascoltatori.push(f);
  return () => {
    const i = ascoltatori.lastIndexOf(f);
    if (i >= 0) ascoltatori.splice(i, 1);
  };
}
