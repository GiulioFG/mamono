import type { Tipo } from "../motore/tipi.ts";

/**
 * Com'è fatta una carta del gioco di carte (l'avventura). Le carte della Spedizione, il roguelike,
 * stanno in `src/dati/carte.ts` e non c'entrano: là una carta è una mossa, qui è un oggetto che si
 * colleziona, si mette nel mazzo e si gioca sul tavolo.
 *
 * Due generi: le CREATURE (combattono) e gli AIUTI (si giocano dalla mano, fanno una cosa e
 * finiscono negli scarti). Le energie non ci sono più (dicembre 2026): tutto si paga col MANA, che
 * cresce da solo a ogni turno (vedi `duello/regole.ts`). Ogni carta ha quindi un `costo` in mana.
 */

export type Rarita = "comune" | "noncomune" | "rara";
/** La serie dice in che busta si trova una carta (e come la raggruppa l'album). */
export type Serie = "sorgente" | "abisso" | "corona";
export type Condizione = "avvelenato" | "addormentato" | "paralizzato" | "confuso";
/** In che punto della linea sta una creatura (vedi `CartaCreatura.stadio`). */
export type Stadio = "base" | "evoluta" | "suprema";

/**
 * Cosa fa un attacco oltre al danno scritto. Gli effetti si leggono nell'ordine in cui sono
 * scritti; quelli che cambiano il danno (monete, mana in più, danni subiti, condizione del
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
  /**
   * Il prezzo dei colpi più grossi: nel tuo prossimo turno hai `quanto` mana in meno. Era
   * «scarta energie da questa creatura» quando c'erano le energie.
   */
  | { e: "sovraccarico"; quanto: number }
  /** L'avversario ha 1 mana in meno nel suo prossimo turno (con `moneta`: solo se esce testa). */
  | { e: "togli-mana"; moneta?: boolean }
  /**
   * L'attacco si prende il mana che ti resta dopo averlo pagato, fino a `max`, e fa `danno` in più
   * per ognuno. Lo fa da solo: l'attacco chiude il turno e il mana non avanza, quindi tenerlo non
   * servirebbe a niente.
   */
  | { e: "potenzia"; danno: number; max: number }
  /** `danno` in più per ogni 10 danni che l'attaccante ha già addosso. */
  | { e: "per-danno-subito"; danno: number }
  | { e: "pesca"; quante: number }
  /** Cerca nel mazzo una creatura Base e la mette in panchina (se c'è posto). Gratis. */
  | { e: "cerca-base" }
  /** Nel prossimo turno avversario l'attaccante non subisce né danni né effetti. */
  | { e: "protezione"; moneta?: boolean }
  /** `danno` in più se il difensore ha già quella condizione. */
  | { e: "bonus-condizione"; condizione: Condizione; danno: number };

export interface Attacco {
  nome: string;
  /** Il mana che costa usarlo (0–3). */
  costo: number;
  /** Con l'effetto «monete» è il danno per ogni testa. */
  danno: number;
  effetti: Effetto[];
}

interface Comune {
  id: string;
  nome: string;
  rarita: Rarita;
  serie: Serie;
  /** Il mana per giocarla dalla mano. Per un'evoluta giocata sopra la sua linea vedi `costoEvoluzione`. */
  costo: number;
}

export interface CartaCreatura extends Comune {
  genere: "creatura";
  tipo: Tipo;
  /**
   * In che punto della linea sta. Ogni creatura si può evocare da sola, anche un'evoluta o una
   * suprema; giocata SOPRA la creatura indicata in `evolveDa` costa meno (`costoEvoluzione`).
   */
  stadio: Stadio;
  evolveDa?: string;
  pv: number;
  attacchi: Attacco[];
  /** I danni dal tipo indicato raddoppiano. Sempre il tipo che batte il suo nel ciclo. */
  debolezza: Tipo;
  /** I danni dal tipo indicato calano di 20. Solo alcune creature ce l'hanno. */
  resistenza: Tipo | null;
  leggendaria: boolean;
  /** Una riga per l'album. */
  descrizione: string;
}

export type EffettoAiuto =
  | "pesca-2"
  | "cura-30"
  | "guarisci"
  | "scambia"
  | "cerca-creatura"
  | "mana-2"
  | "recupera-creatura"
  | "cura-tutto"
  | "togli-mana"
  | "rimescola-5"
  | "richiama";

export interface CartaAiuto extends Comune {
  genere: "aiuto";
  effetto: EffettoAiuto;
  testo: string;
}

export type Carta = CartaCreatura | CartaAiuto;
