import { eBase, ID_CARTE } from "../carte/carte.ts";
import { intero } from "../motore/casuale.ts";
import { turniDellaRun } from "./diario.ts";
import type { Run } from "./run.ts";

/**
 * La Scalata del giorno (brief §8.4): una run di un'isola sola, uguale per tutto il giorno. Il
 * compagno, la mappa, gli sfidanti e le ricompense vengono dalla data (`semeDelGiorno`); i
 * mescolamenti dei duelli no, cambiano a ogni tentativo (`Run.dadoDuelli`), così la run non si
 * impara a memoria. Se il compagno del giorno non ce l'hai, il gioco te lo presta. La riprovi
 * quante volte vuoi e conta il record; la prima vittoria del giorno dà un premio piccolo.
 *
 * Qui le regole senza partita: il giorno, il compagno, il record. La run la fa
 * `nuovaRunDelGiorno` (`run.ts`), la partita la tiene in un posto suo (`Partita.scalataDelGiorno`,
 * accanto alla Scalata normale e indipendente da lei) e la riscuote (`scalata.ts`). La data è
 * sempre un parametro, «AAAA-MM-GG» sull'orologio di chi gioca (`oggi` in `avventura/sfide.ts`):
 * il motore non guarda mai l'orologio, così le prove scelgono il giorno che vogliono.
 */

/** Le basi fra cui si sceglie il compagno del giorno: tutte quelle del gioco, non solo le tue. */
export const BASI_DEL_GIOCO: readonly string[] = ID_CARTE.filter(eBase);

/** Un giorno scritto come lo scrive `oggi`: «AAAA-MM-GG». Che il giorno esista non si guarda. */
export function giornoValido(g: unknown): g is string {
  return typeof g === "string" && /^\d{4}-\d{2}-\d{2}$/.test(g);
}

/**
 * Un seme dalla data e da `cosa` (FNV-1a, come le sfide del giorno): ogni cosa del giorno ha il
 * suo seme, così il compagno non dipende dalla mappa e la mappa non dipende dal tuo album. Un
 * intero da 0 a 2^31.
 */
export function semeDelGiorno(giorno: string, cosa: string): number {
  let h = 0x811c9dc5;
  for (const c of `${giorno}#scalata#${cosa}`) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193);
  return h >>> 1;
}

/** Il compagno del giorno: una base del gioco, la stessa per tutti quel giorno. */
export function compagnoDelGiorno(giorno: string): string {
  return BASI_DEL_GIOCO[intero({ seme: semeDelGiorno(giorno, "compagno") }, BASI_DEL_GIOCO.length)];
}

/**
 * Com'è andato un tentativo: vinto o no, quanti duelli vinti, in quanti turni (tutti i duelli,
 * pareggi compresi, come la run più veloce del diario).
 */
export interface RecordGiorno {
  vinta: boolean;
  vinti: number;
  turni: number;
}

/** Il record di una run del giorno finita. */
export function recordDellaRun(r: Pick<Run, "diario" | "fase">): RecordGiorno {
  return {
    vinta: r.fase.f === "fine" && r.fase.vinta,
    vinti: r.diario.filter((d) => d.esito === "vinto").length,
    turni: turniDellaRun(r.diario),
  };
}

/**
 * `nuovo` batte il record `prima`? Prima chi ha vinto, poi chi ha vinto più duelli, poi chi ci ha
 * messo meno turni. A pari tutto resta il record di prima, come nel diario.
 */
export function recordMigliore(nuovo: RecordGiorno, prima: RecordGiorno | null): boolean {
  if (!prima) return true;
  if (nuovo.vinta !== prima.vinta) return nuovo.vinta;
  if (nuovo.vinti !== prima.vinti) return nuovo.vinti > prima.vinti;
  return nuovo.turni < prima.turni;
}

/**
 * La Scalata del giorno nella partita: il giorno a cui vale, i tentativi cominciati, il record, se
 * la prima vittoria è già stata premiata, e la run in corso (o finita e non riscossa). Un giorno
 * nuovo riparte da zero quando cominci il primo tentativo (`iniziaScalataDelGiorno`).
 */
export interface ScalataDelGiorno {
  giorno: string;
  tentativi: number;
  record: RecordGiorno | null;
  premiata: boolean;
  run: Run | null;
}

/** Un intero da 0 in su. */
function naturale(n: unknown): n is number {
  return Number.isInteger(n) && (n as number) >= 0;
}

/** Un record letto da fuori. */
function recordValido(x: unknown): x is RecordGiorno {
  const r = x as Partial<RecordGiorno> | null;
  return !!r && typeof r === "object" && typeof r.vinta === "boolean" && naturale(r.vinti) && naturale(r.turni);
}

/**
 * La Scalata del giorno di un salvataggio: null se non c'è o non si legge (si perde il record di
 * un giorno, non la partita). La run la controlla chi chiama (`runValida`, in `partita.ts`), che
 * qui non si può importare senza un giro di import.
 */
export function leggiGiorno(x: unknown): ScalataDelGiorno | null {
  if (!x || typeof x !== "object") return null;
  const g = x as Partial<ScalataDelGiorno>;
  if (!giornoValido(g.giorno) || !naturale(g.tentativi) || typeof g.premiata !== "boolean") return null;
  if (g.record !== null && !recordValido(g.record)) return null;
  return { giorno: g.giorno, tentativi: g.tentativi, record: g.record, premiata: g.premiata, run: g.run ?? null };
}
