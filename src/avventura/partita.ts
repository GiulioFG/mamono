import { apriBusta, type SerieBusta } from "../carte/buste.ts";
import { CARTE } from "../carte/carte.ts";
import { mazzoIniziale, problemiMazzo } from "../carte/mazzi.ts";
import { casuale, type ConSeme } from "../motore/casuale.ts";
import type { Tipo } from "../motore/tipi.ts";
import { SIGILLI_PER_IL_FARO, avversario } from "./avversari.ts";

/**
 * Tutto quello che l'avventura ricorda: collezione, mazzi, sigilli, chi hai battuto, dove sei.
 * Funzioni pure come nel resto del motore: prendono una partita e ne restituiscono una nuova.
 * Il seme dentro la partita fa da dado per le buste e per i semi dei duelli, così una partita
 * salvata e ricaricata apre le stesse buste.
 */

export type Direzione = "giu" | "su" | "sinistra" | "destra";

export interface Posizione {
  luogo: string;
  x: number;
  y: number;
  direzione: Direzione;
}

export interface MazzoSalvato {
  nome: string;
  carte: string[];
}

export interface Partita extends ConSeme {
  versione: 1;
  nome: string;
  collezione: Record<string, number>;
  /** Sempre `POSTI_MAZZO` posti; un posto vuoto ha zero carte. */
  mazzi: MazzoSalvato[];
  mazzoAttivo: number;
  sigilli: Tipo[];
  vittorie: Record<string, number>;
  sconfitte: Record<string, number>;
  /** Dove sei: un luogo («mondo» = la mappa dell'arcipelago) e la casella. */
  posizione: Posizione;
  /** Le tappe della storia già viste (benvenuto, mazzo scelto, faro aperto, finale…). */
  storia: Record<string, boolean>;
  busteAperte: number;
  /** Carte viste almeno una volta (anche in mano agli avversari): l'album le mostra in chiaro. */
  viste: Record<string, true>;
}

export const POSTI_MAZZO = 4;
/** Dove si comincia: nell'Osservatorio, davanti alla porta. Le coordinate le decide la mappa. */
export const PARTENZA: Posizione = { luogo: "osservatorio", x: 7, y: 9, direzione: "su" };

export function nuovaPartita(nome: string, seme: number): Partita {
  return {
    versione: 1,
    seme,
    nome: nome.trim() || "Ale",
    collezione: {},
    mazzi: Array.from({ length: POSTI_MAZZO }, (_, i) => ({ nome: `Mazzo ${i + 1}`, carte: [] })),
    mazzoAttivo: 0,
    sigilli: [],
    vittorie: {},
    sconfitte: {},
    posizione: { ...PARTENZA },
    storia: {},
    busteAperte: 0,
    viste: {},
  };
}

function copia(p: Partita): Partita {
  return structuredClone(p);
}

function aggiungi(p: Partita, carte: string[]): void {
  for (const id of carte) {
    p.collezione[id] = (p.collezione[id] ?? 0) + 1;
    p.viste[id] = true;
  }
}

export function segnaViste(p0: Partita, carte: string[]): Partita {
  if (carte.every((id) => p0.viste[id])) return p0;
  const p = copia(p0);
  for (const id of carte) if (CARTE[id]) p.viste[id] = true;
  return p;
}

/** Il primo mazzo: le sue carte entrano nella collezione e nel primo posto. */
export function scegliMazzoIniziale(p0: Partita, id: string): Partita {
  if (p0.storia["mazzo-scelto"]) throw new Error("Il mazzo iniziale l'hai già scelto.");
  const m = mazzoIniziale(id);
  const p = copia(p0);
  aggiungi(p, m.carte);
  p.mazzi[0] = { nome: m.nome, carte: [...m.carte] };
  p.mazzoAttivo = 0;
  p.storia["mazzo-scelto"] = true;
  p.storia[`iniziale-${id}`] = true;
  return p;
}

export function segnaStoria(p0: Partita, tappa: string): Partita {
  if (p0.storia[tappa]) return p0;
  const p = copia(p0);
  p.storia[tappa] = true;
  return p;
}

export function sposta(p0: Partita, posizione: Posizione): Partita {
  const p = copia(p0);
  p.posizione = { ...posizione };
  return p;
}

/** Il mazzo con cui si gioca adesso, o null se il posto attivo non è un mazzo valido. */
export function mazzoInUso(p: Partita): string[] | null {
  const m = p.mazzi[p.mazzoAttivo];
  return m && problemiMazzo(m.carte, p.collezione).length === 0 ? m.carte : null;
}

/** Salva un mazzo in un posto. Restituisce i problemi se non va (e allora non salva niente). */
export function salvaMazzo(p0: Partita, posto: number, nome: string, carte: string[]): { partita: Partita; problemi: string[] } {
  const problemi = problemiMazzo(carte, p0.collezione);
  if (problemi.length) return { partita: p0, problemi };
  const p = copia(p0);
  p.mazzi[posto] = { nome: nome.trim() || `Mazzo ${posto + 1}`, carte: [...carte] };
  return { partita: p, problemi: [] };
}

/** Svuota un posto (non si può svuotare quello in uso: con cosa giocheresti?). */
export function svuotaMazzo(p0: Partita, posto: number): Partita {
  if (posto === p0.mazzoAttivo) throw new Error("Non si svuota il mazzo in uso.");
  const p = copia(p0);
  p.mazzi[posto] = { nome: `Mazzo ${posto + 1}`, carte: [] };
  return p;
}

export function usaMazzo(p0: Partita, posto: number): Partita {
  const m = p0.mazzi[posto];
  if (!m || problemiMazzo(m.carte, p0.collezione).length) throw new Error("Questo posto non ha un mazzo valido.");
  const p = copia(p0);
  p.mazzoAttivo = posto;
  return p;
}

export type Permesso = { si: true } | { si: false; perche: string };

/** Si può sfidare? Il «perché no» è una frase per il dialogo. */
export function puoSfidare(p: Partita, id: string): Permesso {
  const a = avversario(id);
  if (!mazzoInUso(p)) return { si: false, perche: "Ti serve un mazzo valido: sistemalo al terminale dell'Osservatorio." };
  if (a.sigilli && p.sigilli.length < a.sigilli) return { si: false, perche: `Servono ${a.sigilli} sigilli: ne hai ${p.sigilli.length}.` };
  const mancano = (a.richiede ?? []).filter((r) => !p.vittorie[r]);
  if (mancano.length) {
    const nomi = mancano.map((r) => avversario(r).nome).join(" e ");
    return { si: false, perche: `Prima devi battere ${nomi}.` };
  }
  return { si: true };
}

export function battuto(p: Partita, id: string): boolean {
  return (p.vittorie[id] ?? 0) > 0;
}

/** Un seme nuovo per un duello (fa avanzare il dado della partita). */
export function semeDuello(p0: Partita): { partita: Partita; seme: number } {
  const p = copia(p0);
  const seme = Math.floor(casuale(p) * 2 ** 31);
  return { partita: p, seme };
}

export interface Esito {
  partita: Partita;
  /** Le buste vinte, da aprire subito. */
  buste: SerieBusta[];
  /** Il sigillo vinto adesso (null se non c'era o l'avevi già). */
  sigillo: Tipo | null;
  primaVittoria: boolean;
}

/** Registra come è finito un duello e cosa ne viene. Pareggio e sconfitta non danno buste. */
export function esitoDuello(p0: Partita, id: string, esito: "vinto" | "perso" | "pareggio"): Esito {
  const a = avversario(id);
  const p = copia(p0);
  for (const c of a.mazzo) p.viste[c] = true;
  if (esito !== "vinto") {
    p.sconfitte[id] = (p.sconfitte[id] ?? 0) + 1;
    return { partita: p, buste: [], sigillo: null, primaVittoria: false };
  }
  const primaVittoria = !p.vittorie[id];
  p.vittorie[id] = (p.vittorie[id] ?? 0) + 1;
  let sigillo: Tipo | null = null;
  if (a.sigillo && !p.sigilli.includes(a.sigillo)) {
    sigillo = a.sigillo;
    p.sigilli.push(a.sigillo);
  }
  if (p.sigilli.length >= SIGILLI_PER_IL_FARO) p.storia["faro-aperto"] = true;
  if (id === "nico-faro") p.storia["finale"] = true;
  return { partita: p, buste: primaVittoria ? [...a.buste] : [a.rivincita], sigillo, primaVittoria };
}

/** Apre una busta: le carte entrano subito nella collezione. */
export function apriBustaPartita(p0: Partita, serie: SerieBusta): { partita: Partita; carte: string[] } {
  const p = copia(p0);
  const carte = apriBusta(p, serie);
  aggiungi(p, carte);
  p.busteAperte++;
  return { partita: p, carte };
}

/** Quante carte diverse hai, su quante esistono (le energie contano come le altre). */
export function completezza(p: Partita): { avute: number; totale: number } {
  const ids = Object.keys(CARTE);
  return { avute: ids.filter((id) => (p.collezione[id] ?? 0) > 0).length, totale: ids.length };
}

/** Controlla un salvataggio letto da fuori: meglio rifiutarlo che giocare con una partita a metà. */
export function partitaValida(x: unknown): x is Partita {
  if (!x || typeof x !== "object") return false;
  const p = x as Partial<Partita>;
  return (
    p.versione === 1 &&
    typeof p.seme === "number" &&
    typeof p.nome === "string" &&
    !!p.collezione &&
    typeof p.collezione === "object" &&
    Array.isArray(p.mazzi) &&
    p.mazzi.length === POSTI_MAZZO &&
    Array.isArray(p.sigilli) &&
    !!p.posizione &&
    typeof p.posizione.luogo === "string" &&
    !!p.storia &&
    !!p.vittorie
  );
}
