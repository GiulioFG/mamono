import { suona } from "../audio/audio.ts";
import { GARANZIA_CROMATICO, PREZZI, PROBABILITA, VALORE_DOPPIONE, conchiglie, inVendita } from "../avventura/economia.ts";
import { compraBusta, prendiBusteDaAprire } from "../avventura/partita.ts";
import { BUSTE, type SerieBusta } from "../carte/buste.ts";
import { esc, html, torna, vai, type Dopo, type Schermata } from "./app.ts";
import { htmlBusta } from "./carta-vista.ts";
import { dentroBusta, mancantiBusta, quanteComprare } from "./collezione-calcoli.ts";
import { conferma, scegli, testata } from "./collezione-comune.ts";
import { avviso, menu, type Voce } from "./menu.ts";
import { htmlConchiglie } from "./premi-vista.ts";
import { aggiorna, haPartita, partita } from "./stato.ts";

/**
 * La BOTTEGA: `vai("bottega", { dopo })`. Si spendono le Monetine in buste e si aprono le buste
 * vinte (obiettivi, sfide, duelli lasciati «per dopo»), che aspettano qui finché non le apri.
 *
 * Sotto, in chiaro, la probabilità delle cromatiche e quanto manca alla garanzia della
 * cromatica: chi spende deve sapere cosa compra, con gli stessi numeri che usa il gioco
 * (`economia.ts`), non con una frase scritta a parte che un giorno non sarebbe più vera.
 *
 * Dopo una busta si torna qui (non alla regione): di solito se ne compra o apre più d'una. Con
 * abbastanza Monetine se ne comprano anche 5 o 10 in un colpo (`quanteComprare`), e lo schermo
 * delle buste le apre una per una o tutte insieme.
 *
 * Per ogni busta anche COSA c'è dentro e quante di quelle carte ti mancano (dal 07/12/2026, brief
 * delle vie §10): con le forme evolute uscite dalle buste, chi apre deve sapere che lì trova basi,
 * leggendarie e aiuti, e se una busta ha ancora qualcosa da dargli. Anche questo si conta dalle
 * liste delle buste (`dentroBusta`, `mancantiBusta`), mai a mano.
 */

const SERIE: SerieBusta[] = ["sorgente", "abisso", "corona"];

/** «4%», «0,3%»: alla maniera italiana, senza zeri inutili. */
function percento(x: number): string {
  return `${(x * 100).toLocaleString("it-IT", { maximumFractionDigits: 2 })}%`;
}

/** Cosa c'è in una busta, in una riga: «3 comuni · 1 non comune · 1 rara». */
function dentro(serie: SerieBusta): string {
  const s = BUSTE[serie].schema;
  const pezzi = [`${s.comuni} ${s.comuni === 1 ? "comune" : "comuni"}`, `${s.noncomuni} ${s.noncomuni === 1 ? "non comune" : "non comuni"}`, `${s.rare} ${s.rare === 1 ? "rara" : "rare"}`];
  return pezzi.join(" · ");
}

/**
 * Che carte escono da una busta, per genere: «12 basi · 3 leggendarie · 20 aiuti». Fino al
 * 12/12/2026 qui c'era la frase intera di `dentroBusta` (quali posti sono sempre aiuti): era la
 * riga più lunga sotto ogni busta, e Giulio l'ha chiesta più corta. Resta il conto.
 */
function generi(serie: SerieBusta): string {
  const d = dentroBusta(serie);
  const pezzo = (n: number, uno: string, tanti: string) => (n ? `${n} ${n === 1 ? uno : tanti}` : "");
  return [pezzo(d.basi, "base", "basi"), pezzo(d.leggendarie, "leggendaria", "leggendarie"), pezzo(d.aiuti, "aiuto", "aiuti")].filter(Boolean).join(" · ");
}

function htmlProbabilita(senzaCromatico: number): string {
  const mancano = Math.max(1, GARANZIA_CROMATICO - senzaCromatico);
  const leggendarie = BUSTE.corona.leggendarie;
  return `<section class="bot-probabilita riquadro-scuro" aria-labelledby="bot-prob-titolo">
    <h2 id="bot-prob-titolo">Le probabilità, in chiaro</h2>
    <ul>
      <li>Ogni creatura che esce da una busta ha il <b>${percento(PROBABILITA.cromatico)}</b> di essere <b>cromatica</b> (circa 1 su ${Math.round(1 / PROBABILITA.cromatico)}), per conto suo. Gli aiuti non hanno la cromatica.</li>
      ${leggendarie ? `<li>Nella Busta Corona, <b>${percento(leggendarie.probabilita)}</b> che una rara sia leggendaria.</li>` : ""}
    </ul>
    <p class="bot-nota">Una carta che hai già diventa subito Monetine: <b>${VALORE_DOPPIONE.comune}</b> una comune, <b>${VALORE_DOPPIONE.noncomune}</b> una non comune, <b>${VALORE_DOPPIONE.rara}</b> una rara. Una cromatica si tiene sempre.</p>
    <p class="bot-garanzia"><b>Garanzia:</b> dopo ${GARANZIA_CROMATICO - 1} buste di fila senza cromatiche, la successiva ne ha una di sicuro.
      ${mancano === 1 ? "<strong>La tua prossima busta ne ha una garantita.</strong>" : `Per te: una cromatica garantita al più tardi fra <strong>${mancano} buste</strong>.`}</p>
    <p class="bot-nota">Le Monetine si guadagnano nei duelli (anche perdendo, un po'), con le sfide del giorno e con gli obiettivi.</p>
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

  sezione.append(testata("Bottega", () => torna(dopo), htmlConchiglie(p.conchiglie, "bot-saldo"), "bottega"));
  const corpo = html(`<div class="bot-corpo">
      <p class="bot-intro">Le buste si comprano con le Monetine; quelle vinte si aprono gratis. Le forme evolute non ci sono: arrivano con la base.</p>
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
    const quante = quanteComprare(partita().conchiglie, PREZZI[serie]);
    let n = 1;
    if (quante.length > 1) {
      const scelta = await scegli(
        `Quante <b>${esc(b.nome)}</b> compri? Ne hai ${conchiglie(partita().conchiglie)}.`,
        quante.map((k) => ({ testo: `${k === 1 ? "Una" : `${k} buste`} · ${conchiglie(k * PREZZI[serie])}`, valore: k })),
      );
      if (scelta === null) return;
      n = scelta;
    } else if (!(await conferma(`Compri la <b>${esc(b.nome)}</b> per ${conchiglie(PREZZI[serie])}?`, { si: "Compra", no: "Non ora" }))) return;
    // Una alla volta con la stessa `compraBusta` di sempre: i controlli e i contatori restano i suoi.
    let q = partita();
    for (let i = 0; i < n; i++) {
      const r = compraBusta(q, serie);
      if ("errore" in r) {
        suona("annulla");
        avviso(r.errore);
        return;
      }
      q = r.partita;
    }
    aggiorna(() => q);
    suona("moneta");
    vai("buste", { buste: Array.from({ length: n }, () => serie), dopo: qui });
  };

  const apriVinte = () => {
    const r = prendiBusteDaAprire(partita());
    if (!r.buste.length) return;
    aggiorna(() => r.partita);
    vai("buste", { buste: r.buste, dopo: qui });
  };

  // Sotto ogni busta poche righe corte (Giulio, 12/12/2026: «riassumere i testi sotto i
  // pacchetti»): cosa c'è dentro per rarità, per genere, quante ne trovi ancora e il prezzo. La
  // descrizione della busta resta sulla busta chiusa, e qui la nota c'è solo se non la compri.
  const voci: Voce[] = SERIE.map((serie) => {
    const v = inVendita(p, serie);
    const mancano = PREZZI[serie] - p.conchiglie;
    const carte = mancantiBusta(serie, p.collezione);
    // «Da trovare» e non «te ne mancano»: accanto c'è «Ti mancano N Monetine», e le due frasi si
    // confondevano.
    const tue = !carte.mancano ? `Trovate tutte (${carte.totale}): ora doppioni e cromatiche.` : `Da trovare: <b>${carte.mancano}</b> su ${carte.totale}.`;
    return {
      testo: `<span class="bot-voce">
          ${htmlBusta(serie, "bot-busta")}
          <span class="bot-info">
            <b class="bot-nome">${esc(BUSTE[serie].nome)}</b>
            <span class="bot-dentro">${dentro(serie)}</span>
            <span class="bot-cosa">${generi(serie)}</span>
            <span class="bot-mancano">${tue}</span>
            <span class="bot-prezzo">${htmlConchiglie(PREZZI[serie])}</span>
          </span>
        </span>`,
      nota: !v.si ? v.perche : mancano > 0 ? `Ti mancano ${conchiglie(mancano)}.` : undefined,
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
    nota: vinte.length ? (vinte.length > 1 ? "Aprile adesso, una per una o tutte insieme" : "Aprila adesso") : "Le vinci nei duelli, con gli obiettivi e con le sfide del giorno",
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
