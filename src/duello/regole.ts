import { carta, eBase, nomeAbilita } from "../carte/carte.ts";
import { costoEvoluzione, eRisvegliata, evoluzioniDi, forma, formaPrecedente, NOMI_VIA } from "../carte/forme.ts";
import type { Abilita, CartaAiuto, Condizione, Creatura } from "../carte/modello.ts";
import type { Tipo } from "../motore/tipi.ts";
import {
  BONUS_TAMBURO,
  CARTE_LENTE,
  COLPO_MINIMO,
  COSTO_RITIRATA,
  CURA_BORRACCIA,
  DANNO_BURRASCA,
  DANNO_FIONDA,
  DANNO_VELENO,
  FOCOLARE,
  FOTOSINTESI,
  MANA_LUNA_PIENA,
  MANA_MASSIMO,
  MANA_MASSIMO_EVENTI,
  MANA_PRIMO_TURNO_SECONDO,
  MANA_RETE,
  MANA_STELLE,
  MANA_TOLTO_SABBIA,
  MANO_INIZIALE,
  MANO_ZAINO,
  MOLTIPLICATORE_DEBOLEZZA,
  PESCA_TACCUINO,
  PIOVE_SU_DI_TE,
  POSTI_PANCHINA,
  PANCHINA_GRATIS,
  PREMI,
  RIDUZIONE_SCUDO,
  RISVEGLIO_DAL_TURNO,
  ROCCIA_MADRE,
  SCARTI_NEBBIA,
  SCONTO_RESISTENZA,
  SOVRACCARICO_FONTE,
  TETTO_BONUS,
  TETTO_RIDUZIONI,
  TRAMONTO_DAL_GIRO,
  TRAMONTO_PER_GIRO,
  TURNO_ANNUNCIO_EVENTO,
  TURNO_ARRIVO_EVENTO,
} from "../carte/numeri.ts";
import { mescola, casuale, intero, type ConSeme } from "../motore/casuale.ts";

// I numeri del tavolo stanno in `carte/numeri.ts`; si riesportano da qui perché interfaccia, IA e
// test li hanno sempre presi dalle regole.
export {
  COSTO_RITIRATA,
  CURA_BORRACCIA,
  DANNO_VELENO,
  MANA_MASSIMO,
  MANA_RETE,
  MANO_INIZIALE,
  MOLTIPLICATORE_DEBOLEZZA,
  POSTI_PANCHINA,
  PANCHINA_GRATIS,
  PREMI,
  SCONTO_RESISTENZA,
};

/**
 * Le regole del duello di carte. Pure e deterministiche: ogni funzione che cambia qualcosa
 * riceve uno stato, ne fa una COPIA e restituisce la copia cambiata. Il caso (chi comincia, i
 * mescolamenti) sta nel seme dentro lo stato: stesso seme e stesse mosse, stessa partita.
 *
 * Come si gioca dal 08/12/2026 (brief del gameplay nuovo, `docs/brief-gameplay-e-scalata.md`,
 * sopra quelli delle vie e delle partite veloci):
 * - Ognuno ha un mazzo di 20 carte tutte diverse: basi, leggendarie, aiuti. Si pescano 5 carte;
 *   chi non ha BASI le rimescola e ripesca (le leggendarie non bastano), e l'altro pescherà una
 *   carta in più per ogni volta. Poi 3 carte premio da parte.
 * - La preparazione è gratis e coperta: ognuno sceglie fra le basi in mano l'attiva e una creatura
 *   per la panchina (fino a 3 prima del 14/12/2026, `PANCHINA_GRATIS`), senza vedere quelle dell'altro; quando tutti e due sono pronti si
 *   girano insieme, e solo allora si pescano le carte in più: quella di chi gioca per secondo e
 *   quelle dei rimescolamenti. Dopo, la panchina (3 posti) si riempie pagando: una base 1, 2 o 3
 *   mana secondo il ruolo, una leggendaria 6.
 * - Il MANA: al tuo primo turno 1, poi uno in più a ogni tuo turno fino a `MANA_MASSIMO`; chi
 *   gioca per secondo, al suo primo turno, ne ha `MANA_PRIMO_TURNO_SECONDO`, una volta sola. Si
 *   ricarica tutto a ogni turno; quello che non spendi si perde. Paga la crescita (evocare,
 *   evolvere, aiuti, ritirata), mai il colpo. Alcuni effetti ne tolgono per il turno dopo
 *   (`menoMana`).
 * - EVOLVERE è un'azione su una creatura in campo: si sceglie la forma (`carte/forme.ts`). Dalla
 *   base alla fase 1 costa 2, dalla fase 1 alla fase 2 della sua via 4, dalla base alla fase 2
 *   (il salto) 6; col Peso avversario ogni evoluzione costa uno in più, e il salto ne è una sola.
 *   Niente turno d'attesa; i danni restano, le condizioni si tolgono. Il mana della Rete da pesca
 *   non paga le evoluzioni. Quante evoluzioni ha una base lo dice il suo ruolo; la bestia non ne
 *   ha, ma si RISVEGLIA (2 mana, non prima del suo 5° turno: `risveglioAperto`): per Carica,
 *   Peso e Rete è un'evoluzione come le altre.
 * - Le forme risvegliate hanno un'ABILITÀ che vale finché sono in campo, anche in panchina
 *   (`abilitaInCampo`): Focolare e Roccia madre stanno nel conto del colpo, Ombra qualsiasi toglie
 *   la debolezza, Pesciolini pulitori ferma le condizioni, Fotosintesi e Piove su di te agiscono a
 *   fine turno.
 * - A ogni turno: si pesca (chi non può pescare perde), poi in qualunque ordine finché c'è mana:
 *   evocare, evolvere, aiuti, al massimo una ritirata. Il turno finisce con l'attacco
 *   dell'attiva (uno, gratis) o passando. Chi comincia non attacca nel suo primo turno.
 * - Il danno si conta così: danno scritto più il bonus dell'effetto, più quelli che non vengono
 *   dalla mossa (Carica, Focolare e Branco, insieme al massimo 40), più Tramonto e Tamburo, per 2 con la
 *   debolezza, meno Corazza, Scudo, resistenza e Roccia madre (al massimo 30 in tutto), metà se
 *   l'attaccante è confuso (alla decina per difetto), e mai meno di 10 (`calcolaColpo`).
 * - La FINE DEL TURNO ha un ordine fisso (`fineTurno`): Fotosintesi, veleno, Burrasca, Piove su
 *   di te, sveglia, KO e premi, Stelle cadenti, annuncio o arrivo dell'evento.
 * - Gli EVENTI (fase 3, brief §5): uno per duello fra Luna piena, Burrasca, Arsura e Stelle
 *   cadenti, scelto da un seme derivato da quello del duello. Si annuncia alla fine del turno 2,
 *   arriva alla fine del turno 4 e vale da lì alla fine, per tutti e due (`eventoInVigore`).
 * - Niente monete: le condizioni sono certe. AVVELENATO 10 danni alla fine di ogni turno;
 *   ADDORMENTATO non attacca né si ritira nel suo prossimo turno, e si sveglia alla fine di quel
 *   turno; CONFUSO il suo prossimo attacco fa metà. Tornare in panchina o evolvere le toglie.
 * - Regole di sicurezza (brief §6): una cura per turno; le riduzioni non superano 30; niente
 *   catene (chi ha appena dormito non si riaddormenta, chi è appena regredito non regredisce, chi
 *   ha appena subìto Gelo, Peso o Sabbia non ne subisce un altro nel turno dopo).
 * - Il TRAMONTO: dall'8° giro ogni attacco all'attiva fa 40 danni in più, e 40 in più a ogni giro
 *   (i numeri, da tarare, sono in `numeri.ts`).
 * - Le CARTE PREMIO: ogni creatura avversaria KO ti fa prendere un premio. Si vince prendendo
 *   l'ultimo premio, o quando l'avversario resta senza creature in campo, o quando deve pescare e
 *   il suo mazzo è vuoto.
 *
 * L'interfaccia non applica regole: chiede `possibili` (le mosse legali) e chiama `esegui`. Il
 * `registro` dice cosa è successo, nell'ordine, con una frase già scritta per ogni cosa: è da lì
 * che l'interfaccia ricava messaggi, animazioni e suoni.
 */

/** 0 = chi gioca, 1 = l'avversario guidato dal gioco. */
export type Lato = 0 | 1;
/** Dove sta una creatura: l'attiva, o la panchina all'indice indicato. */
export type Posto = "attiva" | number;

/**
 * Gli eventi (brief del gameplay nuovo, §5): uno per duello fra questi quattro, con la stessa
 * probabilità. Si annuncia alla fine del turno `TURNO_ANNUNCIO_EVENTO`, arriva alla fine del turno
 * `TURNO_ARRIVO_EVENTO` e da lì vale per tutti e due fino alla fine (`eventoInVigore`).
 */
export type Evento = "luna-piena" | "burrasca" | "arsura" | "stelle-cadenti";
export const EVENTI: readonly Evento[] = ["luna-piena", "burrasca", "arsura", "stelle-cadenti"];

/**
 * Come si chiama ogni evento, con l'articolo (le frasi lo vogliono: «Arriva l'Arsura», «Arrivano le
 * Stelle cadenti») e cosa fa in una riga, coi numeri di `numeri.ts`. `testo` è la regola intera,
 * per il riquadro che spiega l'evento; `breve` la stessa in poche parole, per la scritta grande, la
 * barra dei messaggi e il registro (Giulio, 12/12/2026: al secondo turno la frase intera era
 * ripetuta tre volte, e troppo lunga per leggerla mentre passa). Il 14/12 Giulio le ha volute
 * ancora più corte, tutte e due: «per tutti e due» resta solo dove non è ovvio.
 */
const manaIn = (n: number) => (n === 1 ? "un mana" : `${n} mana`);
const EVENTO: Record<Evento, { nome: string; arriva: string; testo: string; breve: string }> = {
  "luna-piena": {
    nome: "Luna piena",
    arriva: "Arriva la Luna piena",
    testo: `${manaIn(MANA_LUNA_PIENA)} in più a turno, per tutti e due (massimo ${MANA_MASSIMO_EVENTI})`,
    breve: `${manaIn(MANA_LUNA_PIENA)} in più a turno, per tutti`,
  },
  burrasca: {
    nome: "Burrasca",
    arriva: "Arriva la Burrasca",
    testo: `ritirata gratis; a fine turno ${DANNO_BURRASCA} danni all'attiva di chi ha giocato`,
    breve: `ritirata gratis, ${DANNO_BURRASCA} danni all'attiva a fine turno`,
  },
  arsura: {
    nome: "Arsura",
    arriva: "Arriva l'Arsura",
    testo: "niente cure: Rigenera e Fotosintesi non curano, Borraccia e Acqua di fonte non si giocano",
    breve: "niente cure",
  },
  "stelle-cadenti": {
    nome: "Stelle cadenti",
    arriva: "Arrivano le Stelle cadenti",
    testo: `chi subisce un KO ha ${manaIn(MANA_STELLE)} in più nel turno dopo (massimo ${MANA_MASSIMO_EVENTI})`,
    breve: `${manaIn(MANA_STELLE)} in più a chi subisce un KO`,
  },
};
export function nomeEvento(e: Evento): string {
  return EVENTO[e].nome;
}
/** Cosa fa un evento, in una riga che comincia minuscola (sta dopo il nome o dopo i due punti). */
export function testoEvento(e: Evento): string {
  return EVENTO[e].testo;
}
/** Cosa fa un evento in poche parole, minuscola come `testoEvento`: per le scritte che passano. */
export function breveEvento(e: Evento): string {
  return EVENTO[e].breve;
}

export function altro(l: Lato): Lato {
  return l === 0 ? 1 : 0;
}

/** Una difesa che vale fino alla fine del turno `fino` (cioè fino al prossimo turno di chi l'ha messa). */
export interface Difesa {
  quanto: number;
  fino: number;
}

export interface InGioco {
  /** Unico nel duello: serve all'interfaccia per riconoscere la stessa creatura fra due stati. */
  id: number;
  /**
   * La forma attuale: l'id della carta (base o leggendaria) o di una forma evoluta. La carta vera
   * è la sua `linea` (`forma(carta).linea`): è quella che va negli scarti al KO.
   */
  carta: string;
  danni: number;
  veleno: boolean;
  stato: "addormentato" | "confuso" | null;
  /** Turno in cui è entrata in campo o si è evoluta: la Carica fa di più, l'interfaccia anima. */
  entrataAlTurno: number;
  corazza?: Difesa;
  scudo?: Difesa;
  /** Chi la attacca finché vale subisce `quanto` danni. */
  contraccolpo?: Difesa;
  /** Fino alla fine di questo turno ignora gli effetti degli attacchi avversari. */
  amuletoFino?: number;
  /** In questo turno non può ritirarsi. */
  radiciAlTurno?: number;
  /**
   * I segni che fermano le catene (brief §6): il turno, suo, in cui ha dormito, e quello in cui è
   * stata fatta regredire. Restano anche in panchina: una creatura scambiata e rimessa in campo
   * non si può riaddormentare subito per questo.
   */
  dormitaAlTurno?: number;
  regreditaAlTurno?: number;
  /**
   * I PV in più che la Scalata dà a questa creatura nella forma che ha adesso (`pvInPiuDi`). Si
   * riscrivono quando entra in campo e quando cambia forma, perché un ninnolo può valere per le
   * evolute e non per le basi. Fuori dalla Scalata (e quando valgono 0) il campo non c'è, così lo
   * stato del duello normale resta quello di prima, campo per campo.
   */
  pvInPiu?: number;
}

export interface Giocatore {
  nome: string;
  /** La cima del mazzo è l'indice 0. */
  mazzo: string[];
  mano: string[];
  scarti: string[];
  attiva: InGioco | null;
  panchina: InGioco[];
  pronto: boolean;
  /** Il mana che resta da spendere in questo turno (zero quando non è il tuo turno). */
  mana: number;
  /**
   * Quanto del mana che resta viene dalla Rete da pesca: non paga le evoluzioni (brief §3). Le
   * altre spese lo usano per primo, così la Rete non resta inutilizzata per sbaglio.
   */
  manaRete: number;
  /**
   * La curva del mana: il mana del tuo turno prima delle penalità, che cresce di uno a ogni tuo
   * turno fino a `MANA_MASSIMO`. Il primo turno di chi gioca per secondo vale di più
   * (`MANA_PRIMO_TURNO_SECONDO`) ma la curva no, perché il di più è una volta sola: lì `mana` la
   * supera, come con la Rete.
   */
  manaMassimo: number;
  /** Quanto mana in meno avrai nel tuo prossimo turno (sovraccarico, gelo, sabbia, fonte). */
  menoMana: number;
  /**
   * Le carte premio, coperte: le prime `PREMI` del mazzo dopo le mani iniziali. Ne prendi una in
   * mano per ogni creatura avversaria che cade. Non si pescano e nessun aiuto le cerca.
   */
  premi: string[];
  /**
   * Quanti premi hai preso: vinci quando arrivano a `PREMI`. Si contano a parte invece di guardare
   * se `premi` è vuoto perché un array vuoto non dice se i premi li hai presi o se non c'erano.
   */
  premiPresi: number;
  /** L'Ancora: fino alla fine di questo turno l'avversario non sposta la tua attiva. */
  ancoraFino?: number;
  /** Il Peso: in quel turno ogni tua evoluzione costa `mana` in più. */
  peso?: { mana: number; alTurno: number };
  /** Il Tamburo: in questo turno l'attacco della tua attiva fa di più. */
  tamburoAlTurno?: number;
  /** L'ultimo tuo turno rallentato da Gelo, Peso o Sabbia (niente catene, brief §6). */
  rallentatoAlTurno?: number;
  /**
   * Le creature scelte nella preparazione, ancora coperte: l'attiva e poi la panchina. Sono già
   * fuori dalla mano ma non ancora in campo, così finché l'altro non è pronto nessuno le vede: né
   * l'interfaccia, né l'IA, che sceglie le sue senza leggerle (brief del gameplay nuovo, §2). Quando
   * tutti e due sono pronti diventano creature in campo e l'elenco si svuota.
   */
  coperte: string[];
  /**
   * Le carte in più per i rimescolamenti dell'altro, una per ogni volta che ha rifatto la mano
   * iniziale: si pescano quando le creature coperte si girano, come la carta in più di chi gioca
   * per secondo e per la stessa ragione (brief del gameplay nuovo, §2). Pescate subito, erano carte
   * in più fra cui scegliere la panchina gratis. Assente quando non ce ne sono.
   */
  allaScoperta?: number;
  /**
   * Stelle cadenti (brief §5): ha subìto almeno un KO in questo turno. Alla fine del turno il passo 7
   * di `fineTurno` lo scrive nel registro e lo trasforma in `stelle`. Un segno e non un conto: dall'08/12
   * le Stelle danno solo il mana, uno anche dopo due KO, e non fanno più pescare una carta per KO.
   * Si segna solo con l'evento in vigore, e il passo 7 lo toglie: senza l'evento lo stato resta
   * quello di prima, campo per campo.
   */
  koSubito?: true;
  /** Stelle cadenti: nel tuo prossimo turno hai `MANA_STELLE` in più. Uno solo, anche dopo due KO. */
  stelle?: true;
}

type DatiVoce =
  /**
   * Una frase e basta. `abilita` c'è quando la frase racconta un'abilità che ha appena fatto
   * qualcosa (Fotosintesi, Piove su di te, Pesciolini pulitori): l'interfaccia accende chi la porta
   * leggendo questo campo, non l'inizio della frase, che può cambiare. `evento`, allo stesso modo,
   * quando racconta l'evento al lavoro (il vento della Burrasca, le Stelle cadenti, l'Arsura che
   * ferma il Rigenera).
   */
  | { v: "messaggio"; abilita?: Abilita; evento?: Evento }
  /** Solo il sorteggio di chi comincia: dentro il duello le monete non ci sono più. */
  | { v: "moneta"; testa: boolean }
  | { v: "pesca"; quante: number }
  /** Una creatura evocata (o cercata da un attacco o dal Seme) arriva in campo. */
  | { v: "in-campo"; carta: string; posto: Posto }
  /**
   * La creatura in `posto` era la forma `da` e diventa la forma `carta`, pagando `costo` (col Peso,
   * se c'era). `da` dice se la scelta è partita da una base: il costo da solo non basta più, perché
   * il Peso lo cambia.
   */
  | { v: "evolve"; carta: string; da: string; posto: Posto; costo: number }
  /** La creatura in `posto` torna alla forma `carta` e ha `danni` danni (la Regressione non manda KO). */
  | { v: "regressione"; carta: string; posto: Posto; danni: number }
  | { v: "aiuto"; carta: string }
  | { v: "attacco"; carta: string; attacco: string }
  /** `lato` è chi SUBISCE. */
  | { v: "danno"; posto: Posto; quanto: number; effetto: "debolezza" | "resistenza" | null }
  | { v: "cura"; posto: Posto; quanto: number }
  /** Sempre sull'attiva di `lato`. */
  | { v: "condizione"; condizione: Condizione | "guarita" }
  /**
   * L'attiva di `lato` è cambiata con la creatura della panchina all'indice `panchina`: la vecchia
   * va al suo posto (ritirata, Fischietto, Esca, Richiamo, Colpisci e torna). Con `promozione` la
   * panchina invece si accorcia: l'attiva era vuota dopo un KO.
   */
  | { v: "scambio"; panchina: number; promozione?: true }
  /** `lato` scarta questa carta dalla mano (Nebbia, Furto). */
  | { v: "scarta"; carta: string }
  /**
   * `causa` e `da` (la forma che ha attaccato, quando la causa è un attacco) ci sono solo nei duelli
   * della Scalata, dove servono alle stelle dei veterani: fuori il registro resta quello di prima,
   * voce per voce.
   */
  | { v: "ko"; carta: string; posto: Posto; causa?: CausaKO; da?: string }
  /**
   * `lato` prende un premio (la prima carta dei suoi premi va in fondo alla mano): è chi ha davanti
   * la creatura caduta. `restano` quanti premi gli restano dopo questo.
   */
  | { v: "premio"; restano: number }
  /**
   * Il mana di `lato` è cambiato: `mana` è quanto ne ha adesso, `meno` quanto ne avrà in meno nel
   * suo prossimo turno. Tutti e due, così lo schermo che rigioca le voci mostra la penalità nel
   * momento in cui arriva, non a fine animazione.
   */
  | { v: "mana"; mana: number; meno: number; penalita?: true }
  /** Il Tramonto comincia: `bonus` è quanto fa in più ogni attacco da adesso (lato null, una volta sola). */
  | { v: "tramonto"; bonus: number }
  /**
   * L'evento del duello si annuncia (fine del turno 2) o arriva (fine del turno 4); lato null. Il
   * campo `evento` dice quale, così l'interfaccia non deve leggerlo dalla frase.
   */
  | { v: "evento"; evento: Evento; momento: "annuncio" | "arrivo" }
  | { v: "turno"; turno: number }
  /**
   * Fine della preparazione: le creature coperte si girano insieme (lato null). `campi` dice, per
   * ogni lato, la carta dell'attiva e poi quelle della panchina, nell'ordine in cui vanno in campo.
   */
  | { v: "scoperta"; campi: [string[], string[]] }
  | { v: "fine"; vincitore: Lato | "pareggio" };

/**
 * Perché una creatura è andata KO, nei duelli della Scalata (brief §8.1: le stelle dei veterani
 * vanno solo ai KO fatti con un attacco). «attacco» comprende il colpo alla panchina dell'attacco;
 * «contraccolpo» è chi attacca e cade nel suo stesso attacco (il colpo che gli torna indietro);
 * «fionda» la Fionda; «fine-turno» il veleno, la Burrasca e Piove su di te.
 */
export type CausaKO = "attacco" | "contraccolpo" | "fionda" | "fine-turno";

/** Una cosa successa nel duello. `lato` = di chi è (vedi i commenti sui singoli casi). */
export type Voce = DatiVoce & { lato: Lato | null; testo: string };

export interface StatoDuello extends ConSeme {
  giocatori: [Giocatore, Giocatore];
  /**
   * «scarto»: la Nebbia ha chiesto all'avversario di scartare, e si aspetta che scelga
   * (`daScartare`); poi il turno riprende da dove era.
   */
  fase: "preparazione" | "turno" | "promozione" | "scarto" | "fine";
  /** Contatore dei turni: 1 è il primo turno di chi comincia, 2 il primo dell'altro. */
  turno: number;
  diTurno: Lato;
  primo: Lato;
  ritirataFatta: boolean;
  /** Una cura per turno (brief §6): Borraccia o Acqua di fonte, una sola delle due. */
  curaFatta: boolean;
  /** Chi deve scegliere una nuova attiva dopo un KO. */
  daPromuovere: Lato[];
  dopoPromozione: "fine-turno" | "inizio-turno" | null;
  /** Chi deve scartare e quante carte ancora (solo in fase «scarto»). */
  daScartare: { lato: Lato; quante: number } | null;
  vincitore: Lato | "pareggio" | null;
  motivo: string | null;
  registro: Voce[];
  prossimoId: number;
  /** L'evento del duello da quando è annunciato (brief §5); null prima. Lo vedono tutti, IA compresa. */
  evento: Evento | null;
  /**
   * L'evento ancora da annunciare: c'è dall'inizio del duello all'annuncio, poi passa in `evento`.
   * Sta nello stato perché le regole devono saperlo e lo stato è tutto quello che hanno; l'IA non
   * lo legge, perché decide su `vistaIA` (in `ia.ts`), che lo toglie insieme al seme.
   */
  eventoCoperto?: Evento;
  /**
   * Le modifiche della Scalata, una per lato (brief §8.1): ninnoli, potenziamenti e stelle dei
   * veterani già tradotti in numeri (`Modifiche`). Ci sono solo nei duelli della Scalata: senza,
   * lo stato è quello di prima campo per campo, e il duello dell'avventura resta identico, stesso
   * registro a parità di seme. Non sono pubbliche per intero: quello che riguarda carte che si
   * vedono (in campo, negli scarti) e i numeri di tutto il lato sì, come l'evento annunciato; la
   * base che il Sonaglio cerca e i potenziamenti di carte ancora nel mazzo o in mano no.
   * `vistaIA` (in `ia.ts`) toglie all'IA quello che dell'avversario non si vede, e l'IA legge il
   * resto con le stesse funzioni delle regole.
   */
  modifiche?: [Modifiche, Modifiche];
}

/**
 * Il bersaglio di un aiuto: una tua creatura, una avversaria, una carta del mazzo o degli scarti,
 * o l'ordine in cui la Lente rimette le prime carte del mazzo.
 */
export interface Bersaglio {
  posto?: Posto;
  avversario?: Posto;
  indice?: number;
  ordine?: number[];
}

export type Azione =
  /** Evoca la creatura in mano all'indice `mano` in panchina, pagando il suo costo. */
  | { a: "panchina"; mano: number }
  /** Evolve la creatura in `posto` nella forma `forma`, pagando `costoEvolvere` (Peso compreso). */
  | { a: "evolvi"; posto: Posto; forma: string }
  | { a: "aiuto"; mano: number; bersaglio?: Bersaglio }
  | { a: "ritirata"; panchina: number }
  /**
   * L'attacco dell'attiva. `bersaglio` dipende dall'effetto: la creatura della panchina avversaria
   * per Schizzo e Schegge, quella che il Richiamo porta in campo, quella della tua panchina con
   * cui Colpisci e torna si scambia, la carta della mano avversaria che il Furto fa scartare.
   */
  | { a: "attacca"; bersaglio?: number }
  | { a: "passa" }
  | { a: "promuovi"; panchina: number }
  /** In fase «scarto»: la carta della mano da scartare. */
  | { a: "scarta"; mano: number };

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Piccoli attrezzi
// ─────────────────────────────────────────────────────────────────────────────────────────────

function clona(s: StatoDuello): StatoDuello {
  return structuredClone(s);
}

export function prendi(g: Giocatore, posto: Posto): InGioco | null {
  return posto === "attiva" ? g.attiva : (g.panchina[posto] ?? null);
}

/** I posti occupati: l'attiva (se c'è) e poi la panchina. */
export function posti(g: Giocatore): Posto[] {
  return [...(g.attiva ? (["attiva"] as Posto[]) : []), ...g.panchina.map((_, i) => i)];
}

/**
 * I PV pieni di una creatura in campo: quelli della sua forma più quelli che le dà la Scalata
 * (`pvInPiu`). Fuori dalla Scalata sono i PV della forma. Chi vuole sapere i PV di una creatura sul
 * tavolo chiede questa, non `forma(id).pv`, che è il numero stampato sulla carta.
 */
export function pvMassimi(ig: Pick<InGioco, "carta" | "pvInPiu">): number {
  return forma(ig.carta).pv + (ig.pvInPiu ?? 0);
}

export function pvRimasti(ig: InGioco): number {
  return Math.max(0, pvMassimi(ig) - ig.danni);
}

/**
 * I PV in più che le modifiche di `lato` danno alla forma `id`: quelli per le forme non evolute
 * (basi e leggendarie) o per le evolute, risvegliate comprese, più quelli della sua linea (la carta
 * da cui viene), che valgono in tutte le sue forme. 0 fuori dalla Scalata.
 */
export function pvInPiuDi(s: StatoDuello, lato: Lato, id: string): number {
  const m = s.modifiche?.[lato];
  if (!m) return 0;
  const f = forma(id);
  return (f.fase === 0 ? (m.pvBasi ?? 0) : (m.pvEvolute ?? 0)) + (m.pvCarta?.[f.linea] ?? 0);
}

/** Riscrive `pvInPiu` per la forma che `ig` ha adesso: il campo c'è solo se non vale 0. */
function segnaPvInPiu(s: StatoDuello, lato: Lato, ig: InGioco): void {
  const n = pvInPiuDi(s, lato, ig.carta);
  if (n) ig.pvInPiu = n;
  else delete ig.pvInPiu;
}

/**
 * Il costo in mana della carta `id` per `lato`: quello stampato, meno lo sconto di un aiuto
 * potenziato della Scalata, mai sotto 0. Lo usano le mosse legali, il pagamento e l'IA.
 */
export function costoCarta(s: StatoDuello, lato: Lato, id: string): number {
  return Math.max(0, carta(id).costo - (s.modifiche?.[lato].aiuti?.[id]?.sconto ?? 0));
}

/**
 * Il numero dell'aiuto `id` per `lato`: `normale` (quello di `numeri.ts`), o quello del
 * potenziamento della Scalata se ce n'è uno (Taccuino+ pesca 3, Borraccia+ toglie 60 danni…).
 * Quale numero sia, lo dice chi chiede: è sempre quello che la carta scrive nel suo testo.
 */
export function numeroAiuto(s: StatoDuello, lato: Lato, id: string, normale: number): number {
  return s.modifiche?.[lato].aiuti?.[id]?.numero ?? normale;
}

/** Una cosa che vale «fino al turno `fino`» vale ancora nel turno `turno`? */
function vale(fino: number | undefined, turno: number): boolean {
  return fino !== undefined && fino >= turno;
}

/** Il nome di una creatura in una frase: «Favillo» se è tua, «Favillo di Rino» se è sua. */
function chi(s: StatoDuello, lato: Lato, ig: InGioco | string): string {
  const nome = forma(typeof ig === "string" ? ig : ig.carta).nome;
  return lato === 0 ? nome : `${nome} di ${s.giocatori[1].nome}`;
}

/** Il soggetto di una frase: «tu» coniugato, o il nome dell'avversario. */
function frase(s: StatoDuello, lato: Lato, tu: string, lui: string): string {
  return lato === 0 ? tu : `${s.giocatori[1].nome} ${lui}`;
}

function registra(s: StatoDuello, voce: Voce): void {
  s.registro.push(voce);
}

function messaggio(s: StatoDuello, testo: string, lato: Lato | null = null, abilita?: Abilita): void {
  registra(s, abilita ? { v: "messaggio", lato, testo, abilita } : { v: "messaggio", lato, testo });
}

function pesca(s: StatoDuello, lato: Lato, quante: number): number {
  const g = s.giocatori[lato];
  const n = Math.min(quante, g.mazzo.length);
  if (n <= 0) return 0;
  g.mano.push(...g.mazzo.splice(0, n));
  const carte = n === 1 ? "una carta" : `${n} carte`;
  registra(s, { v: "pesca", lato, quante: n, testo: frase(s, lato, `Peschi ${carte}.`, `pesca ${carte}.`) });
  return n;
}

function nuovaInGioco(s: StatoDuello, lato: Lato, id: string): InGioco {
  const ig: InGioco = { id: s.prossimoId++, carta: id, danni: 0, veleno: false, stato: null, entrataAlTurno: s.turno };
  segnaPvInPiu(s, lato, ig);
  return ig;
}

/**
 * Togliere una creatura dall'attiva (in panchina) toglie condizioni, difese e radici. I segni delle
 * catene restano: sono la memoria di cosa le è già successo.
 */
function pulisci(ig: InGioco): void {
  ig.veleno = false;
  ig.stato = null;
  delete ig.corazza;
  delete ig.scudo;
  delete ig.contraccolpo;
  delete ig.amuletoFino;
  delete ig.radiciAlTurno;
}

/** Applica danni già calcolati (il conto lo fa `calcolaColpo`; veleno e colpi in panchina sono fissi). */
function colpisci(s: StatoDuello, lato: Lato, posto: Posto, d: number, effetto: "debolezza" | "resistenza" | null = null): void {
  const ig = prendi(s.giocatori[lato], posto);
  if (!ig || d <= 0) return;
  ig.danni += d;
  const nota = effetto === "debolezza" ? " È il suo punto debole!" : effetto === "resistenza" ? " Resiste in parte." : "";
  registra(s, { v: "danno", lato, posto, quanto: d, effetto, testo: `${chi(s, lato, ig)} subisce ${d} danni.${nota}` });
}

function cura(s: StatoDuello, lato: Lato, posto: Posto, quanto: number): void {
  const ig = prendi(s.giocatori[lato], posto);
  if (!ig || ig.danni === 0) return;
  const q = Math.min(quanto, ig.danni);
  ig.danni -= q;
  registra(s, { v: "cura", lato, posto, quanto: q, testo: `${chi(s, lato, ig)} recupera ${q} PV.` });
}

/**
 * Spende mana di chi gioca. Le mosse legali lo controllano prima: qui un conto in rosso è un
 * errore. Le evoluzioni non possono usare il mana della Rete; le altre spese lo usano per primo.
 */
function spendi(s: StatoDuello, lato: Lato, quanto: number, perEvolvere: boolean): void {
  const g = s.giocatori[lato];
  const disponibile = perEvolvere ? g.mana - g.manaRete : g.mana;
  if (quanto > disponibile) throw new Error(`Mana insufficiente: servono ${quanto}, ce ne sono ${disponibile}.`);
  g.mana -= quanto;
  if (!perEvolvere) g.manaRete = Math.max(0, g.manaRete - quanto);
}

/** Mana in meno nel prossimo turno di `lato` (si somma: due penalità pesano il doppio). */
function menoMana(s: StatoDuello, lato: Lato, quanto: number, perche: string): void {
  if (quanto <= 0) return;
  const g = s.giocatori[lato];
  g.menoMana += quanto;
  const n = quanto === 1 ? "un mana" : `${quanto} mana`;
  const testo = `${perche}: ${frase(s, lato, `nel tuo prossimo turno avrai ${n} in meno.`, `avrà ${n} in meno nel suo prossimo turno.`)}`;
  registra(s, { v: "mana", lato, mana: g.mana, meno: g.menoMana, penalita: true, testo });
}

/**
 * Niente catene di rallentamenti (brief §6): `lato` ha subìto Gelo, Peso o Sabbia nel suo ultimo
 * turno, quindi adesso non ne subisce altri. Due nello stesso turno invece si sommano: il segno
 * guarda il turno di chi li subisce, non quello di chi li dà.
 */
export function rallentamentoBloccato(s: StatoDuello, lato: Lato): boolean {
  return s.giocatori[lato].rallentatoAlTurno === s.turno - 1;
}

/** Fa subire un rallentamento a `lato`, se le catene lo permettono. */
function rallenta(s: StatoDuello, lato: Lato, fai: () => void): void {
  if (rallentamentoBloccato(s, lato)) {
    messaggio(s, frase(s, lato, "Sei già stato rallentato nel tuo ultimo turno: stavolta no.", "è già stato rallentato nel suo ultimo turno: stavolta no."), lato);
    return;
  }
  fai();
  s.giocatori[lato].rallentatoAlTurno = s.turno + 1;
}

/**
 * `lato` ha in campo, attiva o panchina, la forma risvegliata con l'abilità `a`? Le abilità valgono
 * anche dalla panchina (brief del gameplay nuovo, §4.4). Si guarda chi c'è e non i PV: a fine turno
 * una creatura a 0 PV resta in campo fino al passo dei KO (il sesto, §5), e fino ad allora la sua
 * abilità vale. Un ciclo e non un array nuovo: la chiama `calcolaColpo`, cioè migliaia di volte a
 * ogni mossa dell'IA.
 */
export function abilitaInCampo(s: StatoDuello, lato: Lato, a: Abilita): boolean {
  const g = s.giocatori[lato];
  if (g.attiva && forma(g.attiva.carta).abilita === a) return true;
  for (const ig of g.panchina) if (forma(ig.carta).abilita === a) return true;
  return false;
}

/**
 * La debolezza di `c`, creatura di `lato`, adesso: nessuna per le Ombra con Ombra qualsiasi in
 * campo (§4.4), quella scritta per tutti gli altri. La usano il conto dei danni e il livello 3
 * dell'IA, che sceglie l'attiva guardando i tipi.
 */
export function debolezzaIn(s: StatoDuello, lato: Lato, c: Creatura): Tipo | null {
  return c.tipo === "ombra" && abilitaInCampo(s, lato, "ombra-qualsiasi") ? null : c.debolezza;
}

/**
 * `ig`, creatura di `lato`, non prende condizioni: è una Marea e c'è Pesciolini pulitori in campo
 * (§4.4). Ferma le condizioni nuove; quelle che una Marea aveva già restano finché non se ne vanno
 * da sé, perché il brief dice «non prendono». La guardano le regole e l'IA, che così non conta un
 * veleno che non attacca.
 */
export function immuneAlleCondizioni(s: StatoDuello, lato: Lato, ig: InGioco): boolean {
  return forma(ig.carta).tipo === "marea" && abilitaInCampo(s, lato, "pesciolini-pulitori");
}

function applicaCondizione(s: StatoDuello, lato: Lato, c: Condizione): void {
  const ig = s.giocatori[lato].attiva;
  if (!ig) return;
  // Prima del sonno: chi non prende condizioni non dorme proprio, quindi non c'è un «appena
  // svegliato» da scrivere.
  if (immuneAlleCondizioni(s, lato, ig)) {
    messaggio(s, `${nomeAbilita("pesciolini-pulitori")}: ${chi(s, lato, ig)} non prende condizioni.`, lato, "pesciolini-pulitori");
    return;
  }
  if (c === "addormentato" && ig.dormitaAlTurno === s.turno - 1) {
    messaggio(s, `${chi(s, lato, ig)} si è appena svegliato: non si riaddormenta subito.`, lato);
    return;
  }
  if (c === "avvelenato") ig.veleno = true;
  else ig.stato = c;
  const dice: Record<Condizione, string> = { avvelenato: "è avvelenato", addormentato: "si addormenta", confuso: "è confuso" };
  registra(s, { v: "condizione", lato, condizione: c, testo: `${chi(s, lato, ig)} ${dice[c]}!` });
}

/**
 * La Regressione: l'attiva di `lato` torna alla forma di prima, coi danni che aveva ma mai KO
 * (resta almeno a 10). Su basi e leggendarie non fa niente, e una creatura appena regredita non
 * regredisce di nuovo nel turno avversario dopo (niente catene).
 */
function regredisci(s: StatoDuello, lato: Lato): void {
  const ig = s.giocatori[lato].attiva;
  if (!ig || pvRimasti(ig) === 0) return;
  const prima = formaPrecedente(ig.carta);
  if (!prima) {
    const perche = eRisvegliata(ig.carta) ? "si è risvegliato, e il Risveglio non si disfa" : "non ha una forma di prima";
    messaggio(s, `${chi(s, lato, ig)} ${perche}: non regredisce.`, lato);
    return;
  }
  if (ig.regreditaAlTurno === s.turno - 2) {
    messaggio(s, `${chi(s, lato, ig)} è appena regredito: stavolta no.`, lato);
    return;
  }
  const vecchia = chi(s, lato, ig);
  ig.carta = prima;
  segnaPvInPiu(s, lato, ig);
  ig.danni = Math.min(ig.danni, pvMassimi(ig) - 10);
  ig.regreditaAlTurno = s.turno;
  registra(s, { v: "regressione", lato, carta: prima, posto: "attiva", danni: ig.danni, testo: `${vecchia} torna ${forma(prima).nome}!` });
}

function termina(s: StatoDuello, vincitore: Lato | "pareggio", motivo: string): void {
  s.fase = "fine";
  s.vincitore = vincitore;
  s.motivo = motivo;
  s.daPromuovere = [];
  s.daScartare = null;
  // A duello finito non c'è un prossimo turno: niente mana né «−1 al prossimo turno» sul tavolo.
  for (const g of s.giocatori) {
    g.mana = 0;
    g.manaRete = 0;
    g.menoMana = 0;
  }
  const testo =
    vincitore === "pareggio" ? `Pareggio! ${motivo}` : vincitore === 0 ? `Hai vinto! ${motivo}` : `Ha vinto ${s.giocatori[1].nome}. ${motivo}`;
  registra(s, { v: "fine", lato: null, vincitore, testo });
}

/** Scambia l'attiva di `lato` con la creatura della sua panchina all'indice `i`. */
function scambia(s: StatoDuello, lato: Lato, i: number, testo: string): void {
  const g = s.giocatori[lato];
  const vecchia = g.attiva!;
  pulisci(vecchia);
  g.attiva = g.panchina[i];
  g.panchina[i] = vecchia;
  registra(s, { v: "scambio", lato, panchina: i, testo });
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Inizio del duello
// ─────────────────────────────────────────────────────────────────────────────────────────────

export interface OpzioniDuello {
  seme: number;
  /** [il tuo mazzo, quello dell'avversario]: id di carta, con almeno una base. */
  mazzi: [string[], string[]];
  /** [il tuo nome, quello dell'avversario]. */
  nomi: [string, string];
  /**
   * L'evento del duello, imposto: solo per le misure e i test, che devono provarli uno per uno
   * (null = nessun evento, il metro con cui le misure dicono quanto un evento sposta la durata). Il
   * gioco non lo passa mai (brief §5: niente eventi fissi), e l'evento viene dal seme.
   */
  evento?: Evento | null;
  /**
   * Le modifiche della Scalata, [le tue, quelle dell'avversario]: solo i duelli della Scalata le
   * passano (anche vuote, `{}`). Senza, il duello è quello dell'avventura, identico.
   */
  modifiche?: [Modifiche, Modifiche];
}

/**
 * Un aiuto potenziato della Scalata (brief §8.1): `sconto` mana in meno (mai sotto 0), o `numero`
 * al posto del numero della carta (quante carte pesca il Taccuino, quanti danni toglie la
 * Borraccia: vedi `numeroAiuto`).
 */
export interface AiutoPotenziato {
  sconto?: number;
  numero?: number;
}

/**
 * Le modifiche di un lato in un duello della Scalata: ninnoli, potenziamenti e stelle dei veterani,
 * tradotti in numeri dalla run (`scalata/modifiche.ts`). Il duello non sa cosa sia un ninnolo:
 * sa solo questi numeri, e li leggono le regole e l'IA con le stesse funzioni. Nessuno tocca le
 * regole fisse (20 carte, 3 premi, i costi delle evoluzioni), come vuole il brief.
 */
export interface Modifiche {
  /** Al tuo primo turno di ogni duello hai almeno questo mana (chi gioca per secondo ne ha già 2). */
  manaPrimoTurno?: number;
  /** PV in più alle forme non evolute: basi e leggendarie. */
  pvBasi?: number;
  /** PV in più alle forme evolute, risvegliate comprese. */
  pvEvolute?: number;
  /** PV in più per linea (l'id della carta), in tutte le sue forme: la base potenziata. */
  pvCarta?: Record<string, number>;
  /** Danni in più agli attacchi delle tue creature di quel tipo: dentro `TETTO_BONUS`. */
  dannoTipo?: Partial<Record<Tipo, number>>;
  /** Danni in più per linea, in tutte le sue forme (le stelle dei veterani): dentro `TETTO_BONUS`. */
  dannoCarta?: Record<string, number>;
  /** La ritirata non costa mana (resta una per turno, e Radici e Sonno la bloccano ancora). */
  ritirataGratis?: true;
  /**
   * Questa base è una delle 5 carte della mano iniziale: si mette in cima al mazzo mescolato
   * prima della mano, quindi niente rimescolamenti e il mazzo non si accorcia. Se nel mazzo non
   * c'è, la prima base del mazzo mescolato.
   */
  cercaBase?: string;
  /** Gli aiuti potenziati, per id della carta. */
  aiuti?: Record<string, AiutoPotenziato>;
}

/**
 * Il «sale» del seme dell'evento: l'evento si sceglie con un generatore partito da `seme XOR sale`,
 * non da `seme`, così non consuma niente dello stato del caso e moneta e mescolamenti restano
 * quelli di prima (brief §5, lo controlla un test). Lo XOR e non una somma: il generatore avanza
 * sommando una costante, e un seme spostato di una somma sarebbe un pezzo dello stesso flusso.
 */
const SALE_EVENTO = 0x2545f491;

/**
 * Prepara il tavolo: chi comincia (il solo sorteggio del duello), il mazzo mescolato, le 5 carte
 * (ripescate finché c'è una base), le `PREMI` carte premio messe da parte. Poi si aspetta che
 * entrambi scelgano attiva e panchina con `prepara`; le carte in più (quella di chi gioca per
 * secondo e quelle per i rimescolamenti dell'altro, in `allaScoperta`) arrivano dopo, a campo
 * girato. Un mazzo che non basta per la mano e i premi è un errore.
 */
export function nuovoDuello(o: OpzioniDuello): StatoDuello {
  const vuoto = (nome: string): Giocatore => ({
    nome,
    mazzo: [],
    mano: [],
    scarti: [],
    attiva: null,
    panchina: [],
    pronto: false,
    mana: 0,
    manaRete: 0,
    manaMassimo: 0,
    menoMana: 0,
    premi: [],
    premiPresi: 0,
    coperte: [],
  });
  const s: StatoDuello = {
    seme: o.seme,
    giocatori: [vuoto(o.nomi[0]), vuoto(o.nomi[1])],
    fase: "preparazione",
    turno: 0,
    diTurno: 0,
    primo: 0,
    ritirataFatta: false,
    curaFatta: false,
    daPromuovere: [],
    dopoPromozione: null,
    daScartare: null,
    vincitore: null,
    motivo: null,
    registro: [],
    prossimoId: 1,
    evento: null,
  };
  const semeEvento: ConSeme = { seme: o.seme ^ SALE_EVENTO };
  const evento = o.evento === undefined ? EVENTI[intero(semeEvento, EVENTI.length)] : o.evento;
  if (evento) s.eventoCoperto = evento;
  // Una copia: lo stato è di chi lo tiene, e la run che le ha passate le cambia dopo il duello.
  if (o.modifiche) s.modifiche = structuredClone(o.modifiche);

  const testa = casuale(s) < 0.5;
  s.primo = testa ? 0 : 1;
  s.diTurno = s.primo;
  registra(s, {
    v: "moneta",
    lato: null,
    testa,
    testo: testa ? "Moneta: testa! Cominci tu." : `Moneta: croce! Comincia ${o.nomi[1]}.`,
  });

  const rimescolamenti = [0, 0];
  for (const l of [0, 1] as Lato[]) {
    const g = s.giocatori[l];
    if (!o.mazzi[l].some(eBase)) throw new Error(`Il mazzo di ${g.nome} non ha creature base.`);
    const servono = MANO_INIZIALE + PREMI;
    if (o.mazzi[l].length < servono) {
      throw new Error(`Il mazzo di ${g.nome} ha ${o.mazzi[l].length} carte: ne servono almeno ${servono} (${MANO_INIZIALE} in mano e ${PREMI} premi).`);
    }
    g.mazzo = mescola(s, [...o.mazzi[l]]);
    const cercata = o.modifiche?.[l].cercaBase;
    if (cercata !== undefined) {
      const k = eBase(cercata) && g.mazzo.includes(cercata) ? g.mazzo.indexOf(cercata) : g.mazzo.findIndex(eBase);
      // Una base c'è sempre (il controllo qui sopra), ma con k = -1 lo splice prenderebbe l'ultima
      // carta del mazzo, base o no: meglio non cercare niente che cercare la carta sbagliata.
      if (k >= 0) g.mazzo.unshift(...g.mazzo.splice(k, 1));
    }
    g.mano = g.mazzo.splice(0, MANO_INIZIALE);
    while (!g.mano.some(eBase)) {
      rimescolamenti[l]++;
      g.mazzo.push(...g.mano);
      mescola(s, g.mazzo);
      g.mano = g.mazzo.splice(0, MANO_INIZIALE);
    }
    if (rimescolamenti[l]) {
      const volte = rimescolamenti[l] === 1 ? "una volta" : `${rimescolamenti[l]} volte`;
      messaggio(s, frase(s, l, `Nessuna creatura base in mano: hai rimescolato ${volte}.`, `non aveva creature base: ha rimescolato ${volte}.`), l);
    }
  }
  // I premi subito dopo le mani, PRIMA delle carte in più: così le carte che servono sono sempre
  // mano + premi, e il controllo qui sopra basta. Non c'è una voce nel registro: i dorsi sono sul
  // tavolo fin dall'inizio.
  for (const g of s.giocatori) g.premi = g.mazzo.splice(0, PREMI);
  for (const l of [0, 1] as Lato[]) if (rimescolamenti[altro(l)]) s.giocatori[l].allaScoperta = rimescolamenti[altro(l)];
  return s;
}

/**
 * Prepara il campo di `lato` (brief del gameplay nuovo, §2): l'attiva e fino a `PANCHINA_GRATIS`
 * creature per la panchina (una sola dal 14/12/2026; erano `POSTI_PANCHINA`, cioè 3), indici nella mano, tutte basi (mai una leggendaria). È gratis e
 * coperto: le carte escono dalla mano ma restano in `coperte` finché anche l'altro non è pronto,
 * poi si girano insieme (`scopri`). Così chi prepara per secondo, IA compresa, non sceglie in base
 * alle carte dell'altro.
 */
export function prepara(s0: StatoDuello, lato: Lato, attiva: number, panchina: number[] = []): StatoDuello {
  if (s0.fase !== "preparazione") throw new Error("Il duello è già cominciato.");
  const g0 = s0.giocatori[lato];
  if (g0.pronto) throw new Error("Hai già preparato il campo.");
  if (!eBase(g0.mano[attiva] ?? "")) throw new Error("Come attiva si sceglie una creatura base della mano.");
  if (panchina.length > PANCHINA_GRATIS) throw new Error(`Prima del duello in panchina se ne mette ${PANCHINA_GRATIS === 1 ? "una sola" : `al massimo ${PANCHINA_GRATIS}`}.`);
  if (new Set([attiva, ...panchina]).size !== panchina.length + 1) throw new Error("Una carta della mano si sceglie una volta sola.");
  if (!panchina.every((i) => eBase(g0.mano[i] ?? ""))) throw new Error("In panchina si mettono creature base della mano.");

  const s = clona(s0);
  const g = s.giocatori[lato];
  const scelte = [attiva, ...panchina];
  g.coperte = scelte.map((i) => g.mano[i]);
  // Dalla fine della mano all'inizio: togliendo una carta, gli indici dopo di lei cambiano.
  for (const i of [...scelte].sort((x, y) => y - x)) g.mano.splice(i, 1);
  g.pronto = true;

  if (s.giocatori[0].pronto && s.giocatori[1].pronto) {
    scopri(s);
    // Le carte in più si pescano adesso, a campo girato (revisione del brief del gameplay nuovo):
    // pescate prima della preparazione erano carte in più fra cui scegliere la panchina gratis,
    // cioè spesso una base messa giù senza pagarla. Valeva per quella di chi gioca per secondo, e
    // vale per quelle dei rimescolamenti dell'altro. Chi gioca per secondo le pesca tutte insieme,
    // per ultimo: senza rimescolamenti dopo la scoperta c'è solo la sua carta, come prima.
    for (const l of [s.primo, altro(s.primo)]) {
      const g = s.giocatori[l];
      const quante = (g.allaScoperta ?? 0) + (l === s.primo ? 0 : 1);
      delete g.allaScoperta;
      if (quante) pesca(s, l, quante);
    }
    messaggio(s, "Il duello comincia!");
    iniziaTurno(s, s.primo);
  }
  return s;
}

/** «A», «A e B», «A, B e C». */
function elencoNomi(ids: string[]): string {
  const nomi = ids.map((id) => forma(id).nome);
  return nomi.length < 2 ? (nomi[0] ?? "") : `${nomi.slice(0, -1).join(", ")} e ${nomi[nomi.length - 1]}`;
}

/**
 * Le creature coperte di tutti e due vanno in campo insieme. L'ordine è fisso (prima il lato 0,
 * l'attiva e poi la panchina, poi il lato 1) perché gli id delle creature li dà `nuovaInGioco` in
 * fila: stesse scelte, stessi id, e l'interfaccia ritrova le sue creature.
 */
function scopri(s: StatoDuello): void {
  const campi: [string[], string[]] = [[...s.giocatori[0].coperte], [...s.giocatori[1].coperte]];
  for (const l of [0, 1] as Lato[]) {
    const g = s.giocatori[l];
    const [attiva, ...panchina] = g.coperte;
    g.attiva = nuovaInGioco(s, l, attiva);
    g.panchina = panchina.map((id) => nuovaInGioco(s, l, id));
    g.coperte = [];
  }
  const campo = (l: Lato) => {
    const [attiva, ...panchina] = campi[l];
    return `${forma(attiva).nome}${panchina.length ? `, e in panchina ${elencoNomi(panchina)}` : ""}`;
  };
  registra(s, { v: "scoperta", lato: null, campi, testo: `Si girano le carte. Tu: ${campo(0)}. ${s.giocatori[1].nome}: ${campo(1)}.` });
}

/** Le creature base nella mano (indici): fra queste si scelgono l'attiva e la panchina. */
export function basiInMano(g: Giocatore): number[] {
  return g.mano.map((id, i) => (eBase(id) ? i : -1)).filter((i) => i >= 0);
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Il turno
// ─────────────────────────────────────────────────────────────────────────────────────────────

/** Il giro del turno `turno`: un tuo turno più uno dell'avversario (turni 1-2 = giro 1). */
export function giroDi(turno: number): number {
  return Math.ceil(turno / 2);
}

/**
 * Il Tramonto (brief §7): quanto fa in più un attacco all'attiva nel turno `turno`. Zero prima
 * del giro `TRAMONTO_DAL_GIRO`, poi `TRAMONTO_PER_GIRO` in quel giro e altrettanto in più a ogni
 * giro dopo.
 */
export function bonusTramonto(turno: number): number {
  return Math.max(0, giroDi(turno) - TRAMONTO_DAL_GIRO + 1) * TRAMONTO_PER_GIRO;
}

/**
 * Il mana di un turno prima delle penalità: la curva, tranne al primo turno di chi gioca per
 * secondo, che parte da `MANA_PRIMO_TURNO_SECONDO` (brief del gameplay nuovo, §9). Le penalità si
 * tolgono dopo, da questo numero, come in ogni altro turno.
 */
function manaDiBase(curva: number, primoTurnoDelSecondo: boolean): number {
  return primoTurnoDelSecondo ? Math.max(curva, MANA_PRIMO_TURNO_SECONDO) : curva;
}

/**
 * `manaDiBase` più il ninnolo della Scalata che dà mana al primo turno (`manaPrimoTurno`): al tuo
 * primo turno di ogni duello, quando la curva è a 1, la base vale almeno quello. Chi gioca per
 * secondo lì ne ha già 2, quindi per lui il ninnolo non cambia niente. Senza modifiche è
 * `manaDiBase`.
 */
function manaDiBaseDi(s: StatoDuello, lato: Lato, curva: number, primoTurnoDelSecondo: boolean): number {
  const base = manaDiBase(curva, primoTurnoDelSecondo);
  const primo = curva === 1 ? (s.modifiche?.[lato].manaPrimoTurno ?? 0) : 0;
  return Math.max(base, primo);
}

/**
 * Se l'evento `e` vale nel turno `turno` (questo, di default): è quello del duello ed è arrivato,
 * cioè dal turno dopo `TURNO_ARRIVO_EVENTO` (il 3° giro) fino alla fine, per tutti e due (brief
 * §5). Guarda `evento`, l'evento annunciato: quando arriva è annunciato da due turni.
 */
export function eventoInVigore(s: StatoDuello, e: Evento, turno = s.turno): boolean {
  return s.evento === e && turno > TURNO_ARRIVO_EVENTO;
}

/**
 * Il mana che gli eventi aggiungono al turno `turno` di `g`: la Luna piena a tutti, le Stelle
 * cadenti a chi ha subìto un KO (`stelle`, o `koSubito` per i KO di questo turno, che il passo 7
 * della fine del turno trasformerà in `stelle`: così le previsioni li vedono già). Mai tutti e due:
 * l'evento è uno per duello.
 */
function manaDegliEventi(s: StatoDuello, g: Giocatore, turno: number): number {
  if (eventoInVigore(s, "luna-piena", turno)) return MANA_LUNA_PIENA;
  return g.stelle || g.koSubito ? MANA_STELLE : 0;
}

/**
 * Il mana di un turno dopo le penalità (`mana`) più quello degli eventi, che si aggiunge DOPO le
 * penalità (brief §5: un Gelo non si mangia la Luna piena) e non porta oltre
 * `MANA_MASSIMO_EVENTI`. Senza eventi è `mana` e basta.
 */
function conEventi(mana: number, inPiu: number): number {
  return Math.max(mana, Math.min(MANA_MASSIMO_EVENTI, mana + inPiu));
}

function iniziaTurno(s: StatoDuello, lato: Lato): void {
  s.turno++;
  s.diTurno = lato;
  s.ritirataFatta = false;
  s.curaFatta = false;
  s.fase = "turno";
  registra(s, { v: "turno", lato, turno: s.turno, testo: lato === 0 ? "Tocca a te." : `Tocca a ${s.giocatori[1].nome}.` });
  // L'annuncio una volta sola, al primo turno del giro: da lì il conto sale da sé.
  if (s.turno === 2 * TRAMONTO_DAL_GIRO - 1) {
    const bonus = bonusTramonto(s.turno);
    registra(s, { v: "tramonto", lato: null, bonus, testo: `Tramonta il sole: da adesso ogni attacco fa ${bonus} danni in più, e di più a ogni giro.` });
  }
  const g = s.giocatori[lato];
  g.manaMassimo = Math.min(MANA_MASSIMO, g.manaMassimo + 1);
  // Il turno 2 è sempre il primo di chi gioca per secondo.
  const base = manaDiBaseDi(s, lato, g.manaMassimo, s.turno === 2);
  const dopoPenalita = Math.max(0, base - g.menoMana);
  g.mana = conEventi(dopoPenalita, manaDegliEventi(s, g, s.turno));
  delete g.stelle;
  g.manaRete = 0;
  const meno = base - dopoPenalita;
  const piu = g.mana - dopoPenalita;
  g.menoMana = 0;
  const quanti = g.mana === 1 ? "un mana" : `${g.mana} mana`;
  // Il mana in più degli eventi si dice, come le penalità: se no un 9 sembra un errore.
  const note = [meno ? `${meno} in meno` : "", piu ? `${piu === 1 ? "uno" : piu} in più per ${s.evento === "luna-piena" ? "la Luna piena" : "le Stelle cadenti"}` : ""].filter(Boolean);
  registra(s, {
    v: "mana",
    lato,
    mana: g.mana,
    meno: 0,
    testo: frase(s, lato, `Hai ${quanti}`, `ha ${quanti}`) + (note.length ? ` (${note.join(", ")}).` : "."),
  });
  if (g.mazzo.length === 0) {
    termina(s, altro(lato), lato === 0 ? "Non hai più carte da pescare." : `${g.nome} non ha più carte da pescare.`);
    return;
  }
  pesca(s, lato, 1);
}

/**
 * I danni che avrà `c`, creatura di `lato`, dopo i passi della fine del turno di `giocato` che
 * toccano i PV (Fotosintesi, veleno, Burrasca, Piove su di te), prima dei KO: le previsioni
 * dell'IA (§5 vuole che usino l'ordine delle regole). `attiva` dice dove sarà a fine turno:
 * veleno, Burrasca e pioggia toccano solo l'attiva. I danni possono superare i PV: è il KO del
 * sesto passo.
 *
 * L'ordine conta perché la cura viene prima: una Germoglio avvelenata a 10 PV con la Fotosintesi
 * resta a 10 e non cade. `fineTurno` fa gli stessi passi, scrivendoli nel registro; un test
 * confronta le due su duelli interi. Burrasca e pioggia non cadono su chi è già a 0 PV. Gli eventi
 * si guardano nel turno di `giocato` (questo, se tocca a lui; se no il prossimo): con l'Arsura la
 * Fotosintesi non cura, con la Burrasca l'attiva di chi ha giocato prende i suoi 10.
 *
 * `piove` dice se chi ha giocato avrà la pioggia in campo a fine turno; di solito è quello che c'è
 * adesso. L'IA lo cambia quando prevede un attacco in cui il contraccolpo manda KO la creatura
 * della pioggia: lì cade prima della fine del turno, e la sua pioggia con lei.
 */
export function danniAFineTurno(
  s: StatoDuello,
  giocato: Lato,
  lato: Lato,
  c: Pick<InGioco, "carta" | "danni" | "veleno" | "pvInPiu">,
  attiva: boolean,
  piove = abilitaInCampo(s, giocato, "piove-su-di-te"),
): number {
  const turno = turnoDi(s, giocato);
  const pv = pvMassimi(c);
  let danni = c.danni;
  if (lato === giocato && forma(c.carta).tipo === "germoglio" && abilitaInCampo(s, giocato, "fotosintesi") && !eventoInVigore(s, "arsura", turno)) {
    danni = Math.max(0, danni - FOTOSINTESI);
  }
  if (attiva && c.veleno) danni += DANNO_VELENO;
  if (attiva && lato === giocato && eventoInVigore(s, "burrasca", turno) && danni < pv) danni += DANNO_BURRASCA;
  if (attiva && lato !== giocato && piove && danni < pv) danni += PIOVE_SU_DI_TE;
  return danni;
}

/**
 * Fra un turno e l'altro, nell'ordine fisso del brief del gameplay nuovo (§5). Prima il mana
 * avanzato si perde, poi:
 * 1. Fotosintesi: le creature Germoglio di chi ha giocato, anche in panchina (non con l'Arsura);
 * 2. il veleno sulle due attive, prima quella di chi ha giocato;
 * 3. la Burrasca: l'attiva di chi ha giocato;
 * 4. Piove su di te: l'attiva dell'altro, se chi ha giocato ha la pioggia;
 * 5. la sveglia per chi ha dormito in questo suo turno;
 * 6. i KO e i premi;
 * 7. le Stelle cadenti: chi ha subìto un KO in questo turno avrà un mana in più nel suo prossimo;
 * 8. l'annuncio (fine del turno 2) o l'arrivo (fine del turno 4) dell'evento;
 * poi il turno dell'altro (o prima la promozione, se dopo i KO manca un'attiva). Le previsioni
 * dell'IA fanno gli stessi passi (`danniAFineTurno`).
 */
function fineTurno(s: StatoDuello): void {
  const giocato = s.diTurno;
  const g = s.giocatori[giocato];
  g.mana = 0;
  g.manaRete = 0;
  // 1. Fotosintesi. Non è la cura del turno (§4.4): non guarda né segna `curaFatta`, così una
  // Borraccia non la blocca e lei non blocca una Borraccia. Con l'Arsura non cura, e il registro
  // tace: una frase che nomina la Fotosintesi accenderebbe chi la porta (`abilita`) per niente.
  if (abilitaInCampo(s, giocato, "fotosintesi") && !eventoInVigore(s, "arsura")) {
    const curate = posti(g).filter((p) => {
      const ig = prendi(g, p)!;
      return forma(ig.carta).tipo === "germoglio" && ig.danni > 0;
    });
    if (curate.length) messaggio(s, `${nomeAbilita("fotosintesi")}: le creature Germoglio si riprendono.`, giocato, "fotosintesi");
    for (const p of curate) cura(s, giocato, p, FOTOSINTESI);
  }
  // 2. Il veleno.
  for (const l of [giocato, altro(giocato)]) {
    const ig = s.giocatori[l].attiva;
    if (ig?.veleno) {
      messaggio(s, `${chi(s, l, ig)} soffre per il veleno.`, l);
      colpisci(s, l, "attiva", DANNO_VELENO);
    }
  }
  // 3. La Burrasca: l'attiva di chi ha giocato, sempre `DANNO_BURRASCA` come il veleno. Non su chi
  // il veleno ha appena portato a 0 PV, per la stessa ragione della pioggia qui sotto.
  const sferzata = g.attiva;
  if (sferzata && pvRimasti(sferzata) > 0 && eventoInVigore(s, "burrasca")) {
    registra(s, { v: "messaggio", lato: giocato, evento: "burrasca", testo: `Burrasca: il vento sferza ${chi(s, giocato, sferzata)}.` });
    colpisci(s, giocato, "attiva", DANNO_BURRASCA);
  }
  // 4. Piove su di te: sempre 10, come il veleno (niente riduzioni, niente minimo, niente Tramonto).
  // Non su chi il veleno ha appena portato a 0 PV: resta in campo fino al sesto passo, ma il
  // registro direbbe che subisce 10 danni una creatura già KO.
  const suaAttiva = s.giocatori[altro(giocato)].attiva;
  if (suaAttiva && pvRimasti(suaAttiva) > 0 && abilitaInCampo(s, giocato, "piove-su-di-te")) {
    messaggio(s, `${nomeAbilita("piove-su-di-te")}: piove su ${chi(s, altro(giocato), suaAttiva)}.`, giocato, "piove-su-di-te");
    colpisci(s, altro(giocato), "attiva", PIOVE_SU_DI_TE);
  }
  // 5. Il sonno dura un turno di chi dorme: si sveglia alla fine del SUO turno, non di quello in cui
  // si è addormentato (sennò non perderebbe niente).
  const mia = g.attiva;
  if (mia?.stato === "addormentato") {
    mia.stato = null;
    mia.dormitaAlTurno = s.turno;
    registra(s, { v: "condizione", lato: giocato, condizione: "guarita", testo: `${chi(s, giocato, mia)} si sveglia.` });
  }
  // 6. I KO e i premi: veleno, Burrasca e pioggia non danno stelle ai veterani.
  controllaKO(s, "fine-turno");
  if (s.fase === "fine") return;
  // 7. Le Stelle cadenti: chi ha subìto un KO in questo turno (segnato da `controllaKO`, anche
  // quelli dell'attacco e della Fionda) avrà un mana in più nel suo prossimo turno, uno solo anche
  // dopo due KO. Qui, dopo i KO e prima della promozione, così conta anche un KO di questa fine
  // turno. Niente carta: fino all'08/12 si pescava anche una carta per KO, e fra le coppie di vie
  // fino a tre duelli su dieci finivano a mazzo vuoto (brief §14); l'utente ha tenuto il solo mana.
  for (const l of [altro(giocato), giocato]) {
    const x = s.giocatori[l];
    if (!x.koSubito) continue;
    delete x.koSubito;
    x.stelle = true;
    const testo = frase(s, l, "nel tuo prossimo turno avrai un mana in più.", "avrà un mana in più nel suo prossimo turno.");
    registra(s, { v: "messaggio", lato: l, evento: "stelle-cadenti", testo: `Stelle cadenti: ${testo}` });
  }
  // 8. L'annuncio o l'arrivo dell'evento. All'annuncio l'evento passa da coperto a pubblico: da lì
  // lo vede anche l'IA (brief §5).
  if (s.turno === TURNO_ANNUNCIO_EVENTO && s.eventoCoperto) {
    const e = s.eventoCoperto;
    s.evento = e;
    delete s.eventoCoperto;
    registra(s, { v: "evento", lato: null, evento: e, momento: "annuncio", testo: `Fra un giro: ${nomeEvento(e)} (${breveEvento(e)}).` });
  } else if (s.turno === TURNO_ARRIVO_EVENTO && s.evento) {
    registra(s, { v: "evento", lato: null, evento: s.evento, momento: "arrivo", testo: `${EVENTO[s.evento].arriva}!` });
  }
  if (s.daPromuovere.length) {
    s.fase = "promozione";
    s.dopoPromozione = "inizio-turno";
    return;
  }
  iniziaTurno(s, altro(giocato));
}

/**
 * Toglie dal campo le creature KO (negli scarti va la carta, cioè la base: le forme non sono
 * carte), dà i premi, decide se qualcuno ha vinto e chi deve scegliere una nuova attiva. Ogni
 * creatura KO fa prendere un premio a chi l'aveva davanti, anche se è caduta per il veleno, per un
 * colpo alla panchina o per un contraccolpo.
 *
 * `causa` (e `attacco`, chi ha attaccato, quando la causa è un attacco) finisce nel registro solo
 * nei duelli della Scalata: lì le stelle dei veterani si contano dalle voci dei KO. Un KO del lato
 * che attacca, dentro un attacco, è un contraccolpo.
 */
function controllaKO(s: StatoDuello, causa: CausaKO, attacco?: { lato: Lato; carta: string }): void {
  for (const l of [altro(s.diTurno), s.diTurno]) {
    const g = s.giocatori[l];
    const avversario = s.giocatori[altro(l)];
    const perche = !s.modifiche ? null : !attacco ? { causa } : attacco.lato === l ? { causa: "contraccolpo" as const } : { causa, da: attacco.carta };
    const via = (ig: InGioco, posto: Posto) => {
      g.scarti.push(forma(ig.carta).linea);
      const testo = `${chi(s, l, ig)} è KO!`;
      registra(s, perche ? { v: "ko", lato: l, carta: ig.carta, posto, testo, ...perche } : { v: "ko", lato: l, carta: ig.carta, posto, testo });
      if (eventoInVigore(s, "stelle-cadenti")) g.koSubito = true;
      // Due KO nello stesso colpo con un premio solo: il secondo non dà niente, ha già vinto.
      if (!avversario.premi.length) return;
      avversario.mano.push(avversario.premi.shift()!);
      avversario.premiPresi++;
      const restano = avversario.premi.length;
      const coda = restano === 0 ? "Era l'ultimo!" : restano === 1 ? "Ne resta uno." : `Ne restano ${restano}.`;
      registra(s, { v: "premio", lato: altro(l), restano, testo: frase(s, altro(l), `Prendi un premio. ${coda}`, `prende un premio. ${coda}`) });
    };
    if (g.attiva && pvRimasti(g.attiva) === 0) {
      via(g.attiva, "attiva");
      g.attiva = null;
    }
    for (let i = g.panchina.length - 1; i >= 0; i--) {
      if (pvRimasti(g.panchina[i]) === 0) {
        via(g.panchina[i], i);
        g.panchina.splice(i, 1);
      }
    }
  }

  const vince = [false, false];
  const ragione = ["", ""];
  for (const l of [0, 1] as Lato[]) {
    const g = s.giocatori[l];
    if (g.premiPresi >= PREMI) {
      vince[l] = true;
      ragione[l] = l === 0 ? "Hai preso tutti i premi." : `${g.nome} ha preso tutti i premi.`;
    }
    if (!g.attiva && !g.panchina.length) {
      vince[altro(l)] = true;
      ragione[altro(l)] ||= l === 0 ? "Non hai più creature in campo." : `${g.nome} non ha più creature in campo.`;
    }
  }
  if (vince[0] && vince[1]) termina(s, "pareggio", "Avete finito insieme.");
  else if (vince[0]) termina(s, 0, ragione[0]);
  else if (vince[1]) termina(s, 1, ragione[1]);
  else s.daPromuovere = ([0, 1] as Lato[]).filter((l) => !s.giocatori[l].attiva);
}

/** `attacco`: chi ha attaccato e con quale forma, per la causa dei KO (`controllaKO`). */
function dopoAttacco(s: StatoDuello, attacco: { lato: Lato; carta: string }): void {
  // L'attacco chiude il turno: il mana avanzato si perde adesso, non dopo la promozione, se no
  // durante la scelta della nuova attiva le gemme restano accese.
  const g = s.giocatori[s.diTurno];
  g.mana = 0;
  g.manaRete = 0;
  controllaKO(s, "attacco", attacco);
  if (s.fase === "fine") return;
  if (s.daPromuovere.length) {
    s.fase = "promozione";
    s.dopoPromozione = "fine-turno";
    return;
  }
  fineTurno(s);
}

/** Può attaccare: non dorme. */
export function puoMuoversi(ig: InGioco): boolean {
  return ig.stato !== "addormentato";
}

/** Può ritirarsi adesso: non dorme e non ha le Radici in questo turno. */
export function puoRitirarsi(s: StatoDuello, ig: InGioco): boolean {
  return puoMuoversi(ig) && ig.radiciAlTurno !== s.turno;
}

/** Il turno in cui `lato` gioca: questo se tocca a lui, altrimenti il suo prossimo. */
function turnoDi(s: StatoDuello, lato: Lato): number {
  return s.fase === "turno" && s.diTurno === lato ? s.turno : s.turno + 1;
}

/**
 * Se `lato` può già fare il Risveglio nel turno `turno` (il suo, di default): dal suo
 * `RISVEGLIO_DAL_TURNO`° turno (brief del gameplay nuovo, §4.1, la prima leva contro la bestia
 * troppo forte). Il tuo turno n è il giro n, per tutti e due: chi comincia gioca i turni 1, 3, 5…,
 * chi gioca per secondo i 2, 4, 6…, e `giroDi` li mette entrambi nel giro giusto. Esportata per il
 * foglio dell'evoluzione, che deve dire perché il Risveglio non si può ancora.
 */
export function risveglioAperto(s: StatoDuello, lato: Lato, turno = turnoDi(s, lato)): boolean {
  return giroDi(turno) >= RISVEGLIO_DAL_TURNO;
}

/**
 * Il mana che costa a `lato` far evolvere la forma `da` nella forma `a` nel turno `turno`: il
 * prezzo di `costoEvoluzione` più il Peso avversario, se vale in quel turno (brief del gameplay
 * nuovo, §1). Il Peso si paga a ogni evoluzione: chi ne fa due ne paga due.
 */
export function costoEvolvere(s: StatoDuello, lato: Lato, da: string, a: string, turno = turnoDi(s, lato)): number {
  const g = s.giocatori[lato];
  return costoEvoluzione(da, a) + (g.peso?.alTurno === turno ? g.peso.mana : 0);
}

/**
 * Quante ALTRE creature di `lato` in campo (attiva e panchina) sono dello stesso tipo di `att`: il
 * conto del Branco (brief del gameplay nuovo, §6). `att` si riconosce dall'id, non dal posto: l'IA
 * chiede anche il colpo di una creatura della panchina o di una forma che non c'è ancora, e lì la
 * creatura in campo con quell'id è lei, non una compagna. Le leggendarie contano come le altre.
 */
export function compagniDiTipo(s: StatoDuello, lato: Lato, att: InGioco): number {
  const g = s.giocatori[lato];
  const tipo = forma(att.carta).tipo;
  return [g.attiva, ...g.panchina].filter((x) => x && x.id !== att.id && forma(x.carta).tipo === tipo).length;
}

/**
 * Il colpo di `att` (di `lato`) su `dif`, l'attiva avversaria, nel turno `turno`, nell'ordine del
 * brief del gameplay nuovo (§1): danno scritto più il bonus dell'effetto della mossa (Furia,
 * Grazia, Sovraccarico) e quelli che dalla mossa non vengono, la Carica se `att` è entrata o si è
 * evoluta in quel turno, il Focolare e il Branco, questi insieme al massimo `TETTO_BONUS`; più Tramonto e
 * Tamburo; per 2 con la debolezza (che Ombra qualsiasi toglie); meno Corazza, Scudo, resistenza e
 * Roccia madre (al massimo `TETTO_RIDUZIONI` in tutto, niente con lo Sfondamento); metà se
 * l'attaccante è confuso, alla decina per difetto; mai meno di `COLPO_MINIMO`. Pura: la usano le
 * regole, l'IA e l'interfaccia, quindi le previsioni sono esatte. Le abilità si leggono dal campo
 * di `s`: l'IA che vuole sapere cosa farebbe una forma che ancora non c'è le passa uno stato dove
 * c'è già.
 */
export function calcolaColpo(
  s: StatoDuello,
  lato: Lato,
  att: InGioco,
  dif: InGioco,
  turno = turnoDi(s, lato),
): { danno: number; effetto: "debolezza" | "resistenza" | null } {
  const ca = forma(att.carta);
  const cd = forma(dif.carta);
  const e = ca.attacco.effetto;
  const suo = altro(lato);
  let d = ca.attacco.danno;
  if (e?.e === "furia" && att.danni > 0) d += e.danno;
  if (e?.e === "grazia" && pvRimasti(dif) * 2 <= pvMassimi(dif)) d += e.danno;
  if (e?.e === "sovraccarico") d += e.danno;
  let fuoriMossa = 0;
  if (e?.e === "carica" && att.entrataAlTurno === turno) fuoriMossa += e.danno;
  if (ca.tipo === "brace" && abilitaInCampo(s, lato, "focolare")) fuoriMossa += FOCOLARE;
  if (e?.e === "branco") fuoriMossa += Math.min(e.tetto, e.danno * compagniDiTipo(s, lato, att));
  // La Scalata: i ninnoli per tipo e le stelle dei veterani (per linea), dentro lo stesso tetto.
  const m = s.modifiche?.[lato];
  if (m) fuoriMossa += (m.dannoTipo?.[ca.tipo] ?? 0) + (m.dannoCarta?.[ca.linea] ?? 0);
  d += Math.min(TETTO_BONUS, fuoriMossa);
  d += bonusTramonto(turno);
  if (s.giocatori[lato].tamburoAlTurno === turno) d += numeroAiuto(s, lato, "tamburo", BONUS_TAMBURO);
  let effetto: "debolezza" | "resistenza" | null = null;
  if (debolezzaIn(s, suo, cd) === ca.tipo) {
    d *= MOLTIPLICATORE_DEBOLEZZA;
    effetto = "debolezza";
  }
  if (e?.e !== "sfondamento") {
    let r = 0;
    if (cd.resistenza === ca.tipo) {
      r += SCONTO_RESISTENZA;
      effetto = "resistenza";
    }
    if (dif.corazza && vale(dif.corazza.fino, turno)) r += dif.corazza.quanto;
    if (dif.scudo && vale(dif.scudo.fino, turno)) r += dif.scudo.quanto;
    if (cd.tipo === "pietra" && abilitaInCampo(s, suo, "roccia-madre")) r += ROCCIA_MADRE;
    d -= Math.min(TETTO_RIDUZIONI, r);
  }
  if (att.stato === "confuso") d = Math.floor(d / 20) * 10;
  return { danno: Math.max(COLPO_MINIMO, d), effetto };
}

/** L'attiva di `lato` ignora gli effetti degli attacchi avversari (Amuleto) in questo turno? */
function conAmuleto(s: StatoDuello, ig: InGioco): boolean {
  return vale(ig.amuletoFino, s.turno);
}

/** L'avversario di `lato` può spostargli l'attiva adesso (Esca, Richiamo)? No con l'Ancora. */
function spostabile(s: StatoDuello, lato: Lato): boolean {
  return !vale(s.giocatori[lato].ancoraFino, s.turno);
}

/**
 * I bersagli possibili dell'attacco dell'attiva di `lato` (vedi `Azione`): `[undefined]` se
 * l'effetto non ne chiede o se non c'è niente da scegliere. Il Richiamo è facoltativo: si può
 * anche colpire l'attiva che c'è.
 */
export function bersagliAttacco(s: StatoDuello, lato: Lato): Array<number | undefined> {
  const g = s.giocatori[lato];
  const av = s.giocatori[altro(lato)];
  const e = g.attiva ? forma(g.attiva.carta).attacco.effetto : null;
  const indici = (v: unknown[]) => v.map((_, i) => i);
  switch (e?.e) {
    case "panchina":
      return av.panchina.length ? indici(av.panchina) : [undefined];
    case "richiamo":
      return av.attiva && spostabile(s, altro(lato)) && !conAmuleto(s, av.attiva) ? [undefined, ...indici(av.panchina)] : [undefined];
    case "colpisci-e-torna":
      return g.panchina.length ? indici(g.panchina) : [undefined];
    case "furto": {
      const visti = new Set<string>();
      const aiuti = av.mano.flatMap((id, i) => {
        if (carta(id).genere !== "aiuto" || visti.has(id)) return [];
        visti.add(id);
        return [i];
      });
      return aiuti.length ? aiuti : [undefined];
    }
    default:
      return [undefined];
  }
}

/** L'attacco dell'attiva di `lato`: gratis, e chiude il turno (`dopoAttacco`). */
function risolviAttacco(s: StatoDuello, lato: Lato, bersaglio: number | undefined): void {
  const g = s.giocatori[lato];
  const av = s.giocatori[altro(lato)];
  const att = g.attiva!;
  const a = forma(att.carta).attacco;
  const e = a.effetto;
  const chiAttacca = { lato, carta: att.carta };
  registra(s, { v: "attacco", lato, carta: att.carta, attacco: a.nome, testo: `${chi(s, lato, att)} usa ${a.nome}!` });

  // Il Richiamo sposta l'attiva PRIMA del colpo: colpisce chi hai scelto.
  if (e?.e === "richiamo" && bersaglio !== undefined && av.panchina[bersaglio]) {
    scambia(s, altro(lato), bersaglio, `${chi(s, altro(lato), av.panchina[bersaglio])} viene trascinato in campo!`);
  }
  const dif = av.attiva!;
  const colpo = calcolaColpo(s, lato, att, dif, s.turno);
  colpisci(s, altro(lato), "attiva", colpo.danno, colpo.effetto);
  if (dif.contraccolpo && vale(dif.contraccolpo.fino, s.turno)) {
    messaggio(s, `${chi(s, altro(lato), dif)} ricambia il colpo.`, lato);
    colpisci(s, lato, "attiva", dif.contraccolpo.quanto);
  }
  if (att.stato === "confuso") {
    att.stato = null;
    registra(s, { v: "condizione", lato, condizione: "guarita", testo: `${chi(s, lato, att)} non è più confuso.` });
  }

  const amuleto = conAmuleto(s, dif);
  const protetto = () => messaggio(s, `L'amuleto protegge ${chi(s, altro(lato), dif)}.`, altro(lato));
  switch (e?.e) {
    case "pesca":
      pesca(s, lato, e.quante);
      break;
    case "studio":
      pesca(s, lato, e.finche - g.mano.length);
      break;
    case "chiamata": {
      const k = g.mazzo.findIndex(eBase);
      if (k >= 0 && g.panchina.length < POSTI_PANCHINA) {
        const id = g.mazzo.splice(k, 1)[0];
        g.panchina.push(nuovaInGioco(s, lato, id));
        mescola(s, g.mazzo);
        registra(s, { v: "in-campo", lato, carta: id, posto: g.panchina.length - 1, testo: `${chi(s, lato, id)} arriva in panchina.` });
      } else messaggio(s, "Non arriva nessuno.", lato);
      break;
    }
    case "panchina":
      if (bersaglio !== undefined && av.panchina[bersaglio]) colpisci(s, altro(lato), bersaglio, e.quanto);
      break;
    case "condizione":
      if (amuleto) protetto();
      else applicaCondizione(s, altro(lato), e.condizione);
      break;
    case "sovraccarico":
      menoMana(s, lato, e.mana, "Sovraccarico");
      break;
    case "corazza":
      att.corazza = { quanto: e.quanto, fino: s.turno + 1 };
      messaggio(s, `${chi(s, lato, att)} si copre: fino al prossimo turno subisce ${e.quanto} danni in meno.`, lato);
      break;
    case "rigenera":
      // Con l'Arsura niente cure (brief §5): il Rigenera colpisce e basta, e lo dice se c'era da curare.
      if (!eventoInVigore(s, "arsura")) cura(s, lato, "attiva", e.quanto);
      else if (g.attiva?.danni) registra(s, { v: "messaggio", lato, evento: "arsura", testo: `Arsura: ${chi(s, lato, g.attiva)} non si riprende.` });
      break;
    case "gelo":
      rallenta(s, altro(lato), () => menoMana(s, altro(lato), e.mana, a.nome));
      break;
    case "radici":
      if (amuleto) protetto();
      else {
        dif.radiciAlTurno = s.turno + 1;
        messaggio(s, `${chi(s, altro(lato), dif)} ha le radici: nel prossimo turno non si ritira.`, altro(lato));
      }
      break;
    case "contraccolpo":
      att.contraccolpo = { quanto: e.quanto, fino: s.turno + 1 };
      messaggio(s, `${chi(s, lato, att)} è pronto a ricambiare: chi lo attacca subisce ${e.quanto} danni.`, lato);
      break;
    case "peso":
      rallenta(s, altro(lato), () => {
        av.peso = { mana: e.mana, alTurno: s.turno + 1 };
        const n = e.mana === 1 ? "un mana" : `${e.mana} mana`;
        messaggio(
          s,
          frase(s, altro(lato), `Peso: nel tuo prossimo turno ogni evoluzione ti costa ${n} in più.`, `ha il peso: nel suo prossimo turno ogni evoluzione gli costa ${n} in più.`),
          altro(lato),
        );
      });
      break;
    case "regressione":
      if (amuleto) protetto();
      else regredisci(s, altro(lato));
      break;
    case "colpisci-e-torna":
      if (bersaglio !== undefined && g.panchina[bersaglio] && g.attiva === att) {
        scambia(s, lato, bersaglio, `${chi(s, lato, att)} torna in panchina: entra ${forma(g.panchina[bersaglio].carta).nome}.`);
      }
      break;
    case "furto":
      if (bersaglio !== undefined && av.mano[bersaglio] !== undefined) {
        const id = av.mano.splice(bersaglio, 1)[0];
        av.scarti.push(id);
        registra(s, { v: "scarta", lato: altro(lato), carta: id, testo: `${carta(id).nome} finisce negli scarti.` });
      } else messaggio(s, "Nella mano avversaria non ci sono aiuti.", lato);
      break;
    default:
      break;
  }
  dopoAttacco(s, chiAttacca);
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Aiuti
// ─────────────────────────────────────────────────────────────────────────────────────────────

/** Tutti gli ordini possibili di `n` carte (per la Lente: al massimo 6). */
function permutazioni(n: number): number[][] {
  if (n <= 1) return [[0]];
  return permutazioni(n - 1).flatMap((p) => Array.from({ length: n }, (_, k) => [...p.slice(0, k), n - 1, ...p.slice(k)]));
}

/**
 * I bersagli possibili di un aiuto (il mana della carta lo controlla `possibili`). `[undefined]` =
 * si gioca senza scegliere niente; `[]` = ora non si può giocare (giocarlo non farebbe niente, o
 * una regola lo vieta, ed è meglio non sprecarlo per sbaglio).
 */
export function bersagliAiuto(s: StatoDuello, lato: Lato, c: CartaAiuto): Array<Bersaglio | undefined> {
  const g = s.giocatori[lato];
  const av = s.giocatori[altro(lato)];
  const danneggiati = posti(g).filter((p) => (prendi(g, p)?.danni ?? 0) > 0);
  const primiPerCarta = (v: string[], filtro: (id: string) => boolean) => {
    const visti = new Set<string>();
    return v.flatMap((id, i) => {
      if (!filtro(id) || visti.has(id)) return [];
      visti.add(id);
      return [{ indice: i }];
    });
  };
  const eCreatura = (id: string) => carta(id).genere === "creatura";
  const conAttiva = g.attiva ? [undefined] : [];
  switch (c.effetto) {
    case "pesca-2":
      return g.mazzo.length ? [undefined] : [];
    case "cura":
    case "cura-tutto":
      // Una cura per turno (§6), e nessuna con l'Arsura (brief §5): senza bersagli non si giocano.
      return s.curaFatta || eventoInVigore(s, "arsura") ? [] : danneggiati.map((posto) => ({ posto }));
    case "guarisci": {
      // Le Erbe+ (Legame) curano anche: con l'attiva solo ferita servono lo stesso, Arsura a parte.
      const curabile = numeroAiuto(s, lato, c.id, 0) > 0 && (g.attiva?.danni ?? 0) > 0 && !eventoInVigore(s, "arsura");
      return g.attiva && (g.attiva.veleno || g.attiva.stato || curabile) ? [undefined] : [];
    }
    case "scambia":
      return g.attiva ? g.panchina.map((_, i) => ({ posto: i })) : [];
    case "cerca-creatura":
      return primiPerCarta(g.mazzo, eCreatura);
    case "mana-2":
      return [undefined];
    case "lente": {
      const n = Math.min(numeroAiuto(s, lato, c.id, CARTE_LENTE), g.mazzo.length);
      return n < 2 ? [] : permutazioni(n).map((ordine) => ({ ordine }));
    }
    case "ancora":
    case "amuleto":
    case "scudo":
      return conAttiva;
    case "fionda":
      return av.panchina.map((_, i) => ({ avversario: i }));
    case "recupera-creatura":
      return primiPerCarta(g.scarti, eCreatura);
    case "togli-mana":
      return rallentamentoBloccato(s, altro(lato)) ? [] : [undefined];
    case "rimescola":
      // La mano comprende questa carta: senza altre carte non c'è niente da rimescolare.
      return g.mano.length > 1 ? [undefined] : [];
    case "seme":
      return g.panchina.length < POSTI_PANCHINA ? primiPerCarta(g.mazzo, eBase) : [];
    case "tamburo": {
      // Solo se l'attiva colpirà davvero in questo turno: sveglia, e con un'attiva avversaria
      // davanti. Se no il Tamburo è una carta rara e 2 mana buttati: lo si giocava anche con
      // l'attiva addormentata (revisione della fase 1). Il mana per l'attacco non serve più: è gratis.
      const colpira = g.attiva && puoMuoversi(g.attiva) && puoAttaccareOra(s) && av.attiva;
      return colpira && g.tamburoAlTurno !== s.turno ? [undefined] : [];
    }
    case "zaino":
      return g.mazzo.length && g.mano.length - 1 < numeroAiuto(s, lato, c.id, MANO_ZAINO) ? [undefined] : [];
    case "nebbia":
      return av.mano.length ? [undefined] : [];
    case "richiama":
      return av.attiva && spostabile(s, altro(lato)) ? av.panchina.map((_, i) => ({ avversario: i })) : [];
  }
}

/**
 * Ancora+ e Amuleto+ (solo col Legame, `AIUTI_LEGAME`): `quanto` danni in meno fino al prossimo
 * turno, nello stesso posto dello Scudo, che si somma (e il `TETTO_RIDUZIONI` li ferma insieme).
 * Uno Scudo giocato dopo lo riscrive: 30 è già il tetto, quindi non si perde niente.
 */
function ripara(s: StatoDuello, ig: InGioco, quanto: number): void {
  if (quanto <= 0) return;
  const prima = ig.scudo && vale(ig.scudo.fino, s.turno) ? ig.scudo.quanto : 0;
  ig.scudo = { quanto: prima + quanto, fino: s.turno + 1 };
}

/** Il costo dell'aiuto è già stato pagato da `esegui`. */
function giocaAiuto(s: StatoDuello, lato: Lato, mano: number, b: Bersaglio | undefined): void {
  const g = s.giocatori[lato];
  const av = s.giocatori[altro(lato)];
  const id = g.mano.splice(mano, 1)[0];
  const c = carta(id) as CartaAiuto;
  registra(s, { v: "aiuto", lato, carta: id, testo: frase(s, lato, `Giochi ${c.nome}.`, `gioca ${c.nome}.`) });
  g.scarti.push(id);
  switch (c.effetto) {
    case "pesca-2":
      pesca(s, lato, numeroAiuto(s, lato, id, PESCA_TACCUINO));
      break;
    case "cura":
      cura(s, lato, b!.posto!, numeroAiuto(s, lato, id, CURA_BORRACCIA));
      s.curaFatta = true;
      break;
    case "cura-tutto": {
      const ig = prendi(g, b!.posto!)!;
      cura(s, lato, b!.posto!, ig.danni);
      menoMana(s, lato, numeroAiuto(s, lato, id, SOVRACCARICO_FONTE), c.nome);
      s.curaFatta = true;
      break;
    }
    case "guarisci": {
      const ig = g.attiva!;
      if (ig.veleno || ig.stato) {
        ig.veleno = false;
        ig.stato = null;
        registra(s, { v: "condizione", lato, condizione: "guarita", testo: `${chi(s, lato, ig)} sta di nuovo bene.` });
      }
      // Erbe+ (solo col Legame): anche una cura. Non conta come «la cura del turno» della Borraccia.
      const n = numeroAiuto(s, lato, id, 0);
      if (n > 0 && !eventoInVigore(s, "arsura")) cura(s, lato, "attiva", n);
      break;
    }
    case "scambia": {
      const i = b!.posto as number;
      scambia(s, lato, i, `${chi(s, lato, g.panchina[i])} entra in campo.`);
      // Fischietto+ (solo col Legame): chi esce si riprende in panchina.
      const n = numeroAiuto(s, lato, id, 0);
      if (n > 0 && !eventoInVigore(s, "arsura")) cura(s, lato, i, n);
      break;
    }
    case "cerca-creatura": {
      const trovata = g.mazzo.splice(b!.indice!, 1)[0];
      g.mano.push(trovata);
      // Bussola+ (solo col Legame): anche la prima creatura dall'alto del mazzo, prima di rimescolare.
      // Non la si sceglie: la scelta resta una, la seconda è un regalo.
      const altre = numeroAiuto(s, lato, id, 1) - 1;
      const prese = [trovata];
      for (let k = 0; k < altre; k++) {
        const j = g.mazzo.findIndex((x) => carta(x).genere === "creatura");
        if (j < 0) break;
        const x = g.mazzo.splice(j, 1)[0];
        g.mano.push(x);
        prese.push(x);
      }
      mescola(s, g.mazzo);
      const nomi = prese.map((x) => carta(x).nome).join(" e ");
      messaggio(s, frase(s, lato, `Prendi ${nomi} dal mazzo.`, `prende ${nomi} dal mazzo.`), lato);
      break;
    }
    case "mana-2": {
      const n = numeroAiuto(s, lato, id, MANA_RETE);
      g.mana += n;
      g.manaRete += n;
      registra(s, { v: "mana", lato, mana: g.mana, meno: g.menoMana, testo: frase(s, lato, `Hai ${n} mana in più (non per evolvere).`, `ha ${n} mana in più.`) });
      break;
    }
    case "lente": {
      const ordine = b!.ordine!;
      const prime = g.mazzo.splice(0, ordine.length);
      g.mazzo.unshift(...ordine.map((k) => prime[k]));
      messaggio(s, frase(s, lato, "Guardi le prime carte del mazzo e le rimetti in ordine.", "guarda le prime carte del suo mazzo e le rimette in ordine."), lato);
      break;
    }
    case "ancora":
      g.ancoraFino = s.turno + 1;
      messaggio(s, `${chi(s, lato, g.attiva!)} è ancorato: fino al prossimo turno nessuno lo sposta.`, lato);
      ripara(s, g.attiva!, numeroAiuto(s, lato, id, 0));
      break;
    case "amuleto":
      g.attiva!.amuletoFino = s.turno + 1;
      messaggio(s, `${chi(s, lato, g.attiva!)} porta l'amuleto: gli effetti degli attacchi non lo toccano.`, lato);
      ripara(s, g.attiva!, numeroAiuto(s, lato, id, 0));
      break;
    case "fionda":
      // È l'unico danno che arriva a metà turno, fuori da un attacco: il KO (e il premio) si
      // controlla subito, se no una creatura a 0 PV resterebbe in panchina fino a fine turno, e
      // un Fischietto potrebbe perfino mandarla in campo.
      colpisci(s, altro(lato), b!.avversario!, numeroAiuto(s, lato, id, DANNO_FIONDA));
      controllaKO(s, "fionda");
      break;
    case "recupera-creatura": {
      const presa = g.scarti.splice(b!.indice!, 1)[0];
      g.mano.push(presa);
      messaggio(s, frase(s, lato, `Riprendi ${carta(presa).nome} dagli scarti.`, `riprende ${carta(presa).nome} dagli scarti.`), lato);
      break;
    }
    case "togli-mana":
      rallenta(s, altro(lato), () => menoMana(s, altro(lato), numeroAiuto(s, lato, id, MANA_TOLTO_SABBIA), c.nome));
      break;
    case "rimescola": {
      // Tante quante ne rimetti: il mazzo non si allunga (brief §7).
      const quante = g.mano.length;
      g.mazzo.push(...g.mano);
      g.mano = [];
      mescola(s, g.mazzo);
      pesca(s, lato, quante);
      break;
    }
    case "scudo":
      g.attiva!.scudo = { quanto: RIDUZIONE_SCUDO, fino: s.turno + 1 };
      messaggio(s, `${chi(s, lato, g.attiva!)} si ripara dietro lo scudo.`, lato);
      break;
    case "seme": {
      const nuova = g.mazzo.splice(b!.indice!, 1)[0];
      g.panchina.push(nuovaInGioco(s, lato, nuova));
      mescola(s, g.mazzo);
      registra(s, { v: "in-campo", lato, carta: nuova, posto: g.panchina.length - 1, testo: `${chi(s, lato, nuova)} spunta in panchina.` });
      break;
    }
    case "tamburo": {
      const n = numeroAiuto(s, lato, id, BONUS_TAMBURO);
      g.tamburoAlTurno = s.turno;
      messaggio(s, frase(s, lato, `Il tamburo rulla: in questo turno il tuo attacco fa ${n} danni in più.`, `rulla il tamburo: il suo attacco fa ${n} danni in più.`), lato);
      break;
    }
    case "zaino":
      pesca(s, lato, numeroAiuto(s, lato, id, MANO_ZAINO) - g.mano.length);
      break;
    case "nebbia": {
      const quante = Math.min(SCARTI_NEBBIA, av.mano.length);
      if (quante >= av.mano.length) {
        // Non c'è niente da scegliere: le scarta tutte.
        for (const x of av.mano.splice(0)) {
          av.scarti.push(x);
          registra(s, { v: "scarta", lato: altro(lato), carta: x, testo: `${carta(x).nome} finisce negli scarti.` });
        }
      } else {
        s.fase = "scarto";
        s.daScartare = { lato: altro(lato), quante };
        messaggio(s, frase(s, altro(lato), `Scegli ${quante} carte da scartare.`, `sceglie ${quante} carte da scartare.`), altro(lato));
      }
      break;
    }
    case "richiama": {
      const i = b!.avversario as number;
      scambia(s, altro(lato), i, `${chi(s, altro(lato), av.panchina[i])} viene trascinato in campo!`);
      break;
    }
  }
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Le mosse legali e la loro esecuzione
// ─────────────────────────────────────────────────────────────────────────────────────────────

/**
 * Quanto costa la ritirata nel turno `turno`: `COSTO_RITIRATA`, niente con la Burrasca (brief §5).
 * Il resto non cambia: sempre una per turno, e Radici e Sonno la bloccano ancora (`possibili`).
 * Esportata per lo schermo, che scrive il costo nei menu e lo toglie dal mana mentre rigioca.
 * `lato` è chi si ritira: nella Scalata un ninnolo la rende gratis (`ritirataGratis`). Visto che
 * la ritirata è una per turno, «la prima ritirata di ogni turno gratis» del brief è questa. Il lato
 * si passa sempre: ripiegare su chi è di turno dava il costo sbagliato a chi lo chiedeva per
 * l'altro (la carta dell'avversario disegnata nel tuo turno, per esempio).
 */
export function costoRitirata(s: StatoDuello, lato: Lato, turno = s.turno): number {
  if (s.modifiche?.[lato].ritirataGratis) return 0;
  return eventoInVigore(s, "burrasca", turno) ? 0 : COSTO_RITIRATA;
}

/** Quanto mana costa una mossa a chi la fa, adesso (0 per attaccare, passare, promuovere e scartare). */
export function costoMossa(s: StatoDuello, lato: Lato, az: Azione): number {
  const g = s.giocatori[lato];
  switch (az.a) {
    case "panchina":
    case "aiuto":
      return costoCarta(s, lato, g.mano[az.mano]);
    case "evolvi":
      return costoEvolvere(s, lato, prendi(g, az.posto)!.carta, az.forma);
    case "ritirata":
      return costoRitirata(s, lato);
    case "attacca":
    case "passa":
    case "promuovi":
    case "scarta":
      return 0;
  }
}

/** Chi comincia non attacca nel suo primo turno (il turno 1 del duello). */
export function puoAttaccareOra(s: StatoDuello): boolean {
  return s.turno > 1;
}

/**
 * Chi deve muovere adesso: chi sceglie la nuova attiva, chi scarta per la Nebbia, o chi è di
 * turno. È il lato da passare a `possibili` (e all'IA) in qualunque fase.
 */
export function chiTocca(s: StatoDuello): Lato {
  if (s.fase === "promozione") return s.daPromuovere[0] ?? s.diTurno;
  if (s.fase === "scarto" && s.daScartare) return s.daScartare.lato;
  return s.diTurno;
}

/** Tutte le mosse che `lato` può fare adesso, mana compreso. Vuoto se non tocca a lui. */
export function possibili(s: StatoDuello, lato: Lato): Azione[] {
  const g = s.giocatori[lato];
  if (s.fase === "promozione") return s.daPromuovere.includes(lato) ? g.panchina.map((_, i) => ({ a: "promuovi", panchina: i })) : [];
  if (s.fase === "scarto") {
    if (s.daScartare?.lato !== lato) return [];
    const visti = new Set<string>();
    return g.mano.flatMap((id, mano) => {
      if (visti.has(id)) return [];
      visti.add(id);
      return [{ a: "scarta", mano } as Azione];
    });
  }
  if (s.fase !== "turno" || s.diTurno !== lato) return [];

  const fuori: Azione[] = [];
  g.mano.forEach((id, mano) => {
    const c = carta(id);
    if (costoCarta(s, lato, id) > g.mana) return;
    if (c.genere === "creatura") {
      if (g.panchina.length < POSTI_PANCHINA) fuori.push({ a: "panchina", mano });
    } else {
      for (const b of bersagliAiuto(s, lato, c)) fuori.push(b ? { a: "aiuto", mano, bersaglio: b } : { a: "aiuto", mano });
    }
  });
  const perEvolvere = g.mana - g.manaRete;
  for (const posto of posti(g)) {
    const ig = prendi(g, posto)!;
    for (const f of evoluzioniDi(ig.carta)) {
      if (eRisvegliata(f) && !risveglioAperto(s, lato)) continue;
      if (costoEvolvere(s, lato, ig.carta, f) <= perEvolvere) fuori.push({ a: "evolvi", posto, forma: f });
    }
  }

  const att = g.attiva;
  if (att && puoRitirarsi(s, att) && !s.ritirataFatta && g.panchina.length && g.mana >= costoRitirata(s, lato)) {
    g.panchina.forEach((_, panchina) => fuori.push({ a: "ritirata", panchina }));
  }
  if (att && puoMuoversi(att) && puoAttaccareOra(s) && s.giocatori[altro(lato)].attiva) {
    for (const b of bersagliAttacco(s, lato)) fuori.push(b === undefined ? { a: "attacca" } : { a: "attacca", bersaglio: b });
  }
  fuori.push({ a: "passa" });
  return fuori;
}

/** Confronta due mosse senza badare all'ordine delle chiavi. */
export function stessaAzione(x: Azione, y: Azione): boolean {
  const norma = (v: unknown): unknown =>
    v && typeof v === "object" ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a.localeCompare(b)).map(([k, w]) => [k, norma(w)])) : v;
  return JSON.stringify(norma(x)) === JSON.stringify(norma(y));
}

export function legale(s: StatoDuello, lato: Lato, az: Azione): boolean {
  return possibili(s, lato).some((x) => stessaAzione(x, az));
}

/** Esegue una mossa legale e restituisce il nuovo stato. Una mossa illegale è un errore. */
export function esegui(s0: StatoDuello, lato: Lato, az: Azione): StatoDuello {
  if (!legale(s0, lato, az)) throw new Error(`Mossa non valida: ${JSON.stringify(az)}`);
  const s = clona(s0);
  const g = s.giocatori[lato];
  const costo = costoMossa(s, lato, az);
  spendi(s, lato, costo, az.a === "evolvi");
  switch (az.a) {
    case "panchina": {
      const id = g.mano.splice(az.mano, 1)[0];
      g.panchina.push(nuovaInGioco(s, lato, id));
      registra(s, {
        v: "in-campo",
        lato,
        carta: id,
        posto: g.panchina.length - 1,
        testo: frase(s, lato, `Evochi ${carta(id).nome} in panchina.`, `evoca ${carta(id).nome} in panchina.`),
      });
      break;
    }
    case "evolvi": {
      const ig = prendi(g, az.posto)!;
      const prima = chi(s, lato, ig);
      const da = ig.carta;
      ig.carta = az.forma;
      segnaPvInPiu(s, lato, ig);
      // Come nella Regressione: mai KO cambiando forma. Senza modifiche non scatta mai (ogni forma
      // ha più PV di quella da cui viene), e oggi nemmeno nella Scalata: col salto più piccolo
      // (30 PV) e la Scorza (20 PV alle basi) restano 10 PV di margine. Ma i PV in più delle basi
      // e delle evolute sono numeri separati: se un ritocco li avvicinasse, una base piena di danni
      // si evolverebbe in una forma con meno PV dei danni addosso, KO senza un colpo.
      ig.danni = Math.min(ig.danni, pvMassimi(ig) - 10);
      ig.entrataAlTurno = s.turno;
      ig.veleno = false;
      ig.stato = null;
      // La via nella frase: è un'informazione pubblica (brief §3), e nel registro resta anche dopo.
      // Il Risveglio una via non ce l'ha: la frase dice l'abilità, che da adesso vale (§4.4).
      const nuova = forma(az.forma);
      const testo = nuova.via
        ? `${prima} si evolve in ${nuova.nome}: via ${NOMI_VIA[nuova.via]}, fase ${nuova.fase}!`
        : `${prima} si risveglia: ${nomeAbilita(nuova.abilita!)}!`;
      registra(s, { v: "evolve", lato, carta: az.forma, da, posto: az.posto, costo, testo });
      break;
    }
    case "aiuto":
      giocaAiuto(s, lato, az.mano, az.bersaglio);
      break;
    case "ritirata": {
      const vecchia = g.attiva!;
      s.ritirataFatta = true;
      scambia(s, lato, az.panchina, `${chi(s, lato, vecchia)} torna in panchina: entra ${forma(g.panchina[az.panchina].carta).nome}.`);
      break;
    }
    case "attacca":
      risolviAttacco(s, lato, az.bersaglio);
      break;
    case "passa":
      messaggio(s, frase(s, lato, "Passi il turno.", "passa il turno."), lato);
      fineTurno(s);
      break;
    case "promuovi": {
      g.attiva = g.panchina.splice(az.panchina, 1)[0];
      registra(s, { v: "scambio", lato, panchina: az.panchina, promozione: true, testo: `${chi(s, lato, g.attiva)} entra in campo.` });
      s.daPromuovere = s.daPromuovere.filter((x) => x !== lato);
      if (!s.daPromuovere.length) {
        const dopo = s.dopoPromozione;
        s.dopoPromozione = null;
        s.fase = "turno";
        if (dopo === "fine-turno") fineTurno(s);
        else iniziaTurno(s, altro(s.diTurno));
      }
      break;
    }
    case "scarta": {
      const id = g.mano.splice(az.mano, 1)[0];
      g.scarti.push(id);
      registra(s, { v: "scarta", lato, carta: id, testo: frase(s, lato, `Scarti ${carta(id).nome}.`, `scarta ${carta(id).nome}.`) });
      const d = s.daScartare!;
      d.quante--;
      if (d.quante <= 0 || !g.mano.length) {
        s.daScartare = null;
        s.fase = "turno";
      }
      break;
    }
  }
  return s;
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Previsioni (per l'interfaccia e per l'avversario guidato dal gioco)
// ─────────────────────────────────────────────────────────────────────────────────────────────

/**
 * Il mana che `lato` ha da spendere: quello che gli resta se è il suo turno, altrimenti quello del
 * suo prossimo turno (mana massimo +1, o i 2 del primo turno di chi gioca per secondo, meno le
 * penalità già segnate, più la Luna piena o le Stelle cadenti, come in `iniziaTurno`). `menoInPiu`
 * è una penalità che l'IA sta pensando di dare (Gelo, Sabbia): si toglie insieme alle altre, prima
 * del mana degli eventi, come farebbero le regole. Togliere dopo dal numero finito sbaglierebbe a
 * mana basso, dove il conto si ferma a 0 e la Luna piena ridà comunque il suo.
 */
export function manaPrevisto(s: StatoDuello, lato: Lato, menoInPiu = 0): number {
  const g = s.giocatori[lato];
  if (s.fase === "turno" && s.diTurno === lato) return g.mana;
  // Prima del turno 2 chi gioca per secondo non ha ancora giocato: il suo prossimo è il primo.
  const base = manaDiBaseDi(s, lato, Math.min(MANA_MASSIMO, g.manaMassimo + 1), lato !== s.primo && s.turno < 2);
  return conEventi(Math.max(0, base - g.menoMana - menoInPiu), manaDegliEventi(s, g, turnoDi(s, lato)));
}

/**
 * Il danno che farebbe adesso l'attacco di `ig` (di `lato`) su `dif`: esatto, perché non c'è più
 * niente di casuale (vedi `calcolaColpo`). Fuori dal turno di `lato` si guarda il suo prossimo
 * turno (il Tramonto può essere salito, le difese avversarie possono essere scadute). Senza
 * attaccante o difensore, 0.
 */
export function dannoAtteso(
  s: StatoDuello,
  lato: Lato,
  ig: InGioco | null = s.giocatori[lato].attiva,
  dif: InGioco | null = s.giocatori[altro(lato)].attiva,
): number {
  if (!ig || !dif) return 0;
  return calcolaColpo(s, lato, ig, dif).danno;
}
