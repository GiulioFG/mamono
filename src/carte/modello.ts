import type { Tipo } from "../motore/tipi.ts";

/**
 * Com'è fatta una carta del gioco di carte (l'avventura). Le carte della Spedizione, il roguelike,
 * stanno in `src/dati/carte.ts` e non c'entrano: là una carta è una mossa, qui è un oggetto che si
 * colleziona, si mette nel mazzo e si gioca sul tavolo.
 *
 * Due generi: le CREATURE (combattono) e gli AIUTI (si giocano dalla mano, fanno una cosa e
 * finiscono negli scarti). Tutto si paga col MANA, che cresce da solo a ogni turno (vedi
 * `duello/regole.ts`).
 *
 * Dal 06/12/2026 (brief delle vie) le creature-carta sono solo le BASI e le LEGGENDARIE: le
 * evoluzioni non sono più carte ma FORME (`forme.ts`) che una base prende in partita, scegliendo
 * una via. Una forma ha gli stessi numeri di una carta creatura (`Creatura`), ma non si colleziona,
 * non si mette nel mazzo e non ha rarità né serie.
 */

export type Rarita = "comune" | "noncomune" | "rara";
/** La serie dice in che busta si trova una carta (e come la raggruppa l'album). */
export type Serie = "sorgente" | "abisso" | "corona";
/** Tre, tutte certe: la paralisi se n'è andata con le monete (era uguale al sonno). */
export type Condizione = "avvelenato" | "addormentato" | "confuso";
/** La strada che una base prende evolvendo (brief delle vie, §3). */
export type Via = "aggro" | "control" | "utility";
/**
 * 0 = la carta (base o leggendaria), 1 e 2 = le forme evolute. La forma risvegliata è una fase 1
 * senza via: viene dalla base con un passo solo, come una fase 1, e non va oltre.
 */
export type Fase = 0 | 1 | 2;
/**
 * Quante volte cresce una base (brief del gameplay nuovo, §4.1). Lo decide la famiglia (§4.2):
 * l'umanoide due volte, come un eroe; lo spirito una; la bestia mai, ma si risveglia. Costa da
 * evocare 1, 2 o 3 (`COSTO_EVOCARE`): chi parte forte paga di più.
 */
export type Ruolo = "due-evoluzioni" | "una-evoluzione" | "solo-base";
/**
 * Le abilità passive delle sei forme risvegliate (§4.4), una per bestia. Valgono finché la forma
 * risvegliata è in campo, anche in panchina; dove agiscono lo dice `duello/regole.ts`.
 */
export type Abilita = "focolare" | "fotosintesi" | "roccia-madre" | "piove-su-di-te" | "pesciolini-pulitori" | "ombra-qualsiasi";

/**
 * Cosa fa un attacco oltre al danno scritto: al massimo una cosa (brief delle vie, §5). I numeri
 * stanno dentro l'effetto, così il testo della carta li scrive; da dove vengono lo dice
 * `numeri.ts`. Come si risolvono, e in che ordine, è in `duello/regole.ts`.
 */
export type Effetto =
  // ── basi ──
  | { e: "pesca"; quante: number }
  /** Cerca una base nel mazzo e la mette in panchina, se c'è posto. */
  | { e: "chiamata" }
  /**
   * Anche `quanto` danni a UNA creatura della panchina avversaria, scelta da chi attacca. È lo
   * Schizzo delle basi (10) e le Schegge dell'Aggro (20): stesso colpo, misura diversa. Niente
   * debolezza, resistenza né Tramonto: in panchina si colpisce a mano ferma.
   */
  | { e: "panchina"; quanto: number }
  /** Il difensore prende la condizione: Veleno (basi e Utility), Sonno e Confusione (Utility). */
  | { e: "condizione"; condizione: Condizione }
  // ── Aggro ──
  /** `danno` in più se l'attaccante ha già danni addosso. */
  | { e: "furia"; danno: number }
  /** `danno` in più se il difensore ha metà dei PV o meno. */
  | { e: "grazia"; danno: number }
  /** `danno` in più se l'attaccante è entrato in campo o si è evoluto in questo turno. */
  | { e: "carica"; danno: number }
  /** Ignora Corazza, Scudo e resistenza. */
  | { e: "sfondamento" }
  /** `danno` in più, ma nel tuo prossimo turno hai `mana` in meno. */
  | { e: "sovraccarico"; danno: number; mana: number }
  /**
   * `danno` in più per ogni ALTRA tua creatura in campo (panchina compresa) dello stesso tipo
   * dell'attaccante, fino a `tetto` (brief del gameplay nuovo, §6).
   */
  | { e: "branco"; danno: number; tetto: number }
  // ── Control ──
  /** Fino al tuo prossimo turno l'attaccante subisce `quanto` danni in meno. */
  | { e: "corazza"; quanto: number }
  | { e: "rigenera"; quanto: number }
  /** L'avversario ha `mana` in meno nel suo prossimo turno. */
  | { e: "gelo"; mana: number }
  /** L'attiva avversaria non può ritirarsi nel suo prossimo turno (Fischietto sì). */
  | { e: "radici" }
  /** Chi attacca questa creatura nel prossimo turno avversario subisce `quanto` danni. */
  | { e: "contraccolpo"; quanto: number }
  /** Nel suo prossimo turno l'avversario paga `mana` in più per ogni evoluzione. */
  | { e: "peso"; mana: number }
  // ── Utility ──
  /** Prima di colpire scegli l'attiva avversaria fra quelle in panchina. Solo in fase 1. */
  | { e: "richiamo" }
  /** L'attiva avversaria torna alla forma di prima. Solo in fase 1. */
  | { e: "regressione" }
  /** Dopo il colpo l'attaccante si scambia, gratis, con una creatura della sua panchina. */
  | { e: "colpisci-e-torna" }
  /** Guardi la mano avversaria e scarti un aiuto. */
  | { e: "furto" }
  /** Peschi finché hai `finche` carte in mano. */
  | { e: "studio"; finche: number };

/**
 * Un attacco: uno per creatura, ed è gratis (brief del gameplay nuovo, §1). Il mana paga la
 * crescita (evocare, evolvere, aiuti, ritirata), non il colpo: così ogni turno è «come spendo il
 * mana, poi attacco». Con gli attacchi a pagamento del brief delle vie il primo mana se ne andava
 * quasi sempre nel colpo, e di scelte ne restavano poche.
 */
export interface Attacco {
  nome: string;
  danno: number;
  effetto: Effetto | null;
}

/**
 * Tutto quello che serve a una creatura per stare sul tavolo: le carte creatura (basi e
 * leggendarie) e le forme evolute ce l'hanno uguale. Il duello lavora solo con questo
 * (`forma(id)` in `forme.ts`), così non deve sapere se una creatura è una carta o una forma.
 */
export interface Creatura {
  id: string;
  nome: string;
  tipo: Tipo;
  pv: number;
  attacco: Attacco;
  /** I danni dal tipo indicato raddoppiano. Sempre il tipo che batte il suo nel ciclo. */
  debolezza: Tipo;
  /** I danni dal tipo indicato calano (`SCONTO_RESISTENZA`). Ce l'hanno le Control e poche altre. */
  resistenza: Tipo | null;
  leggendaria: boolean;
  fase: Fase;
  /** null per basi, leggendarie e forme risvegliate. */
  via: Via | null;
  /** Il ruolo della sua linea; null per le leggendarie, che non crescono. */
  ruolo: Ruolo | null;
  /** Solo le forme risvegliate ne hanno una. */
  abilita: Abilita | null;
  /**
   * L'id della carta da cui viene: per una forma è la sua base, per una carta è sé stessa. È la
   * carta che va negli scarti quando la creatura va KO (le forme non sono carte).
   */
  linea: string;
}

interface Comune {
  id: string;
  nome: string;
  rarita: Rarita;
  serie: Serie;
  /** Il mana per giocarla dalla mano. */
  costo: number;
}

/** Una creatura che si colleziona: una base (fase 0, si evolve in partita) o una leggendaria. */
export interface CartaCreatura extends Comune, Creatura {
  genere: "creatura";
  fase: 0;
  via: null;
  abilita: null;
  /** Una riga per l'album. */
  descrizione: string;
}

export type EffettoAiuto =
  | "pesca-2"
  | "cerca-creatura"
  | "scambia"
  | "guarisci"
  | "cura"
  | "mana-2"
  | "lente"
  | "ancora"
  | "amuleto"
  | "fionda"
  | "recupera-creatura"
  | "togli-mana"
  | "rimescola"
  | "scudo"
  | "seme"
  | "tamburo"
  | "zaino"
  | "cura-tutto"
  | "richiama"
  | "nebbia";

export interface CartaAiuto extends Comune {
  genere: "aiuto";
  effetto: EffettoAiuto;
  testo: string;
}

export type Carta = CartaCreatura | CartaAiuto;
