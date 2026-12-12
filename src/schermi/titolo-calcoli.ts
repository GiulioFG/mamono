import { completezza, type Partita } from "../avventura/partita.ts";
import { vai } from "./app.ts";
import type { Voce } from "./menu.ts";
import { partita } from "./stato.ts";

/**
 * I conti della schermata iniziale, a parte da `titolo.ts` perché quello importa il menu (che
 * ascolta la tastiera appena caricato) e i test non hanno un browser: le voci, dove portano, e
 * quanto ingrandire titolo e menu.
 */

/** Dove si riprende: la scelta del mazzo se manca, la regione in cui eri, o la scelta della regione. */
export function continua(): void {
  const p = partita();
  if (!p.storia["mazzo-scelto"]) vai("scelta-mazzo");
  else if (p.regione) vai("regione", { id: p.regione });
  else vai("regioni");
}

export interface AzioniTitolo {
  riprendi: () => void;
  nuovo: () => void;
  impostazioni: () => void;
}

/**
 * Dove portano le voci, tranne «Nuova Run»: quella può chiedere conferma, e per farlo chiude e
 * riapre il menu della schermata, quindi la scrive la schermata.
 */
export const DESTINAZIONI: Omit<AzioniTitolo, "nuovo"> = {
  riprendi: continua,
  impostazioni: () => vai("opzioni", { dopo: { schermo: "titolo" } }),
};

/** La riga sotto «Riprendi Run» quando c'è una partita. */
export function notaRiprendi(p: Partita): string {
  const c = completezza(p);
  return `${p.sigilli.length} sigilli · ${c.avute}/${c.totale} carte`;
}

/**
 * Le voci del menu, coi nomi e nell'ordine scelti da Giulio l'11/12/2026 (il file di design aveva
 * «Riprendi il viaggio», «Nuovo patto», «Bottega dell'alchimista» e «Cronache antiche», che è
 * sparita: la Spedizione si apre ancora con `?modo=spedizione`, vedi `main.ts`). Dal 12/12/2026 non
 * c'è più nemmeno «Archivio degli Assets» (richiesta di Giulio per la versione quasi finale: è uno
 * strumento di chi fa il gioco, non una voce per chi gioca); l'Archivio si apre ancora dal pannello
 * della modalità sviluppatore (`SCORCIATOIE` in `sviluppo-calcoli.ts`). `riprendi` è la
 * riga sotto la prima voce, o null se non c'è una partita salvata: allora la voce è spenta e lo
 * dice. `inPiu` va in fondo: la voce della modalità sviluppatore, che c'è solo con `npm run dev`
 * (vedi `titolo.ts`).
 */
export function vociTitolo(riprendi: string | null, a: AzioniTitolo, inPiu?: Voce): Voce[] {
  const voci: Voce[] = [
    { testo: "Riprendi Run", nota: riprendi ?? "nessuna partita salvata", azione: a.riprendi, spenta: riprendi === null },
    { testo: "Nuova Run", azione: a.nuovo },
    { testo: "Impostazioni", azione: a.impostazioni },
  ];
  return inPiu ? [...voci, inPiu] : voci;
}

/** Il palcoscenico del file di design: tutto è disegnato per 1280×720 e poi ingrandito. */
export const PALCO = { larghezza: 1280, altezza: 720 };

/** La scala «cover» del file: il palco riempie lo schermo, quello che avanza si taglia. */
export function copertura(w: number, h: number): number {
  return Math.max(w / PALCO.larghezza, h / PALCO.altezza);
}

/** Dove sta il contenuto sul palco, in pixel del palco: larghezza, bordo alto e fondo. */
export interface Ingombro {
  larghezza: number;
  alto: number;
  basso: number;
}

/**
 * La scala di titolo e menu su uno schermo `w`×`h`, col palco centrato come lo sfondo. È quella
 * del file (la copertura) finché il contenuto ci sta intero, con `margine` pixel di schermo
 * attorno: così a 1280×720 e a 1920×1080 coincide col file. Dove la copertura taglierebbe (un
 * telefono, in piedi o di traverso) scende quanto basta perché stia tutto: lo sfondo resta in
 * copertura, il contenuto si rimpicciolisce con le sue proporzioni.
 */
export function scalaContenuto(w: number, h: number, c: Ingombro, margine = 12): number {
  const cy = PALCO.altezza / 2;
  const limiti = [(w / 2 - margine) / (c.larghezza / 2)];
  if (c.alto < cy) limiti.push((h / 2 - margine) / (cy - c.alto));
  if (c.basso > cy) limiti.push((h / 2 - margine) / (c.basso - cy));
  return Math.max(0.1, Math.min(copertura(w, h), ...limiti));
}
