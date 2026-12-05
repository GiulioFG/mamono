import { suona } from "../audio/audio.ts";
import { chiaveAspetto, eBase, nomeAspetto, type Aspetto } from "../carte/aspetti.ts";
import { esc, html } from "./app.ts";
import { htmlCarta } from "./carta-vista.ts";
import { ascolta, type Tasto } from "./input.ts";
import { menu } from "./menu.ts";
import "./collezione.css";

/**
 * Pezzi d'interfaccia condivisi dalle schermate del titolo, della collezione e dell'Officina:
 * richieste di conferma, la carta vista in grande, la testata con «Indietro», lo spostamento del
 * cursore in una griglia. Il DOM vive qui; i conti in `collezione-calcoli.ts`.
 *
 * Le finestre si appendono a `document.body` e si prendono i tasti in cima alla pila di
 * `ascolta`: finché sono aperte la schermata sotto non riceve niente, e chiudendole li riavrà.
 */

interface OpzioniConferma {
  si?: string;
  no?: string;
  /** Il «sì» distrugge qualcosa: si parte dal «no», così tenere premuto A non fa danni. */
  pericolo?: boolean;
}

function finestra(contenuto: string, classe = ""): HTMLElement {
  const sfondo = html(`<div class="col-velo" role="dialog" aria-modal="true"><div class="col-finestra riquadro ${classe}">${contenuto}</div></div>`);
  document.body.append(sfondo);
  return sfondo;
}

/** Chiede sì o no. `testo` è HTML: chi ci mette un nome scritto dalla persona lo passi da `esc`. */
export function conferma(testo: string, o: OpzioniConferma = {}): Promise<boolean> {
  return new Promise((risolvi) => {
    const velo = finestra(`<p class="col-finestra-testo">${testo}</p><div class="col-finestra-voci"></div>`);
    let fatto = false;
    const fine = (v: boolean) => {
      if (fatto) return;
      fatto = true;
      chiudi();
      velo.remove();
      risolvi(v);
    };
    const chiudi = menu(
      velo.querySelector<HTMLElement>(".col-finestra-voci")!,
      [
        { testo: o.si ?? "Sì", azione: () => fine(true) },
        { testo: o.no ?? "No", azione: () => fine(false) },
      ],
      { indietro: () => fine(false), scelta: o.pericolo ? 1 : 0 },
    );
    velo.addEventListener("click", (e) => {
      if (e.target === velo) fine(false);
    });
  });
}

/** Un messaggio da leggere, con un solo pulsante. */
export function messaggio(testo: string, bottone = "Va bene"): Promise<void> {
  return new Promise((risolvi) => {
    const velo = finestra(`<div class="col-finestra-testo">${testo}</div><div class="col-finestra-voci"></div>`);
    let fatto = false;
    const fine = () => {
      if (fatto) return;
      fatto = true;
      chiudi();
      velo.remove();
      risolvi();
    };
    const chiudi = menu(velo.querySelector<HTMLElement>(".col-finestra-voci")!, [{ testo: bottone, azione: fine }], { indietro: fine });
  });
}

/** Gli aspetti fra cui scegliere, per `cartaGrande`. */
export interface SceltaAspetto {
  /** Gli aspetti che hai di questa carta (quello di base compreso) e quante copie di ognuno. */
  posseduti: Array<{ aspetto: Aspetto; quante: number }>;
  scelto: Aspetto;
  /** Lo rende l'aspetto della carta, e salva. */
  scegli: (a: Aspetto) => void;
}

/**
 * La carta in grande, sopra tutto. `nota` è una riga sotto la carta (HTML). Si chiude con A, B,
 * Esc o toccando fuori.
 *
 * Con `aspetti` (e almeno due da scegliere) sotto la carta c'è una fila di pulsanti, uno per
 * aspetto: toccarne uno lo SCEGLIE subito, senza conferma, perché è una cosa che si vede e si
 * rimette com'era con un altro tocco. Si scorrono anche con ◀ ▶.
 */
export function cartaGrande(id: string, nota = "", aspetti?: SceltaAspetto): Promise<void> {
  return new Promise((risolvi) => {
    const scelte = aspetti && aspetti.posseduti.length > 1 ? aspetti : null;
    let attuale = scelte ? Math.max(0, scelte.posseduti.findIndex((x) => chiaveAspetto(x.aspetto) === chiaveAspetto(scelte.scelto))) : -1;
    const fila = scelte
      ? `<div class="col-aspetti" aria-label="Aspetto della carta">${scelte.posseduti
          .map(
            (x, i) =>
              `<button type="button" class="col-chip col-aspetto${x.aspetto.cromatico ? " col-aspetto--cromatico" : ""}" data-i="${i}" aria-pressed="${i === attuale}">${eBase(x.aspetto) ? "" : "✦ "}${esc(nomeAspetto(x.aspetto))}${eBase(x.aspetto) ? "" : ` <small>×${x.quante}</small>`}</button>`,
          )
          .join("")}</div>
        <p class="col-aspetti-nota">Tutte le copie di questa carta, nei mazzi e nei duelli, si mostrano così.</p>`
      : "";
    const velo = html(
      `<div class="col-velo col-velo-carta" role="dialog" aria-modal="true" aria-label="Carta">
        <div class="col-carta-grande">${htmlCarta(id, scelte ? { aspetto: scelte.posseduti[attuale].aspetto } : {})}</div>
        ${nota ? `<p class="col-carta-nota">${nota}</p>` : ""}
        ${fila}
        <button type="button" class="bottone piccolo col-carta-chiudi">Chiudi</button>
      </div>`,
    );
    document.body.append(velo);
    const scegli = (i: number) => {
      if (!scelte || i === attuale || i < 0 || i >= scelte.posseduti.length) return;
      attuale = i;
      const a = scelte.posseduti[i].aspetto;
      scelte.scegli(a);
      velo.querySelector(".col-carta-grande")!.innerHTML = htmlCarta(id, { aspetto: a });
      velo.querySelectorAll<HTMLElement>(".col-aspetto").forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
      suona(a.cromatico ? "carta-rara" : "cursore");
    };
    let fatto = false;
    const fine = () => {
      if (fatto) return;
      fatto = true;
      smetti();
      velo.remove();
      risolvi();
    };
    const smetti = ascolta((t) => {
      if (t === "a" || t === "b" || t === "start") fine();
      else if (scelte && (t === "sinistra" || t === "destra")) {
        const n = scelte.posseduti.length;
        scegli((attuale + (t === "destra" ? 1 : n - 1)) % n);
      }
    });
    velo.addEventListener("click", (e) => {
      const t = e.target as HTMLElement;
      const chip = t.closest<HTMLElement>(".col-aspetto");
      if (chip) scegli(Number(chip.dataset.i));
      else if (t === velo || t.closest(".col-carta-chiudi")) fine();
    });
    suona("pesca");
  });
}

/**
 * La testata delle schermate: «◀ Indietro» a sinistra, il titolo, e a destra quello che serve
 * (`destra`, HTML). Il pulsante chiama `indietro`.
 */
export function testata(titolo: string, indietro: () => void, destra = ""): HTMLElement {
  const h = html(
    `<header class="col-testata">
      <button type="button" class="bottone piccolo col-indietro" aria-label="Indietro (B)">◀ <span>Indietro</span></button>
      <h1 class="col-titolo">${titolo}</h1>
      <div class="col-testata-destra">${destra}</div>
    </header>`,
  );
  h.querySelector(".col-indietro")!.addEventListener("click", () => {
    suona("annulla");
    indietro();
  });
  return h;
}

/** B ed Esc tornano indietro; gli altri tasti li passa a `altro`. */
export function ascoltaIndietro(indietro: () => void, altro?: (t: Tasto, ripetuto: boolean) => void): () => void {
  return ascolta((t, ripetuto) => {
    if ((t === "b" || t === "start") && !ripetuto) {
      suona("annulla");
      indietro();
    } else altro?.(t, ripetuto);
  });
}

/**
 * Sposta il cursore in una griglia di elementi a capo automatico: le colonne si contano da dove
 * cadono davvero sullo schermo (offsetTop), così la griglia può cambiare larghezza con la
 * finestra senza che il conto vada rifatto a mano. Restituisce il nuovo indice.
 */
export function spostaInGriglia(elementi: HTMLElement[], da: number, t: Tasto): number {
  if (!elementi.length) return -1;
  if (da < 0 || da >= elementi.length) return 0;
  if (t === "sinistra") return Math.max(0, da - 1);
  if (t === "destra") return Math.min(elementi.length - 1, da + 1);
  const qui = elementi[da].getBoundingClientRect();
  const centro = qui.left + qui.width / 2;
  const avanti = t === "giu";
  let meglio = da;
  let migliore = Infinity;
  for (let i = avanti ? da + 1 : da - 1; avanti ? i < elementi.length : i >= 0; i += avanti ? 1 : -1) {
    const r = elementi[i].getBoundingClientRect();
    const sottoOSopra = avanti ? r.top > qui.top + 2 : r.top < qui.top - 2;
    if (!sottoOSopra) continue;
    // La prima riga diversa da quella attuale: dentro quella, la colonna più vicina.
    const distanzaRiga = Math.abs(r.top - qui.top);
    const distanza = distanzaRiga * 1000 + Math.abs(r.left + r.width / 2 - centro);
    if (distanza < migliore) {
      migliore = distanza;
      meglio = i;
    }
    if (distanzaRiga * 1000 > migliore) break;
  }
  return meglio;
}

/** Copia un testo negli appunti, anche dove `navigator.clipboard` non c'è (pagina in http). */
export async function copiaTesto(testo: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(testo);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = testo;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.append(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    area.remove();
    return ok;
  }
}
