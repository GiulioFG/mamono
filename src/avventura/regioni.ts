import { TIPI, type Tipo } from "../motore/tipi.ts";

/**
 * LE REGIONI DELL'ARCIPELAGO: dove si va a duellare. I NOMI SONO PROVVISORI e stanno tutti qui:
 * per cambiarli basta questo file (il resto del gioco li legge da `REGIONI`).
 *
 * Ogni regione ha due palestre (i circoli di un tempo, uno per tipo, con due membri e un maestro
 * che dà il sigillo) e un campione, che si sfida con i due sigilli della regione. Il Faro è la
 * quarta «regione»: niente palestre, si apre con tutti e sei i sigilli e in cima c'è Nico.
 *
 * I tipi delle regioni (brace e pietra, germoglio e tuono, marea e ombra) erano quelli dei tre
 * mazzi iniziali, che dal 06/12/2026 hanno cambiato il secondo tipo (brief delle vie, §11); il
 * primo è rimasto, quindi chi ha scelto Favillo trova ancora il suo fuoco nelle Isole Ardenti.
 * Ogni campione gioca la leggendaria di uno dei due tipi della sua regione (`avversari.ts`).
 *
 * La mappa di una regione è il mare con un'isola per palestra e quella del campione, disegnati dal
 * gioco (`grafica/isole.ts`), o un'immagine ferma (`asset/regioni/<id>.png`, 16:9) con le isole
 * negli stessi punti (`POSTI`): le etichette ci vanno sotto, quindi chi disegna una mappa sa dove
 * mettere le isole.
 *
 * Solo dati: chi sfida chi lo dice `avversari.ts`, che importa questo file (e non il contrario).
 */

export interface Regione {
  id: string;
  nome: string;
  /** Una riga sotto il nome, nella scelta della regione. */
  descrizione: string;
  /** I tipi delle sue palestre: i colori dello sfondo e i sigilli che aprono il campione. Il Faro li ha tutti. */
  tipi: Tipo[];
  /** Le palestre (id in `PALESTRE` di `avversari.ts`), nell'ordine dei pulsanti sulla mappa. */
  palestre: string[];
  /** L'ultimo da sfidare: il campione, o Nico in cima al Faro. */
  campione: string;
}

export const REGIONI: Regione[] = [
  {
    id: "ardenti",
    nome: "Isole Ardenti",
    descrizione: "Vulcani accesi e cave scavate nella roccia.",
    tipi: ["brace", "pietra"],
    palestre: ["fucina", "cava"],
    campione: "gaspare",
  },
  {
    id: "verdi",
    nome: "Isole Verdi",
    descrizione: "Serre, boschi e una torre di rame nel vento.",
    tipi: ["germoglio", "tuono"],
    palestre: ["serra", "torre"],
    campione: "selene",
  },
  {
    id: "scure",
    nome: "Isole Scure",
    descrizione: "Porti nella nebbia e biblioteche senza finestre.",
    tipi: ["marea", "ombra"],
    palestre: ["porto", "biblioteca"],
    campione: "aurelio",
  },
  {
    id: "faro",
    nome: "Il Faro",
    descrizione: "Si apre con tutti e sei i sigilli. In cima aspetta Nico.",
    tipi: [...TIPI],
    palestre: [],
    campione: "nico-faro",
  },
];

export function regione(id: string): Regione {
  const r = REGIONI.find((x) => x.id === id);
  if (!r) throw new Error(`Regione sconosciuta: ${id}`);
  return r;
}

/**
 * Dove stanno le isole sulla mappa, in percentuale della larghezza (x) e dell'altezza (y), misurate
 * sul centro dell'isola: le etichette stanno subito sotto. Sono quelle del file di design «Mamono
 * Isole», scritte come frazioni della sua tela (320×180) perché tornino al pixel: le due palestre
 * in basso a sinistra e a destra, il campione in alto al centro. Il Faro ha un'isola sola, quella
 * di Nico, al centro.
 */
export const POSTI: {
  palestre: Array<{ x: number; y: number }>;
  campione: { x: number; y: number };
  faro: { x: number; y: number };
} = {
  palestre: [
    { x: (78 / 320) * 100, y: (112 / 180) * 100 },
    { x: (242 / 320) * 100, y: (112 / 180) * 100 },
  ],
  campione: { x: 50, y: (50 / 180) * 100 },
  faro: { x: 50, y: (100 / 180) * 100 },
};

/** La mappa è in 16:9 come lo schermo del file: la misura consigliata per chi la disegna. */
export const MISURA_MAPPA = { larghezza: 1280, altezza: 720 } as const;

/** I sigilli che servono per sfidare il campione di una regione (per il Faro: tutti). */
export function sigilliDelCampione(r: Regione): Tipo[] {
  return [...r.tipi];
}

/** Si può entrare? Le tre regioni sempre; il Faro con tutti e sei i sigilli. Il «perché no» è una frase da mostrare. */
export function regioneAperta(p: { sigilli: readonly Tipo[] }, r: Regione): { si: true } | { si: false; perche: string } {
  if (r.palestre.length) return { si: true };
  const mancano = r.tipi.filter((t) => !p.sigilli.includes(t)).length;
  return mancano ? { si: false, perche: `Servono tutti e sei i sigilli: ne hai ${r.tipi.length - mancano}.` } : { si: true };
}
