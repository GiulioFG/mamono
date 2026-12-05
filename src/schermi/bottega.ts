import { suona } from "../audio/audio.ts";
import { GARANZIA_CROMATICO, PREZZI, PROBABILITA, conchiglie, inVendita } from "../avventura/economia.ts";
import { compraBusta, prendiBusteDaAprire } from "../avventura/partita.ts";
import { BUSTE, type SerieBusta } from "../carte/buste.ts";
import { esc, html, torna, vai, type Dopo, type Schermata } from "./app.ts";
import { htmlBusta } from "./carta-vista.ts";
import { conferma, testata } from "./collezione-comune.ts";
import { avviso, menu, type Voce } from "./menu.ts";
import { htmlConchiglie } from "./premi-vista.ts";
import { aggiorna, haPartita, partita } from "./stato.ts";

/**
 * La BOTTEGA: `vai("bottega", { dopo })`. Si spendono le Conchiglie in buste e si aprono le buste
 * vinte (obiettivi, sfide, luccichii), che aspettano qui finché non le apri.
 *
 * Sotto, in chiaro, le probabilità degli aspetti speciali e quanto manca alla garanzia del
 * cromatico: chi spende deve sapere cosa compra, con gli stessi numeri che usa il gioco
 * (`economia.ts`), non con una frase scritta a parte che un giorno non sarebbe più vera.
 *
 * Dopo una busta si torna qui (non al mondo): di solito se ne compra o apre più d'una.
 */

const SERIE: SerieBusta[] = ["sorgente", "abisso", "corona"];

/** «4%», «0,3%»: alla maniera italiana, senza zeri inutili. */
function percento(x: number): string {
  return `${(x * 100).toLocaleString("it-IT", { maximumFractionDigits: 2 })}%`;
}

/** Cosa c'è in una busta, in una riga: «5 comuni · 2 non comuni · 1 rara · 1 energia». */
function dentro(serie: SerieBusta): string {
  const s = BUSTE[serie].schema;
  const pezzi = [`${s.comuni} comuni`, `${s.noncomuni} non comuni`, `${s.rare} ${s.rare === 1 ? "rara" : "rare"}`, "1 energia"];
  return pezzi.join(" · ");
}

function htmlProbabilita(senzaCromatico: number): string {
  const mancano = Math.max(1, GARANZIA_CROMATICO - senzaCromatico);
  const leggendarie = BUSTE.corona.leggendarie;
  return `<section class="bot-probabilita riquadro-scuro" aria-labelledby="bot-prob-titolo">
    <h2 id="bot-prob-titolo">Le probabilità, in chiaro</h2>
    <p>Ogni creatura che esce da una busta tira due volte, per conto suo:</p>
    <ul>
      <li><b>${percento(PROBABILITA.alternativo)}</b> di avere un <b>aspetto alternativo</b> (circa 1 su ${Math.round(1 / PROBABILITA.alternativo)}).</li>
      <li><b>${percento(PROBABILITA.cromatico)}</b> di essere <b>cromatica</b> (circa 1 su ${Math.round(1 / PROBABILITA.cromatico)}). Può capitare insieme a un aspetto alternativo.</li>
      ${leggendarie ? `<li>Nella Busta Corona, <b>${percento(leggendarie.probabilita)}</b> che una rara sia leggendaria.</li>` : ""}
    </ul>
    <p class="bot-garanzia"><b>Garanzia:</b> dopo ${GARANZIA_CROMATICO - 1} buste di fila senza cromatici, la successiva ne ha uno di sicuro.
      ${mancano === 1 ? "<strong>La tua prossima busta ne ha uno garantito.</strong>" : `Per te: un cromatico garantito al più tardi fra <strong>${mancano} buste</strong>.`}</p>
    <p class="bot-nota">Le Conchiglie si guadagnano nei duelli (anche perdendo, un po'), con le sfide del giorno e con gli obiettivi.</p>
  </section>`;
}

const bottega: Schermata = (sezione, dati: { dopo?: Dopo } | undefined) => {
  if (!haPartita()) {
    // Mai `vai` dentro il montaggio: `app.ts` perderebbe lo smontaggio della schermata nuova.
    setTimeout(() => vai("titolo"));
    return;
  }
  const dopo = dati?.dopo;
  const qui: Dopo = { schermo: "bottega", dati: { dopo } };
  const p = partita();

  sezione.append(testata("Bottega", () => torna(dopo), htmlConchiglie(p.conchiglie, "bot-saldo")));
  const corpo = html(`<div class="bot-corpo">
      <p class="bot-intro">Buste fresche per chi ha Conchiglie da spendere. Quelle vinte, invece, si aprono gratis.</p>
      <div class="bot-scaffale riquadro"></div>
      ${htmlProbabilita(p.contatori.busteSenzaCromatico)}
    </div>`);
  sezione.append(corpo);

  const compra = async (serie: SerieBusta) => {
    const b = BUSTE[serie];
    const v = inVendita(partita(), serie);
    if (!v.si) {
      suona("annulla");
      avviso(v.perche);
      return;
    }
    if (partita().conchiglie < PREZZI[serie]) {
      suona("annulla");
      avviso(`Ti servono ${conchiglie(PREZZI[serie])}: ne hai ${partita().conchiglie}.`);
      return;
    }
    if (!(await conferma(`Compri la <b>${esc(b.nome)}</b> per ${conchiglie(PREZZI[serie])}?`, { si: "Compra", no: "Non ora" }))) return;
    const r = compraBusta(partita(), serie);
    if ("errore" in r) {
      suona("annulla");
      avviso(r.errore);
      return;
    }
    aggiorna(() => r.partita);
    suona("moneta");
    vai("buste", { buste: [serie], dopo: qui });
  };

  const apriVinte = () => {
    const r = prendiBusteDaAprire(partita());
    if (!r.buste.length) return;
    aggiorna(() => r.partita);
    vai("buste", { buste: r.buste, dopo: qui });
  };

  const voci: Voce[] = SERIE.map((serie) => {
    const v = inVendita(p, serie);
    const mancano = PREZZI[serie] - p.conchiglie;
    return {
      testo: `<span class="bot-voce">
          ${htmlBusta(serie, "bot-busta")}
          <span class="bot-info">
            <b class="bot-nome">${esc(BUSTE[serie].nome)}</b>
            <span class="bot-dentro">${dentro(serie)}</span>
            <span class="bot-prezzo">${htmlConchiglie(PREZZI[serie])}</span>
          </span>
        </span>`,
      nota: !v.si ? v.perche : mancano > 0 ? `Ti mancano ${conchiglie(mancano)}.` : esc(BUSTE[serie].descrizione),
      spenta: !v.si,
      azione: () => void compra(serie),
    };
  });
  const vinte = p.busteDaAprire;
  voci.push({
    testo: `<span class="bot-voce">
        <span class="bot-pila">${vinte.length ? vinte.slice(0, 3).map((b) => htmlBusta(b, "bot-busta")).join("") : htmlBusta("sorgente", "bot-busta bot-busta--vuota")}</span>
        <span class="bot-info">
          <b class="bot-nome">Buste vinte</b>
          <span class="bot-dentro">${vinte.length ? `${vinte.length} da aprire, gratis` : "Nessuna, per ora"}</span>
        </span>
      </span>`,
    nota: vinte.length ? "Aprile tutte adesso" : "Le vinci con gli obiettivi, le sfide del giorno e i luccichii",
    spenta: !vinte.length,
    azione: apriVinte,
  });

  // Se ci sono buste vinte il cursore parte da lì: è quello che si viene a fare più spesso.
  return menu(corpo.querySelector<HTMLElement>(".bot-scaffale")!, voci, {
    indietro: () => torna(dopo),
    scelta: vinte.length ? SERIE.length : 0,
    classe: "bot-voci",
  });
};

export const SCHERMATE: Record<string, Schermata> = { bottega };
