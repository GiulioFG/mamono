import type { Tipo } from "../motore/tipi.ts";

/**
 * Com'è fatta una carta del gioco di carte (l'avventura). Le carte della Spedizione, il roguelike,
 * stanno in `src/dati/carte.ts` e non c'entrano: là una carta è una mossa, qui è un oggetto che si
 * colleziona, si mette nel mazzo e si gioca sul tavolo.
 *
 * Tre generi: le CREATURE (combattono), le ENERGIE (pagano gli attacchi e la ritirata) e gli
 * AIUTI (si giocano dalla mano, fanno una cosa e finiscono negli scarti).
 */

/** Un requisito di costo: un'energia di quel tipo, oppure «incolore» = un'energia qualsiasi. */
export type Requisito = Tipo | "incolore";
export type Rarita = "comune" | "noncomune" | "rara";
/** La serie dice in che busta si trova una carta (e come la raggruppa l'album). */
export type Serie = "sorgente" | "abisso" | "corona" | "energie";
export type Condizione = "avvelenato" | "addormentato" | "paralizzato" | "confuso";
/** In che punto della linea sta una creatura (vedi `CartaCreatura.stadio`). */
export type Stadio = "base" | "evoluta" | "suprema";

/**
 * Cosa fa un attacco oltre al danno scritto. Gli effetti si leggono nell'ordine in cui sono
 * scritti; quelli che cambiano il danno (monete, energie in più, danni subiti, condizione del
 * difensore) contano prima che il colpo arrivi, gli altri dopo. Il dettaglio è in
 * `duello/regole.ts`, funzione `risolviAttacco`.
 */
export type Effetto =
  /** Lancia una moneta: se esce testa, `danno` in più. */
  | { e: "moneta-extra"; danno: number }
  /** Lancia una moneta: se esce croce, l'attacco non fa niente. */
  | { e: "moneta-o-niente" }
  /** Lancia `quante` monete: il danno dell'attacco vale per OGNI testa. */
  | { e: "monete"; quante: number }
  /** Il difensore prende la condizione (con `moneta`: solo se esce testa). */
  | { e: "condizione"; condizione: Condizione; moneta?: boolean }
  | { e: "cura-se"; quanto: number }
  /** Danni all'attaccante stesso (con `moneta`: solo se esce croce). */
  | { e: "danno-a-se"; quanto: number; moneta?: boolean }
  /** Danni a ogni creatura nella panchina avversaria (debolezza e resistenza non contano). */
  | { e: "panchina-avversaria"; quanto: number }
  /** Danni a ogni creatura della PROPRIA panchina: il prezzo dei colpi più grossi. */
  | { e: "panchina-propria"; quanto: number }
  /** L'attaccante scarta energie (di quel tipo se indicato). */
  | { e: "scarta-energia"; quante: number; tipo?: Tipo }
  /** Il difensore perde un'energia (con `moneta`: solo se esce testa). */
  | { e: "scarta-energia-avversaria"; moneta?: boolean }
  /** `danno` in più per ogni energia attaccata oltre il costo, fino a `max` energie. */
  | { e: "per-energia-extra"; danno: number; max: number }
  /** `danno` in più per ogni 10 danni che l'attaccante ha già addosso. */
  | { e: "per-danno-subito"; danno: number }
  | { e: "pesca"; quante: number }
  /** Cerca nel mazzo una creatura Base e la mette in panchina (se c'è posto). */
  | { e: "cerca-base" }
  /** Nel prossimo turno avversario l'attaccante non subisce né danni né effetti. */
  | { e: "protezione"; moneta?: boolean }
  /** `danno` in più se il difensore ha già quella condizione. */
  | { e: "bonus-condizione"; condizione: Condizione; danno: number };

export interface Attacco {
  nome: string;
  costo: Requisito[];
  /** Con l'effetto «monete» è il danno per ogni testa. */
  danno: number;
  effetti: Effetto[];
}

interface Comune {
  id: string;
  nome: string;
  rarita: Rarita;
  serie: Serie;
}

export interface CartaCreatura extends Comune {
  genere: "creatura";
  tipo: Tipo;
  /**
   * Una creatura «evoluta» si gioca SOPRA quella di base indicata in `evolveDa`; una «suprema»
   * (le tre iniziali hanno anche questa) sopra la sua evoluta, sempre indicata in `evolveDa`.
   * Si evolve di uno stadio alla volta: niente base → suprema direttamente.
   */
  stadio: Stadio;
  evolveDa?: string;
  pv: number;
  attacchi: Attacco[];
  /** I danni dal tipo indicato raddoppiano. Sempre il tipo che batte il suo nel ciclo. */
  debolezza: Tipo;
  /** I danni dal tipo indicato calano di 20. Solo alcune creature ce l'hanno. */
  resistenza: Tipo | null;
  /** Quante energie scarta per tornare in panchina. */
  ritirata: number;
  leggendaria: boolean;
  /** Una riga per l'album. */
  descrizione: string;
}

export interface CartaEnergia extends Comune {
  genere: "energia";
  tipo: Tipo;
}

export type EffettoAiuto =
  | "pesca-2"
  | "cura-30"
  | "guarisci"
  | "scambia"
  | "cerca-base"
  | "recupera-energie"
  | "recupera-creatura"
  | "cura-tutto"
  | "rimuovi-energia"
  | "rimescola-7"
  | "richiama";

export interface CartaAiuto extends Comune {
  genere: "aiuto";
  effetto: EffettoAiuto;
  testo: string;
}

export type Carta = CartaCreatura | CartaEnergia | CartaAiuto;
