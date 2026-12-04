import { VERSIONE_RUN, type StatoRun } from "../motore/run.ts";

/**
 * La partita in corso vive in `localStorage`, riscritta dopo ogni azione: chiudere la scheda a metà
 * scontro e riaprirla riporta esattamente lì, mano e dadi compresi (lo stato è JSON puro).
 *
 * Una partita salvata con un'altra `versione` (regole cambiate) non si carica: meglio perderla che
 * riprenderla in uno stato che le regole nuove non sanno leggere. Lo stesso vale per un JSON
 * rovinato. In entrambi i casi la si cancella e si torna alla scelta della creatura.
 *
 * Se il browser rifiuta di scrivere (navigazione privata su qualche Safari, spazio finito) il gioco
 * continua lo stesso: semplicemente non si salva.
 */
const CHIAVE = "gioco-creature:partita";

export function salva(run: StatoRun): void {
  try {
    localStorage.setItem(CHIAVE, JSON.stringify(run));
  } catch {
    // vedi sopra: niente salvataggio, ma il gioco va avanti
  }
}

export function carica(): StatoRun | null {
  try {
    const testo = localStorage.getItem(CHIAVE);
    if (!testo) return null;
    const run = JSON.parse(testo) as StatoRun;
    if (run?.versione !== VERSIONE_RUN || !run.fase || !Array.isArray(run.squadra)) {
      cancella();
      return null;
    }
    return run;
  } catch {
    cancella();
    return null;
  }
}

export function cancella(): void {
  try {
    localStorage.removeItem(CHIAVE);
  } catch {
    // niente da fare
  }
}
