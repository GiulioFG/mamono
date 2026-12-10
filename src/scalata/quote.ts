import { eBase } from "../carte/carte.ts";
import type { Livello } from "../duello/ia.ts";
import type { Modifiche } from "../duello/regole.ts";
import { mescola, type ConSeme } from "../motore/casuale.ts";
import { ninnolo } from "./ninnoli.ts";
import {
  MANA_SFIDANTI_QUOTA,
  NINNOLI_DEI_BOSS,
  OFFERTE_PER_SCELTA,
  OFFERTE_QUOTA,
  PV_SFIDANTI_QUOTA,
  PV_SFIDANTI_QUOTA_ALTA,
  QUOTA_MASSIMA,
  RINCARO_MERCANTE,
  STELLE_MASSIME,
  STELLE_MASSIME_QUOTA,
} from "./numeri.ts";
import type { Sfidante } from "./sfidanti.ts";

/**
 * Le Quote della Scalata (brief §8.2): dieci regole in più, una per Quota, che si sommano (la Quota
 * N ha tutte quelle da 1 a N). La Quota 0 è la Scalata della fase 5 com'è, e tutto qui dentro, a
 * Quota 0, restituisce i valori di prima: niente modifiche per gli sfidanti, 3 offerte, i prezzi e
 * le stelle di sempre, un miniboss per isola. Nessuna Quota tocca le tue regole fisse (20 carte, 3
 * premi, l'evoluzione a 2 / 4 / 6): cambiano gli sfidanti, le offerte, il mercante e le stelle.
 */

/** Le regole di una Quota, già sommate: quello che la run legge, invece di confrontare numeri. */
export interface RegoleQuota {
  /** Quota 1: il mana degli sfidanti al loro primo turno; 0 = come sempre. */
  manaSfidanti: number;
  /** Quota 2: fra quante offerte si sceglie dopo un duello normale (miniboss e boss restano a 3). */
  offerteDopoDuello: number;
  /** Quote 3 e 8: i PV in più di ogni creatura degli sfidanti, in tutte le sue forme. */
  pvSfidanti: number;
  /** Quota 4: quanti miniboss incontra ogni percorso di un'isola (`problemaIsola`). */
  minibossPerIsola: number;
  /** Quota 5: per quanto si moltiplicano i prezzi del mercante (`prezzo` in `run.ts`). */
  rincaro: number;
  /** Quota 6: il livello di tutti gli sfidanti; null = il loro, come nell'avventura. */
  livelloSfidanti: Livello | null;
  /** Quota 7: i ninnoli di ogni boss (`NINNOLI_DEI_BOSS`). */
  ninnoliDelBoss: number;
  /** Quota 10: i ninnoli del boss dell'ultima isola, che dalla Quota 10 ne ha due. */
  ninnoliDelBossFinale: number;
  /** Quota 9: le stelle massime di un veterano. */
  stelleMassime: number;
}

/**
 * Le regole della Quota `q`. Lancia per una Quota che non c'è: è un errore di chi chiama, e la
 * Quota di una run letta da fuori la controlla `runValida` prima di arrivare qui.
 */
export function regoleDellaQuota(q: number): RegoleQuota {
  if (!Number.isInteger(q) || q < 0 || q > QUOTA_MASSIMA) throw new Error(`La Quota ${q} non c'è: vanno da 0 a ${QUOTA_MASSIMA}.`);
  return {
    manaSfidanti: q >= 1 ? MANA_SFIDANTI_QUOTA : 0,
    offerteDopoDuello: q >= 2 ? OFFERTE_QUOTA : OFFERTE_PER_SCELTA,
    pvSfidanti: q >= 8 ? PV_SFIDANTI_QUOTA_ALTA : q >= 3 ? PV_SFIDANTI_QUOTA : 0,
    minibossPerIsola: q >= 4 ? 2 : 1,
    rincaro: q >= 5 ? RINCARO_MERCANTE : 1,
    livelloSfidanti: q >= 6 ? 3 : null,
    ninnoliDelBoss: q >= 7 ? 1 : 0,
    ninnoliDelBossFinale: q >= 10 ? 2 : q >= 7 ? 1 : 0,
    stelleMassime: q >= 9 ? STELLE_MASSIME_QUOTA : STELLE_MASSIME,
  };
}

/**
 * La regola che ogni Quota aggiunge, in una frase, per chi sceglie la Quota (lo schermo è il passo
 * C): `QUOTE[n]` è la regola della Quota n, e la Quota n ha anche quelle prima. I numeri vengono da
 * `numeri.ts`, così una taratura cambia anche la frase.
 */
export const QUOTE: readonly string[] = [
  "La Scalata com'è, senza regole in più.",
  `Gli sfidanti partono con ${MANA_SFIDANTI_QUOTA} mana al primo turno.`,
  `Dopo i duelli normali scegli 1 fra ${OFFERTE_QUOTA}, non fra ${OFFERTE_PER_SCELTA}.`,
  `Gli sfidanti hanno ${PV_SFIDANTI_QUOTA} PV in più su ogni creatura.`,
  "C'è un miniboss in più su ogni isola, al posto dei duelli normali.",
  "Il mercante costa la metà in più.",
  "Tutti gli sfidanti giocano al livello 3.",
  "I boss hanno un ninnolo.",
  `Gli sfidanti hanno ${PV_SFIDANTI_QUOTA_ALTA} PV in più invece di ${PV_SFIDANTI_QUOTA}.`,
  `I veterani arrivano al massimo a ${STELLE_MASSIME_QUOTA} stelle.`,
  "Il boss finale ha due ninnoli.",
];

/**
 * Le modifiche del lato dello sfidante alla Quota delle `regole`: il mana del primo turno, i PV in
 * più su basi, leggendarie ed evolute (risvegliate comprese: per le regole sono evolute), e i
 * ninnoli del boss. A Quota 0 un oggetto vuoto, esattamente quello che il duello riceveva nella
 * fase 5: il duello senza Quote resta lo stesso, registro compreso.
 *
 * I ninnoli dei boss chiedono a `applica` un compagno e una base cercata, che uno sfidante non ha:
 * si passa la prima base del suo mazzo, ma quelli di `NINNOLI_DEI_BOSS` non li leggono.
 */
export function modificheSfidante(sf: Pick<Sfidante, "mazzo" | "ninnoli">, regole: RegoleQuota): Modifiche {
  const m: Modifiche = {};
  if (regole.manaSfidanti) m.manaPrimoTurno = regole.manaSfidanti;
  if (regole.pvSfidanti) {
    m.pvBasi = regole.pvSfidanti;
    m.pvEvolute = regole.pvSfidanti;
  }
  if (sf.ninnoli?.length) {
    const base = sf.mazzo.find(eBase) ?? sf.mazzo[0];
    for (const id of sf.ninnoli) ninnolo(id).applica(m, { compagno: base, baseCercata: base });
  }
  return m;
}

/**
 * I ninnoli dei boss di una run, isola per isola, decisi all'inizio col caso della run: si mescola
 * `NINNOLI_DEI_BOSS` e si danno in fila, quindi nessuno si ripete nella stessa run (alla Quota 10
 * servono tutti e quattro). Null sotto la Quota 7, e allora non consuma niente del caso: una run
 * alle Quote 0–6 esce dal seme come prima.
 */
export function ninnoliDeiBoss(caso: ConSeme, regole: RegoleQuota, isole: number): string[][] | null {
  if (!regole.ninnoliDelBoss && !regole.ninnoliDelBossFinale) return null;
  const fila = mescola(caso, [...NINNOLI_DEI_BOSS]);
  let preso = 0;
  return Array.from({ length: isole }, (_, i) => {
    const quanti = i === isole - 1 ? regole.ninnoliDelBossFinale : regole.ninnoliDelBoss;
    const suoi = fila.slice(preso, preso + quanti);
    preso += quanti;
    return suoi;
  });
}

/**
 * La Quota più alta aperta dopo una run alla Quota `quota`: vincere alla N apre la N+1, fino a
 * `QUOTA_MASSIMA` (brief §8.2). Perdere o vincere a una Quota più bassa non chiude niente.
 */
export function quotaApertaDopo(aperta: number, quota: number, vinta: boolean): number {
  return vinta ? Math.max(aperta, Math.min(quota + 1, QUOTA_MASSIMA)) : aperta;
}
