import { suona } from "../audio/audio.ts";
import { avversario } from "../avventura/avversari.ts";
import { mazzoInUso } from "../avventura/partita.ts";
import { spriteDi } from "../avventura/personaggi.ts";
import { candidati, fissaGiorno, oggi, sfideDelGiorno, testoRegola, vinta, type Sfida } from "../avventura/sfide.ts";
import { htmlRitrattoPersonaggio } from "../grafica/ritratto-personaggio.ts";
import { esc, html, torna, vai, type Dopo, type Schermata } from "./app.ts";
import { conferma, testata } from "./collezione-comune.ts";
import { avviso, menu, type Voce } from "./menu.ts";
import { htmlConchiglie, htmlPremio } from "./premi-vista.ts";
import { aggiorna, haPartita, partita } from "./stato.ts";

/**
 * La bacheca delle SFIDE DEL GIORNO: `vai("sfide", { dopo })`. Tre rivincite con una regola in
 * più (le regole e i premi sono in `avventura/sfide.ts`). Accettarne una apre il duello con
 * `sfida` nei dati; alla fine `duello.ts` la valuta e dà il premio, e si torna qui.
 *
 * Aprire la bacheca FISSA le sfide del giorno nella partita (`fissaGiorno`): è il momento in cui
 * chi gioca le vede, e da lì non devono più cambiare fino a mezzanotte.
 *
 * Toccare una sfida non fa partire il duello: prima una domanda con chi, la regola e il premio
 * («Accetta la sfida» o «Non ora»). Un tocco per guardarla da vicino portava dritto al tavolo
 * (Giulio, 12/12/2026).
 */

/** «4 ore e 12 minuti» fino a mezzanotte (dell'orologio di chi gioca). */
function finoAMezzanotte(adesso = new Date()): string {
  const domani = new Date(adesso.getFullYear(), adesso.getMonth(), adesso.getDate() + 1);
  const minuti = Math.max(1, Math.ceil((domani.getTime() - adesso.getTime()) / 60_000));
  const ore = Math.floor(minuti / 60);
  const m = minuti % 60;
  const om = (n: number, uno: string, tanti: string) => `${n} ${n === 1 ? uno : tanti}`;
  if (!ore) return om(m, "minuto", "minuti");
  return m ? `${om(ore, "ora", "ore")} e ${om(m, "minuto", "minuti")}` : om(ore, "ora", "ore");
}

const sfide: Schermata = (sezione, dati: { dopo?: Dopo } | undefined) => {
  if (!haPartita()) {
    setTimeout(() => vai("titolo"));
    return;
  }
  const dopo = dati?.dopo;
  const giorno = oggi();
  const p = aggiorna((p0) => fissaGiorno(p0, giorno));
  const elenco = sfideDelGiorno(p, giorno);
  const fatte = elenco.filter((s) => vinta(p, s)).length;

  sezione.append(testata("Sfide del giorno", () => torna(dopo), htmlConchiglie(p.conchiglie, "bot-saldo"), "sfide"));
  const vuota = !p.storia["mazzo-scelto"]
    ? "Prima ti serve un mazzo."
    : !candidati(p).length
      ? "Le sfide del giorno sono rivincite: batti il tuo primo sfidante e torna qui."
      : "";
  const corpo = html(`<div class="sfi-corpo">
      <p class="sfi-intro">${
        vuota
          ? esc(vuota)
          : `Tre rivincite con una regola in più. Il duello dà i premi di sempre; se rispetti la regola, la sfida aggiunge il suo. Nuove sfide fra ${finoAMezzanotte()}.`
      }</p>
      ${vuota ? "" : `<p class="sfi-conto">Vinte oggi: <b>${fatte}</b> su ${elenco.length}</p><div class="sfi-lista riquadro"></div>`}
    </div>`);
  sezione.append(corpo);

  const accetta = async (s: Sfida) => {
    const q = partita();
    if (vinta(q, s)) return;
    const mazzo = mazzoInUso(q);
    if (!mazzo) {
      suona("annulla");
      avviso("Ti serve un mazzo valido: sistemalo in «Mazzi».");
      return;
    }
    const a = avversario(s.avversario);
    const domanda = `<span class="sfi-domanda">
        <span class="sfi-ritratto">${htmlRitrattoPersonaggio(spriteDi(a.id), "sfi-ritratto-img")}</span>
        <span class="sfi-info">
          <span class="sfi-chi"><b>${esc(a.nome)}</b> <small>${esc(a.titolo)}</small></span>
          <span class="sfi-regola">${esc(testoRegola(s.regola))}</span>
          <span class="sfi-premio">Se rispetti la regola: ${htmlPremio(s.premio)}</span>
        </span>
      </span>`;
    if (!(await conferma(domanda, { si: "Accetta la sfida", no: "Non ora" }))) return;
    vai("duello", { avversario: s.avversario, sfida: s, dopo: { schermo: "sfide", dati: { dopo } } });
  };

  if (vuota) {
    // Niente da scegliere: il menu serve solo a tornare indietro con B (e c'è il pulsante in alto).
    return menu(corpo, [{ testo: "Indietro", azione: () => torna(dopo) }], { indietro: () => torna(dopo), classe: "sfi-indietro" });
  }

  const voci: Voce[] = elenco.map((s) => {
    const a = avversario(s.avversario);
    const fatta = vinta(p, s);
    return {
      testo: `<span class="sfi-voce${fatta ? " sfi-voce--vinta" : ""}">
          <span class="sfi-ritratto">${htmlRitrattoPersonaggio(spriteDi(a.id), "sfi-ritratto-img")}</span>
          <span class="sfi-info">
            <span class="sfi-chi"><b>${esc(a.nome)}</b> <small>${esc(a.titolo)}</small></span>
            <span class="sfi-regola">${esc(testoRegola(s.regola))}</span>
            <span class="sfi-premio">${htmlPremio(s.premio)}</span>
          </span>
          ${fatta ? '<span class="sfi-timbro" aria-label="Vinta">✓</span>' : ""}
        </span>`,
      nota: fatta ? "Vinta: torna domani per le nuove" : "",
      spenta: fatta,
      azione: () => void accetta(s),
    };
  });
  return menu(corpo.querySelector<HTMLElement>(".sfi-lista")!, voci, { indietro: () => torna(dopo), classe: "sfi-voci" });
};

export const SCHERMATE: Record<string, Schermata> = { sfide };
