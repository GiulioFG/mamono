import { VALUTA, type Premio } from "../avventura/economia.ts";
import { BUSTE } from "../carte/buste.ts";
import { htmlBusta } from "./carta-vista.ts";
import "./premi.css";

/**
 * Come si DISEGNANO le Conchiglie e i premi, per tutte le schermate che ne parlano (Bottega,
 * sfide, obiettivi, menu di pausa, esito del duello). Il foglio `premi.css` arriva insieme: chi
 * usa queste funzioni ha già lo stile, anche se non è una delle tre schermate.
 */

/** La conchiglia disegnata: un ventaglio con le costole, leggibile anche a 14 pixel. */
const ICONA =
  '<svg class="conchiglia-icona" viewBox="0 0 16 16" aria-hidden="true">' +
  '<path d="M8 14.5 1.6 6.6Q2.4 2 8 1.6 13.6 2 14.4 6.6Z" fill="#f6cfa6" stroke="#5a3418" stroke-width="1.3" stroke-linejoin="round"/>' +
  '<path d="M8 14.5 4.2 3.4M8 14.5V1.8M8 14.5 11.8 3.4" fill="none" stroke="#5a3418" stroke-width="1"/>' +
  '<path d="M6.2 14.4h3.6" stroke="#5a3418" stroke-width="1.6" stroke-linecap="round"/></svg>';

/** «🐚 120» con la conchiglia disegnata; il nome intero resta per chi legge con la sintesi vocale. */
export function htmlConchiglie(n: number, classe = ""): string {
  return `<span class="conchiglie ${classe}" title="${n} ${n === 1 ? VALUTA.una : VALUTA.tante}">${ICONA}<b>${n}</b><span class="solo-lettore"> ${n === 1 ? VALUTA.una : VALUTA.tante}</span></span>`;
}

/**
 * Un premio in figure: le Conchiglie e una bustina per ogni busta. Le bustine sono troppo piccole
 * per la scritta: il nome lo dice il `title` (e il lettore di schermo).
 */
export function htmlPremio(premio: Premio): string {
  const pezzi: string[] = [];
  if (premio.conchiglie) pezzi.push(htmlConchiglie(premio.conchiglie));
  for (const b of premio.buste ?? []) {
    pezzi.push(`<span class="premio-b" title="${BUSTE[b].nome}">${htmlBusta(b, "premio-busta")}<span class="solo-lettore">${BUSTE[b].nome}</span></span>`);
  }
  return `<span class="premio">${pezzi.join("")}</span>`;
}
