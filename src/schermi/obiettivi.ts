import { suona } from "../audio/audio.ts";
import { dorso } from "../avventura/dorsi.ts";
import { testoPremio, type Premio } from "../avventura/economia.ts";
import { OBIETTIVI, daRiscuotere, riscuoti, statoObiettivo, type Obiettivo, type StatoObiettivo } from "../avventura/obiettivi.ts";
import { esc, html, torna, vai, type Dopo, type Schermata } from "./app.ts";
import { testata } from "./collezione-comune.ts";
import { avviso, menu, type Voce } from "./menu.ts";
import { htmlPremio } from "./premi-vista.ts";
import { aggiorna, haPartita, partita } from "./stato.ts";

/**
 * Gli OBIETTIVI: `vai("obiettivi", { dopo })`. Ognuno con la sua barra; quelli raggiunti si
 * riscuotono con A (o tutti insieme, dalla prima voce). Le buste dei premi non si aprono qui:
 * vanno fra quelle da aprire, in Bottega, come tutte le buste vinte.
 *
 * Ordine: prima quelli da riscuotere (sono il motivo per cui si apre questa schermata), poi
 * quelli in corso, in fondo quelli già riscossi. Dentro ogni gruppo l'ordine di `OBIETTIVI`.
 */

const ORDINE: Record<StatoObiettivo, number> = { "da-riscuotere": 0, "in-corso": 1, riscosso: 2 };
const SCRITTA: Record<StatoObiettivo, string> = { "da-riscuotere": "Da riscuotere!", "in-corso": "", riscosso: "✓ Riscosso" };

function htmlVoce(o: Obiettivo, stato: StatoObiettivo, fatto: number, totale: number): string {
  const pieno = Math.min(fatto, totale);
  return `<span class="obi-voce obi-voce--${stato}">
      <span class="obi-testa"><b>${esc(o.titolo)}</b>${SCRITTA[stato] ? `<span class="obi-stato">${SCRITTA[stato]}</span>` : ""}</span>
      <span class="obi-descrizione">${esc(o.descrizione)}</span>
      <span class="obi-riga">
        <span class="obi-barra" role="progressbar" aria-valuemin="0" aria-valuemax="${totale}" aria-valuenow="${pieno}"><span style="width:${(100 * pieno) / totale}%"></span></span>
        <span class="obi-conto">${pieno}/${totale}</span>
        ${htmlPremio(o.premio, stato === "in-corso")}
      </span>
    </span>`;
}

function annuncia(premi: Premio[]): void {
  const tutto: Premio = {
    conchiglie: premi.reduce((t, p) => t + (p.conchiglie ?? 0), 0),
    buste: premi.flatMap((p) => p.buste ?? []),
  };
  // I dorsi a parte: `Premio` ne porta uno solo, e con «Riscuoti tutto» possono essere di più.
  const dorsi = premi.flatMap((p) => (p.dorso ? [`«${dorso(p.dorso).nome}»`] : []));
  const deiDorsi = dorsi.length ? ` ${dorsi.length === 1 ? `Il dorso ${dorsi[0]} è tuo: si sceglie` : `I dorsi ${dorsi.join(", ")} sono tuoi: si scelgono`} da «Dorsi».` : "";
  suona("premio");
  avviso(`Riscosso: ${testoPremio(tutto)}.${tutto.buste?.length ? " Le buste ti aspettano in Bottega." : ""}${deiDorsi}`);
}

const obiettivi: Schermata = (sezione, dati: { dopo?: Dopo } | undefined) => {
  if (!haPartita()) {
    setTimeout(() => vai("titolo"));
    return;
  }
  const dopo = dati?.dopo;
  const destra = html(`<span class="obi-totale"></span>`);
  const t = testata("Obiettivi", () => torna(dopo), "", "obiettivi");
  t.querySelector(".col-testata-destra")!.append(destra);
  sezione.append(t);
  const corpo = html(`<div class="obi-corpo">
      <p class="obi-intro">Traguardi che restano finché non li raggiungi. Raggiunto uno, riscuoti il premio.</p>
      <div class="obi-lista riquadro"></div>
    </div>`);
  sezione.append(corpo);
  const lista = corpo.querySelector<HTMLElement>(".obi-lista")!;

  let chiudi: (() => void) | null = null;
  /** Ridisegna l'elenco dopo un premio, col cursore dov'era (le voci cambiano posto). */
  const disegna = (scelta = 0) => {
    chiudi?.();
    const p = partita();
    const righe = OBIETTIVI.map((o) => ({ o, stato: statoObiettivo(p, o), ...o.misura(p) })).sort((a, b) => ORDINE[a.stato] - ORDINE[b.stato]);
    const riscossi = righe.filter((r) => r.stato === "riscosso").length;
    destra.innerHTML = `<b>${riscossi}</b>/${OBIETTIVI.length}`;
    const pronti = daRiscuotere(p);
    const voci: Voce[] = [];
    if (pronti > 1) {
      voci.push({
        testo: `<span class="obi-tutti">Riscuoti tutto (${pronti})</span>`,
        azione: () => {
          const premi: Premio[] = [];
          aggiorna((q0) => {
            let q = q0;
            for (const o of OBIETTIVI) {
              const r = riscuoti(q, o.id);
              q = r.partita;
              if (r.premio) premi.push(r.premio);
            }
            return q;
          });
          annuncia(premi);
          disegna(0);
        },
      });
    }
    for (const r of righe) {
      const qui = voci.length;
      voci.push({
        testo: htmlVoce(r.o, r.stato, r.fatto, r.totale),
        azione: () => {
          if (r.stato === "riscosso") {
            avviso("Questo l'hai già riscosso.");
            return;
          }
          if (r.stato === "in-corso") {
            avviso(`Sei a ${Math.min(r.fatto, r.totale)} su ${r.totale}: non ancora.`);
            return;
          }
          const esito = riscuoti(partita(), r.o.id);
          if (!esito.premio) return;
          aggiorna(() => esito.partita);
          annuncia([esito.premio]);
          // L'obiettivo scende fra i riscossi; il cursore resta al suo posto, cioè sul prossimo
          // (uno più su se sparisce «Riscuoti tutto», che serve solo da due in su).
          disegna(qui - (pronti > 1 && daRiscuotere(partita()) <= 1 ? 1 : 0));
        },
      });
    }
    chiudi = menu(lista, voci, { indietro: () => torna(dopo), scelta, classe: "obi-voci" });
  };
  disegna(0);
  return () => chiudi?.();
};

export const SCHERMATE: Record<string, Schermata> = { obiettivi };
