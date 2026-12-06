import { casuale, intero, type ConSeme } from "../motore/casuale.ts";
import { CARTE, ID_AIUTI, ID_CREATURE_CARTE } from "./carte.ts";
import type { Carta } from "./modello.ts";

/**
 * Le buste. Tre serie: Sorgente (le prime dodici creature e i loro aiuti), Abisso (le altre sei e
 * gli aiuti più furbi), Corona (un po' di tutto, con più rare e le tre leggendarie).
 *
 * Le liste per rarità sono scritte qui e non ricavate dalla serie della carta: l'Abisso ha solo sei
 * creature comuni, e ne usciva quasi sempre la stessa. Così le comuni dell'Abisso pescano anche
 * dagli aiuti comuni della Sorgente.
 *
 * Cinque carte a busta dal 06/12/2026 (brief, sezione 8): con una copia per carta nella
 * collezione, una busta grande era soprattutto doppioni da cambiare in Conchiglie.
 */
export type SerieBusta = "sorgente" | "abisso" | "corona";

export interface Busta {
  id: SerieBusta;
  nome: string;
  descrizione: string;
  comuni: string[];
  noncomuni: string[];
  rare: string[];
  /** Quante carte per rarità. */
  schema: { comuni: number; noncomuni: number; rare: number };
  /** Probabilità che una rara diventi leggendaria (solo la Corona ne contiene). */
  leggendarie?: { carte: string[]; probabilita: number };
}

const tutte = (f: (c: Carta) => boolean) => [...ID_CREATURE_CARTE, ...ID_AIUTI].filter((id) => f(CARTE[id]));
const diSerie = (serie: string, rarita: string) => tutte((c) => c.serie === serie && c.rarita === rarita);
const AIUTI_COMUNI = ["taccuino", "borraccia", "erbe"];
const LEGGENDARIE = tutte((c) => c.genere === "creatura" && c.leggendaria);

export const BUSTE: Record<SerieBusta, Busta> = {
  sorgente: {
    id: "sorgente",
    nome: "Busta Sorgente",
    descrizione: "Le creature delle isole e gli aiuti di tutti i giorni.",
    comuni: diSerie("sorgente", "comune"),
    noncomuni: diSerie("sorgente", "noncomune"),
    rare: diSerie("sorgente", "rara"),
    schema: { comuni: 3, noncomuni: 1, rare: 1 },
  },
  abisso: {
    id: "abisso",
    nome: "Busta Abisso",
    descrizione: "Creature dei fondali e delle grotte, e aiuti per chi gioca d'astuzia.",
    comuni: [...diSerie("abisso", "comune"), ...AIUTI_COMUNI],
    noncomuni: diSerie("abisso", "noncomune"),
    rare: diSerie("abisso", "rara"),
    schema: { comuni: 3, noncomuni: 1, rare: 1 },
  },
  corona: {
    id: "corona",
    nome: "Busta Corona",
    descrizione: "Due rare garantite, e una piccola probabilità di trovare una leggendaria.",
    comuni: tutte((c) => c.rarita === "comune"),
    noncomuni: tutte((c) => c.rarita === "noncomune"),
    rare: tutte((c) => c.rarita === "rara" && !(c.genere === "creatura" && c.leggendaria)),
    schema: { comuni: 2, noncomuni: 1, rare: 2 },
    leggendarie: { carte: LEGGENDARIE, probabilita: 0.2 },
  },
};

/** Uguale per le tre serie: lo controlla un test, perché il negozio e la busta lo danno per scontato. */
export const CARTE_PER_BUSTA = 5;

function una(s: ConSeme, v: string[]): string {
  return v[intero(s, v.length)];
}

/**
 * Apre una busta: 5 carte, dalle comuni alla rara (l'ordine in cui le si scopre). Dentro la
 * stessa rarità niente doppioni, finché la lista basta.
 *
 * `conCreatura`: la busta deve avere almeno una creatura. La chiede la garanzia della cromatica
 * (`avventura/economia.ts`), che la mette su una creatura: con cinque carte una busta Abisso può
 * non averne nessuna (tre comuni che sono aiuti, e aiuti anche la non comune e la rara: circa
 * 3 buste su 1000), e la promessa «la prossima ne ha una» sarebbe saltata. Allora l'ultima carta
 * diventa una creatura rara della stessa serie. Le altre buste non cambiano di una carta.
 */
export function apriBusta(s: ConSeme, serie: SerieBusta, conCreatura = false): string[] {
  const b = BUSTE[serie];
  const prendi = (lista: string[], quante: number): string[] => {
    const rimaste = [...lista];
    const prese: string[] = [];
    for (let i = 0; i < quante; i++) {
      const pool = rimaste.length ? rimaste : lista;
      const id = una(s, pool);
      prese.push(id);
      const k = rimaste.indexOf(id);
      if (k >= 0) rimaste.splice(k, 1);
    }
    return prese;
  };
  const rare = prendi(b.rare, b.schema.rare);
  if (b.leggendarie && casuale(s) < b.leggendarie.probabilita) rare[rare.length - 1] = una(s, b.leggendarie.carte);
  const carte = [...prendi(b.comuni, b.schema.comuni), ...prendi(b.noncomuni, b.schema.noncomuni), ...rare];
  if (conCreatura && !carte.some((id) => CARTE[id].genere === "creatura")) {
    const creature = [b.rare, b.noncomuni, b.comuni].map((l) => l.filter((id) => CARTE[id].genere === "creatura")).find((l) => l.length);
    if (creature) carte[carte.length - 1] = una(s, creature);
  }
  return carte;
}
