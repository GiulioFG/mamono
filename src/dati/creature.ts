import type { Tipo } from "../motore/tipi.ts";
import { nomiTuoi } from "./nomi-tuoi.ts";

/**
 * Una mossa della creatura quando è SELVATICA (cioè guidata dal gioco). Il giocatore la vede in
 * anticipo come «intenzione»: è questo che trasforma lo scontro in decisioni (difendersi adesso o
 * attaccare?) invece che in una corsa al danno.
 */
export interface Mossa {
  nome: string;
  /** «forza»: la selvatica si rinforza, e da lì in poi ogni suo colpo fa quei danni in più. */
  effetti: Array<{ tipo: "danno" | "blocco" | "forza"; valore: number }>;
}

/**
 * `carte`: le carte che la creatura porta nel mazzo quando è nella tua squadra.
 * `mosse`: cosa fa quando la incontri selvatica.
 * `ruolo`: le «selvatiche» popolano la mappa e si catturano; il «boss» chiude l'atto e no.
 * `ciclica`: usa le mosse sempre nello stesso ordine invece che a caso (vedi `motore/scontro.ts`).
 * `evolveIn`: in che creatura si trasforma dopo abbastanza vittorie in squadra (vedi `motore/run.ts`).
 * `evoluzioneDi`: per le forme evolute, da chi vengono (il ritratto parte dalla stessa sagoma).
 *
 * Una linea ha due forme (base → evoluta), e le tre iniziali ne hanno una terza, la SUPREMA
 * (base → evoluta → suprema): vedi `stadioDi`.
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
  evolveIn?: string;
  evoluzioneDi?: string;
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


  // ── Le terze sei (fase 2): una per tipo, abitano dal secondo atto ──
  {
    id: "cenerino",
    nome: "Cenerino",
    tipo: "brace",
    pv: 34,
    carte: ["ceneri", "attizzare", "vampa"],
    mosse: [
      { nome: "Soffio di cenere", effetti: [{ tipo: "danno", valore: 6 }, { tipo: "blocco", valore: 4 }] },
      { nome: "Si attizza", effetti: [{ tipo: "forza", valore: 2 }] },
      { nome: "Vampa", effetti: [{ tipo: "danno", valore: 11 }] },
    ],
  },
  {
    id: "ghiandino",
    nome: "Ghiandino",
    tipo: "germoglio",
    pv: 36,
    carte: ["ghianda", "corteccia", "rami-intrecciati"],
    mosse: [
      { nome: "Lancia ghiande", effetti: [{ tipo: "danno", valore: 7 }] },
      { nome: "Corteccia", effetti: [{ tipo: "blocco", valore: 10 }] },
      { nome: "Rami", effetti: [{ tipo: "danno", valore: 6 }, { tipo: "blocco", valore: 6 }] },
    ],
  },
  {
    id: "ciottolo",
    nome: "Ciottolo",
    tipo: "pietra",
    pv: 42,
    carte: ["sassata", "granito", "valanga"],
    mosse: [
      { nome: "Sassata", effetti: [{ tipo: "danno", valore: 7 }] },
      { nome: "Granito", effetti: [{ tipo: "blocco", valore: 13 }] },
      { nome: "Valanga", effetti: [{ tipo: "danno", valore: 15 }] },
    ],
  },
  {
    id: "nembino",
    nome: "Nembino",
    tipo: "tuono",
    pv: 28,
    carte: ["pioggia-elettrica", "baleno", "temporale"],
    mosse: [
      { nome: "Baleno", effetti: [{ tipo: "danno", valore: 8 }] },
      { nome: "Si carica", effetti: [{ tipo: "forza", valore: 2 }, { tipo: "blocco", valore: 4 }] },
      { nome: "Temporale", effetti: [{ tipo: "danno", valore: 13 }] },
    ],
  },
  {
    id: "medusella",
    nome: "Medusella",
    tipo: "marea",
    pv: 30,
    carte: ["tentacolo", "puntura", "luce-abissale"],
    mosse: [
      { nome: "Tentacolo", effetti: [{ tipo: "danno", valore: 8 }] },
      { nome: "Puntura", effetti: [{ tipo: "danno", valore: 5 }, { tipo: "blocco", valore: 5 }] },
      { nome: "Luce abissale", effetti: [{ tipo: "blocco", valore: 11 }] },
    ],
  },
  {
    id: "penombra",
    nome: "Penombra",
    tipo: "ombra",
    pv: 32,
    carte: ["ombra-lunga", "sussurro", "oblio"],
    mosse: [
      { nome: "Ombra lunga", effetti: [{ tipo: "danno", valore: 7 }, { tipo: "blocco", valore: 3 }] },
      { nome: "Sussurro", effetti: [{ tipo: "forza", valore: 2 }] },
      { nome: "Oblio", effetti: [{ tipo: "danno", valore: 14 }] },
    ],
  },

  // ── Boss di fine atto: mosse in ordine fisso, non si catturano. Uno per atto ──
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
  {
    id: "fornace",
    nome: "Fornace",
    tipo: "brace",
    pv: 190,
    carte: [],
    ruolo: "boss",
    ciclica: true,
    mosse: [
      { nome: "Attizza il fuoco", effetti: [{ tipo: "forza", valore: 2 }, { tipo: "blocco", valore: 10 }] },
      { nome: "Getto di lava", effetti: [{ tipo: "danno", valore: 16 }] },
      { nome: "Pioggia di lapilli", effetti: [{ tipo: "danno", valore: 9 }, { tipo: "blocco", valore: 9 }] },
      { nome: "Eruzione", effetti: [{ tipo: "danno", valore: 24 }] },
    ],
  },
  {
    id: "tempestra",
    nome: "Tempestra",
    tipo: "tuono",
    pv: 280,
    carte: [],
    ruolo: "boss",
    ciclica: true,
    mosse: [
      { nome: "Occhio del ciclone", effetti: [{ tipo: "blocco", valore: 16 }, { tipo: "forza", valore: 2 }] },
      { nome: "Fulmine a catena", effetti: [{ tipo: "danno", valore: 18 }] },
      { nome: "Raffica", effetti: [{ tipo: "danno", valore: 11 }, { tipo: "blocco", valore: 11 }] },
      { nome: "Tempesta perfetta", effetti: [{ tipo: "danno", valore: 28 }] },
    ],
  },
];

/**
 * Le forme evolute: [chi evolve, id, nome, PV]. Il resto si ricava qui sotto: stesso tipo, le
 * carte di prima in versione «+», le mosse da selvatica più forti di un terzo (la «forza» no).
 * Scriverle a mano voleva dire 18 creature, 54 carte e 54 mosse da tenere coerenti con le originali.
 *
 * Le ultime tre sono le SUPREME delle iniziali: evolvono da un'evoluta, quindi vanno scritte dopo
 * di lei (il ciclo sotto cerca chi evolve fra le voci già fatte). Le loro carte restano le «+»
 * dell'evoluta, perché una carta «+» non si potenzia di nuovo (`dati/carte.ts`): una suprema
 * guadagna PV e mosse più forti, non carte nuove. Le mosse crescono di un quinto e non di un
 * terzo: partono già da quelle dell'evoluta, e nel terzo atto una suprema selvatica a +69% sulla
 * base era un muro.
 */
const evoluzioni: Array<[string, string, string, number]> = [
  ["favillo", "fiammardo", "Fiammardo", 46],
  ["tizzone", "tizzonante", "Tizzonante", 50],
  ["cenerino", "ceneraccio", "Ceneraccio", 48],
  ["muschietto", "muschione", "Muschione", 54],
  ["felcina", "frondosa", "Frondosa", 44],
  ["ghiandino", "quercione", "Quercione", 52],
  ["grevo", "grevone", "Grevone", 62],
  ["basaltino", "basaltone", "Basaltone", 58],
  ["ciottolo", "macigno", "Macigno", 60],
  ["scattino", "saettone", "Saettone", 40],
  ["volticchio", "anellampo", "Anellampo", 38],
  ["nembino", "nembone", "Nembone", 40],
  ["ondina", "ondalta", "Ondalta", 48],
  ["corallina", "scogliera", "Scogliera", 54],
  ["medusella", "medusalta", "Medusalta", 44],
  ["fosco", "foscuro", "Foscuro", 44],
  ["nebbiolo", "caligine", "Caligine", 46],
  ["penombra", "tenebrone", "Tenebrone", 46],
  // ── le supreme delle tre iniziali ──
  ["fiammardo", "fiammagno", "Fiammagno", 60],
  ["muschione", "selvarbo", "Selvarbo", 68],
  ["ondalta", "marosone", "Marosone", 62],
];

for (const [da, id, nome, pv] of evoluzioni) {
  const base = voci.find((v) => v.id === da);
  if (!base) throw new Error(`Evoluzione di una creatura che non esiste: ${da}`);
  base.evolveIn = id;
  const crescita = base.evoluzioneDi ? 1.2 : 1.3;
  voci.push({
    id,
    nome,
    tipo: base.tipo,
    pv,
    carte: base.carte.map((c) => (c.endsWith("+") ? c : `${c}+`)),
    mosse: base.mosse.map((m) => ({
      nome: m.nome,
      effetti: m.effetti.map((e) => ({ ...e, valore: e.tipo === "forza" ? e.valore : Math.round(e.valore * crescita) })),
    })),
    evoluzioneDi: da,
  });
}

// I nomi scelti in `asset/nomi.txt` prendono il posto di quelli scritti qui (l'id resta).
const tuoi = nomiTuoi(new Map(voci.map((v) => [v.id, v.nome])));
const elenco: Creatura[] = voci.map((v) => ({ ...v, nome: tuoi.get(v.id) ?? v.nome, ruolo: v.ruolo ?? "selvatica" }));

export const CREATURE: Record<string, Creatura> = Object.fromEntries(elenco.map((c) => [c.id, c]));
export const ID_CREATURE = elenco.map((c) => c.id);
/** Tutte le creature che si possono incontrare (e catturare) sulla mappa, evolute comprese. */
export const SELVATICHE = elenco.filter((c) => c.ruolo === "selvatica").map((c) => c.id);
/** Le forme di base, quelle che possono ancora evolvere. Nell'ordine in cui sono scritte sopra. */
export const DI_BASE = SELVATICHE.filter((id) => !CREATURE[id].evoluzioneDi);
/** Tutte le forme evolute, supreme comprese (abitano il terzo atto). */
export const EVOLUTE = SELVATICHE.filter((id) => CREATURE[id].evoluzioneDi);
export const BOSS = elenco.filter((c) => c.ruolo === "boss").map((c) => c.id);

/**
 * I tre atti. `abitanti`: chi si incontra sulla mappa. Il primo è la valle delle dodici di
 * partenza; nel secondo arrivano le altre sei; nel terzo si incontrano solo forme evolute.
 */
export interface Atto {
  nome: string;
  /** «nella valle»: per le frasi che dicono dove sei. */
  luogo: string;
  abitanti: string[];
  boss: string;
}
export const ATTI: Atto[] = [
  { nome: "La valle", luogo: "nella valle", abitanti: DI_BASE.slice(0, 12), boss: "vorago" },
  { nome: "Le grotte", luogo: "nelle grotte", abitanti: DI_BASE, boss: "fornace" },
  { nome: "La vetta", luogo: "sulla vetta", abitanti: EVOLUTE, boss: "tempestra" },
];

/** Le tre creature fra cui si sceglie all'inizio (le altre, più avanti, si sbloccheranno). */
export const INIZIALI = ["favillo", "muschietto", "ondina"];

/**
 * A che punto della sua linea sta una creatura: 1 la forma di base (e i boss), 2 l'evoluta, 3 la
 * suprema. Si conta risalendo `evoluzioneDi`, così una linea più lunga non chiede altri campi.
 */
export function stadioDi(id: string): number {
  let n = 1;
  for (let c = creatura(id); c.evoluzioneDi; c = creatura(c.evoluzioneDi)) n++;
  return n;
}

/** La forma di base da cui parte la linea (lei stessa, se è di base). */
export function radiceDi(id: string): string {
  let c = creatura(id);
  while (c.evoluzioneDi) c = creatura(c.evoluzioneDi);
  return c.id;
}

/** La linea intera a partire da una forma di base: [base, evoluta, suprema?]. */
export function lineaDi(id: string): string[] {
  const linea = [id];
  for (let c = creatura(id); c.evolveIn; c = creatura(c.evolveIn)) linea.push(c.evolveIn);
  return linea;
}

export function creatura(id: string): Creatura {
  const c = CREATURE[id];
  if (!c) throw new Error(`Creatura sconosciuta: ${id}`);
  return c;
}
