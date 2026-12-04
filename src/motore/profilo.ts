import { ALBERO, nodoAlbero } from "../dati/albero.ts";
import { CREATURE, DI_BASE, INIZIALI } from "../dati/creature.ts";
import type { Bonus, StatoRun } from "./run.ts";

/**
 * Il profilo: quello che resta fra una run e l'altra. Frammenti da spendere, creature iniziali
 * sbloccate, livelli dell'albero dei bonus, il Bestiario e qualche record.
 *
 * Come la run, è JSON semplice e ogni funzione qui è PURA (profilo vecchio → profilo nuovo). Vive in
 * una chiave di `localStorage` sua (vedi `ui/salvataggio.ts`): perdere la run in corso non deve mai
 * far perdere i progressi, e viceversa.
 */

/** Cambia quando cambia la forma del profilo. A differenza della run, un profilo vecchio si
 * CONVERTE (vedi `ripara`), non si butta: dentro ci sono ore di gioco. */
export const VERSIONE_PROFILO = 1;
/** Frammenti per sbloccare come iniziale una creatura di base già avuta in squadra. */
export const COSTO_SBLOCCO = 40;

export interface Profilo {
  versione: typeof VERSIONE_PROFILO;
  frammenti: number;
  /** Le creature con cui si può cominciare una run. */
  iniziali: string[];
  bonus: Bonus;
  bestiario: { viste: string[]; avute: string[] };
  record: { run: number; vinte: number; attoMassimo: number; frammentiTotali: number };
  /** Il seme dell'ultima run registrata: la stessa run non si incassa due volte. */
  ultimaRegistrata: number | null;
}

export function nuovoProfilo(): Profilo {
  return {
    versione: VERSIONE_PROFILO,
    frammenti: 0,
    iniziali: [...INIZIALI],
    bonus: {},
    bestiario: { viste: [], avute: [] },
    record: { run: 0, vinte: 0, attoMassimo: 0, frammentiTotali: 0 },
    ultimaRegistrata: null,
  };
}

/**
 * Prende qualunque cosa sia arrivata da `localStorage` o da un file importato e restituisce un
 * profilo valido, o null se non lo è nemmeno lontanamente. I campi mancanti prendono il valore di
 * partenza; gli id che i dati non conoscono più (una creatura rinominata) si scartano.
 */
export function ripara(grezzo: unknown): Profilo | null {
  if (typeof grezzo !== "object" || grezzo === null) return null;
  const g = grezzo as Partial<Profilo>;
  if (g.versione !== VERSIONE_PROFILO) return null;
  const base = nuovoProfilo();
  const soloCreature = (v: unknown) => (Array.isArray(v) ? v.filter((id): id is string => typeof id === "string" && id in CREATURE) : []);
  const numero = (v: unknown, ripiego: number) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.floor(v) : ripiego);
  const bonus: Bonus = {};
  for (const n of ALBERO) {
    const l = numero(g.bonus?.[n.id], 0);
    if (l > 0) bonus[n.id] = Math.min(l, n.costi.length);
  }
  return {
    versione: VERSIONE_PROFILO,
    frammenti: numero(g.frammenti, 0),
    // Solo forme di base: un file manomesso non deve far partire una run con un boss.
    iniziali: [...new Set([...base.iniziali, ...soloCreature(g.iniziali).filter((id) => DI_BASE.includes(id))])],
    bonus,
    bestiario: { viste: soloCreature(g.bestiario?.viste), avute: soloCreature(g.bestiario?.avute) },
    record: {
      run: numero(g.record?.run, 0),
      vinte: numero(g.record?.vinte, 0),
      attoMassimo: numero(g.record?.attoMassimo, 0),
      frammentiTotali: numero(g.record?.frammentiTotali, 0),
    },
    ultimaRegistrata: typeof g.ultimaRegistrata === "number" ? g.ultimaRegistrata : null,
  };
}

// ─────────────────────────── fine della run ───────────────────────────

export interface VoceFrammenti {
  testo: string;
  valore: number;
}

/**
 * Quanti frammenti vale una run finita, voce per voce (l'interfaccia mostra il conto). Anche una
 * run persa al primo piano porta qualcosa: è questo che rende utile ogni partita.
 */
export function frammentiDellaRun(run: StatoRun): VoceFrammenti[] {
  const s = run.statistiche;
  const normali = s.vittorie - s.elite - s.boss;
  const voci: VoceFrammenti[] = [
    { testo: `${normali} ${normali === 1 ? "scontro vinto" : "scontri vinti"}`, valore: normali },
    { testo: `${s.elite} ${s.elite === 1 ? "élite battuta" : "élite battute"}`, valore: 3 * s.elite },
    { testo: `${s.boss} ${s.boss === 1 ? "boss battuto" : "boss battuti"}`, valore: 6 * s.boss },
    { testo: `${s.catture} ${s.catture === 1 ? "cattura" : "catture"}`, valore: 2 * s.catture },
    { testo: `${s.evoluzioni} ${s.evoluzioni === 1 ? "evoluzione" : "evoluzioni"}`, valore: 2 * s.evoluzioni },
  ];
  if (run.fase.tipo === "fine" && run.fase.esito === "vinta") voci.push({ testo: "Vetta raggiunta", valore: 12 });
  return voci.filter((v) => v.valore > 0);
}

/**
 * Incassa una run finita: frammenti, Bestiario, record. Se è la stessa run già registrata (stesso
 * seme) non cambia niente: l'interfaccia può chiamarla a ogni ridisegno senza pagarla due volte.
 */
export function registraRun(profilo: Profilo, run: StatoRun): Profilo {
  if (run.fase.tipo !== "fine") throw new Error("La run non è finita.");
  if (profilo.ultimaRegistrata === run.seme) return profilo;
  const p = structuredClone(profilo);
  const guadagno = frammentiDellaRun(run).reduce((t, v) => t + v.valore, 0);
  p.frammenti += guadagno;
  p.record.frammentiTotali += guadagno;
  p.record.run += 1;
  if (run.fase.esito === "vinta") p.record.vinte += 1;
  p.record.attoMassimo = Math.max(p.record.attoMassimo, run.atto + 1);
  p.bestiario.viste = unisci(p.bestiario.viste, [...run.viste, ...run.avute]);
  p.bestiario.avute = unisci(p.bestiario.avute, run.avute);
  p.ultimaRegistrata = run.seme;
  return p;
}

// ─────────────────────────── albero dei bonus ───────────────────────────

/** Il motivo è già scritto per il giocatore, come in `puoGiocare`. */
export type Possibilita = { ok: true; costo: number } | { ok: false; motivo: string };

export function puoComprare(profilo: Profilo, id: string): Possibilita {
  const n = nodoAlbero(id);
  const attuale = profilo.bonus[id] ?? 0;
  if (attuale >= n.costi.length) return { ok: false, motivo: "Già al massimo." };
  if (n.richiede && (profilo.bonus[n.richiede.id] ?? 0) < n.richiede.livello) {
    const r = nodoAlbero(n.richiede.id);
    return { ok: false, motivo: `Serve prima ${r.nome}${r.costi.length > 1 ? ` al livello ${n.richiede.livello}` : ""}.` };
  }
  const costo = n.costi[attuale];
  if (profilo.frammenti < costo) return { ok: false, motivo: `Servono ${costo} frammenti.` };
  return { ok: true, costo };
}

export function compraBonus(profilo: Profilo, id: string): Profilo {
  const verifica = puoComprare(profilo, id);
  if (!verifica.ok) throw new Error(verifica.motivo);
  const p = structuredClone(profilo);
  p.frammenti -= verifica.costo;
  p.bonus[id] = (p.bonus[id] ?? 0) + 1;
  return p;
}

// ─────────────────────────── creature iniziali ───────────────────────────

/** Le creature che si possono sbloccare: di base, già avute in squadra, non ancora iniziali. */
export function sbloccabili(profilo: Profilo): string[] {
  return DI_BASE.filter((id) => profilo.bestiario.avute.includes(id) && !profilo.iniziali.includes(id));
}

export function sbloccaIniziale(profilo: Profilo, id: string): Profilo {
  if (!sbloccabili(profilo).includes(id)) throw new Error("Questa creatura non si può sbloccare.");
  if (profilo.frammenti < COSTO_SBLOCCO) throw new Error(`Servono ${COSTO_SBLOCCO} frammenti.`);
  const p = structuredClone(profilo);
  p.frammenti -= COSTO_SBLOCCO;
  p.iniziali.push(id);
  return p;
}

function unisci(a: string[], b: string[]): string[] {
  return [...new Set([...a, ...b])];
}
