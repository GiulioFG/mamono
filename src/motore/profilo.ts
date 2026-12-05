import { ALBERO, nodoAlbero } from "../dati/albero.ts";
import { CREATURE, DI_BASE, INIZIALI, stadioDi } from "../dati/creature.ts";
import type { Bonus, StatoRun } from "./run.ts";
import { esitoDellaRun, giornoPrima, nuovaSfida, type EsitoSfida } from "./sfida.ts";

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
  /** Le creature ospitate nel Rifugio e da quando maturano frammenti (ms, `Date.now()`). */
  rifugio: { ospiti: string[]; dal: number | null };
  /** I consigli della prima run: quelli già visti, e se la persona li ha spenti tutti. */
  guida: { visti: string[]; spenta: boolean };
  /** Le sfide del giorno giocate, per data («AAAA-MM-GG»). Una sola per giorno. */
  sfide: Record<string, EsitoSfida>;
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
    rifugio: { ospiti: [], dal: null },
    guida: { visti: [], spenta: false },
    sfide: {},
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
  const avute = soloCreature(g.bestiario?.avute);
  const run = numero(g.record?.run, 0);
  // Rifugio e guida sono arrivati con la fase 4: un profilo di prima non li ha, e non per questo
  // va buttato. Chi ha già giocato qualche run non ha bisogno dei consigli della prima.
  const ospiti = [...new Set(soloCreature(g.rifugio?.ospiti))].filter((id) => avute.includes(id)).slice(0, POSTI_RIFUGIO);
  const dal = typeof g.rifugio?.dal === "number" && Number.isFinite(g.rifugio.dal) ? g.rifugio.dal : null;
  const visti = Array.isArray(g.guida?.visti) ? g.guida.visti.filter((v): v is string => typeof v === "string") : [];
  return {
    versione: VERSIONE_PROFILO,
    frammenti: numero(g.frammenti, 0),
    // Solo forme di base: un file manomesso non deve far partire una run con un boss.
    iniziali: [...new Set([...base.iniziali, ...soloCreature(g.iniziali).filter((id) => DI_BASE.includes(id))])],
    bonus,
    bestiario: { viste: soloCreature(g.bestiario?.viste), avute },
    record: {
      run,
      vinte: numero(g.record?.vinte, 0),
      attoMassimo: numero(g.record?.attoMassimo, 0),
      frammentiTotali: numero(g.record?.frammentiTotali, 0),
    },
    ultimaRegistrata: typeof g.ultimaRegistrata === "number" ? g.ultimaRegistrata : null,
    rifugio: { ospiti, dal: ospiti.length > 0 ? dal : null },
    guida: { visti, spenta: typeof g.guida?.spenta === "boolean" ? g.guida.spenta : run >= 3 },
    sfide: riparaSfide(g.sfide),
  };
}

const ESITI_SFIDA = new Set(["in-corso", "vinta", "persa", "abbandonata"]);

/** Tiene solo le sfide ben formate: data vera, esito noto, numeri non negativi, iniziale di base. */
function riparaSfide(grezze: unknown): Record<string, EsitoSfida> {
  const sfide: Record<string, EsitoSfida> = {};
  if (typeof grezze !== "object" || grezze === null) return sfide;
  const n = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0);
  for (const [data, e] of Object.entries(grezze as Record<string, Partial<EsitoSfida>>)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data) || typeof e !== "object" || e === null) continue;
    if (!ESITI_SFIDA.has(e.esito as string) || typeof e.iniziale !== "string" || !DI_BASE.includes(e.iniziale)) continue;
    sfide[data] = {
      esito: e.esito as EsitoSfida["esito"],
      punti: n(e.punti),
      iniziale: e.iniziale,
      atto: Math.min(3, Math.max(1, n(e.atto))),
      piano: Math.max(1, n(e.piano)),
      vittorie: n(e.vittorie),
      catture: n(e.catture),
      evoluzioni: n(e.evoluzioni),
    };
  }
  return sfide;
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
  if (run.sfida) p.sfide[run.sfida] = esitoDellaRun(run);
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

// ─────────────────────────── il Rifugio ───────────────────────────

/**
 * Il Rifugio: fino a POSTI_RIFUGIO creature già avute in squadra, ospitate fra una run e l'altra,
 * maturano frammenti anche a gioco chiuso. Una forma di base ne dà 1 l'ora, un'evoluta 2, una
 * suprema 3 (le tre iniziali), e il Rifugio si riempie in ORE_MASSIME_RIFUGIO ore: oltre, non
 * matura più finché non raccogli.
 *
 * Il tetto è la ragione per cui esiste: premia chi torna, non chi lascia il gioco aperto. Pieno,
 * con tre evolute, vale 48 frammenti, cioè più o meno una run: tornare conviene, ma giocare resta
 * il modo di andare avanti. Con tre supreme 72, ma vuol dire aver portato tutte e tre le iniziali
 * al terzo stadio: un premio per chi ci è arrivato, non il passo normale.
 *
 * Il tempo arriva da fuori (`adesso`, in millisecondi): così queste funzioni restano pure e i test
 * non aspettano ore. Se l'orologio torna indietro non matura niente e si riparte da lì.
 */
export const POSTI_RIFUGIO = 3;
export const ORE_MASSIME_RIFUGIO = 8;
const ORA = 3_600_000;

export function resaOraria(id: string): number {
  return stadioDi(id);
}

export function resaRifugio(profilo: Profilo): number {
  return profilo.rifugio.ospiti.reduce((t, id) => t + resaOraria(id), 0);
}

/** Chi può entrare: le creature avute in squadra che non sono già ospiti. */
export function ospitabili(profilo: Profilo): string[] {
  return profilo.bestiario.avute.filter((id) => !profilo.rifugio.ospiti.includes(id) && CREATURE[id].ruolo !== "boss");
}

/** I frammenti pronti da raccogliere adesso. */
export function maturati(profilo: Profilo, adesso: number): number {
  const { ospiti, dal } = profilo.rifugio;
  if (ospiti.length === 0 || dal === null) return 0;
  const ore = Math.min(Math.max(0, adesso - dal) / ORA, ORE_MASSIME_RIFUGIO);
  return Math.floor(ore * resaRifugio(profilo));
}

/** Quando il Rifugio sarà pieno (ms), o null se è vuoto. */
export function pienoAlle(profilo: Profilo): number | null {
  const { ospiti, dal } = profilo.rifugio;
  return ospiti.length === 0 || dal === null ? null : dal + ORE_MASSIME_RIFUGIO * ORA;
}

export function raccogli(profilo: Profilo, adesso: number): Profilo {
  const p = structuredClone(profilo);
  const dal = p.rifugio.dal;
  if (dal === null || p.rifugio.ospiti.length === 0) return p;
  const pronti = maturati(profilo, adesso);
  p.frammenti += pronti;
  p.record.frammentiTotali += pronti;
  // Il pezzo d'ora che non ha ancora fatto un frammento intero non si perde: si riparte da lì.
  // Se il Rifugio era pieno (o l'orologio è tornato indietro) si riparte da adesso.
  const pieno = adesso - dal >= ORE_MASSIME_RIFUGIO * ORA;
  p.rifugio.dal = pieno || adesso < dal ? adesso : dal + (pronti / resaRifugio(profilo)) * ORA;
  return p;
}

/** Fa entrare una creatura. Prima raccoglie quello che è maturato, così la resa cambia da ora. */
export function ospita(profilo: Profilo, id: string, adesso: number): Profilo {
  if (!ospitabili(profilo).includes(id)) throw new Error("Questa creatura non può entrare nel Rifugio.");
  if (profilo.rifugio.ospiti.length >= POSTI_RIFUGIO) throw new Error("Il Rifugio è pieno: congeda prima qualcuno.");
  const p = raccogli(profilo, adesso);
  if (p.rifugio.ospiti.length === 0) p.rifugio.dal = adesso;
  p.rifugio.ospiti.push(id);
  return p;
}

export function congeda(profilo: Profilo, id: string, adesso: number): Profilo {
  if (!profilo.rifugio.ospiti.includes(id)) throw new Error("Questa creatura non è nel Rifugio.");
  const p = raccogli(profilo, adesso);
  p.rifugio.ospiti = p.rifugio.ospiti.filter((x) => x !== id);
  if (p.rifugio.ospiti.length === 0) p.rifugio.dal = null;
  return p;
}

// ─────────────────────────── i consigli della prima run ───────────────────────────

export function segnaConsiglio(profilo: Profilo, id: string): Profilo {
  if (profilo.guida.visti.includes(id)) return profilo;
  const p = structuredClone(profilo);
  p.guida.visti.push(id);
  return p;
}

export function spegniGuida(profilo: Profilo): Profilo {
  const p = structuredClone(profilo);
  p.guida.spenta = true;
  return p;
}

/** «Rivedi i consigli»: tutti di nuovo, dal primo. */
export function riaccendiGuida(profilo: Profilo): Profilo {
  const p = structuredClone(profilo);
  p.guida = { visti: [], spenta: false };
  return p;
}

// ─────────────────────────── la sfida del giorno ───────────────────────────

/**
 * Comincia la sfida di `data` e la segna subito come tentata: un tentativo al giorno, e chiudere la
 * scheda a metà non dà una seconda possibilità (la run salvata si riprende, quello sì).
 */
export function iniziaSfida(profilo: Profilo, data: string): { profilo: Profilo; run: StatoRun } {
  if (profilo.sfide[data]) throw new Error("La sfida di oggi l'hai già giocata. Torna domani!");
  const run = nuovaSfida(data);
  const p = structuredClone(profilo);
  p.sfide[data] = esitoDellaRun(run);
  return { profilo: p, run };
}

/** Una sfida lasciata a metà (per cominciare un'altra run) vale zero. */
export function abbandonaSfida(profilo: Profilo, data: string): Profilo {
  if (profilo.sfide[data]?.esito !== "in-corso") return profilo;
  const p = structuredClone(profilo);
  p.sfide[data] = { ...p.sfide[data], esito: "abbandonata", punti: 0 };
  return p;
}

/**
 * Quanti giorni di fila, fino a oggi, con una sfida portata in fondo (vinta o persa). Se oggi non
 * l'hai ancora giocata la serie non è rotta: si conta da ieri.
 */
export function serieSfide(profilo: Profilo, oggi: string): number {
  const finita = (d: string) => profilo.sfide[d]?.esito === "vinta" || profilo.sfide[d]?.esito === "persa";
  let d = finita(oggi) ? oggi : giornoPrima(oggi);
  let n = 0;
  while (finita(d)) {
    n++;
    d = giornoPrima(d);
  }
  return n;
}

/** Il punteggio migliore fra le sfide giocate, o 0. */
export function recordSfide(profilo: Profilo): number {
  return Object.values(profilo.sfide).reduce((m, e) => Math.max(m, e.punti), 0);
}
