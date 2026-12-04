import type { Tipo } from "../motore/tipi.ts";

/**
 * Una mossa della creatura quando è SELVATICA (cioè guidata dal gioco). Il giocatore la vede in
 * anticipo come «intenzione»: è questo che trasforma lo scontro in decisioni (difendersi adesso o
 * attaccare?) invece che in una corsa al danno.
 */
export interface Mossa {
  nome: string;
  effetti: Array<{ tipo: "danno" | "blocco"; valore: number }>;
}

/**
 * `carte`: le carte che la creatura porta nel mazzo quando è nella tua squadra.
 * `mosse`: cosa fa quando la incontri selvatica.
 */
export interface Creatura {
  id: string;
  nome: string;
  tipo: Tipo;
  pv: number;
  carte: string[];
  mosse: Mossa[];
}

const elenco: Creatura[] = [
  {
    id: "favillo",
    nome: "Favillo",
    tipo: "brace",
    pv: 32,
    carte: ["fiammata", "brace-viva", "fumo"],
    mosse: [
      { nome: "Graffio rovente", effetti: [{ tipo: "danno", valore: 7 }] },
      { nome: "Vampata", effetti: [{ tipo: "danno", valore: 11 }] },
      { nome: "Si raggomitola", effetti: [{ tipo: "blocco", valore: 7 }] },
    ],
  },
  {
    id: "muschietto",
    nome: "Muschietto",
    tipo: "germoglio",
    pv: 38,
    carte: ["frusta-di-rovi", "radici", "linfa"],
    mosse: [
      { nome: "Frustata", effetti: [{ tipo: "danno", valore: 6 }] },
      { nome: "Spine", effetti: [{ tipo: "danno", valore: 4 }, { tipo: "blocco", valore: 6 }] },
      { nome: "Mette radici", effetti: [{ tipo: "blocco", valore: 10 }] },
    ],
  },
  {
    id: "grevo",
    nome: "Grevo",
    tipo: "pietra",
    pv: 44,
    carte: ["spallata", "muro", "frana"],
    mosse: [
      { nome: "Rotola", effetti: [{ tipo: "danno", valore: 8 }] },
      { nome: "Si chiude a guscio", effetti: [{ tipo: "blocco", valore: 12 }] },
      { nome: "Valanga", effetti: [{ tipo: "danno", valore: 13 }] },
    ],
  },
  {
    id: "scattino",
    nome: "Scattino",
    tipo: "tuono",
    pv: 28,
    carte: ["scarica", "lampo", "tuono"],
    mosse: [
      { nome: "Scossa", effetti: [{ tipo: "danno", valore: 6 }] },
      { nome: "Saetta", effetti: [{ tipo: "danno", valore: 12 }] },
      { nome: "Zig-zag", effetti: [{ tipo: "danno", valore: 4 }, { tipo: "blocco", valore: 4 }] },
    ],
  },
  {
    id: "ondina",
    nome: "Ondina",
    tipo: "marea",
    pv: 34,
    carte: ["getto", "bolla", "risacca"],
    mosse: [
      { nome: "Spruzzo", effetti: [{ tipo: "danno", valore: 7 }] },
      { nome: "Onda", effetti: [{ tipo: "danno", valore: 10 }] },
      { nome: "Bolla protettiva", effetti: [{ tipo: "blocco", valore: 8 }] },
    ],
  },
  {
    id: "fosco",
    nome: "Fosco",
    tipo: "ombra",
    pv: 30,
    carte: ["morso-oscuro", "svanire", "incubo"],
    mosse: [
      { nome: "Morso", effetti: [{ tipo: "danno", valore: 8 }] },
      { nome: "Agguato", effetti: [{ tipo: "danno", valore: 12 }] },
      { nome: "Si dissolve", effetti: [{ tipo: "blocco", valore: 9 }] },
    ],
  },
];

export const CREATURE: Record<string, Creatura> = Object.fromEntries(elenco.map((c) => [c.id, c]));
export const ID_CREATURE = elenco.map((c) => c.id);

/** Le tre creature fra cui si sceglie all'inizio (le altre, più avanti, si sbloccheranno). */
export const INIZIALI = ["favillo", "muschietto", "ondina"];

export function creatura(id: string): Creatura {
  const c = CREATURE[id];
  if (!c) throw new Error(`Creatura sconosciuta: ${id}`);
  return c;
}
