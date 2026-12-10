import { CARTE, eBase } from "../carte/carte.ts";
import { forma } from "../carte/forme.ts";
import type { Voce } from "../duello/regole.ts";
import { stelleDelDuello } from "./modifiche.ts";
import { QUOTA_MASSIMA } from "./numeri.ts";
import type { Duellato, Run } from "./run.ts";

/**
 * Il diario della Scalata (brief §8.4): per ogni compagno la Quota più alta, la run più veloce, il
 * colpo più forte e i KO. Lo tiene la partita (`Partita.diario`, per id del compagno) e lo
 * aggiorna quando riscuote una run (`riscuotiScalata`), vinta, persa o abbandonata. Colpo e KO si
 * leggono dal registro di ogni duello quando la run lo chiude (`impreseDelDuello` in
 * `chiudiDuello`), senza cambiare niente del duello: il registro c'è già, e le voci che servono
 * (l'attacco, il danno all'attiva, il KO con la sua causa) le scrive da sé.
 *
 * Il diario è del compagno, quindi colpo e KO sono i suoi, in tutte le sue forme (la sua linea):
 * quelli delle altre carte del mazzo cambiano da una run all'altra, e il diario direbbe più del
 * mazzo che del compagno. La Scalata del giorno ha il suo record e non scrive qui.
 */

/** Una pagina del diario: quello che resta di tutte le run con un compagno. */
export interface PaginaDiario {
  /** La Quota più alta a cui hai vinto una run con lui; null finché non ne vinci una. */
  quota: number | null;
  /**
   * La run vinta più veloce: quella coi meno turni, contati in tutti i duelli della run, pareggi
   * compresi (`turniDellaRun`), e la sua Quota. Null finché non ne vinci una.
   */
  veloce: { turni: number; quota: number } | null;
  /** Il colpo più forte del compagno, in danni, in tutte le run (anche perse). */
  colpo: number;
  /** I KO fatti dal compagno con un attacco, sommati su tutte le run (anche perse). */
  ko: number;
}

/** Il colpo più forte e i KO del compagno in un duello, o in tutti quelli di una run fin qui. */
export interface Imprese {
  colpo: number;
  ko: number;
}

/**
 * Le imprese del compagno `compagno` (una base: la linea) nel registro di un duello, dal tuo lato:
 * - il colpo: dopo ogni suo attacco, il danno che la voce dopo dà all'attiva avversaria. In mezzo
 *   ci può stare solo lo scambio del Richiamo, che porta in campo chi viene colpito; se il colpo fa
 *   0 danni la voce del danno non c'è, e l'attacco non conta. Il danno è quello del colpo, non i PV
 *   che restavano: un colpo da 90 a una creatura con 20 PV vale 90. Gli effetti dopo il colpo (la
 *   panchina, il veleno a fine turno, il contraccolpo) non sono il colpo;
 * - i KO: quelli fatti con un attacco, come le stelle dei veterani (`stelleDelDuello`); veleno,
 *   eventi, Fionda e contraccolpo no.
 */
export function impreseDelDuello(registro: readonly Voce[], compagno: string): Imprese {
  let colpo = 0;
  for (let i = 0; i < registro.length; i++) {
    const v = registro[i];
    if (v.v !== "attacco" || v.lato !== 0 || forma(v.carta).linea !== compagno) continue;
    let j = i + 1;
    if (registro[j]?.v === "scambio") j++;
    const d = registro[j];
    if (d?.v === "danno" && d.lato === 1 && d.posto === "attiva") colpo = Math.max(colpo, d.quanto);
  }
  return { colpo, ko: stelleDelDuello(registro, 0)[compagno] ?? 0 };
}

/** Le imprese di prima più quelle nuove: il colpo più forte dei due, i KO sommati. */
export function sommaImprese(prima: Imprese | undefined, nuove: Imprese): Imprese {
  return { colpo: Math.max(prima?.colpo ?? 0, nuove.colpo), ko: (prima?.ko ?? 0) + nuove.ko };
}

/** I turni di tutta una run: quelli di ogni duello del diario della run, pareggi compresi. */
export function turniDellaRun(diario: readonly Duellato[]): number {
  return diario.reduce((t, d) => t + d.turni, 0);
}

/** La pagina di un compagno con cui non hai ancora finito una run. */
export function paginaVuota(): PaginaDiario {
  return { quota: null, veloce: null, colpo: 0, ko: 0 };
}

/**
 * La pagina dopo una run finita con quel compagno (`run`: la sua Quota, il suo diario e le
 * imprese). Colpo e KO contano sempre, anche da una run persa o abbandonata (i duelli chiusi: uno
 * lasciato a metà non ha imprese); la Quota e la run più veloce solo se la run è vinta. A pari
 * turni resta la run di prima: il record è di chi l'ha fatto per primo.
 */
export function aggiornaPagina(pagina: PaginaDiario | undefined, run: Pick<Run, "quota" | "diario" | "imprese">, vinta: boolean): PaginaDiario {
  const p = { ...paginaVuota(), ...pagina };
  const imprese = run.imprese ?? { colpo: 0, ko: 0 };
  const dopo: PaginaDiario = { ...p, colpo: Math.max(p.colpo, imprese.colpo), ko: p.ko + imprese.ko };
  if (!vinta) return dopo;
  const turni = turniDellaRun(run.diario);
  return {
    ...dopo,
    quota: Math.max(p.quota ?? 0, run.quota),
    veloce: p.veloce && p.veloce.turni <= turni ? p.veloce : { turni, quota: run.quota },
  };
}

/** Un intero da 0 in su. */
function naturale(n: unknown): n is number {
  return Number.isInteger(n) && (n as number) >= 0;
}

/** Una Quota che esiste. */
function quotaValida(n: unknown): n is number {
  return naturale(n) && n <= QUOTA_MASSIMA;
}

/** Una pagina letta da fuori (il salvataggio) che si può usare così com'è. */
export function paginaValida(x: unknown): x is PaginaDiario {
  if (!x || typeof x !== "object") return false;
  const p = x as Partial<PaginaDiario>;
  const veloce = p.veloce as Partial<NonNullable<PaginaDiario["veloce"]>> | null | undefined;
  return (
    (p.quota === null || quotaValida(p.quota)) &&
    (veloce === null || (!!veloce && typeof veloce === "object" && naturale(veloce.turni) && quotaValida(veloce.quota))) &&
    naturale(p.colpo) &&
    naturale(p.ko)
  );
}

/**
 * Il diario di un salvataggio, tenendo solo le pagine che si leggono: di una base che esiste, e
 * scritte bene. Una pagina rovinata si perde, il resto del diario no: meglio un record in meno che
 * un diario che non si apre. Un diario che non c'è (i salvataggi di prima della fase 6) è vuoto.
 */
export function leggiDiario(x: unknown): Record<string, PaginaDiario> {
  if (!x || typeof x !== "object" || Array.isArray(x)) return {};
  const fuori: Record<string, PaginaDiario> = {};
  for (const [id, pagina] of Object.entries(x)) if (Object.hasOwn(CARTE, id) && eBase(id) && paginaValida(pagina)) fuori[id] = pagina;
  return fuori;
}
