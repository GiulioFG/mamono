import type { Tipo } from "../motore/tipi.ts";
import { CARTE, eBase } from "./carte.ts";

/**
 * Le regole del mazzo e i mazzi già fatti (quelli fra cui si sceglie all'inizio).
 *
 * Dal 06/12/2026: 20 carte, UNA copia di ciascuna, niente energie. Con 53 carte in tutto un mazzo
 * è circa un terzo della collezione completa, quindi costruirlo è una scelta vera; e con 20 carte
 * e una pescata a turno le partite restano corte. Tre di queste carte sono i premi (`PREMI` in
 * `duello/regole.ts`): se ne pescano 17.
 */
export const CARTE_PER_MAZZO = 20;
/** Copie massime della stessa carta. */
export const COPIE_MASSIME = 1;
/**
 * Creature Base minime: l'attiva si sceglie fra le Base della mano iniziale, e con meno di 4 su 20
 * capita troppo spesso di dover rimescolare (che regala carte all'avversario).
 */
export const BASI_MINIME = 4;

/** Le carte di un mazzo come conteggi, nell'ordine dell'album. */
export function conteggi(carte: string[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const id of carte) m.set(id, (m.get(id) ?? 0) + 1);
  return m;
}

/**
 * Cosa non va in un mazzo (vuoto = si può giocare). Con `collezione` controlla anche di avere
 * davvero le carte usate.
 */
export function problemiMazzo(carte: string[], collezione?: Record<string, number>): string[] {
  const problemi: string[] = [];
  if (carte.length !== CARTE_PER_MAZZO) problemi.push(`Il mazzo deve avere ${CARTE_PER_MAZZO} carte (ora ${carte.length}).`);
  const basi = carte.filter(eBase).length;
  if (basi < BASI_MINIME) problemi.push(`Servono almeno ${BASI_MINIME} creature Base (ora ${basi}).`);
  for (const [id, n] of conteggi(carte)) {
    const c = CARTE[id];
    if (!c) {
      problemi.push(`Carta sconosciuta: ${id}.`);
      continue;
    }
    if (n > COPIE_MASSIME) problemi.push(`${c.nome}: una copia sola per carta (ora ${n}).`);
    if (collezione && !((collezione[id] ?? 0) > 0)) problemi.push(`${c.nome}: non ce l'hai.`);
  }
  return problemi;
}

/**
 * Un mazzo scritto nei dati, controllato subito: se non rispetta le regole lancia un errore. Un
 * mazzo sbagliato nei dati è un errore da vedere al caricamento, non a metà partita.
 */
export function componi(carte: string[]): string[] {
  const problemi = problemiMazzo(carte);
  if (problemi.length) throw new Error(`Mazzo non valido: ${problemi.join(" ")}`);
  return [...carte];
}

export interface MazzoIniziale {
  id: string;
  nome: string;
  tipi: [Tipo, Tipo];
  /** La creatura che lo rappresenta (sulla scatola): la creatura iniziale. */
  copertina: string;
  descrizione: string;
  carte: string[];
}

/** Gli aiuti dei mazzi iniziali: tutti i comuni e quattro non comuni. I rari si trovano nelle buste. */
const AIUTI_INIZIALI = ["taccuino", "borraccia", "erbe", "fischietto", "bussola", "rete", "ricordo"];

/**
 * I tre mazzi fra cui si sceglie: ognuno costruito attorno a una creatura iniziale con la sua linea
 * intera (base, evoluta, suprema), tutte le creature del suo tipo e quelle di un secondo tipo.
 * Insieme coprono tutte le 39 creature non leggendarie, una volta sola.
 *
 * I secondi tipi sono scelti perché i tre mazzi si battano a giro come carta-forbice-sasso:
 * Favillo ha due vantaggi su Muschietto (brace su germoglio, pietra su tuono), Muschietto uno su
 * Ondina (tuono su marea), Ondina uno su Favillo (ombra su brace).
 */
export const MAZZI_INIZIALI: MazzoIniziale[] = [
  {
    id: "favillo",
    nome: "Mazzo di Favillo",
    tipi: ["brace", "pietra"],
    copertina: "favillo",
    descrizione: "Fuoco che brucia anche la panchina e pietre che reggono i colpi.",
    carte: componi([
      "favillo", "fiammardo", "fiammagno", "tizzone", "tizzonante", "cenerino", "ceneraccio",
      "grevo", "grevone", "basaltino", "basaltone", "ciottolo", "macigno",
      ...AIUTI_INIZIALI,
    ]),
  },
  {
    id: "muschietto",
    nome: "Mazzo di Muschietto",
    tipi: ["germoglio", "tuono"],
    copertina: "muschietto",
    descrizione: "Creature che si curano da sole e scariche che paralizzano.",
    carte: componi([
      "muschietto", "muschione", "selvarbo", "felcina", "frondosa", "ghiandino", "quercione",
      "scattino", "saettone", "volticchio", "anellampo", "nembino", "nembone",
      ...AIUTI_INIZIALI,
    ]),
  },
  {
    id: "ondina",
    nome: "Mazzo di Ondina",
    tipi: ["marea", "ombra"],
    copertina: "ondina",
    descrizione: "Più mana spendi, più forte colpisci; e dall'ombra, agguati e confusione.",
    carte: componi([
      "ondina", "ondalta", "marosone", "corallina", "scogliera", "medusella", "medusalta",
      "fosco", "foscuro", "nebbiolo", "caligine", "penombra", "tenebrone",
      ...AIUTI_INIZIALI,
    ]),
  },
];

export function mazzoIniziale(id: string): MazzoIniziale {
  const m = MAZZI_INIZIALI.find((x) => x.id === id);
  if (!m) throw new Error(`Mazzo iniziale sconosciuto: ${id}`);
  return m;
}
