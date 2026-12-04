import { carta } from "../dati/carte.ts";
import { SELVATICHE, creatura } from "../dati/creature.ts";
import { intero, mescola } from "./casuale.ts";
import { generaMappa, nodo, type Mappa } from "./mappa.ts";
import {
  mazzoIniziale,
  membro,
  nuovoScontro,
  selvaticaAlPiano,
  type MembroSquadra,
  type StatoScontro,
} from "./scontro.ts";

/**
 * Una run: dalla scelta della creatura iniziale fino al boss (o alla sconfitta).
 *
 * È una macchina a stati: `fase` dice dove si trova il giocatore e quali azioni ha. Ogni funzione
 * qui è PURA come quelle dello scontro (stato vecchio → stato nuovo) e lancia un errore se viene
 * chiamata nella fase sbagliata: è un errore dell'interfaccia, non una mossa del giocatore.
 *
 * Tutto lo stato è JSON semplice: si salva con `JSON.stringify` e si riprende identico, dadi
 * compresi (il seme è dentro).
 */

export const VERSIONE_RUN = 1;
export const SQUADRA_MASSIMA = 3;
/** Al riposo ogni creatura recupera questa frazione dei PV massimi (e chi era KO si rialza). */
export const CURA_RIPOSO = 0.3;
export const CARTE_IN_RICOMPENSA = 3;

export type Fase =
  | { tipo: "mappa" }
  | { tipo: "scontro"; nodo: string; scontro: StatoScontro }
  /** La squadra è piena e hai appena catturato `nuova`: chi liberi? */
  | { tipo: "squadra-piena"; nodo: string; nuova: string }
  /** `messaggio`: cosa è appena successo (per esempio una cattura), da mostrare sopra le carte. */
  | { tipo: "ricompensa"; nodo: string; carte: string[]; messaggio: string | null }
  | { tipo: "riposo"; nodo: string }
  | { tipo: "fine"; esito: "vinta" | "persa" };

export interface StatoRun {
  versione: typeof VERSIONE_RUN;
  seme: number;
  squadra: MembroSquadra[];
  mazzo: string[];
  mappa: Mappa;
  /** I nodi visitati, in ordine. L'ultimo è dove ti trovi. */
  percorso: string[];
  fase: Fase;
  statistiche: { vittorie: number; catture: number };
}

export function nuovaRun(seme: number, iniziale: string): StatoRun {
  const run: StatoRun = {
    versione: VERSIONE_RUN,
    seme,
    squadra: [membro(iniziale)],
    mazzo: mazzoIniziale(iniziale),
    mappa: { nodi: [] },
    percorso: [],
    fase: { tipo: "mappa" },
    statistiche: { vittorie: 0, catture: 0 },
  };
  run.mappa = generaMappa(run);
  return run;
}

/** I nodi su cui si può andare adesso: il primo piano all'inizio, poi i collegamenti dell'ultimo. */
export function raggiungibili(run: StatoRun): string[] {
  if (run.fase.tipo !== "mappa") return [];
  const ultimo = run.percorso.at(-1);
  if (ultimo === undefined) return run.mappa.nodi.filter((n) => n.piano === 0).map((n) => n.id);
  return nodo(run.mappa, ultimo).verso;
}

export function entra(stato: StatoRun, idNodo: string): StatoRun {
  if (!raggiungibili(stato).includes(idNodo)) throw new Error(`Non puoi andare su ${idNodo} adesso.`);
  const run = structuredClone(stato);
  const n = nodo(run.mappa, idNodo);
  run.percorso.push(n.id);

  if (n.tipo === "riposo") {
    run.fase = { tipo: "riposo", nodo: n.id };
    return run;
  }
  const scontro = nuovoScontro(intero(run, 2 ** 31), run.squadra, selvaticaAlPiano(n.creatura!, n.piano), run.mazzo);
  run.fase = { tipo: "scontro", nodo: n.id, scontro };
  return run;
}

/** Durante lo scontro l'interfaccia aggiorna solo lo scontro: qui lo si rimette dentro la run. */
export function aggiornaScontro(stato: StatoRun, scontro: StatoScontro): StatoRun {
  if (stato.fase.tipo !== "scontro") throw new Error("Nessuno scontro in corso.");
  return { ...stato, fase: { ...stato.fase, scontro } };
}

/**
 * Chiamata quando lo scontro è finito e il giocatore ha visto com'è andata. Riporta i PV nella
 * squadra e decide cosa viene dopo: la fine della run, la scelta di chi liberare, o la ricompensa.
 */
export function concludiScontro(stato: StatoRun): StatoRun {
  const fase = stato.fase;
  if (fase.tipo !== "scontro") throw new Error("Nessuno scontro da concludere.");
  const sc = fase.scontro;
  if (sc.esito === "in-corso") throw new Error("Lo scontro non è ancora finito.");

  const run = structuredClone(stato);
  run.squadra = sc.squadra.map((m) => ({ creatura: m.creatura, pv: m.pv, pvMax: m.pvMax }));

  if (sc.esito === "sconfitta") {
    run.fase = { tipo: "fine", esito: "persa" };
    return run;
  }
  run.statistiche.vittorie += 1;
  if (nodo(run.mappa, fase.nodo).tipo === "boss") {
    run.fase = { tipo: "fine", esito: "vinta" };
    return run;
  }
  if (sc.esito === "vittoria") return versoRicompensa(run, fase.nodo, null);

  // Catturata.
  run.statistiche.catture += 1;
  const nuova = sc.nemico.creatura;
  if (run.squadra.length >= SQUADRA_MASSIMA) {
    run.fase = { tipo: "squadra-piena", nodo: fase.nodo, nuova };
    return run;
  }
  aggiungiInSquadra(run, nuova);
  return versoRicompensa(run, fase.nodo, `${creatura(nuova).nome} entra nella squadra e porta le sue carte nel mazzo.`);
}

/** `libera`: indice in squadra della creatura da lasciare andare, oppure null per tenere la squadra. */
export function decidiSquadraPiena(stato: StatoRun, libera: number | null): StatoRun {
  const fase = stato.fase;
  if (fase.tipo !== "squadra-piena") throw new Error("La squadra non è piena.");
  const run = structuredClone(stato);
  const nuova = creatura(fase.nuova);

  if (libera === null) return versoRicompensa(run, fase.nodo, `Hai lasciato andare ${nuova.nome}.`);

  const uscente = run.squadra[libera];
  if (!uscente) throw new Error(`Nessuna creatura in posizione ${libera}.`);
  run.squadra.splice(libera, 1);
  // Con la creatura se ne va UNA copia di ognuna delle sue carte (le altre copie sono ricompense,
  // scelte dal giocatore: restano).
  for (const id of creatura(uscente.creatura).carte) {
    const i = run.mazzo.indexOf(id);
    if (i >= 0) run.mazzo.splice(i, 1);
  }
  aggiungiInSquadra(run, nuova.id);
  return versoRicompensa(
    run,
    fase.nodo,
    `${creatura(uscente.creatura).nome} torna libera; ${nuova.nome} entra nella squadra.`,
  );
}

/** `idCarta`: una delle carte offerte, oppure null per non prenderne nessuna. */
export function scegliRicompensa(stato: StatoRun, idCarta: string | null): StatoRun {
  const fase = stato.fase;
  if (fase.tipo !== "ricompensa") throw new Error("Nessuna ricompensa da scegliere.");
  if (idCarta !== null && !fase.carte.includes(idCarta)) throw new Error(`${idCarta} non è fra le carte offerte.`);
  const run = structuredClone(stato);
  if (idCarta !== null) run.mazzo.push(idCarta);
  run.fase = { tipo: "mappa" };
  return run;
}

export function riposa(stato: StatoRun): StatoRun {
  if (stato.fase.tipo !== "riposo") throw new Error("Non sei a un riposo.");
  const run = structuredClone(stato);
  for (const m of run.squadra) m.pv = Math.min(m.pvMax, m.pv + Math.ceil(m.pvMax * CURA_RIPOSO));
  run.fase = { tipo: "mappa" };
  return run;
}

/** Il piano in cui ti trovi (-1 prima di partire). */
export function pianoAttuale(run: StatoRun): number {
  const ultimo = run.percorso.at(-1);
  return ultimo === undefined ? -1 : nodo(run.mappa, ultimo).piano;
}

// ─────────────────────────── interne ───────────────────────────

/** Entra con metà dei PV: è appena stata battuta, ma un posto in squadra rimette in sesto. */
function aggiungiInSquadra(run: StatoRun, id: string): void {
  const c = creatura(id);
  run.squadra.push({ creatura: c.id, pv: Math.ceil(c.pv / 2), pvMax: c.pv });
  run.mazzo.push(...c.carte);
}

/** Tre carte diverse, prese fra quelle di tutte le creature selvatiche. */
function versoRicompensa(run: StatoRun, idNodo: string, messaggio: string | null): StatoRun {
  const tutte = [...new Set(SELVATICHE.flatMap((id) => creatura(id).carte))];
  const carte = mescola(run, tutte).slice(0, CARTE_IN_RICOMPENSA);
  carte.forEach(carta); // lancia subito se i dati citano una carta che non esiste
  run.fase = { tipo: "ricompensa", nodo: idNodo, carte, messaggio };
  return run;
}
