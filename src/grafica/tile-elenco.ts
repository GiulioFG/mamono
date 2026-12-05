/**
 * Le tessere (tile) con cui sono costruiti gli interni dei luoghi. Qui solo l'elenco e se ci si
 * può camminare sopra; il disegno di ripiego (pixel art fatta dal codice) è in
 * `grafica/tile.ts`, e chi mette un file in `asset/tile/<id>.png` lo sostituisce.
 *
 * Il carattere `simbolo` è quello con cui la tessera compare nelle mappe scritte a mano in
 * `avventura/luoghi.ts`. Aggiungere una tessera = una riga qui + il suo disegno in `grafica/tile.ts`.
 */
export interface DefTile {
  id: string;
  simbolo: string;
  nome: string;
  /** true = non ci si cammina sopra. */
  solido: boolean;
}

export const TILE: DefTile[] = [
  { id: "pavimento", simbolo: ".", nome: "Pavimento di legno", solido: false },
  { id: "pietra", simbolo: ",", nome: "Pavimento di pietra", solido: false },
  { id: "tappeto", simbolo: "_", nome: "Tappeto", solido: false },
  { id: "erba", simbolo: '"', nome: "Erba", solido: false },
  { id: "fiori", simbolo: "*", nome: "Fiori", solido: false },
  { id: "sabbia", simbolo: ":", nome: "Sabbia", solido: false },
  { id: "sentiero", simbolo: "=", nome: "Sentiero", solido: false },
  { id: "pontile", simbolo: "-", nome: "Pontile di legno", solido: false },
  { id: "metallo", simbolo: "+", nome: "Pavimento di rame", solido: false },
  { id: "scala", simbolo: "^", nome: "Scala", solido: false },
  { id: "porta", simbolo: "D", nome: "Porta (uscita)", solido: false },
  { id: "muro", simbolo: "#", nome: "Muro", solido: true },
  { id: "muro-alto", simbolo: "W", nome: "Cima del muro", solido: true },
  { id: "finestra", simbolo: "O", nome: "Finestra", solido: true },
  { id: "acqua", simbolo: "~", nome: "Acqua", solido: true },
  { id: "albero", simbolo: "T", nome: "Albero", solido: true },
  { id: "vaso", simbolo: "v", nome: "Pianta in vaso", solido: true },
  { id: "roccia", simbolo: "R", nome: "Roccia", solido: true },
  { id: "cristallo", simbolo: "C", nome: "Cristallo", solido: true },
  { id: "scaffale", simbolo: "S", nome: "Scaffale di libri", solido: true },
  { id: "tavolo", simbolo: "t", nome: "Tavolo", solido: true },
  { id: "forgia", simbolo: "F", nome: "Forgia accesa", solido: true },
  { id: "incudine", simbolo: "i", nome: "Incudine", solido: true },
  { id: "lava", simbolo: "L", nome: "Lava", solido: true },
  { id: "ingranaggio", simbolo: "G", nome: "Macchina a ingranaggi", solido: true },
  { id: "terminale", simbolo: "M", nome: "Terminale dei mazzi", solido: true },
  { id: "bacheca", simbolo: "B", nome: "Bacheca delle sfide", solido: true },
  { id: "lampada", simbolo: "l", nome: "Lampada", solido: true },
  { id: "statua", simbolo: "&", nome: "Statua", solido: true },
  { id: "bancone", simbolo: "b", nome: "Bancone", solido: true },
  { id: "barile", simbolo: "o", nome: "Barile", solido: true },
  { id: "cassa", simbolo: "x", nome: "Cassa", solido: true },
  { id: "lanterna", simbolo: "Y", nome: "Grande lanterna del Faro", solido: true },
];

export const TILE_PER_SIMBOLO: Record<string, DefTile> = Object.fromEntries(TILE.map((t) => [t.simbolo, t]));
export const TILE_PER_ID: Record<string, DefTile> = Object.fromEntries(TILE.map((t) => [t.id, t]));
