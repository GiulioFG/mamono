import { nuovoProfilo, ripara, type Profilo } from "../motore/profilo.ts";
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

// ─────────────────────────── il profilo ───────────────────────────

/**
 * Il profilo (frammenti, sblocchi, albero, Bestiario) ha una chiave SUA: cancellare o perdere la
 * partita in corso non lo tocca. Un profilo illeggibile NON si cancella da solo, al contrario della
 * run: si riparte da un profilo nuovo, ma la chiave resta lì finché non si salva sopra, così chi
 * vuole recuperarla a mano può ancora farlo.
 */
const CHIAVE_PROFILO = "gioco-creature:profilo";

export function caricaProfilo(): Profilo {
  try {
    const testo = localStorage.getItem(CHIAVE_PROFILO);
    if (!testo) return nuovoProfilo();
    return ripara(JSON.parse(testo)) ?? nuovoProfilo();
  } catch {
    return nuovoProfilo();
  }
}

export function salvaProfilo(profilo: Profilo): void {
  try {
    localStorage.setItem(CHIAVE_PROFILO, JSON.stringify(profilo));
  } catch {
    // come per la run: si continua a giocare senza salvare
  }
}

/** Scarica il profilo come file JSON: per cambiare browser o per non perderlo. */
export function esportaProfilo(profilo: Profilo): void {
  const blob = new Blob([JSON.stringify(profilo, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `creature-progressi-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/** Legge un file esportato. Null se non è un profilo di questo gioco. */
export async function leggiProfiloDaFile(file: File): Promise<Profilo | null> {
  try {
    return ripara(JSON.parse(await file.text()));
  } catch {
    return null;
  }
}
