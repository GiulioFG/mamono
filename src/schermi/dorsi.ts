import { suona } from "../audio/audio.ts";
import { DORSI } from "../avventura/dorsi.ts";
import { scegliDorso } from "../avventura/obiettivi.ts";
import { esc, html, torna, vai, type Dopo, type Schermata } from "./app.ts";
import { htmlDorso } from "./carta-vista.ts";
import { ascoltaIndietro, spostaInGriglia, testata } from "./collezione-comune.ts";
import { rispostaAlTocco, scrittaStato, vistaDorsi, type DorsoVista } from "./dorsi-calcoli.ts";
import { avviso } from "./menu.ts";
import { aggiorna, haPartita, partita } from "./stato.ts";
import "./dorsi.css";

/**
 * I DORSI delle carte: `vai("dorsi", { dopo })`. Tutti e cinque in fila, grandi, perché sono
 * disegni da guardare: quello di serie e i quattro che si aprono con gli obiettivi più difficili
 * (`avventura/dorsi.ts`, `obiettivi.ts`). Un dorso aperto si sceglie toccandolo (o con A); uno
 * chiuso si intravede scuro sotto il lucchetto, con l'obiettivo che lo apre e a che punto sei.
 *
 * Si arriva dalla barra della regione e dalla testata dell'album. La scelta vale subito e si
 * salva con la partita; sul tavolo la vedi solo tu, sulle tue carte (`htmlDorso`).
 */

/** Il lucchetto dei dorsi chiusi, disegnato a pixel come la moneta: niente emoji, che cambiano da un telefono all'altro. */
const LUCCHETTO = `<svg class="dor-lucchetto" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
    <path fill="#120d2e" d="M4 1h8v1h1v5h1v8H2V7h1V2h1z"/>
    <path fill="#c4b4e0" d="M5 2h6v1h1v4h-2V4H6v3H4V3h1z"/>
    <path fill="#e8c84a" d="M3 8h10v6H3z"/>
    <path fill="#8a6a1a" d="M3 13h10v1H3zM12 8h1v6h-1z"/>
    <path fill="#120d2e" d="M7 10h2v1h-1v2H7z"/>
  </svg>`;

function htmlTessera(d: DorsoVista): string {
  const o = d.obiettivo;
  const chiuso = d.stato === "chiuso";
  const come = !o
    ? `<span class="dor-come">Il dorso di tutti, dall'inizio.</span>`
    : chiuso
      ? `<span class="dor-come"><b>${esc(o.titolo)}</b> ${esc(o.descrizione)}</span>
         <span class="dor-riga"><span class="obi-barra" role="progressbar" aria-valuemin="0" aria-valuemax="${o.totale}" aria-valuenow="${o.fatto}"><span style="width:${(100 * o.fatto) / o.totale}%"></span></span><span class="obi-conto">${o.fatto}/${o.totale}</span></span>`
      : `<span class="dor-come">Aperto con «${esc(o.titolo)}».${o.daRiscuotere ? " Le Monetine dell'obiettivo ti aspettano negli Obiettivi." : ""}</span>`;
  const etichetta = `Dorso ${d.nome}: ${scrittaStato(d).toLowerCase()}${chiuso && o ? `. ${o.descrizione} ${o.fatto} su ${o.totale}` : ""}`;
  return `<button type="button" class="dor-tessera dor-tessera--${d.stato}" data-id="${d.id}" aria-pressed="${d.stato === "in-uso"}" aria-label="${esc(etichetta)}">
      <span class="dor-carta">${htmlDorso("dor-dorso", d.id)}${chiuso ? LUCCHETTO : ""}</span>
      <span class="dor-nome">${esc(d.nome)}</span>
      <span class="dor-stato">${scrittaStato(d)}</span>
      <span class="dor-disegno">${esc(d.disegno)}</span>
      ${come}
    </button>`;
}

const dorsi: Schermata = (sezione, dati: { dopo?: Dopo } | undefined) => {
  if (!haPartita()) {
    // Mai `vai` dentro il montaggio: `app.ts` perderebbe lo smontaggio della schermata nuova.
    setTimeout(() => vai("titolo"));
    return;
  }
  const dopo = dati?.dopo;
  const destra = html(`<span class="dor-totale"></span>`);
  const t = testata("Dorsi", () => torna(dopo), "", "dorsi");
  t.querySelector(".col-testata-destra")!.append(destra);
  sezione.append(t);
  const corpo = html(`<div class="dor-corpo">
      <p class="dor-intro">Il retro delle tue carte: lo vedi sul mazzo, sui premi e nelle buste. L'avversario tiene il Sigillo. Gli altri quattro si aprono con gli obiettivi più difficili del gioco, e una volta aperti restano tuoi.</p>
      <div class="dor-griglia"></div>
    </div>`);
  sezione.append(corpo);
  const griglia = corpo.querySelector<HTMLElement>(".dor-griglia")!;

  let elementi: HTMLElement[] = [];
  // Il cursore parte dal dorso in uso: è quello che si sta guardando entrando.
  let cursore = Math.max(0, vistaDorsi(partita()).findIndex((d) => d.stato === "in-uso"));
  const mostraCursore = () => elementi.forEach((el, i) => el.classList.toggle("cursore", i === cursore));
  /** Ridisegna le tessere (dopo una scelta cambiano «in uso» e «tocca per usarlo»), col cursore dov'era. */
  const disegna = () => {
    const vista = vistaDorsi(partita());
    destra.innerHTML = `<b>${vista.filter((d) => d.stato !== "chiuso").length}</b>/${DORSI.length}`;
    griglia.innerHTML = vista.map(htmlTessera).join("");
    elementi = [...griglia.querySelectorAll<HTMLElement>(".dor-tessera")];
    mostraCursore();
  };
  const tocca = (i: number) => {
    const d = vistaDorsi(partita())[i];
    if (!d) return;
    cursore = i;
    if (d.stato === "aperto") {
      aggiorna((p) => scegliDorso(p, d.id));
      suona("conferma");
    } else suona(d.stato === "chiuso" ? "annulla" : "cursore");
    avviso(rispostaAlTocco(d));
    disegna();
  };
  griglia.addEventListener("click", (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>(".dor-tessera");
    if (el) tocca(elementi.indexOf(el));
  });
  disegna();

  const smetti = ascoltaIndietro(
    () => torna(dopo),
    (tasto, ripetuto) => {
      if (tasto === "a") {
        if (!ripetuto) tocca(cursore);
        return;
      }
      if (tasto !== "su" && tasto !== "giu" && tasto !== "sinistra" && tasto !== "destra") return;
      const nuovo = spostaInGriglia(elementi, cursore, tasto);
      if (nuovo < 0 || nuovo === cursore) return;
      cursore = nuovo;
      mostraCursore();
      elementi[cursore].scrollIntoView({ block: "nearest" });
      suona("cursore");
    },
  );
  return smetti;
};

export const SCHERMATE: Record<string, Schermata> = { dorsi };
