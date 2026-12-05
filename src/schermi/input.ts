/**
 * I comandi, come su una console portatile: frecce, A, B e START.
 *
 *   frecce / WASD          → muoversi, spostare il cursore
 *   Z, J, Spazio, Invio    → A (conferma, parla, avanti)
 *   X, K, Backspace        → B (indietro, annulla, corri tenendolo premuto)
 *   Esc, M, P              → START (menu)
 *
 * Sul telefono (o con la finestra stretta) `creaPad` disegna la croce e i pulsanti sotto lo
 * schermo. Tastiera e pulsantiera passano dalla stessa strada: chi ascolta non sa da dove arriva
 * il comando. I tasti non arrivano quando si sta scrivendo in un campo di testo.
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
const tenuti = new Set<Tasto>();

function inUnCampo(e: Event): boolean {
  const t = e.target as HTMLElement | null;
  return !!t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable);
}

function emetti(t: Tasto, ripetuto: boolean): void {
  // L'ultimo arrivato ascolta per primo e solo lui: un dialogo aperto sopra il mondo si prende i
  // tasti, e il mondo li riavrà quando il dialogo smette di ascoltare.
  const f = ascoltatori[ascoltatori.length - 1];
  f?.(t, ripetuto);
}

window.addEventListener("keydown", (e) => {
  if (inUnCampo(e) || e.ctrlKey || e.metaKey || e.altKey) return;
  const t = MAPPA[e.key] ?? MAPPA[e.key.toLowerCase()];
  if (!t) return;
  e.preventDefault();
  tenuti.add(t);
  emetti(t, e.repeat);
});
window.addEventListener("keyup", (e) => {
  const t = MAPPA[e.key] ?? MAPPA[e.key.toLowerCase()];
  if (t) tenuti.delete(t);
});
window.addEventListener("blur", () => tenuti.clear());

/**
 * Ascolta i comandi. Solo l'ultimo ascoltatore registrato li riceve (una pila: menu sopra
 * mondo, dialogo sopra menu). Restituisce come smettere.
 */
export function ascolta(f: Ascoltatore): () => void {
  ascoltatori.push(f);
  return () => {
    const i = ascoltatori.lastIndexOf(f);
    if (i >= 0) ascoltatori.splice(i, 1);
  };
}

/** Il tasto è tenuto premuto adesso? (Per camminare finché si tiene la freccia.) */
export function premuto(t: Tasto): boolean {
  return tenuti.has(t);
}

/** La direzione tenuta premuta, se ce n'è una (l'ultima vince). */
export function direzioneTenuta(): Tasto | null {
  const dir: Tasto[] = ["su", "giu", "sinistra", "destra"];
  let ultima: Tasto | null = null;
  for (const t of tenuti) if (dir.includes(t)) ultima = t;
  return ultima;
}

/**
 * La pulsantiera a schermo: croce a sinistra, B e A a destra, START in mezzo. Si vede solo su
 * schermi a sfioramento o stretti (lo decide il CSS, classe `.pad`).
 */
export function creaPad(): HTMLElement {
  const pad = document.createElement("div");
  pad.className = "pad";
  pad.innerHTML = `
    <div class="pad-croce">
      <button type="button" data-tasto="su" aria-label="Su">▲</button>
      <button type="button" data-tasto="sinistra" aria-label="Sinistra">◀</button>
      <button type="button" data-tasto="destra" aria-label="Destra">▶</button>
      <button type="button" data-tasto="giu" aria-label="Giù">▼</button>
    </div>
    <button type="button" class="pad-start" data-tasto="start">START</button>
    <div class="pad-ab">
      <button type="button" class="pad-b" data-tasto="b">B</button>
      <button type="button" class="pad-a" data-tasto="a">A</button>
    </div>`;
  const ripetizioni = new Map<Tasto, number>();
  const giu = (t: Tasto) => {
    tenuti.add(t);
    emetti(t, false);
    if (["su", "giu", "sinistra", "destra"].includes(t)) {
      ripetizioni.set(
        t,
        window.setTimeout(function ripeti() {
          if (!tenuti.has(t)) return;
          emetti(t, true);
          ripetizioni.set(t, window.setTimeout(ripeti, 90));
        }, 320),
      );
    }
  };
  const su = (t: Tasto) => {
    tenuti.delete(t);
    clearTimeout(ripetizioni.get(t));
  };
  pad.querySelectorAll<HTMLButtonElement>("[data-tasto]").forEach((b) => {
    const t = b.dataset.tasto as Tasto;
    b.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      b.setPointerCapture(e.pointerId);
      b.classList.add("giu");
      giu(t);
    });
    const lascia = () => {
      b.classList.remove("giu");
      su(t);
    };
    b.addEventListener("pointerup", lascia);
    b.addEventListener("pointercancel", lascia);
    b.addEventListener("lostpointercapture", lascia);
    b.addEventListener("contextmenu", (e) => e.preventDefault());
  });
  return pad;
}
