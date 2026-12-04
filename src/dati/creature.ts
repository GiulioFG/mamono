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
 * `ruolo`: le «selvatiche» popolano la mappa e si catturano; il «boss» chiude l'atto e no.
 * `ciclica`: usa le mosse sempre nello stesso ordine invece che a caso (vedi `motore/scontro.ts`).
 */
export interface Creatura {
  id: string;
  nome: string;
  tipo: Tipo;
  pv: number;
  carte: string[];
  mosse: Mossa[];
  ruolo: "selvatica" | "boss";
  ciclica?: boolean;
}

/** Scritte senza `ruolo` quando sono selvatiche (la maggior parte): lo aggiunge `elenco` sotto. */
type Voce = Omit<Creatura, "ruolo"> & { ruolo?: Creatura["ruolo"] };

const voci: Voce[] = [
  // ── Le prime sei (fase 0): una per tipo ──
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

  // ── Le seconde sei (fase 1): un'altra per tipo ──
  {
    id: "tizzone",
    nome: "Tizzone",
    tipo: "brace",
    pv: 36,
    carte: ["carbonella", "rogo", "scintille"],
    mosse: [
      { nome: "Morso ardente", effetti: [{ tipo: "danno", valore: 8 }] },
      { nome: "Cova la brace", effetti: [{ tipo: "danno", valore: 5 }, { tipo: "blocco", valore: 5 }] },
      { nome: "Rogo", effetti: [{ tipo: "danno", valore: 13 }] },
    ],
  },
  {
    id: "felcina",
    nome: "Felcina",
    tipo: "germoglio",
    pv: 30,
    carte: ["foglia-lama", "spore", "fotosintesi"],
    mosse: [
      { nome: "Foglia lama", effetti: [{ tipo: "danno", valore: 8 }] },
      { nome: "Nube di spore", effetti: [{ tipo: "danno", valore: 5 }, { tipo: "blocco", valore: 4 }] },
      { nome: "Si chiude", effetti: [{ tipo: "blocco", valore: 9 }] },
    ],
  },
  {
    id: "basaltino",
    nome: "Basaltino",
    tipo: "pietra",
    pv: 40,
    carte: ["scheggia", "corazza", "terremoto"],
    mosse: [
      { nome: "Scheggia", effetti: [{ tipo: "danno", valore: 7 }] },
      { nome: "Corazza", effetti: [{ tipo: "blocco", valore: 10 }] },
      { nome: "Terremoto", effetti: [{ tipo: "danno", valore: 14 }] },
    ],
  },
  {
    id: "volticchio",
    nome: "Volticchio",
    tipo: "tuono",
    pv: 26,
    carte: ["statico", "folgore", "sfera-elettrica"],
    mosse: [
      { nome: "Folgore", effetti: [{ tipo: "danno", valore: 9 }] },
      { nome: "Si carica", effetti: [{ tipo: "blocco", valore: 6 }] },
      { nome: "Scarica totale", effetti: [{ tipo: "danno", valore: 14 }] },
    ],
  },
  {
    id: "corallina",
    nome: "Corallina",
    tipo: "marea",
    pv: 38,
    carte: ["schiuma", "barriera-corallina", "marea-montante"],
    mosse: [
      { nome: "Schiuma", effetti: [{ tipo: "danno", valore: 6 }] },
      { nome: "Barriera", effetti: [{ tipo: "blocco", valore: 11 }] },
      { nome: "Ondata", effetti: [{ tipo: "danno", valore: 11 }] },
    ],
  },
  {
    id: "nebbiolo",
    nome: "Nebbiolo",
    tipo: "ombra",
    pv: 32,
    carte: ["foschia", "artiglio-d-ombra", "eclissi"],
    mosse: [
      { nome: "Artiglio", effetti: [{ tipo: "danno", valore: 9 }] },
      { nome: "Foschia", effetti: [{ tipo: "blocco", valore: 8 }] },
      { nome: "Eclissi", effetti: [{ tipo: "danno", valore: 7 }, { tipo: "blocco", valore: 6 }] },
    ],
  },

  // ── Boss di fine atto: mosse in ordine fisso, non si cattura ──
  {
    id: "vorago",
    nome: "Vorago",
    tipo: "ombra",
    pv: 150,
    carte: [],
    ruolo: "boss",
    ciclica: true,
    mosse: [
      { nome: "Sguardo del pozzo", effetti: [{ tipo: "blocco", valore: 12 }] },
      { nome: "Fauci", effetti: [{ tipo: "danno", valore: 14 }] },
      { nome: "Vortice", effetti: [{ tipo: "danno", valore: 8 }, { tipo: "blocco", valore: 8 }] },
      { nome: "Abisso", effetti: [{ tipo: "danno", valore: 22 }] },
    ],
  },
];

const elenco: Creatura[] = voci.map((v) => ({ ...v, ruolo: v.ruolo ?? "selvatica" }));

export const CREATURE: Record<string, Creatura> = Object.fromEntries(elenco.map((c) => [c.id, c]));
export const ID_CREATURE = elenco.map((c) => c.id);
/** Le creature che si possono incontrare (e catturare) sulla mappa. */
export const SELVATICHE = elenco.filter((c) => c.ruolo === "selvatica").map((c) => c.id);
export const BOSS = elenco.filter((c) => c.ruolo === "boss").map((c) => c.id);

/** Le tre creature fra cui si sceglie all'inizio (le altre, più avanti, si sbloccheranno). */
export const INIZIALI = ["favillo", "muschietto", "ondina"];

export function creatura(id: string): Creatura {
  const c = CREATURE[id];
  if (!c) throw new Error(`Creatura sconosciuta: ${id}`);
  return c;
}
