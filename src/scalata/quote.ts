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
import type { Ruolo, Sfidante } from "./sfidanti.ts";

/**
 * Le Quote della Scalata (brief §8.2): dieci regole in più, una per Quota, che si sommano (la Quota
 * N ha tutte quelle da 1 a N). La Quota 0 è la Scalata della fase 5 com'è, e tutto qui dentro, a
 * Quota 0, restituisce i valori di prima: niente modifiche per gli sfidanti, 3 offerte, i prezzi e
 * le stelle di sempre, un miniboss per isola. Nessuna Quota tocca le tue regole fisse (20 carte, 3
 * premi, l'evoluzione a 2 / 4 / 6): cambiano gli sfidanti, le offerte, il mercante e le stelle.
 *
 * L'ordine è quello del passo B della fase 6, misurato Quota per Quota (brief §17): le regole
 * leggere prima, mana e PV divisi per ruolo (prima i miniboss, poi i boss, poi i membri), e il
 * miniboss in più, la più forte, in cima. Il livello 3 per tutti del passo A non c'è più. Le run
 * nate col passo A tengono le regole di allora (`ORDINE_QUOTE`).
 */

/**
 * L'ordine delle Quote di adesso, quello del passo B, che una run nata dalla Quota 1 in su porta
 * con sé (`Run.ordineQuote`). Il passo A aveva l'ordine 1: le sue run non hanno il campo, e
 * `regoleDellaQuota(q, 1)` dà loro le regole con cui sono nate, così un salvataggio di allora si
 * legge e si finisce com'era cominciato. Alla Quota 0 i due ordini sono uguali.
 */
export const ORDINE_QUOTE = 2;

/** Le regole di una Quota, già sommate: quello che la run legge, invece di confrontare numeri. */
export interface RegoleQuota {
  /** Quota 1: le stelle massime di un veterano. */
  stelleMassime: number;
  /** Quote 2 e 9: il mana di uno sfidante al suo primo turno, per ruolo; 0 = come sempre. */
  manaSfidanti: Readonly<Record<Ruolo, number>>;
  /** Quota 3: fra quante offerte si sceglie dopo un duello normale (miniboss e boss restano a 3). */
  offerteDopoDuello: number;
  /** Quota 4: i ninnoli di ogni boss (`NINNOLI_DEI_BOSS`). */
  ninnoliDelBoss: number;
  /** Quota 5: per quanto si moltiplicano i prezzi del mercante (`prezzo` in `run.ts`). */
  rincaro: number;
  /**
   * Quote 6 e 8: i PV in più di ogni creatura di uno sfidante, in tutte le sue forme, per ruolo.
   * Si sommano a quelli dell'isola (`Sfidante.pv`), che valgono a ogni Quota e sulla prima isola
   * sono in meno.
   */
  pvSfidanti: Readonly<Record<Ruolo, number>>;
  /** Quote 4 e 7: i ninnoli del boss dell'ultima isola, uno dalla Quota 4 e due dalla 7. */
  ninnoliDelBossFinale: number;
  /** Quota 10: quanti miniboss incontra ogni percorso di un'isola (`problemaIsola`). */
  minibossPerIsola: number;
  /**
   * Il livello di tutti gli sfidanti; null = il loro, come nell'avventura. Nell'ordine di adesso
   * è sempre null: il livello 3 per tutti c'era nelle Quote del passo A (dalla 6), per le sue run.
   */
  livelloSfidanti: Livello | null;
}

/**
 * Le regole della Quota `q`, nell'ordine `ordine` (`ORDINE_QUOTE` se non si dice). Lancia per una
 * Quota che non c'è: è un errore di chi chiama, e la Quota di una run letta da fuori la controlla
 * `runValida` prima di arrivare qui.
 */
export function regoleDellaQuota(q: number, ordine = ORDINE_QUOTE): RegoleQuota {
  if (!Number.isInteger(q) || q < 0 || q > QUOTA_MASSIMA) throw new Error(`La Quota ${q} non c'è: vanno da 0 a ${QUOTA_MASSIMA}.`);
  if (ordine === 1) return regoleDelPassoA(q);
  return {
    stelleMassime: q >= 1 ? STELLE_MASSIME_QUOTA : STELLE_MASSIME,
    manaSfidanti: { membro: q >= 9 ? MANA_SFIDANTI_QUOTA : 0, miniboss: q >= 2 ? MANA_SFIDANTI_QUOTA : 0, boss: 0 },
    offerteDopoDuello: q >= 3 ? OFFERTE_QUOTA : OFFERTE_PER_SCELTA,
    ninnoliDelBoss: q >= 4 ? 1 : 0,
    rincaro: q >= 5 ? RINCARO_MERCANTE : 1,
    pvSfidanti: { membro: 0, miniboss: q >= 6 ? PV_SFIDANTI_QUOTA : 0, boss: q >= 8 ? PV_SFIDANTI_QUOTA : 0 },
    ninnoliDelBossFinale: q >= 7 ? 2 : q >= 4 ? 1 : 0,
    minibossPerIsola: q >= 10 ? 2 : 1,
    livelloSfidanti: null,
  };
}

/**
 * Le Quote del passo A, l'ordine 1, solo per le run nate allora (brief §17, passo B): 1 il mana di
 * tutti, 2 le offerte, 3 i PV di tutti, 4 il miniboss in più, 5 il mercante, 6 il livello 3 per
 * tutti, 7 i ninnoli dei boss, 8 i PV a 20, 9 le stelle, 10 i due ninnoli del boss finale.
 */
function regoleDelPassoA(q: number): RegoleQuota {
  const mana = q >= 1 ? MANA_SFIDANTI_QUOTA : 0;
  const pv = q >= 8 ? PV_SFIDANTI_QUOTA_ALTA : q >= 3 ? PV_SFIDANTI_QUOTA : 0;
  return {
    stelleMassime: q >= 9 ? STELLE_MASSIME_QUOTA : STELLE_MASSIME,
    manaSfidanti: { membro: mana, miniboss: mana, boss: mana },
    offerteDopoDuello: q >= 2 ? OFFERTE_QUOTA : OFFERTE_PER_SCELTA,
    ninnoliDelBoss: q >= 7 ? 1 : 0,
    rincaro: q >= 5 ? RINCARO_MERCANTE : 1,
    pvSfidanti: { membro: pv, miniboss: pv, boss: pv },
    ninnoliDelBossFinale: q >= 10 ? 2 : q >= 7 ? 1 : 0,
    minibossPerIsola: q >= 4 ? 2 : 1,
    livelloSfidanti: q >= 6 ? 3 : null,
  };
}

/**
 * La regola che ogni Quota aggiunge, in una frase, per chi sceglie la Quota (lo schermo è il passo
 * C): `QUOTE[n]` è la regola della Quota n, e la Quota n ha anche quelle prima. I numeri vengono da
 * `numeri.ts`, così una taratura cambia anche la frase.
 */
export const QUOTE: readonly string[] = [
  "La Scalata com'è, senza regole in più.",
  `I veterani arrivano al massimo a ${STELLE_MASSIME_QUOTA} stelle.`,
  `I miniboss partono con ${MANA_SFIDANTI_QUOTA} mana al primo turno.`,
  `Dopo i duelli normali scegli 1 fra ${OFFERTE_QUOTA}, non fra ${OFFERTE_PER_SCELTA}.`,
  "I boss hanno un ninnolo.",
  "Il mercante costa la metà in più.",
  `I miniboss hanno ${PV_SFIDANTI_QUOTA} PV in più su ogni creatura.`,
  "Il boss finale ha due ninnoli.",
  `Anche i boss hanno ${PV_SFIDANTI_QUOTA} PV in più su ogni creatura.`,
  `Anche i membri delle palestre partono con ${MANA_SFIDANTI_QUOTA} mana al primo turno.`,
  "C'è un miniboss in più su ogni isola, al posto dei duelli normali.",
];

/**
 * Le modifiche del lato dello sfidante alla Quota delle `regole`: il mana del primo turno e i PV
 * in più del suo ruolo, su basi, leggendarie ed evolute (risvegliate comprese: per le regole sono
 * evolute), e i ninnoli del boss. I PV in più sono quelli della Quota più quelli dell'isola
 * (`Sfidante.pv`, miniboss e boss: `PV_PER_ISOLA`), che valgono anche alla Quota 0 e sulla prima
 * isola sono in meno: alla Quota 6 il miniboss della prima isola ha i 10 PV della Quota e i -30
 * dell'isola, cioè 20 in meno. Il duello li legge con lo stesso numero, positivo o negativo
 * (`pvInPiuDi` in `duello/regole.ts`). Alla Quota 0, fuori da lì, un oggetto vuoto, esattamente
 * quello che il duello riceveva nella fase 5: il duello senza modifiche resta lo stesso, registro
 * compreso.
 *
 * I ninnoli dei boss chiedono a `applica` un compagno e una base cercata, che uno sfidante non ha:
 * si passa la prima base del suo mazzo, ma quelli di `NINNOLI_DEI_BOSS` non li leggono.
 */
export function modificheSfidante(sf: Pick<Sfidante, "ruolo" | "mazzo" | "ninnoli" | "pv">, regole: RegoleQuota): Modifiche {
  const m: Modifiche = {};
  const mana = regole.manaSfidanti[sf.ruolo];
  if (mana) m.manaPrimoTurno = mana;
  const pv = regole.pvSfidanti[sf.ruolo] + (sf.pv ?? 0);
  if (pv) {
    m.pvBasi = pv;
    m.pvEvolute = pv;
  }
  if (sf.ninnoli?.length) {
    const base = sf.mazzo.find(eBase) ?? sf.mazzo[0];
    for (const id of sf.ninnoli) ninnolo(id).applica(m, { compagno: base, baseCercata: base });
  }
  return m;
}

/**
 * I ninnoli dei boss di una run, isola per isola, decisi all'inizio col caso della run: si mescola
 * `NINNOLI_DEI_BOSS` e si danno in fila, quindi nessuno si ripete nella stessa run (dalla Quota 7
 * servono tutti e quattro). Null sotto la Quota 4, e allora non consuma niente del caso: una run
 * alle Quote 0–3 esce dal seme come prima.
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
