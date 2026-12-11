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
  bottega: () => void;
  impostazioni: () => void;
  cronache: () => void;
}

/**
 * Dove portano le voci, tranne «Nuovo patto»: quella può chiedere conferma, e per farlo chiude e
 * riapre il menu della schermata, quindi la scrive la schermata.
 */
export const DESTINAZIONI: Omit<AzioniTitolo, "nuovo"> = {
  riprendi: continua,
  bottega: () => vai("officina", { dopo: { schermo: "titolo" } }),
  impostazioni: () => vai("opzioni", { dopo: { schermo: "titolo" } }),
  cronache: () => {
    location.href = "?modo=spedizione";
  },
};

/** La riga sotto «Riprendi il viaggio» quando c'è una partita. */
export function notaRiprendi(p: Partita): string {
  const c = completezza(p);
  return `${p.sigilli.length} sigilli · ${c.avute}/${c.totale} carte`;
}

/**
 * Le voci del menu, nell'ordine del file di design. `riprendi` è la riga sotto la prima voce, o
 * null se non c'è una partita salvata: allora la voce è spenta e lo dice. `inPiu` va in fondo: la
 * voce della modalità sviluppatore, che il file di design non ha (vedi `titolo.ts`).
 */
export function vociTitolo(riprendi: string | null, a: AzioniTitolo, inPiu?: Voce): Voce[] {
  const voci: Voce[] = [
    { testo: "Riprendi il viaggio", nota: riprendi ?? "nessuna partita salvata", azione: a.riprendi, spenta: riprendi === null },
    { testo: "Nuovo patto", azione: a.nuovo },
    { testo: "Bottega dell'alchimista", nota: "immagini e suoni tuoi al posto di quelli del gioco", azione: a.bottega },
    { testo: "Impostazioni", azione: a.impostazioni },
    { testo: "Cronache antiche", nota: "il gioco di prima", azione: a.cronache },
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
