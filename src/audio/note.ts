/**
 * Come si scrivono i brani di ripiego: puro testo, niente audio, così i test lo leggono senza
 * browser.
 */

/** Da «C5», «F#3», «Bb4» alla frequenza in Hz (La4 = 440). Una nota scritta male è un errore. */
export function frequenza(nota: string): number {
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(nota);
  if (!m) throw new Error(`Nota non valida: ${nota}`);
  const base = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 }[m[1] as "C"];
  const alterazione = m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0;
  const semitoni = base + alterazione + (Number(m[3]) - 4) * 12;
  return 440 * 2 ** (semitoni / 12);
}

export interface Evento {
  /** In ottavi dall'inizio del brano. */
  inizio: number;
  /** In ottavi. */
  durata: number;
  nota: string;
}

/**
 * Da una riga di brano agli eventi. Ogni parola è un ottavo: una nota, «-» allunga la nota di
 * prima, «.» è una pausa; «|» separa le battute e non conta. Un «-» dopo una pausa non allunga
 * niente (resta silenzio).
 */
export function leggiRiga(riga: string): { eventi: Evento[]; lunghezza: number } {
  const parole = riga.split(/\s+/).filter((p) => p && p !== "|");
  const eventi: Evento[] = [];
  parole.forEach((p, i) => {
    if (p === "-") {
      const ultimo = eventi[eventi.length - 1];
      if (ultimo && ultimo.inizio + ultimo.durata === i) ultimo.durata++;
    } else if (p !== ".") {
      frequenza(p);
      eventi.push({ inizio: i, durata: 1, nota: p });
    }
  });
  return { eventi, lunghezza: parole.length };
}

/** Le battute di una riga (8 ottavi l'una), per controllare che le voci vadano insieme. */
export function battute(riga: string): string[][] {
  const fuori: string[][] = [];
  let corrente: string[] = [];
  for (const p of riga.split(/\s+/).filter(Boolean)) {
    if (p === "|") {
      fuori.push(corrente);
      corrente = [];
    } else corrente.push(p);
  }
  if (corrente.length) fuori.push(corrente);
  return fuori;
}
