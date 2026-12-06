import { suona } from "../audio/audio.ts";
import { esc } from "./app.ts";
import { ascolta, type Tasto } from "./input.ts";

/**
 * Un menu a voci verticale, usabile con le frecce + A/B, col mouse e col dito. Serve a titolo,
 * schede delle palestre, opzioni, azioni sulle carte nel duello.
 *
 *   const chiudi = menu(contenitore, [
 *     { testo: "Nuova partita", azione: () => … },
 *     { testo: "Continua", azione: () => …, spenta: !salvata },
 *   ], { indietro: () => … });
 *
 * Restituisce come chiuderlo (toglie l'ascolto dei tasti). Il testo delle voci è HTML: chi ci
 * mette qualcosa scritto dalla persona lo passi da `esc`.
 */
export interface Voce {
  testo: string;
  azione: () => void;
  spenta?: boolean;
  /** Una riga piccola sotto la voce. */
  nota?: string;
}

export interface OpzioniMenu {
  /** Cosa fa B (o Esc). Senza, B non fa niente. */
  indietro?: () => void;
  /** Voce selezionata all'inizio. */
  scelta?: number;
  /** Chiamata quando cambia la voce selezionata (per mostrare un'anteprima). */
  quandoScegli?: (i: number) => void;
  classe?: string;
}

export function menu(contenitore: HTMLElement, voci: Voce[], o: OpzioniMenu = {}): () => void {
  const ul = document.createElement("ul");
  ul.className = `menu-voci ${o.classe ?? ""}`;
  ul.setAttribute("role", "menu");
  ul.innerHTML = voci
    .map(
      (v, i) =>
        `<li><button type="button" class="voce-menu" role="menuitem" data-i="${i}" ${v.spenta ? "disabled" : ""}><span>${v.testo}${v.nota ? `<small class="voce-nota">${v.nota}</small>` : ""}</span></button></li>`,
    )
    .join("");
  contenitore.append(ul);
  const bottoni = [...ul.querySelectorAll<HTMLButtonElement>(".voce-menu")];
  const prima = voci.findIndex((v, i) => i >= (o.scelta ?? 0) && !v.spenta);
  let scelta = prima >= 0 ? prima : voci.findIndex((v) => !v.spenta);

  const mostra = () => {
    bottoni.forEach((b, i) => b.classList.toggle("scelta", i === scelta));
    bottoni[scelta]?.scrollIntoView({ block: "nearest" });
    o.quandoScegli?.(scelta);
  };
  const sposta = (d: number) => {
    if (scelta < 0) return;
    for (let k = 1; k <= voci.length; k++) {
      const i = (scelta + d * k + voci.length * k) % voci.length;
      if (!voci[i].spenta) {
        if (i !== scelta) suona("cursore");
        scelta = i;
        break;
      }
    }
    mostra();
  };
  const conferma = (i: number) => {
    if (i < 0 || voci[i].spenta) return;
    suona("conferma");
    voci[i].azione();
  };

  bottoni.forEach((b, i) => {
    b.addEventListener("click", () => conferma(i));
    b.addEventListener("pointerenter", () => {
      if (!voci[i].spenta && scelta !== i) {
        scelta = i;
        mostra();
      }
    });
  });

  // A e B tenuti premuti non contano: la ripetizione del tasto confermerebbe una scelta appena
  // comparsa (chi tiene A per far scorrere un dialogo si ritroverebbe a dire «sì» senza leggere).
  const smetti = ascolta((t: Tasto, ripetuto: boolean) => {
    if (t === "su") sposta(-1);
    else if (t === "giu") sposta(1);
    else if (ripetuto) return;
    else if (t === "a") conferma(scelta);
    // Esc (START) torna indietro come B, come in `ascoltaIndietro`: su un PC è il tasto che si
    // prova per chiudere una scheda o un riquadro, e qui sopra non avrebbe altro da fare.
    else if ((t === "b" || t === "start") && o.indietro) {
      suona("annulla");
      o.indietro();
    }
  });
  mostra();
  return () => {
    smetti();
    ul.remove();
  };
}

/** Un avviso breve in basso, che sparisce da solo. */
export function avviso(testo: string): void {
  const el = document.createElement("div");
  el.className = "avviso riquadro";
  el.innerHTML = esc(testo);
  document.body.append(el);
  setTimeout(() => el.remove(), 2300);
}
