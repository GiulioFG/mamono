import { dorso } from "../avventura/dorsi.ts";
import { VALUTA, type Premio } from "../avventura/economia.ts";
import { BUSTE } from "../carte/buste.ts";
import { htmlBusta, htmlDorso, htmlDorsoCoperto } from "./carta-vista.ts";
import "./premi.css";

/**
 * Come si DISEGNANO le Monetine e i premi, per tutte le schermate che ne parlano (Bottega,
 * sfide, obiettivi, regione, esito del duello). Il foglio `premi.css` arriva insieme: chi
 * usa queste funzioni ha già lo stile, anche se non è una delle tre schermate.
 */

/**
 * La moneta disegnata, in pixel art: una lettera per pixel, 16×16. `o` contorno, `d` oro scuro,
 * `G` l'anello inciso, `g` oro, `l` oro chiaro, `w` il lucido, `.` vuoto. Orlo chiaro in alto a
 * sinistra e scuro in basso a destra, come se la luce venisse da lì: a 14 pixel, la misura più
 * piccola a cui compare, si legge ancora come una moneta. Per ritoccarla si cambiano le lettere.
 */
const MONETA = [
  "................",
  ".....oooooo.....",
  "...oolllllloo...",
  "..ollwGGGGlldo..",
  "..olwGGggGGGdo..",
  ".olwGggldggGddo.",
  ".olGGggldggGGdo.",
  ".olGgggldgggGdo.",
  ".olGgggldgggGdo.",
  ".olGGggldggGGdo.",
  ".ollGggldggGddo.",
  "..olGGGggGGGdo..",
  "..odddGGGGdddo..",
  "...ooddddddoo...",
  ".....oooooo.....",
  "................",
];
const COLORI_MONETA: Record<string, string> = { o: "#5a3a0c", d: "#c07a14", G: "#d8901c", g: "#f0b02c", l: "#ffd85c", w: "#fff5c4" };

/**
 * La mappa diventa un SVG con un tracciato per colore, fatto di strisce orizzontali di pixel
 * uguali. `crispEdges` tiene i bordi netti: ingrandita resta a scalini invece di sfumarsi.
 * Si calcola una volta sola, quando il modulo si carica.
 *
 * Esportata dal 12/12/2026: la usa anche la Scalata per le Monetine della run (`scalata.ts`), che
 * fino ad allora si chiamavano perle e avevano una perla bianca disegnata a parte.
 */
export const ICONA_MONETA = (() => {
  const tracciati = Object.entries(COLORI_MONETA).map(([lettera, colore]) => {
    let d = "";
    MONETA.forEach((riga, y) => {
      for (let x = 0; x < riga.length; x++) {
        if (riga[x] !== lettera) continue;
        let fine = x;
        while (riga[fine + 1] === lettera) fine++;
        d += `M${x} ${y}h${fine - x + 1}v1h-${fine - x + 1}z`;
        x = fine;
      }
    });
    return `<path fill="${colore}" d="${d}"/>`;
  });
  return `<svg class="moneta-icona" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">${tracciati.join("")}</svg>`;
})();

/** «120» con la moneta disegnata davanti; il nome intero resta per chi legge con la sintesi vocale. */
export function htmlConchiglie(n: number, classe = ""): string {
  return `<span class="conchiglie ${classe}" title="${n} ${n === 1 ? VALUTA.una : VALUTA.tante}">${ICONA_MONETA}<b>${n}</b><span class="solo-lettore"> ${n === 1 ? VALUTA.una : VALUTA.tante}</span></span>`;
}

/**
 * Un premio in figure: le Monetine, una bustina per ogni busta e, negli obiettivi dei dorsi, il
 * dorso in piccolo. Bustine e dorso sono troppo piccoli per una scritta: il nome lo dice il
 * `title` (e il lettore di schermo). Con `dorsoCoperto` (l'obiettivo non è ancora raggiunto) il
 * dorso resta un punto di domanda: il disegno si scopre aprendolo, non prima.
 */
export function htmlPremio(premio: Premio, dorsoCoperto = false): string {
  const pezzi: string[] = [];
  if (premio.conchiglie) pezzi.push(htmlConchiglie(premio.conchiglie));
  for (const b of premio.buste ?? []) {
    pezzi.push(`<span class="premio-b" title="${BUSTE[b].nome}">${htmlBusta(b, "premio-busta")}<span class="solo-lettore">${BUSTE[b].nome}</span></span>`);
  }
  if (premio.dorso) {
    const nome = `Dorso «${dorso(premio.dorso).nome}»`;
    const figura = dorsoCoperto ? htmlDorsoCoperto("premio-dorso") : htmlDorso("premio-dorso", premio.dorso);
    pezzi.push(`<span class="premio-d" title="${nome}">${figura}<span class="solo-lettore">${nome}</span></span>`);
  }
  return `<span class="premio">${pezzi.join("")}</span>`;
}
