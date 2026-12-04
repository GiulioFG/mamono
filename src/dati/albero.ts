/**
 * L'albero dei bonus: miglioramenti PERMANENTI, comprati con i frammenti fra una run e l'altra.
 * Valgono dall'inizio di ogni run successiva.
 *
 * Come i ninnoli, qui c'è solo la descrizione: l'effetto lo applica il motore guardando l'id
 * (`motore/run.ts`, cerca `livello(`). Il test «ogni bonus fa qualcosa» controlla che ogni id sia
 * davvero usato.
 *
 * `costi[i]` è il prezzo del livello i+1, quindi `costi.length` è il livello massimo.
 * `richiede`: un altro nodo, almeno a quel livello. È questo che lo rende un albero.
 */
export interface NodoAlbero {
  id: string;
  nome: string;
  ramo: "risorse" | "squadra" | "mazzo";
  /** Cosa fa al livello `n` (da 1 in su). */
  testo: (n: number) => string;
  costi: number[];
  richiede?: { id: string; livello: number };
}

export const RAMI = [
  { id: "risorse", nome: "Risorse" },
  { id: "squadra", nome: "Squadra" },
  { id: "mazzo", nome: "Mazzo" },
] as const;

export const ALBERO: NodoAlbero[] = [
  // ── Risorse ──
  { id: "scorte", nome: "Scorte", ramo: "risorse", costi: [20, 40, 60], testo: (n) => `Cominci ogni run con ${20 * n} monete.` },
  {
    id: "tasche",
    nome: "Contrattare",
    ramo: "risorse",
    costi: [50, 80],
    richiede: { id: "scorte", livello: 1 },
    testo: (n) => `Il mercante ti fa il ${10 * n}% di sconto.`,
  },
  {
    id: "ninnolo-iniziale",
    nome: "Portafortuna",
    ramo: "risorse",
    costi: [90],
    richiede: { id: "scorte", livello: 2 },
    testo: () => "Cominci ogni run con un ninnolo comune a caso.",
  },
  {
    id: "fortuna",
    nome: "Occhio fino",
    ramo: "risorse",
    costi: [100],
    richiede: { id: "tasche", livello: 1 },
    testo: () => "Dopo ogni scontro scegli fra 4 carte invece che fra 3.",
  },

  // ── Squadra ──
  { id: "vigore", nome: "Vigore", ramo: "squadra", costi: [20, 40, 60], testo: (n) => `La creatura iniziale ha ${4 * n} PV massimi in più.` },
  {
    id: "riposo-profondo",
    nome: "Sonno profondo",
    ramo: "squadra",
    costi: [50, 80],
    richiede: { id: "vigore", livello: 1 },
    testo: (n) => `Il riposo cura il ${10 * n}% in più.`,
  },
  {
    id: "esperienza",
    nome: "Allenamento",
    ramo: "squadra",
    costi: [70, 110],
    richiede: { id: "riposo-profondo", livello: 1 },
    testo: (n) => `La creatura iniziale parte con ${n} ${n === 1 ? "vittoria" : "vittorie"} verso l'evoluzione.`,
  },

  // ── Mazzo ──
  {
    id: "affilato",
    nome: "Mazzo affilato",
    ramo: "mazzo",
    costi: [30, 60],
    testo: (n) => (n === 1 ? "Un Colpo del mazzo iniziale diventa Colpo+." : "Anche una Difesa del mazzo iniziale diventa Difesa+."),
  },
  {
    id: "rete",
    nome: "Rete leggera",
    ramo: "mazzo",
    costi: [60],
    richiede: { id: "affilato", livello: 1 },
    testo: () => "La Cattura del mazzo iniziale diventa Cattura+ (costa 0).",
  },
  {
    id: "snello",
    nome: "Mazzo snello",
    ramo: "mazzo",
    costi: [80],
    richiede: { id: "affilato", livello: 2 },
    testo: () => "Il mazzo iniziale ha un Colpo e una Difesa in meno.",
  },
];

export function nodoAlbero(id: string): NodoAlbero {
  const n = ALBERO.find((x) => x.id === id);
  if (!n) throw new Error(`Bonus sconosciuto: ${id}`);
  return n;
}
