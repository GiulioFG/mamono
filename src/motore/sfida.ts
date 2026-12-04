import { ATTI, DI_BASE, creatura } from "../dati/creature.ts";
import { nuovaRun, pianoAttuale, type StatoRun } from "./run.ts";

/**
 * La sfida del giorno: una run uguale per tutti, ricavata dalla data. Stesso seme vuol dire stessa
 * mappa, stessi incontri, stesse offerte del mercante (il motore è deterministico: vedi
 * `casuale.ts`), quindi due persone che giocano lo stesso giorno giocano la stessa partita e i
 * punteggi si possono confrontare.
 *
 * Per lo stesso motivo nella sfida i bonus dell'albero NON valgono, e la creatura di partenza la
 * sceglie il giorno (fra tutte le 18 di base: anche una non ancora sbloccata, ed è un assaggio).
 *
 * Le date sono stringhe «AAAA-MM-GG» nell'ora locale di chi gioca: le calcola l'interfaccia (vedi
 * `oggi` qui sotto), il motore le riceve già fatte e resta puro.
 */

/** «AAAA-MM-GG» della data data, nell'ora locale. */
export function oggi(d: Date = new Date()): string {
  const due = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${due(d.getMonth() + 1)}-${due(d.getDate())}`;
}

/** Il giorno prima di `data` (stringa → stringa, senza fusi orari di mezzo). */
export function giornoPrima(data: string): string {
  const [a, m, g] = data.split("-").map(Number);
  const d = new Date(Date.UTC(a, m - 1, g - 1));
  return d.toISOString().slice(0, 10);
}

/** Un numero a 31 bit dalla data (FNV-1a): lo stesso per tutti, diverso ogni giorno. */
export function semeDelGiorno(data: string): number {
  let h = 2166136261;
  for (const ch of `creature:${data}`) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h & 0x7fffffff;
}

export function inizialeDelGiorno(data: string): string {
  // Un hash diverso da quello del seme, così la creatura non è legata alla mappa.
  return DI_BASE[semeDelGiorno(`iniziale:${data}`) % DI_BASE.length];
}

export function nuovaSfida(data: string): StatoRun {
  const run = nuovaRun(semeDelGiorno(data), inizialeDelGiorno(data));
  run.sfida = data;
  return run;
}

// ─────────────────────────── punteggio ───────────────────────────

export interface VocePunteggio {
  testo: string;
  valore: number;
}

/** Quanto conta ogni cosa. Il boss pesa più di tutto: arrivare lontano è il punto della sfida. */
export const PUNTI = { scontro: 10, elite: 30, boss: 100, cattura: 15, evoluzione: 20, vetta: 200 } as const;

/**
 * Il punteggio di una run della sfida, voce per voce. In vetta si aggiungono i PV rimasti alla
 * squadra: a parità di strada, vince chi ci arriva più in forma.
 */
export function vociPunteggio(run: StatoRun): VocePunteggio[] {
  const s = run.statistiche;
  const normali = s.vittorie - s.elite - s.boss;
  const voci: VocePunteggio[] = [
    { testo: `${normali} ${normali === 1 ? "scontro vinto" : "scontri vinti"}`, valore: PUNTI.scontro * normali },
    { testo: `${s.elite} élite`, valore: PUNTI.elite * s.elite },
    { testo: `${s.boss} boss`, valore: PUNTI.boss * s.boss },
    { testo: `${s.catture} ${s.catture === 1 ? "cattura" : "catture"}`, valore: PUNTI.cattura * s.catture },
    { testo: `${s.evoluzioni} ${s.evoluzioni === 1 ? "evoluzione" : "evoluzioni"}`, valore: PUNTI.evoluzione * s.evoluzioni },
  ];
  if (run.fase.tipo === "fine" && run.fase.esito === "vinta") {
    voci.push({ testo: "Vetta raggiunta", valore: PUNTI.vetta });
    const pv = run.squadra.reduce((t, m) => t + m.pv, 0);
    voci.push({ testo: `${pv} PV rimasti`, valore: pv });
  }
  return voci.filter((v) => v.valore > 0);
}

export function punteggio(run: StatoRun): number {
  return vociPunteggio(run).reduce((t, v) => t + v.valore, 0);
}

// ─────────────────────────── il risultato da condividere ───────────────────────────

/** Quello che resta di una sfida nel profilo (vedi `Profilo.sfide`). */
export interface EsitoSfida {
  esito: "in-corso" | "vinta" | "persa" | "abbandonata";
  punti: number;
  iniziale: string;
  /** Fin dove è arrivata: atto (1-3) e piano (1-8) dell'ultima tappa. */
  atto: number;
  piano: number;
  vittorie: number;
  catture: number;
  evoluzioni: number;
}

export function esitoDellaRun(run: StatoRun): EsitoSfida {
  const fine = run.fase.tipo === "fine";
  return {
    esito: !fine ? "in-corso" : run.fase.tipo === "fine" && run.fase.esito === "vinta" ? "vinta" : "persa",
    punti: punteggio(run),
    // Non `squadra[0]`: la creatura iniziale si può liberare. `avute` comincia sempre da lei.
    iniziale: run.avute[0],
    atto: run.atto + 1,
    piano: Math.max(1, pianoAttuale(run) + 1),
    vittorie: run.statistiche.vittorie,
    catture: run.statistiche.catture,
    evoluzioni: run.statistiche.evoluzioni,
  };
}

const MESI = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"];

/** «4 dic 2026». */
export function dataLeggibile(data: string): string {
  const [a, m, g] = data.split("-").map(Number);
  return `${g} ${MESI[m - 1]} ${a}`;
}

/**
 * Il testo da incollare in chat, alla Wordle: corto, senza spoiler sulla strada (né la mappa né le
 * carte prese), con abbastanza per confrontarsi.
 */
export function testoCondivisione(data: string, e: EsitoSfida, serie: number): string {
  const dove =
    e.esito === "vinta" ? "in vetta! 🏔️" : e.esito === "abbandonata" ? "abbandonata" : `fermo ${ATTI[e.atto - 1].luogo}, piano ${e.piano}`;
  const righe = [
    `Creature · sfida del ${dataLeggibile(data)}`,
    `${creatura(e.iniziale).nome} · ${dove}`,
    `⚔️ ${e.vittorie} · 🕸️ ${e.catture} · ⭐ ${e.evoluzioni}`,
    `${e.punti} punti${serie > 1 ? ` · ${serie} giorni di fila 🔥` : ""}`,
  ];
  return righe.join("\n");
}
