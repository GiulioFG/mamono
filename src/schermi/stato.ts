import { normalizzaPartita, partitaValida, partitaVecchia, type Partita } from "../avventura/partita.ts";

/**
 * La partita dell'avventura e le impostazioni, in localStorage (chiavi separate da quelle della
 * Spedizione). La partita si riscrive a ogni `aggiorna`: chiudere la scheda in qualunque momento
 * perde al massimo l'ultima mossa del duello in corso (i duelli non si salvano a metà: se chiudi,
 * il duello non conta).
 */

const CHIAVE = "gioco-creature:avventura";
const CHIAVE_IMPOSTAZIONI = "gioco-creature:impostazioni";

/** C'era un salvataggio delle regole di prima: il titolo lo dice una volta (vedi `salvataggioVecchio`). */
let vecchio = false;
let corrente: Partita | null = leggi();

function leggi(): Partita | null {
  try {
    const t = localStorage.getItem(CHIAVE);
    if (!t) return null;
    const p = JSON.parse(t) as unknown;
    vecchio = partitaVecchia(p);
    return partitaValida(p) ? normalizzaPartita(p) : null;
  } catch {
    return null;
  }
}

function scrivi(): void {
  try {
    if (corrente) localStorage.setItem(CHIAVE, JSON.stringify(corrente));
    else localStorage.removeItem(CHIAVE);
  } catch {
    // Spazio pieno o modalità privata: si gioca lo stesso, senza salvare.
  }
}

/**
 * Se all'avvio c'era una partita delle regole di prima, che non si può continuare. Risponde sì
 * UNA volta sola: l'avviso serve a non far sparire la partita in silenzio, non a ripeterlo. Il
 * vecchio salvataggio resta in localStorage finché non se ne comincia una nuova.
 */
export function salvataggioVecchio(): boolean {
  const v = vecchio;
  vecchio = false;
  return v;
}

export function haPartita(): boolean {
  return corrente !== null;
}

/** La partita in corso. Chiamarla senza partita è un errore di programmazione. */
export function partita(): Partita {
  if (!corrente) throw new Error("Nessuna partita in corso.");
  return corrente;
}

export function impostaPartita(p: Partita | null): void {
  corrente = p;
  scrivi();
}

/** Cambia la partita con una funzione pura del motore e salva. */
export function aggiorna(f: (p: Partita) => Partita): Partita {
  corrente = f(partita());
  scrivi();
  return corrente;
}

export function esportaPartita(): void {
  if (!corrente) return;
  const blob = new Blob([JSON.stringify(corrente, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `avventura-${corrente.nome.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/** Legge un salvataggio da file. null se il file non è una partita valida. */
export async function leggiPartitaDaFile(file: File): Promise<Partita | null> {
  try {
    const p = JSON.parse(await file.text()) as unknown;
    return partitaValida(p) ? normalizzaPartita(p) : null;
  } catch {
    return null;
  }
}

export interface Impostazioni {
  /** 0–1. */
  musica: number;
  /** 0–1. */
  effetti: number;
  testo: "lento" | "normale" | "veloce";
  /** Velocità delle mosse dell'avversario nel duello. */
  ritmo: "calmo" | "normale" | "svelto";
}

const PREDEFINITE: Impostazioni = { musica: 0.5, effetti: 0.7, testo: "normale", ritmo: "normale" };
let impostazioniCorrenti: Impostazioni = leggiImpostazioni();

function leggiImpostazioni(): Impostazioni {
  try {
    const t = localStorage.getItem(CHIAVE_IMPOSTAZIONI);
    return t ? { ...PREDEFINITE, ...(JSON.parse(t) as Partial<Impostazioni>) } : { ...PREDEFINITE };
  } catch {
    return { ...PREDEFINITE };
  }
}

export function impostazioni(): Impostazioni {
  return impostazioniCorrenti;
}

const ascoltatori = new Set<(i: Impostazioni) => void>();

export function cambiaImpostazioni(parziali: Partial<Impostazioni>): void {
  impostazioniCorrenti = { ...impostazioniCorrenti, ...parziali };
  try {
    localStorage.setItem(CHIAVE_IMPOSTAZIONI, JSON.stringify(impostazioniCorrenti));
  } catch {
    // vale per questa sessione
  }
  for (const f of ascoltatori) f(impostazioniCorrenti);
}

export function quandoCambianoImpostazioni(f: (i: Impostazioni) => void): () => void {
  ascoltatori.add(f);
  return () => ascoltatori.delete(f);
}

/** Millisecondi fra una lettera e l'altra nei dialoghi. */
export function ritardoTesto(): number {
  return { lento: 45, normale: 22, veloce: 8 }[impostazioniCorrenti.testo];
}

/** Millisecondi fra una mossa e l'altra dell'avversario. */
export function ritardoMosse(): number {
  return { calmo: 1100, normale: 700, svelto: 350 }[impostazioniCorrenti.ritmo];
}
