import { casuale, intero, type ConSeme } from "../motore/casuale.ts";
import { CARTE, ID_AIUTI, ID_CARTE, ID_CREATURE_CARTE } from "./carte.ts";
import type { Carta } from "./modello.ts";

/**
 * Le buste. Tre serie: Sorgente (dodici basi e gli aiuti di tutti i giorni), Abisso (le altre sei
 * basi e gli aiuti più furbi), Corona (un po' di tutto, con più rare e le tre leggendarie).
 *
 * Le liste per rarità sono scritte qui e non ricavate dalla serie della carta: l'Abisso ha solo sei
 * basi, e ne usciva quasi sempre la stessa. Così le comuni dell'Abisso pescano anche dagli aiuti
 * comuni della Sorgente.
 *
 * Dal 06/12/2026 (brief delle vie, §10) le evolute non sono più carte e le buste le perdono: le
 * creature sono solo basi (tutte comuni) e leggendarie. Le rare di Sorgente e Abisso sono i tre
 * aiuti rari di ciascuna, così nessuna lista resta vuota (lo controlla un test).
 *
 * Cinque carte a busta (brief delle partite veloci, §8): con una copia per carta nella collezione,
 * una busta grande era soprattutto doppioni da cambiare in Conchiglie.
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

/**
 * Le carte diverse che possono uscire da una busta, nell'ordine dell'album: le tre liste più le
 * leggendarie. Una carta in due liste (gli aiuti comuni della Sorgente nell'Abisso) conta una volta.
 * È da qui che la Bottega dice cosa c'è dentro e quante te ne mancano.
 */
export function carteDellaBusta(serie: SerieBusta): string[] {
  const b = BUSTE[serie];
  const dentro = new Set([...b.comuni, ...b.noncomuni, ...b.rare, ...(b.leggendarie?.carte ?? [])]);
  return ID_CARTE.filter((id) => dentro.has(id));
}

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
 * (`avventura/economia.ts`), che la mette su una creatura: con cinque carte una busta può non
 * averne nessuna (tre comuni che sono aiuti, e aiuti anche la non comune e la rara: in Sorgente
 * circa 1 busta su 70), e la promessa «la prossima ne ha una» sarebbe saltata. Allora l'ultima
 * carta della prima rarità che ha creature (le comuni, dove stanno le basi) diventa una creatura
 * di quella lista: la rara resta rara. Le altre buste non cambiano di una carta.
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
  const eCreatura = (id: string) => CARTE[id].genere === "creatura";
  if (conCreatura && !carte.some(eCreatura)) {
    const gruppi = [
      { lista: b.comuni, ultima: b.schema.comuni - 1 },
      { lista: b.noncomuni, ultima: b.schema.comuni + b.schema.noncomuni - 1 },
      { lista: b.rare, ultima: carte.length - 1 },
    ];
    const g = gruppi.find((x) => x.lista.some(eCreatura));
    if (g) carte[g.ultima] = una(s, g.lista.filter(eCreatura));
  }
  return carte;
}
