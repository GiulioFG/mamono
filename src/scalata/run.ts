import { AVVERSARI, MAESTRI } from "../avventura/avversari.ts";
import { contaCopie, LEGAMI_AIUTO_PER_RUN, LEGAMI_PER_RUN } from "../avventura/legami.ts";
import { carta, CARTE, eBase } from "../carte/carte.ts";
import { forma, FORME, RISVEGLIATE } from "../carte/forme.ts";
import { problemiMazzo } from "../carte/mazzi.ts";
import { nuovoDuello, type InGioco, type StatoDuello } from "../duello/regole.ts";
import { casuale, intero, mescola, type ConSeme } from "../motore/casuale.ts";
import { impreseDelDuello, sommaImprese, type Imprese } from "./diario.ts";
import { compagnoDelGiorno, giornoValido, semeDelGiorno } from "./giorno.ts";
import { leggiPunti, puntiDelDuello, sommaPunti } from "./maestria.ts";
import { eDuello, generaMappa, minibossDellIsola, problemaIsola, type Isola, type TipoTappa } from "./mappa.ts";
import { carteOfferibili, mazzoDelCompagno, problemaSostituzione, sostituisci } from "./mazzo.ts";
import { aggiungiStelle, modificheDi, potenziabile, stelleDelDuello } from "./modifiche.ts";
import { eNinnolo, NINNOLI, ninnolo } from "./ninnoli.ts";
import {
  BANCO_MERCANTE,
  CONCHIGLIE_SCALATA,
  DUELLI_DEL_GIORNO,
  ESERCIZI_PER_ALLENAMENTO,
  ISOLE,
  OFFERTE_PER_SCELTA,
  PERLE,
  PERLE_AZZARDO,
  PERLE_RIPIEGO,
  PREZZI_MERCANTE,
  NINNOLI_DEI_BOSS,
  QUOTA_MASSIMA,
  RIGHE_DELLE_ISOLE,
  RIGHE_PER_ISOLA,
} from "./numeri.ts";
import { modificheSfidante, ninnoliDeiBoss, ORDINE_QUOTE, regoleDellaQuota, type RegoleQuota } from "./quote.ts";
import { BOSS, incontra, MEMBRI, offerto, ordiniDellaRun, pvDellIsolaValidi, sfidante, type Ordini, type Ruolo, type Sfidante } from "./sfidanti.ts";

/**
 * Una run della Scalata (brief §8.1), senza schermo: lo stato e le funzioni che lo fanno avanzare.
 * Come il resto del motore, funzioni pure: prendono una run e ne restituiscono una nuova, e una
 * mossa che non si può fare è un errore. Tutto il caso viene dal seme della run (`Run` è un
 * `ConSeme`): stessa run, stesse scelte, stessa storia, duelli compresi, perché anche il seme di
 * ogni duello esce da lì.
 *
 * Il giro: la mappa (`scegliTappa`: a ogni passo una fra tre tappe, e chi ti aspetta in un duello
 * si vede prima, `sfidanteDellaTappa`), poi secondo la tappa un duello (`aggiornaDuello` dopo ogni
 * azione, `chiudiDuello` alla fine), il mercante (`compra`, `esciDalMercante`), una sorpresa
 * (`rispondiSorpresa`) o un allenamento (`scegliEsercizio`, dal 12/12/2026); dopo una vittoria le
 * offerte (`scegliOfferta`), e si torna alla mappa.
 * Alla prima sconfitta, o battuto il terzo boss, la run è finita: le Monetine le dà la partita
 * (`scalata/scalata.ts`).
 *
 * La Scalata del giorno (`nuovaRunDelGiorno`, brief §8.4) è una run come le altre con un'isola sola
 * e i campi del giorno: l'unica eccezione al caso della run è il seme dei duelli, che viene da un
 * dado suo (`dadoDuelli`) e cambia a ogni tentativo.
 */

/** Cambia quando il formato salvato cambia in un modo che una run vecchia non può seguire. */
export const VERSIONE_RUN = 1;

/** Una cosa fra cui scegliere dopo una vittoria (e quello che vende il mercante, perle escluse). */
export type Offerta =
  /** Una carta dell'album che non è nel mazzo: entra al posto di una che scegli. */
  | { o: "carta"; carta: string }
  /** Il potenziamento di una carta del mazzo, per questa run (`testoPotenziamento`). */
  | { o: "potenziamento"; carta: string }
  | { o: "ninnolo"; ninnolo: string }
  /**
   * Il ripiego quando non c'è più niente da offrire: album finito e tutto potenziato, e dopo
   * miniboss e boss anche tutti i ninnoli presi (dopo un duello normale non se ne offrono: E3).
   */
  | { o: "perle"; perle: number };

export interface Merce {
  offerta: Exclude<Offerta, { o: "perle" }>;
  prezzo: number;
}

/**
 * Una sorpresa (brief §8.1): una scelta a carte scoperte con un prezzo dichiarato, mai un tiro a
 * caso. Il caso sceglie QUALE sorpresa trovi entrando nella tappa; quello che succede accettandola
 * è scritto prima. Si può sempre lasciar stare.
 * - patto: prendi il ninnolo, ma il duello dopo è col miniboss (e dà il premio del miniboss). È un
 *   miniboss in più dei tre della mappa, quindi c'è solo finché i maestri bastano a non ripeterne;
 * - baratto: lasci un tuo ninnolo, comune o raro, e prendi un raro che non hai (uno per uno);
 * - azzardo: prendi delle perle, ma lo sfidante dopo ha il rinforzo di un'isola in più.
 */
export type Sorpresa =
  | { s: "patto"; ninnolo: string }
  | { s: "baratto"; lasci: string; prendi: string }
  | { s: "azzardo"; perle: number };

/**
 * Un esercizio dell'allenamento (la tappa del 12/12/2026): quello che il mazzo guadagna senza
 * lottare. Non è un'`Offerta`: non si vende, non ha un prezzo e non porta carte nuove, e tenerlo
 * fuori lascia com'erano il mercante e i suoi controlli.
 * - stella: una stella dei veterani alla creatura `carta` del mazzo (la sua linea), come quella
 *   di un KO in duello (`DANNO_PER_STELLA`), sotto il tetto della Quota;
 * - potenziamento: quello di una carta del mazzo, come dopo un duello ma senza scegliere fra tre
 *   generi;
 * - perle: il ripiego, quando non resta né una stella da dare né una carta da potenziare.
 */
export type Esercizio =
  | { e: "stella"; carta: string }
  | { e: "potenziamento"; carta: string }
  | { e: "perle"; perle: number };

export type Fase =
  | { f: "mappa" }
  /** Il duello in corso, salvato dopo ogni azione. `pareggi`: quante volte è già stato rigiocato. */
  | { f: "duello"; sfidante: Sfidante; stato: StatoDuello; pareggi: number }
  | { f: "offerte"; offerte: Offerta[] }
  | { f: "mercante"; banco: Merce[] }
  | { f: "sorpresa"; sorpresa: Sorpresa }
  /** L'allenamento: uno degli esercizi, a carte scoperte. Dal 12/12/2026; `VERSIONE_RUN` non cambia. */
  | { f: "allenamento"; esercizi: Esercizio[] }
  /**
   * La run è finita: le Monetine che la partita darà quando la riscuote. La busta di una run
   * vinta la sceglie la partita in quel momento (`bustaDellaVittoria` in `scalata.ts`), perché
   * dipende da cosa vende la Bottega, e la run non lo sa.
   */
  | { f: "fine"; vinta: boolean; conchiglie: number };

/**
 * Dove sei sulla mappa: l'ultima tappa scelta. `riga` -1 = all'inizio dell'isola, prima della
 * prima riga; quante sono le righe dell'isola (`righe.length`: tre, o quattro nella terza isola
 * dal 12/12/2026) = il boss dell'isola.
 */
export interface Posizione {
  isola: number;
  riga: number;
  tappa: number;
}

/**
 * Una riga del diario della run: ogni duello giocato, pareggi compresi. Serve alla fine della run
 * (le Monetine si contano da qui), alla run più veloce del diario del compagno (`turni`) e alla
 * Maestria. Non cambia con la fase 6: colpo e KO del compagno stanno in `Run.imprese`.
 */
export interface Duellato {
  isola: number;
  sfidante: string;
  ruolo: Ruolo;
  esito: "vinto" | "perso" | "pareggio";
  /** I turni del duello, dei due insieme. */
  turni: number;
  perle: number;
  /** Le stelle che il duello ha dato, prima del tetto. */
  stelle: Record<string, number>;
}

export interface Run extends ConSeme {
  versione: typeof VERSIONE_RUN;
  /**
   * La Quota della run (brief §8.2, `quote.ts`), da 0 a `QUOTA_MASSIMA`, scelta all'inizio e fissa
   * fino alla fine. La Quota 0 è la Scalata della fase 5; una run salvata allora ha già 0.
   */
  quota: number;
  /**
   * L'ordine delle Quote con cui è nata la run (`ORDINE_QUOTE`, passo B della fase 6), dalla Quota
   * 1 in su. Assente alla Quota 0, dove gli ordini sono uguali, e nelle run nate col passo A, che
   * finiscono con le regole di allora (`regoleDi`).
   */
  ordineQuote?: number;
  /** Le carte della tua collezione all'inizio della run: da qui vengono le offerte di carte. */
  album: string[];
  compagno: string;
  /** La base che il Sonaglio cerca all'inizio di ogni duello: il compagno, se non scegli altro. */
  baseCercata: string;
  /** Sempre 20 carte, una copia ciascuna, almeno 4 basi, il compagno dentro. */
  mazzo: string[];
  /** Le carte del mazzo potenziate. Una carta che esce dal mazzo perde il potenziamento. */
  potenziate: string[];
  ninnoli: string[];
  /** Le stelle dei veterani, per carta (la linea): restano anche se la carta esce e poi torna. */
  stelle: Record<string, number>;
  perle: number;
  isole: Isola[];
  ordini: Ordini;
  /**
   * Quanti miniboss e quanti membri hai già incontrato: sono i primi delle file di `ordini`, che
   * si muovono a ogni duello (`incontra` in `sfidanti.ts`).
   */
  minibossIncontrati: number;
  membriIncontrati: number;
  dove: Posizione;
  /**
   * Dal 12/12/2026: le tappe scelte nell'isola in cui sei, una per riga, fino a `dove` (il boss
   * compreso, quando ci sei). Serve solo allo schermo, per segnare la strada fatta: con tutte le
   * tappe collegate non si capisce più da `dove`. Assente all'inizio della run e in una run
   * salvata prima, finché non cambia isola.
   */
  percorso?: number[];
  /** Il patto della sorpresa: il prossimo duello normale è col miniboss. */
  patto?: true;
  /** L'azzardo della sorpresa: il prossimo sfidante ha il rinforzo di un'isola in più. */
  azzardo?: true;
  /**
   * Dalla Quota 4 (dalla 7 per una run nata col passo A): i ninnoli del boss di ogni isola, decisi
   * all'inizio (`ninnoliDeiBoss` in `quote.ts`). Assente sotto, come in ogni run della fase 5.
   */
  ninnoliDeiBoss?: string[][];
  fase: Fase;
  diario: Duellato[];
  /**
   * Dalla fase 6: il colpo più forte e i KO del compagno nei duelli chiusi fin qui, letti dal
   * registro di ognuno (`impreseDelDuello`), per il diario del compagno (`diario.ts`). Assente
   * prima del primo duello chiuso, e in una run salvata nella fase 5: vale niente colpi e niente KO.
   */
  imprese?: Imprese;
  /**
   * Dalla fase 6: i punti di Maestria dei duelli chiusi fin qui, per base (`puntiDelDuello`), che
   * la partita somma quando riscuote la run. Assente prima del primo duello chiuso e nelle run
   * salvate nella fase 5: quei duelli non danno punti, perché non si sa più con che mazzo erano.
   */
  puntiMaestria?: Record<string, number>;
  /**
   * Dal 14/12/2026: i Legami portati in questa run (`avventura/legami.ts`), al più
   * `LEGAMI_PER_RUN` di creature col livello che avevano all'inizio (un Legame stretto a metà run
   * vale dalla prossima) e `LEGAMI_AIUTO_PER_RUN` di aiuti, sempre a 1: l'aiuto parte col suo +.
   * Assente senza Legami, nelle run di prima e in quella del giorno (uguale per tutti).
   */
  legami?: Record<string, 1 | 2>;
  /**
   * La Scalata del giorno (brief §8.4, `giorno.ts`): il giorno della run, «AAAA-MM-GG». Assente in
   * una run normale, e allora sono assenti anche i tre campi qui sotto. Una run del giorno ha
   * un'isola sola e la Quota 0, non dà Monetine per i duelli (`finisci`) e la partita la tiene
   * in un posto suo (`Partita.scalataDelGiorno`), non in `Partita.scalata`.
   */
  giorno?: string;
  /** Quale tentativo del giorno è, da 1: la Maestria conta solo il primo (brief §8.3). */
  tentativo?: number;
  /** Il compagno del giorno non è nella tua collezione: il gioco te lo presta, e non prende punti. */
  prestato?: true;
  /**
   * Il caso dei duelli della run del giorno: il seme di ogni duello esce da qui e non dal seme
   * della run. Così mappa, sfidanti e ricompense restano quelli della data a ogni tentativo, e i
   * mescolamenti dei duelli no (il brief): il seme di partenza lo dà il dado della partita.
   */
  dadoDuelli?: ConSeme;
}

/**
 * Una copia profonda: ogni mossa lavora su questa e lascia com'era la run che riceve, così chi la
 * tiene (la partita salvata, i test che confrontano prima e dopo) non la vede cambiare sotto mano.
 */
function copia(r: Run): Run {
  return structuredClone(r);
}

/**
 * Una run nuova col compagno `compagno` (una base di `album`), dal seme `seme`, alla Quota `quota`
 * (0 se non si dice: la Scalata della fase 5). Il caso della run fa nell'ordine: il mazzo del
 * compagno, la mappa, l'ordine di boss, miniboss e membri e, dalla Quota 4, i ninnoli dei boss.
 * Alla Quota 0 è la run di prima, dallo stesso seme. Dalla Quota 4 i ninnoli dei boss consumano il
 * caso e alla 10 cambia la mappa: lo stesso seme dà la stessa mappa e gli stessi ordini della
 * Quota 0 fino alla 9, ma il caso che viene dopo (duelli, offerte, sorprese) solo fino alla 3.
 * Lancia per una Quota che non c'è (`regoleDellaQuota`).
 */
/**
 * La carta `id` ha già il suo + in questa run: comprato (`potenziate`) o, per un aiuto, portato col
 * Legame. Offerte, mercante ed esercizi non la ripropongono: due + sulla stessa carta non esistono.
 */
export function giaPiu(r: Pick<Run, "potenziate" | "legami">, id: string): boolean {
  return r.potenziate.includes(id) || (carta(id).genere === "aiuto" && (r.legami?.[id] ?? 0) > 0);
}

export function nuovaRun(album: readonly string[], compagno: string, seme: number, quota = 0, legami: Readonly<Record<string, 1 | 2>> = {}): Run {
  const regole = regoleDellaQuota(quota);
  const caso: ConSeme = { seme };
  const mazzo = mazzoDelCompagno(album, compagno, caso);
  const isole = generaMappa(caso, { minibossPerIsola: regole.minibossPerIsola });
  const ordini = ordiniDellaRun(caso, ISOLE);
  const deiBoss = ninnoliDeiBoss(caso, regole, ISOLE);
  return {
    versione: VERSIONE_RUN,
    seme: caso.seme,
    quota,
    ...(quota ? { ordineQuote: ORDINE_QUOTE } : {}),
    album: [...album],
    compagno,
    baseCercata: compagno,
    mazzo,
    potenziate: [],
    ninnoli: [],
    stelle: {},
    perle: 0,
    isole,
    ordini,
    minibossIncontrati: 0,
    membriIncontrati: 0,
    dove: { isola: 0, riga: -1, tappa: 0 },
    ...(deiBoss ? { ninnoliDeiBoss: deiBoss } : {}),
    ...(Object.keys(legami).length ? { legami: { ...legami } } : {}),
    fase: { f: "mappa" },
    diario: [],
  };
}

/**
 * La run della Scalata del giorno `giorno` (brief §8.4), al tentativo `tentativo`, per chi ha le
 * carte di `collezione`. Dalla data vengono il compagno (`compagnoDelGiorno`, lo stesso per tutti),
 * la mappa (un'isola sola, la prima) e l'ordine degli sfidanti, dal seme della data; le ricompense
 * escono poi dallo stesso caso, quindi due tentativi con le stesse scelte vedono le stesse offerte.
 * Il mazzo dipende anche dalla collezione: viene da un seme suo della data, così non sposta il caso
 * della run, ed è lo stesso a ogni tentativo finché la collezione non cambia. `semeDuelli` è il
 * caso dei duelli (`dadoDuelli`), diverso a ogni tentativo. Se il compagno non è nella collezione
 * entra nell'album in prestito (`prestato`). Lancia per un giorno scritto male.
 */
export function nuovaRunDelGiorno(collezione: readonly string[], giorno: string, tentativo: number, semeDuelli: number): Run {
  if (!giornoValido(giorno)) throw new Error(`«${giorno}» non è un giorno (AAAA-MM-GG).`);
  const compagno = compagnoDelGiorno(giorno);
  const prestato = !collezione.includes(compagno);
  const album = prestato ? [...collezione, compagno] : [...collezione];
  const caso: ConSeme = { seme: semeDelGiorno(giorno, "run") };
  const mazzo = mazzoDelCompagno(album, compagno, { seme: semeDelGiorno(giorno, "mazzo") });
  const isole = generaMappa(caso, { isole: 1, duelli: DUELLI_DEL_GIORNO });
  const ordini = ordiniDellaRun(caso, 1);
  return {
    versione: VERSIONE_RUN,
    seme: caso.seme,
    quota: 0,
    album,
    compagno,
    baseCercata: compagno,
    mazzo,
    potenziate: [],
    ninnoli: [],
    stelle: {},
    perle: 0,
    isole,
    ordini,
    minibossIncontrati: 0,
    membriIncontrati: 0,
    dove: { isola: 0, riga: -1, tappa: 0 },
    fase: { f: "mappa" },
    diario: [],
    giorno,
    tentativo,
    ...(prestato ? { prestato: true as const } : {}),
    dadoDuelli: { seme: semeDuelli },
  };
}

/**
 * La fase della run, se è `f`, col suo tipo; se no lancia, con la fase vera nel messaggio. Ogni
 * mossa comincia da qui: una mossa fuori posto (comprare in un duello, scegliere una tappa a run
 * finita) è un errore di chi chiama, non uno stato da correggere.
 */
function controllaFase<F extends Fase["f"]>(r: Run, f: F): Extract<Fase, { f: F }> {
  if (r.fase.f !== f) throw new Error(`La run non è in fase «${f}» ma «${r.fase.f}».`);
  return r.fase as Extract<Fase, { f: F }>;
}

// ── La mappa ───────────────────────────────────────────────────────────────────────────────────

/** La riga del boss dell'isola `isola`: quella dopo l'ultima delle sue righe. */
export function rigaDelBoss(r: Pick<Run, "isole">, isola: number): number {
  return r.isole[isola].righe.length;
}

/**
 * Le tappe che la mappa ti mette davanti, senza guardare se hai un prezzo da pagare: l'isola, la
 * riga e gli indici. La riga `rigaDelBoss` è il boss (una tappa sola, indice 0). Dopo il boss si
 * passa all'isola dopo. In una mappa nata dal 12/12/2026 sono tutte e tre quelle della riga; in
 * una di prima quelle a cui porta la tappa dove sei (`verso`).
 */
function tappeDavanti(r: Run): { isola: number; riga: number; tappe: number[] } {
  const { isola, riga, tappa } = r.dove;
  const tutte = (i: number) => r.isole[i].righe[0].map((_, k) => k);
  const boss = rigaDelBoss(r, isola);
  if (riga === boss) return { isola: isola + 1, riga: 0, tappe: isola + 1 < r.isole.length ? tutte(isola + 1) : [] };
  if (riga === -1) return { isola, riga: 0, tappe: tutte(isola) };
  if (riga === boss - 1) return { isola, riga: boss, tappe: [0] };
  return { isola, riga: riga + 1, tappe: [...r.isole[isola].righe[riga][tappa].verso] };
}

/**
 * Il prezzo della sorpresa che aspetta il prossimo duello, se c'è: lo schermo lo scrive sulla
 * mappa, accanto alle tappe che per questo sono chiuse (`tappeChiuse`).
 */
export function prezzoDaPagare(r: Pick<Run, "patto" | "azzardo">): "patto" | "azzardo" | null {
  return r.patto ? "patto" : r.azzardo ? "azzardo" : null;
}

/**
 * Dove si può andare adesso: le tappe che hai davanti (`tappeDavanti`), tutte.
 *
 * Tranne che con un prezzo da pagare (`patto`, `azzardo`: la sorpresa accettata alla tappa di
 * prima): allora restano solo le tappe dove il prezzo cade, i duelli normali per il patto e ogni
 * duello per l'azzardo. Da quando nella riga dei duelli c'è un allenamento (12/12/2026), senza
 * questo il prezzo si scanserebbe: il ninnolo del patto e le perle dell'azzardo sarebbero gratis.
 * Se la riga non ha un duello così (non succede in una mappa valida, `problemaIsola`; il boss lo
 * prende comunque `prossimoSfidante`) non si chiude niente, per non fermare la run. In una mappa
 * di prima, dove dopo una sorpresa c'erano solo duelli, non cambia niente.
 */
export function prossimeTappe(r: Run): { isola: number; riga: number; tappe: number[] } {
  const davanti = tappeDavanti(r);
  const prezzo = prezzoDaPagare(r);
  if (!prezzo || davanti.isola >= r.isole.length || davanti.riga === rigaDelBoss(r, davanti.isola)) return davanti;
  const paga = (t: TipoTappa) => (prezzo === "patto" ? t === "duello" : eDuello(t));
  const duelli = davanti.tappe.filter((k) => paga(r.isole[davanti.isola].righe[davanti.riga][k].tipo));
  return duelli.length ? { ...davanti, tappe: duelli } : davanti;
}

/**
 * Le tappe che avresti davanti e che il prezzo di una sorpresa tiene chiuse (`prossimeTappe`):
 * vuoto se non c'è un prezzo, o fuori dalla mappa.
 */
export function tappeChiuse(r: Run): number[] {
  if (r.fase.f !== "mappa") return [];
  const aperte = prossimeTappe(r).tappe;
  return tappeDavanti(r).tappe.filter((k) => !aperte.includes(k));
}

/** Il tipo della tappa `k` fra le prossime: quello della mappa, o «boss». */
export function tipoDellaTappa(r: Run, riga: number, isola: number, k: number): TipoTappa | "boss" {
  return riga === rigaDelBoss(r, isola) ? "boss" : r.isole[isola].righe[riga][k].tipo;
}

/**
 * Il ruolo di chi aspetta alla tappa, o null se non è un duello (mercante, sorpresa, allenamento). Col patto
 * un duello normale è col miniboss: tutte le tappe «duello» della riga diventano del maestro,
 * perché il patto vale per il prossimo duello normale, qualunque tu scelga.
 */
function ruoloDellaTappa(r: Run, isola: number, riga: number, k: number): Ruolo | null {
  const tipo = tipoDellaTappa(r, riga, isola, k);
  if (tipo === "boss" || tipo === "miniboss") return tipo;
  return tipo === "duello" ? (r.patto ? "miniboss" : "membro") : null;
}

/**
 * Il posto della tappa `k` fra quelle della sua riga con lo stesso ruolo `ruolo` (membri o
 * maestri), e quante sono: è quello che serve alle file degli sfidanti (`offerto`, `incontra`).
 * In una riga di sosta le due tappe di duello sono la prima e la seconda offerta dei membri, anche
 * se in mezzo c'è il mercante.
 */
function postoFraLeOfferte(r: Run, isola: number, riga: number, k: number, ruolo: Ruolo): { quante: number; posto: number } {
  const stesse = r.isole[isola].righe[riga].map((_, j) => j).filter((j) => ruoloDellaTappa(r, isola, riga, j) === ruolo);
  return { quante: stesse.length, posto: stesse.indexOf(k) };
}

/**
 * Chi ti aspetta alla tappa `k` della riga `riga` dell'isola `isola`, se è un duello e se è la
 * riga che hai davanti sulla mappa (`prossimeTappe`): l'id dell'avventura e il ruolo. Null per il
 * mercante e la sorpresa, per ogni altra riga (chi ci sarà dipende da chi incontri prima) e fuori
 * dalla mappa. Ogni tappa della riga ha il suo: tre membri diversi nella riga dei duelli, tre
 * maestri diversi in quella del miniboss (`offerto`); il boss è quello dell'isola. È lo stesso
 * che `scegliTappa` ti mette davanti: lo schermo lo mostra prima della scelta.
 */
export function sfidanteDellaTappa(r: Run, isola: number, riga: number, k: number): { id: string; ruolo: Ruolo } | null {
  if (r.fase.f !== "mappa") return null;
  const dopo = prossimeTappe(r);
  if (dopo.isola !== isola || dopo.riga !== riga || isola >= r.isole.length) return null;
  const boss = riga === rigaDelBoss(r, isola);
  if (!Number.isInteger(k) || k < 0 || k >= (boss ? 1 : r.isole[isola].righe[riga].length)) return null;
  const ruolo = ruoloDellaTappa(r, isola, riga, k);
  if (!ruolo) return null;
  if (ruolo === "boss") return { id: r.ordini.boss[isola], ruolo };
  const { posto } = postoFraLeOfferte(r, isola, riga, k, ruolo);
  const id = ruolo === "miniboss" ? offerto(r.ordini.miniboss, r.minibossIncontrati, posto) : offerto(r.ordini.membri, r.membriIncontrati, posto);
  return { id, ruolo };
}

/**
 * Vai alla tappa `k` (un indice di `prossimeTappe`): un duello comincia, con lo sfidante di quella
 * tappa (`sfidanteDellaTappa`), o il mercante, o una sorpresa, o un allenamento.
 */
export function scegliTappa(r0: Run, k: number): Run {
  controllaFase(r0, "mappa");
  const dopo = prossimeTappe(r0);
  if (!dopo.tappe.includes(k)) throw new Error(`La tappa ${k} non si raggiunge da qui.`);
  const r = copia(r0);
  r.dove = { isola: dopo.isola, riga: dopo.riga, tappa: k };
  // La strada fatta nell'isola, per lo schermo. Se manca un pezzo (una run salvata prima a metà
  // isola) non si inventa: si ricomincia a segnarla dall'isola dopo.
  if (dopo.riga === 0) r.percorso = [k];
  else if (r.percorso?.length === dopo.riga) r.percorso.push(k);
  else delete r.percorso;
  const tipo = tipoDellaTappa(r, dopo.riga, dopo.isola, k);
  switch (tipo) {
    case "boss":
      return avviaDuello(r, "boss");
    case "miniboss":
      return avviaDuello(r, "miniboss", postoFraLeOfferte(r, dopo.isola, dopo.riga, k, "miniboss"));
    case "duello": {
      // Il patto: questo duello normale diventa quello col miniboss. Il posto fra le offerte si
      // legge prima di consumarlo: col patto le tappe «duello» della riga sono dei maestri.
      const ruolo: Ruolo = r.patto ? "miniboss" : "membro";
      const offerta = postoFraLeOfferte(r, dopo.isola, dopo.riga, k, ruolo);
      delete r.patto;
      return avviaDuello(r, ruolo, offerta);
    }
    case "mercante":
      r.fase = { f: "mercante", banco: bancoDelMercante(r) };
      return r;
    case "sorpresa":
      r.fase = { f: "sorpresa", sorpresa: sorpresaACaso(r) };
      return r;
    case "allenamento":
      r.fase = { f: "allenamento", esercizi: eserciziACaso(r) };
      return r;
  }
}

// ── I duelli ───────────────────────────────────────────────────────────────────────────────────

/**
 * Lo sfidante del prossimo duello col ruolo `ruolo`, col rinforzo dell'isola (più uno con
 * l'azzardo, che si consuma qui). Maestri e membri vengono dalle file della run: `offerta` dice
 * quante tappe della riga li offrivano e quale hai scelto, e la fila si muove di conseguenza
 * (`incontra`: lo scelto fra gli incontrati, gli altri offerti in fondo). Senza `offerta` è il
 * primo della fila, come fino all'11/12/2026. Il miniboss oltre il sesto torna col mazzo diverso,
 * che sceglie il caso della run. Poi la Quota: dalla 4 il boss coi suoi ninnoli.
 * Il livello è quello dell'avventura a ogni Quota: il livello 3 per tutti dalla Quota 6 era del
 * passo A, e il passo B l'ha tolto (brief §17); resta per le run nate allora (`regoleDi`).
 */
function prossimoSfidante(r: Run, ruolo: Ruolo, offerta = { quante: 1, posto: 0 }): Sfidante {
  const gradino = r.dove.isola + (r.azzardo ? 1 : 0);
  delete r.azzardo;
  let sf: Sfidante;
  if (ruolo === "boss") {
    sf = sfidante(r.ordini.boss[r.dove.isola], "boss", gradino);
    const suoi = r.ninnoliDeiBoss?.[r.dove.isola];
    if (suoi?.length) sf.ninnoli = [...suoi];
  } else if (ruolo === "miniboss") {
    const n = r.minibossIncontrati++;
    const quanti = r.ordini.miniboss.length;
    r.ordini.miniboss = incontra(r.ordini.miniboss, n, offerta.quante, offerta.posto);
    sf = sfidante(r.ordini.miniboss[n % quanti], "miniboss", gradino, n >= quanti ? r : undefined);
  } else {
    const n = r.membriIncontrati++;
    r.ordini.membri = incontra(r.ordini.membri, n, offerta.quante, offerta.posto);
    sf = sfidante(r.ordini.membri[n % r.ordini.membri.length], "membro", gradino);
  }
  const livello = regoleDi(r).livelloSfidanti;
  if (livello) sf.livello = livello;
  return sf;
}

/**
 * Le regole della Quota di `r`, nell'ordine con cui è nata: quello di adesso, o quello del passo A
 * per una run nata allora, che non ha `ordineQuote` (alla Quota 0 sono gli stessi).
 */
function regoleDi(r: Pick<Run, "quota" | "ordineQuote">): RegoleQuota {
  return regoleDellaQuota(r.quota, r.ordineQuote ?? 1);
}

/**
 * Il duello con `sf`: il tuo mazzo con le tue modifiche, il suo con quelle della Quota e della sua
 * isola (`modificheSfidante`: alla Quota 0 vuote, come nella fase 5, tranne i PV dell'isola di
 * miniboss e boss, `PV_PER_ISOLA`, in meno sulla prima e in più dopo). Il seme esce dal caso della
 * run, o da quello dei duelli nella Scalata del giorno (`dadoDuelli`). La preparazione la fanno,
 * come nell'avventura, chi gioca e l'IA dello sfidante (`preparaIA` al suo livello).
 */
function duelloCon(r: Run, sf: Sfidante): StatoDuello {
  return nuovoDuello({
    seme: Math.floor(casuale(r.dadoDuelli ?? r) * 2 ** 31),
    mazzi: [[...r.mazzo], [...sf.mazzo]],
    nomi: ["Tu", sf.nome],
    modifiche: [modificheDi(r), modificheSfidante(sf, regoleDi(r))],
  });
}

/**
 * Comincia il duello con lo sfidante del ruolo `ruolo` della tappa scelta (`offerta`: quale fra
 * quante, `postoFraLeOfferte`; il boss non ne ha). Lavora su `r` (già una copia, la fa
 * `scegliTappa`): prende lo sfidante dagli ordini, consuma l'azzardo, e fa avanzare il caso della
 * run col seme del duello.
 */
function avviaDuello(r: Run, ruolo: Ruolo, offerta?: { quante: number; posto: number }): Run {
  const sf = prossimoSfidante(r, ruolo, offerta);
  r.fase = { f: "duello", sfidante: sf, stato: duelloCon(r, sf), pareggi: 0 };
  return r;
}

/** Il duello in corso, o null se la run non è in un duello. */
export function duelloInCorso(r: Run): StatoDuello | null {
  return r.fase.f === "duello" ? r.fase.stato : null;
}

/**
 * Salva lo stato del duello dopo un'azione (brief §8.1: «il duello in corso si salva con la run
 * dopo ogni azione»): riaprendo, si riparte da qui. Lo stato è quello che restituiscono le regole.
 */
export function aggiornaDuello(r0: Run, stato: StatoDuello): Run {
  controllaFase(r0, "duello");
  const r = copia(r0);
  (r.fase as Extract<Fase, { f: "duello" }>).stato = structuredClone(stato);
  return r;
}

/**
 * Il duello in corso è finito: la run va avanti.
 * - Vinto: le perle, le stelle dei veterani (dal registro), poi le offerte; battuto il terzo boss,
 *   la run è vinta.
 * - Perso: la run è finita.
 * - Pari: si rigioca con lo stesso sfidante e un seme nuovo, senza perle né stelle (brief §8.1: un
 *   duello non si rigioca da capo, un pareggio sì). Il diario lo ricorda.
 * In tutti e tre i casi colpo e KO del compagno vanno nelle imprese della run (il diario del
 * compagno conta anche i duelli persi), e i punti di Maestria del duello nella run. Nella Scalata
 * del giorno i punti li dà solo il primo tentativo, e al compagno solo se non è in prestito (brief
 * §8.3); l'ultimo boss è quello della sua isola sola.
 */
export function chiudiDuello(r0: Run): Run {
  const fase = controllaFase(r0, "duello");
  if (fase.stato.fase !== "fine" || fase.stato.vincitore === null) throw new Error("Il duello non è finito.");
  const r = copia(r0);
  const { sfidante: sf, stato } = fase;
  const esito = stato.vincitore === "pareggio" ? "pareggio" : stato.vincitore === 0 ? "vinto" : "perso";
  const perle = esito === "vinto" ? PERLE[sf.ruolo === "membro" ? "duello" : sf.ruolo] : 0;
  const stelle = esito === "vinto" ? stelleDelDuello(stato.registro, 0) : {};
  r.diario.push({ isola: r.dove.isola, sfidante: sf.id, ruolo: sf.ruolo, esito, turni: stato.turno, perle, stelle });
  r.imprese = sommaImprese(r.imprese, impreseDelDuello(stato.registro, r.compagno));
  if (r.giorno === undefined || r.tentativo === 1) {
    const punti = puntiDelDuello(esito, r.compagno, r.mazzo);
    if (r.prestato) delete punti[r.compagno];
    r.puntiMaestria = sommaPunti(r.puntiMaestria, punti);
  }
  if (esito === "pareggio") {
    r.fase = { f: "duello", sfidante: sf, stato: duelloCon(r, sf), pareggi: fase.pareggi + 1 };
    return r;
  }
  if (esito === "perso") return finisci(r, false);
  r.perle += perle;
  r.stelle = aggiungiStelle(r.stelle, stelle, regoleDi(r).stelleMassime);
  if (sf.ruolo === "boss" && r.dove.isola === r.isole.length - 1) return finisci(r, true);
  r.fase = { f: "offerte", offerte: offerteDopo(r, sf.ruolo) };
  return r;
}

/** Le Monetine della run (`CONCHIGLIE_SCALATA`), contate dal diario: duelli vinti e boss battuti. */
export function conchiglieDellaRun(diario: readonly Duellato[], vinta: boolean): number {
  const vinti = diario.filter((d) => d.esito === "vinto");
  const boss = vinti.filter((d) => d.ruolo === "boss").length;
  return vinti.length * CONCHIGLIE_SCALATA.perDuello + boss * CONCHIGLIE_SCALATA.perBoss + (vinta ? CONCHIGLIE_SCALATA.vittoria : 0);
}

/**
 * La run è finita: vinta battendo il terzo boss, persa alla prima sconfitta. Le Monetine si
 * contano adesso dal diario (`conchiglieDellaRun`), ma le dà la partita quando la riscuote
 * (`riscuotiScalata`). La Scalata del giorno non ne dà: il suo premio è quello della prima
 * vittoria del giorno (`CONCHIGLIE_GIORNO`). Lavora su `r`, che è già una copia.
 */
function finisci(r: Run, vinta: boolean): Run {
  r.fase = { f: "fine", vinta, conchiglie: r.giorno === undefined ? conchiglieDellaRun(r.diario, vinta) : 0 };
  return r;
}

// ── Le offerte ─────────────────────────────────────────────────────────────────────────────────

type Genere = "carta" | "potenziamento" | "ninnolo";

/** Una chiave per riconoscere la stessa offerta due volte nella stessa scelta. */
function chiave(o: Offerta): string {
  return o.o === "perle" ? "perle" : `${o.o}:${o.o === "ninnolo" ? o.ninnolo : o.carta}`;
}

/** Le carte «migliori» del miniboss: non comuni e rare, cioè gli aiuti forti e le leggendarie. */
function migliore(id: string): boolean {
  return carta(id).rarita !== "comune";
}

/**
 * Un'offerta del genere `g` che non sia già in `gia`, scelta col caso della run. Se il genere
 * non ha più niente (l'album è finito, tutto il mazzo è potenziato, i ninnoli li hai tutti) si
 * ripiega su un altro, e per ultimo sulle perle: il brief vuole che una carta che non c'è diventi
 * un potenziamento. Con `meglio` (dopo il miniboss e il boss) carte non comuni o rare e ninnoli
 * rari, se ce ne sono; se no quelli normali. Dopo un duello normale `meglio` è falso e il ripiego
 * salta i ninnoli: carta, potenziamento, poi le perle (decisione E3, brief §16). Quindi un ninnolo
 * si offre solo con `meglio`, e il ramo dei ninnoli comuni dopo un duello normale non c'è più
 * (revisione del passo B, B1).
 */
function offerta(r: Run, g: Genere, meglio: boolean, gia: Set<string>): Offerta {
  const ordine: Genere[] = g === "carta" ? ["carta", "potenziamento", "ninnolo"] : g === "potenziamento" ? ["potenziamento", "carta", "ninnolo"] : ["ninnolo", "potenziamento", "carta"];
  for (const genere of meglio ? ordine : ordine.filter((x) => x !== "ninnolo")) {
    let possibili: Offerta[];
    if (genere === "carta") {
      const carte = carteOfferibili(r.album, r.mazzo);
      const buone = meglio ? carte.filter(migliore) : [];
      possibili = (buone.length ? buone : carte).map((id) => ({ o: "carta", carta: id }));
    } else if (genere === "potenziamento") {
      possibili = r.mazzo.filter((id) => !giaPiu(r, id) && potenziabile(id)).map((id) => ({ o: "potenziamento", carta: id }));
    } else {
      const liberi = NINNOLI.filter((n) => !r.ninnoli.includes(n.id));
      const rari = liberi.filter((n) => n.rarita === "raro");
      possibili = (rari.length ? rari : liberi).map((n) => ({ o: "ninnolo", ninnolo: n.id }));
    }
    possibili = possibili.filter((o) => !gia.has(chiave(o)));
    if (possibili.length) return possibili[intero(r, possibili.length)];
  }
  return { o: "perle", perle: PERLE_RIPIEGO };
}

/**
 * Le offerte dopo una vittoria, 1 da scegliere fra `OFFERTE_PER_SCELTA` (brief §8.1):
 * - dopo un duello normale una carta, un potenziamento e la terza a caso fra le due, e nessun
 *   ninnolo: decisione E3 del 10/12/2026 (brief §16). Con un ninnolo comune a ogni duello normale
 *   il giocatore automatico arrivava alla terza isola con otto ninnoli, e la terza isola era la più
 *   facile; i ninnoli adesso vengono da miniboss, boss, mercante e sorprese. Dalla Quota 3 le
 *   offerte sono `offerteDopoDuello` (2: la carta e il potenziamento, senza la terza, che quindi
 *   non consuma il caso);
 * - dopo il miniboss carte o ninnoli migliori (carte non comuni e rare, ninnoli rari);
 * - dopo il boss tre ninnoli rari: il boss dà un ninnolo raro.
 * Mai la stessa offerta due volte nella stessa scelta: quando non resta niente da offrire, le
 * perle del ripiego compaiono una volta sola, e la scelta ha meno di tre offerte.
 */
function offerteDopo(r: Run, ruolo: Ruolo): Offerta[] {
  const dopoUnDuello = regoleDi(r).offerteDopoDuello;
  const generi: Genere[] =
    ruolo === "boss"
      ? Array.from({ length: OFFERTE_PER_SCELTA }, () => "ninnolo")
      : ruolo === "miniboss"
        ? Array.from({ length: OFFERTE_PER_SCELTA }, (_, k): Genere => (k === 0 ? "carta" : k === 1 ? "ninnolo" : casuale(r) < 0.5 ? "carta" : "ninnolo"))
        : Array.from({ length: dopoUnDuello }, (_, k): Genere => (k === 0 ? "carta" : k === 1 ? "potenziamento" : casuale(r) < 0.5 ? "carta" : "potenziamento"));
  const gia = new Set<string>();
  const offerte: Offerta[] = [];
  for (const g of generi) {
    const o = offerta(r, g, ruolo !== "membro", gia);
    if (gia.has(chiave(o))) continue;
    gia.add(chiave(o));
    offerte.push(o);
  }
  return offerte;
}

/**
 * Prende un'offerta (o una merce): una carta entra al posto di `esce` (che perde il potenziamento,
 * se l'aveva), un potenziamento si segna, un ninnolo si aggiunge, le perle si sommano. Lancia se
 * la scelta non si può fare, con la ragione.
 */
function prendi(r: Run, o: Offerta, esce?: string): void {
  switch (o.o) {
    case "carta": {
      if (esce === undefined) throw new Error("Una carta nuova prende il posto di una del mazzo: quale?");
      const problema = problemaSostituzione(r.mazzo, r.compagno, o.carta, esce);
      if (problema) throw new Error(problema);
      r.mazzo = sostituisci(r.mazzo, o.carta, esce);
      r.potenziate = r.potenziate.filter((id) => id !== esce);
      if (esce === r.baseCercata) r.baseCercata = r.compagno;
      return;
    }
    case "potenziamento":
      if (!r.mazzo.includes(o.carta)) throw new Error(`${carta(o.carta).nome} non è più nel mazzo.`);
      if (giaPiu(r, o.carta)) throw new Error(`${carta(o.carta).nome} è già potenziata.`);
      r.potenziate.push(o.carta);
      return;
    case "ninnolo":
      if (r.ninnoli.includes(o.ninnolo)) throw new Error(`Hai già ${ninnolo(o.ninnolo).nome}.`);
      r.ninnoli.push(o.ninnolo);
      return;
    case "perle":
      r.perle += o.perle;
      return;
  }
}

/** Sceglie l'offerta `k`; per una carta, `esce` è la carta del mazzo che le lascia il posto. */
export function scegliOfferta(r0: Run, k: number, esce?: string): Run {
  const fase = controllaFase(r0, "offerte");
  const o = fase.offerte[k];
  if (!o) throw new Error(`Non c'è l'offerta ${k}.`);
  const r = copia(r0);
  prendi(r, o, esce);
  r.fase = { f: "mappa" };
  return r;
}

// ── Il mercante ────────────────────────────────────────────────────────────────────────────────

/**
 * Il prezzo di una merce in perle (`PREZZI_MERCANTE`) alla Quota `quota`: dalla 5 la metà in più,
 * arrotondato per eccesso a 5 perle (`RINCARO_MERCANTE`). I prezzi di `PREZZI_MERCANTE` sono già
 * multipli di 5, quindi sotto la Quota 5 restano quelli. Il mercante è la Quota 5 in tutti e due
 * gli ordini delle Quote (`ORDINE_QUOTE`), quindi il prezzo non chiede con quale è nata la run.
 */
export function prezzo(o: Merce["offerta"], quota = 0): number {
  const pieno =
    o.o === "carta" ? PREZZI_MERCANTE.carta[carta(o.carta).rarita] : o.o === "potenziamento" ? PREZZI_MERCANTE.potenziamento : PREZZI_MERCANTE.ninnolo[ninnolo(o.ninnolo).rarita];
  return Math.ceil((pieno * regoleDellaQuota(quota).rincaro) / 5) * 5;
}

/**
 * Il banco del mercante, deciso entrando (`BANCO_MERCANTE`): carte dell'album che non sono nel
 * mazzo, potenziamenti di carte del mazzo, un ninnolo comune e uno raro che non hai. Quello che
 * non c'è (album finito, ninnoli tutti presi) manca dal banco, senza ripieghi: il mercante vende
 * quello che ha.
 */
function bancoDelMercante(r: Run): Merce[] {
  const banco: Merce[] = [];
  const metti = (o: Merce["offerta"]) => banco.push({ offerta: o, prezzo: prezzo(o, r.quota) });
  for (const id of mescola(r, carteOfferibili(r.album, r.mazzo)).slice(0, BANCO_MERCANTE.carte)) metti({ o: "carta", carta: id });
  const daPotenziare = r.mazzo.filter((id) => !giaPiu(r, id) && potenziabile(id));
  for (const id of mescola(r, daPotenziare).slice(0, BANCO_MERCANTE.potenziamenti)) metti({ o: "potenziamento", carta: id });
  const liberi = NINNOLI.filter((n) => !r.ninnoli.includes(n.id));
  for (const rarita of ["comune", "raro"] as const) {
    const di = liberi.filter((n) => n.rarita === rarita);
    if (di.length && banco.filter((m) => m.offerta.o === "ninnolo").length < BANCO_MERCANTE.ninnoli) metti({ o: "ninnolo", ninnolo: di[intero(r, di.length)].id });
  }
  return banco;
}

/**
 * La merce `o` si può ancora comprare con la run com'è adesso: una carta che non è nel mazzo, il
 * potenziamento di una carta che c'è e non è già potenziata, un ninnolo che non hai.
 */
function ancoraInVendita(r: Run, o: Merce["offerta"]): boolean {
  if (o.o === "carta") return !r.mazzo.includes(o.carta);
  if (o.o === "potenziamento") return r.mazzo.includes(o.carta) && !giaPiu(r, o.carta);
  return !r.ninnoli.includes(o.ninnolo);
}

/**
 * Compra la merce `k` del banco; per una carta, `esce` è la carta che le lascia il posto. Dopo
 * l'acquisto il banco perde anche quello che non si può più comprare (`ancoraInVendita`):
 * comprando la carta Y al posto di X, il potenziamento di X restava in vendita e comprarlo
 * lanciava un errore (revisione del passo A).
 */
export function compra(r0: Run, k: number, esce?: string): Run {
  const fase = controllaFase(r0, "mercante");
  const m = fase.banco[k];
  if (!m) throw new Error(`Il mercante non ha la merce ${k}.`);
  if (r0.perle < m.prezzo) throw new Error(`Costa ${m.prezzo} Monetine della run: ne hai ${r0.perle}.`);
  const r = copia(r0);
  prendi(r, m.offerta, esce);
  r.perle -= m.prezzo;
  const dopo = r.fase as Extract<Fase, { f: "mercante" }>;
  dopo.banco = dopo.banco.filter((x, i) => i !== k && ancoraInVendita(r, x.offerta));
  return r;
}

/** Lascia il mercante, comprato o no: il banco se ne va con lui e si torna alla mappa. */
export function esciDalMercante(r0: Run): Run {
  controllaFase(r0, "mercante");
  const r = copia(r0);
  r.fase = { f: "mappa" };
  return r;
}

// ── Le sorprese ────────────────────────────────────────────────────────────────────────────────

/**
 * Quanti miniboss la run incontrerà ancora sulla mappa da dove sei, al più: quelli delle isole dopo
 * questa e quelli di questa ancora davanti. Ogni percorso ne incontra lo stesso numero per isola
 * (`problemaIsola`: uno, due alla Quota 10), quindi il più lungo dei percorsi da qui dice quanti.
 * Fino alla fase 5 era un sì o un no per isola, perché il miniboss era uno: il conto è lo stesso.
 */
function minibossAvanti(r: Run): number {
  const { isola, riga, tappa } = r.dove;
  let dopo = 0;
  for (let i = isola + 1; i < r.isole.length; i++) dopo += minibossDellIsola(r.isole[i]).massimo;
  const righe = r.isole[isola].righe;
  if (riga === righe.length) return dopo;
  const avanti = (rr: number, k: number): number => (righe[rr][k].tipo === "miniboss" ? 1 : 0) + (rr + 1 < righe.length ? Math.max(...righe[rr][k].verso.map((j) => avanti(rr + 1, j))) : 0);
  const qui = riga === -1 ? Math.max(...righe[0].map((_, k) => avanti(0, k))) : riga + 1 < righe.length ? Math.max(...righe[riga][tappa].verso.map((j) => avanti(riga + 1, j))) : 0;
  return dopo + qui;
}

/**
 * La sorpresa della tappa, fra quelle che si possono offrire adesso: il patto se c'è un ninnolo da
 * dare (un raro, se ne restano) e se un miniboss in più non costringe a ripeterne uno (i tre della
 * mappa, quelli già fatti e il patto non superano i sei maestri); il baratto se hai almeno un
 * ninnolo, comune o raro, e resta un raro che non hai; l'azzardo sempre. Alla Quota 10 i miniboss
 * della mappa sono sei, quindi il patto non esce più: il settimo sarebbe una ripetizione (D1).
 *
 * Il baratto voleva un ninnolo comune: con E3 i comuni non arrivano più dopo i duelli normali, e
 * il baratto quasi spariva (revisione del passo B, M1). Decisione dell'utente: si lascia un
 * ninnolo qualunque, scelto dal caso come prima, e resta uno per uno, quindi i ninnoli in mano non
 * aumentano. Il raro che si prende è uno che non hai: mai un doppione, mai quello che lasci.
 * Lasciare il Sonaglio non tocca la base cercata: è una scelta del mazzo (`scegliBaseCercata`),
 * che torna a valere se il Sonaglio torna.
 */
function sorpresaACaso(r: Run): Sorpresa {
  const liberi = NINNOLI.filter((n) => !r.ninnoli.includes(n.id));
  const rari = liberi.filter((n) => n.rarita === "raro");
  const miei = r.ninnoli;
  const possibili: Array<() => Sorpresa> = [() => ({ s: "azzardo", perle: PERLE_AZZARDO })];
  const minibossDellaRun = r.minibossIncontrati + minibossAvanti(r) + (r.patto ? 1 : 0);
  if (liberi.length && minibossDellaRun < r.ordini.miniboss.length) {
    possibili.push(() => {
      const da = rari.length ? rari : liberi;
      return { s: "patto", ninnolo: da[intero(r, da.length)].id };
    });
  }
  if (miei.length && rari.length) {
    possibili.push(() => ({ s: "baratto", lasci: miei[intero(r, miei.length)], prendi: rari[intero(r, rari.length)].id }));
  }
  return possibili[intero(r, possibili.length)]();
}

/** Accetta la sorpresa (e il suo prezzo) o la lascia stare; poi si torna alla mappa. */
export function rispondiSorpresa(r0: Run, accetta: boolean): Run {
  const { sorpresa: so } = controllaFase(r0, "sorpresa");
  const r = copia(r0);
  if (accetta) {
    if (so.s === "patto") {
      r.ninnoli.push(so.ninnolo);
      r.patto = true;
    } else if (so.s === "baratto") {
      r.ninnoli = r.ninnoli.map((id) => (id === so.lasci ? so.prendi : id));
    } else {
      r.perle += so.perle;
      r.azzardo = true;
    }
  }
  r.fase = { f: "mappa" };
  return r;
}

// ── L'allenamento ──────────────────────────────────────────────────────────────────────────────

/** La creatura `id` del mazzo può ancora prendere una stella? Le stelle sono della linea. */
function sottoIlTetto(r: Run, id: string): boolean {
  return (r.stelle[forma(id).linea] ?? 0) < regoleDi(r).stelleMassime;
}

/**
 * Gli esercizi dell'allenamento, `ESERCIZI_PER_ALLENAMENTO` da cui sceglierne uno (richiesta
 * dell'utente del 12/12/2026: un elemento oltre a duelli e miniboss). Fatto coi mattoni che la run
 * ha già, le stelle dei veterani e i potenziamenti, così non c'è una regola nuova da imparare:
 * - una stella al compagno, se è sotto il tetto: è la creatura che non esce mai dal mazzo;
 * - una stella a un'altra creatura del mazzo sotto il tetto, scelta dal caso;
 * - il potenziamento di una carta del mazzo che non l'ha ancora, scelta dal caso.
 * Se una delle tre non si può (il compagno ha già tutte le stelle, tutto è potenziato) il posto lo
 * prende un'altra stella o un altro potenziamento, mai due volte lo stesso. Quando non resta
 * niente, le perle del ripiego, come nelle offerte.
 *
 * Vale meno di un duello vinto, ed è voluto: un duello dà perle, i punti di Maestria, le stelle
 * dei KO e una scelta fra tre offerte di generi diversi; qui c'è una cosa sola. In cambio non si
 * può perdere la run.
 */
function eserciziACaso(r: Run): Esercizio[] {
  const creature = r.mazzo.filter((id) => carta(id).genere === "creatura" && sottoIlTetto(r, id));
  const altre = creature.filter((id) => id !== r.compagno);
  const daPotenziare = r.mazzo.filter((id) => !giaPiu(r, id) && potenziabile(id));
  const esercizi: Esercizio[] = [];
  if (creature.includes(r.compagno)) esercizi.push({ e: "stella", carta: r.compagno });
  const estrai = (da: string[]): string => da.splice(intero(r, da.length), 1)[0];
  if (altre.length) esercizi.push({ e: "stella", carta: estrai(altre) });
  if (daPotenziare.length) esercizi.push({ e: "potenziamento", carta: estrai(daPotenziare) });
  // I posti rimasti vuoti: prima un altro potenziamento, poi un'altra stella.
  while (esercizi.length < ESERCIZI_PER_ALLENAMENTO && (daPotenziare.length || altre.length)) {
    esercizi.push(daPotenziare.length ? { e: "potenziamento", carta: estrai(daPotenziare) } : { e: "stella", carta: estrai(altre) });
  }
  return esercizi.length ? esercizi : [{ e: "perle", perle: PERLE_RIPIEGO }];
}

/** Fa l'esercizio `k` dell'allenamento; poi si torna alla mappa. */
export function scegliEsercizio(r0: Run, k: number): Run {
  const fase = controllaFase(r0, "allenamento");
  const e = fase.esercizi[k];
  if (!e) throw new Error(`Non c'è l'esercizio ${k}.`);
  const r = copia(r0);
  switch (e.e) {
    case "stella":
      r.stelle = aggiungiStelle(r.stelle, { [forma(e.carta).linea]: 1 }, regoleDi(r).stelleMassime);
      break;
    case "potenziamento":
      prendi(r, { o: "potenziamento", carta: e.carta });
      break;
    case "perle":
      r.perle += e.perle;
      break;
  }
  r.fase = { f: "mappa" };
  return r;
}

// ── Altro ──────────────────────────────────────────────────────────────────────────────────────

/** La base che il Sonaglio cerca all'inizio di ogni duello: una base del mazzo. */
export function scegliBaseCercata(r0: Run, id: string): Run {
  if (!r0.mazzo.includes(id) || !eBase(id)) throw new Error(`${id} non è una base del mazzo.`);
  const r = copia(r0);
  r.baseCercata = id;
  return r;
}

// ── Il salvataggio: una run letta da fuori ─────────────────────────────────────────────────────

/**
 * Le mosse e le regole leggono ogni id con `carta(id)`, che lancia se la carta non c'è: un id
 * sconosciuto in un salvataggio non si vedrebbe al caricamento ma alla prima offerta o al primo
 * colpo, con la run ormai aperta. `Object.hasOwn` e non `id in CARTE` né `CARTE[id]`: `CARTE` è un
 * oggetto normale, e «toString» o «constructor» passerebbero tutti e due i controlli, perché
 * stanno nel suo prototipo.
 */
function sonoCarte(v: unknown): v is string[] {
  return Array.isArray(v) && v.every((id) => typeof id === "string" && Object.hasOwn(CARTE, id));
}

/**
 * Perle, contatori, prezzi e turni sono interi da 0 in su, e un salvataggio scritto a mano può
 * portare altro: «15» in una stringa, 1.5, -1, null (JSON scrive così NaN e Infinity). Non è
 * pignoleria: `minibossIncontrati` e `membriIncontrati` fanno da indice negli ordini, e con 1.5 o
 * -1 l'indice dà `undefined`, cioè uno sfidante che non esiste al duello dopo; e le perle in
 * stringa si attaccherebbero come testo invece di sommarsi.
 */
function naturale(n: unknown): n is number {
  return Number.isInteger(n) && (n as number) >= 0;
}

/**
 * Un'isola che le mosse possono percorrere: da tre righe (quelle di ogni isola fino all'11/12/2026)
 * alla più lunga di `RIGHE_DELLE_ISOLE`, tappe di un tipo noto, collegamenti che portano a tappe
 * della riga dopo (mai a vuoto prima dell'ultima riga, che porta al boss), e le regole della mappa
 * (`problemaIsola`), coi miniboss per percorso della Quota della run. Quante tappe ha una riga e
 * se sono tutte collegate non si chiede: le mappe di prima, a bivi con 2 o 3 tappe, si giocano
 * ancora.
 */
function isolaValida(x: unknown, minibossPerIsola: number): boolean {
  const righe = (x as Partial<Isola> | null)?.righe;
  if (!Array.isArray(righe) || righe.length < RIGHE_PER_ISOLA || righe.length > Math.max(...RIGHE_DELLE_ISOLE)) return false;
  if (!righe.every((riga) => Array.isArray(riga) && riga.length > 0)) return false;
  const tipi: TipoTappa[] = ["duello", "miniboss", "mercante", "sorpresa", "allenamento"];
  for (let r = 0; r < righe.length; r++) {
    const larghezzaDopo = r + 1 < righe.length ? righe[r + 1].length : 0;
    for (const t of righe[r]) {
      if (!t || !tipi.includes(t.tipo) || !Array.isArray(t.verso)) return false;
      if (larghezzaDopo === 0 ? t.verso.length !== 0 : !t.verso.length) return false;
      if (!t.verso.every((k) => Number.isInteger(k) && k >= 0 && k < larghezzaDopo)) return false;
    }
  }
  return problemaIsola(x as Isola, minibossPerIsola) === null;
}

/**
 * Gli ordini degli sfidanti: un boss diverso per ognuna delle `isole`, fra quelli possibili, e
 * tutti i maestri e i membri.
 */
function ordiniValidi(o: Partial<Ordini> | undefined, isole: number): boolean {
  if (!o || typeof o !== "object") return false;
  const tutti = (v: unknown, di: readonly string[]) =>
    Array.isArray(v) && v.length === di.length && new Set(v).size === v.length && v.every((id) => di.includes(id));
  const boss = o.boss;
  return (
    Array.isArray(boss) &&
    boss.length === isole &&
    new Set(boss).size === isole &&
    boss.every((id) => BOSS.includes(id)) &&
    tutti(o.miniboss, MAESTRI.map((a) => a.id)) &&
    tutti(o.membri, MEMBRI)
  );
}

/**
 * Un elenco di ninnoli che esistono, senza doppioni: quelli della run, quelli dei boss, quelli di
 * uno sfidante.
 */
function sonoNinnoli(v: unknown): v is string[] {
  return Array.isArray(v) && v.every(eNinnolo) && new Set(v).size === v.length;
}

/**
 * Uno sfidante salvato con la run: uno dell'avventura, con un mazzo che si può giocare e, se ne
 * ha, ninnoli che esistono (quelli del boss dalla Quota 4) e PV dell'isola che si possono giocare
 * (`pvDellIsolaValidi`: miniboss e boss, in meno sulla prima isola e in più dopo, `PV_PER_ISOLA`).
 * Uno sfidante salvato prima del passo B della fase 6 non ha PV e resta valido; uno del passo B ha
 * i 30 PV della terza isola, e resta valido anche lui.
 */
function sfidanteValido(sf: Partial<Sfidante> | undefined): boolean {
  return (
    !!sf &&
    typeof sf === "object" &&
    AVVERSARI.some((a) => a.id === sf.id) &&
    typeof sf.nome === "string" &&
    ["membro", "miniboss", "boss"].includes(sf.ruolo as string) &&
    [1, 2, 3].includes(sf.livello as number) &&
    typeof sf.piano === "string" &&
    sonoCarte(sf.mazzo) &&
    problemiMazzo(sf.mazzo).length === 0 &&
    naturale(sf.rinforzo) &&
    (sf.ninnoli === undefined || sonoNinnoli(sf.ninnoli)) &&
    (sf.pv === undefined || pvDellIsolaValidi(sf.pv))
  );
}

/**
 * I ninnoli dei boss come li dà `ninnoliDeiBoss` alla Quota della run: assenti sotto la Quota 4, e
 * dalla 4 uno per boss (due per l'ultimo dalla 7), presi da `NINNOLI_DEI_BOSS` senza ripeterne.
 */
function ninnoliDeiBossValidi(r: Run, regole: RegoleQuota): boolean {
  const v = r.ninnoliDeiBoss as unknown;
  if (!regole.ninnoliDelBoss && !regole.ninnoliDelBossFinale) return v === undefined;
  if (!Array.isArray(v) || v.length !== r.isole.length) return false;
  const quanti = (i: number) => (i === r.isole.length - 1 ? regole.ninnoliDelBossFinale : regole.ninnoliDelBoss);
  if (!v.every((suoi, i) => sonoNinnoli(suoi) && suoi.length === quanti(i) && suoi.every((id) => NINNOLI_DEI_BOSS.includes(id)))) return false;
  return sonoNinnoli(v.flat());
}

/**
 * Una creatura in campo come la scrivono le regole: un id numerico, una forma che esiste (una
 * carta creatura, una forma evoluta o una risvegliata: `forma` le cerca in quest'ordine) e i
 * numeri che il duello legge a ogni colpo. Le regole leggono `forma(ig.carta)` senza controllare,
 * quindi una forma sconosciuta in un salvataggio lancerebbe alla prima azione del duello ripreso,
 * e un oggetto vuoto al posto dell'attiva passerebbe per una creatura senza danni (revisione del
 * passo A). I campi facoltativi (corazza, scudo, i turni dei segni) restano alle regole.
 */
function inGiocoValido(ig: unknown): boolean {
  if (!ig || typeof ig !== "object") return false;
  const c = ig as Partial<InGioco>;
  const nota = typeof c.carta === "string" && (Object.hasOwn(FORME, c.carta) || Object.hasOwn(RISVEGLIATE, c.carta) || (Object.hasOwn(CARTE, c.carta) && CARTE[c.carta].genere === "creatura"));
  return (
    nota &&
    Number.isInteger(c.id) &&
    naturale(c.danni) &&
    typeof c.veleno === "boolean" &&
    [null, "addormentato", "confuso"].includes(c.stato as string | null) &&
    Number.isInteger(c.entrataAlTurno)
  );
}

/**
 * Lo stato di un duello in corso, per quello che serve a riprenderlo: la fase, il registro, il
 * seme, e due giocatori con le loro pile di carte che esistono, l'attiva (o nessuna, in
 * preparazione e dopo un KO) e la panchina fatte di creature vere (`inGiocoValido`). Il resto lo
 * scrivono le regole, che non si fidano meno di un salvataggio dell'avventura.
 */
function statoValido(s: Partial<StatoDuello> | undefined): boolean {
  if (!s || typeof s !== "object") return false;
  const pile = ["mazzo", "mano", "scarti", "premi", "coperte"] as const;
  return (
    ["preparazione", "turno", "promozione", "scarto", "fine"].includes(s.fase as string) &&
    Array.isArray(s.registro) &&
    Number.isFinite(s.seme) &&
    Number.isInteger(s.turno) &&
    Array.isArray(s.giocatori) &&
    s.giocatori.length === 2 &&
    s.giocatori.every(
      (g) =>
        !!g &&
        typeof g === "object" &&
        pile.every((k) => sonoCarte(g[k])) &&
        (g.attiva === null || inGiocoValido(g.attiva)) &&
        Array.isArray(g.panchina) &&
        g.panchina.every(inGiocoValido),
    )
  );
}

/**
 * Un'offerta (o una merce) di un genere noto, con una carta o un ninnolo che esistono; un
 * potenziamento solo di una carta che si potenzia (`potenziabile`: una run salvata prima della
 * decisione D3 poteva averne uno di un aiuto da 1 mana, che `modificheDi` non sa applicare).
 */
function offertaValida(o: Partial<Offerta> | undefined): boolean {
  if (!o || typeof o !== "object") return false;
  switch (o.o) {
    case "carta":
      return typeof o.carta === "string" && Object.hasOwn(CARTE, o.carta);
    case "potenziamento":
      return typeof o.carta === "string" && Object.hasOwn(CARTE, o.carta) && potenziabile(o.carta);
    case "ninnolo":
      return eNinnolo(o.ninnolo);
    case "perle":
      return naturale(o.perle);
    default:
      return false;
  }
}

/**
 * Una sorpresa che si può accettare: il baratto chiede un ninnolo che hai, e il ninnolo che si
 * prende (col patto o col baratto) deve essere uno che non hai. `rispondiSorpresa` non controlla:
 * accettando, il doppione finirebbe fra i ninnoli e la run non passerebbe più `runValida`, cioè la
 * mossa giusta di chi gioca darebbe una run che non si salva (revisione del passo A).
 */
function sorpresaValida(r: Run, so: Partial<Sorpresa> | undefined): boolean {
  if (!so || typeof so !== "object") return false;
  switch (so.s) {
    case "patto":
      return eNinnolo(so.ninnolo) && !r.ninnoli.includes(so.ninnolo);
    case "baratto":
      return eNinnolo(so.lasci) && eNinnolo(so.prendi) && r.ninnoli.includes(so.lasci) && !r.ninnoli.includes(so.prendi);
    case "azzardo":
      return naturale(so.perle);
    default:
      return false;
  }
}

/**
 * Un esercizio che si può fare con la run com'è: la stella a una creatura del mazzo ancora sotto
 * il tetto, il potenziamento a una carta del mazzo che non l'ha (`scegliEsercizio` lancerebbe).
 */
function esercizioValido(r: Run, e: Partial<Esercizio> | undefined): boolean {
  if (!e || typeof e !== "object") return false;
  switch (e.e) {
    case "stella":
      return typeof e.carta === "string" && r.mazzo.includes(e.carta) && carta(e.carta).genere === "creatura" && sottoIlTetto(r, e.carta);
    case "potenziamento":
      return typeof e.carta === "string" && r.mazzo.includes(e.carta) && potenziabile(e.carta) && !giaPiu(r, e.carta);
    case "perle":
      return naturale(e.perle);
    default:
      return false;
  }
}

/** Una riga del diario: un'isola della run, sfidante dell'avventura, ruolo ed esito noti, numeri interi. */
function duellatoValido(d: Partial<Duellato> | undefined, isole: number): boolean {
  return (
    !!d &&
    typeof d === "object" &&
    naturale(d.isola) &&
    d.isola < isole &&
    AVVERSARI.some((a) => a.id === d.sfidante) &&
    ["membro", "miniboss", "boss"].includes(d.ruolo as string) &&
    ["vinto", "perso", "pareggio"].includes(d.esito as string) &&
    naturale(d.turni) &&
    naturale(d.perle) &&
    !!d.stelle &&
    typeof d.stelle === "object"
  );
}

/** Il contenuto della fase: quello che la mossa dopo leggerà. */
function problemaFase(r: Run): string | null {
  const f = r.fase as Partial<Fase> & { f?: unknown };
  if (!f || typeof f !== "object") return "fase mancante";
  switch (f.f) {
    case "mappa":
      return null;
    case "duello": {
      const d = f as Partial<Extract<Fase, { f: "duello" }>>;
      return sfidanteValido(d.sfidante) && statoValido(d.stato) && naturale(d.pareggi) ? null : "duello";
    }
    // Offerte e banco: ognuna deve potersi prendere con la run com'è (`ancoraInVendita`), come le
    // fanno `offerteDopo` e `bancoDelMercante`. Senza, una carta già nel mazzo o il potenziamento
    // di una carta che non c'è passavano, e sceglierli lanciava (revisione del passo A).
    case "offerte": {
      const o = (f as Partial<Extract<Fase, { f: "offerte" }>>).offerte;
      const buone = Array.isArray(o) && o.every((x) => offertaValida(x) && (x.o === "perle" || ancoraInVendita(r, x)));
      return buone && o.length >= 1 && o.length <= OFFERTE_PER_SCELTA ? null : "offerte";
    }
    case "mercante": {
      const banco = (f as Partial<Extract<Fase, { f: "mercante" }>>).banco;
      const merci =
        Array.isArray(banco) &&
        banco.every((m) => !!m && naturale(m.prezzo) && offertaValida(m.offerta) && (m.offerta as Offerta).o !== "perle" && ancoraInVendita(r, m.offerta));
      return merci ? null : "banco";
    }
    case "sorpresa":
      return sorpresaValida(r, (f as Partial<Extract<Fase, { f: "sorpresa" }>>).sorpresa) ? null : "sorpresa";
    case "allenamento": {
      const e = (f as Partial<Extract<Fase, { f: "allenamento" }>>).esercizi;
      const buoni = Array.isArray(e) && e.every((x) => esercizioValido(r, x));
      return buoni && e.length >= 1 && e.length <= ESERCIZI_PER_ALLENAMENTO ? null : "allenamento";
    }
    case "fine": {
      const fine = f as Partial<Extract<Fase, { f: "fine" }>>;
      return typeof fine.vinta === "boolean" && naturale(fine.conchiglie) ? null : "fine";
    }
    default:
      return "fase sconosciuta";
  }
}

/**
 * I campi della Scalata del giorno: tutti assenti in una run normale; in una run del giorno un
 * giorno scritto bene, la Quota 0, un tentativo da 1 in su, il prestito segnato con `true` e il
 * caso dei duelli. Che il compagno sia quello del giorno non si guarda, come il resto della storia.
 */
function problemaDelGiorno(r: Run): string | null {
  if (r.giorno === undefined) {
    return r.tentativo === undefined && r.prestato === undefined && r.dadoDuelli === undefined ? null : "giorno";
  }
  if (!giornoValido(r.giorno) || r.quota !== 0) return "giorno";
  if (!naturale(r.tentativo) || r.tentativo < 1 || (r.prestato !== undefined && r.prestato !== true)) return "giorno";
  const dado = r.dadoDuelli as Partial<ConSeme> | undefined;
  return dado && typeof dado === "object" && Number.isFinite(dado.seme) ? null : "giorno";
}

/**
 * Perché una run letta da fuori (il salvataggio) non si può usare, o null se si può. Fino alla
 * revisione del passo A si guardava solo la forma esterna: una run con la fase delle offerte senza
 * l'elenco, la posizione vuota, isole vuote o un mazzo con 3 basi passava, la prima mossa lanciava
 * un errore, e la run restava «in corso» per sempre, con la Scalata bloccata. Adesso si guarda
 * tutto quello che le mosse leggono: il mazzo con le regole dell'editor, il compagno e la base
 * cercata dentro il mazzo, i potenziamenti su carte del mazzo, le isole con `problemaIsola`, gli
 * ordini contro gli sfidanti veri, la posizione dentro la mappa, e il contenuto della fase. Non si
 * controlla la storia (che le perle tornino coi duelli del diario): una run coerente si gioca.
 */
function problemaRun(x: unknown): string | null {
  if (!x || typeof x !== "object") return "non è una run";
  const r = x as Run;
  if (r.versione !== VERSIONE_RUN) return "versione";
  if (!Number.isFinite(r.seme) || !naturale(r.perle)) return "numeri";
  if (!naturale(r.quota) || r.quota > QUOTA_MASSIMA) return "quota";
  if (r.ordineQuote !== undefined && (r.ordineQuote !== ORDINE_QUOTE || !r.quota)) return "quota";
  const regole = regoleDi(r);
  if (!sonoCarte(r.album) || !sonoCarte(r.mazzo) || problemiMazzo(r.mazzo).length) return "mazzo";
  if (typeof r.compagno !== "string" || !r.mazzo.includes(r.compagno) || !eBase(r.compagno)) return "compagno";
  if (typeof r.baseCercata !== "string" || !r.mazzo.includes(r.baseCercata) || !eBase(r.baseCercata)) return "base cercata";
  if (!sonoCarte(r.potenziate) || new Set(r.potenziate).size !== r.potenziate.length) return "potenziate";
  if (!r.potenziate.every((id) => r.mazzo.includes(id) && potenziabile(id))) return "potenziate";
  if (!sonoNinnoli(r.ninnoli)) return "ninnoli";
  const stelle = r.stelle as unknown;
  if (!stelle || typeof stelle !== "object" || Array.isArray(stelle)) return "stelle";
  if (!Object.entries(stelle).every(([id, n]) => Object.hasOwn(CARTE, id) && naturale(n) && n <= regole.stelleMassime)) return "stelle";
  if (r.legami !== undefined) {
    const l = r.legami as unknown;
    if (!l || typeof l !== "object" || Array.isArray(l) || r.giorno !== undefined) return "legami";
    const voci = Object.entries(l);
    if (!voci.length || !voci.every(([id]) => contaCopie(id))) return "legami";
    const aiuti = voci.filter(([id]) => carta(id).genere === "aiuto");
    const creature = voci.filter(([id]) => carta(id).genere === "creatura");
    if (creature.length > LEGAMI_PER_RUN || !creature.every(([, n]) => n === 1 || n === 2)) return "legami";
    if (aiuti.length > LEGAMI_AIUTO_PER_RUN || !aiuti.every(([id, n]) => n === 1 && !r.potenziate.includes(id))) return "legami";
  }
  const delGiorno = problemaDelGiorno(r);
  if (delGiorno) return delGiorno;
  const isole = r.giorno === undefined ? ISOLE : 1;
  if (!Array.isArray(r.isole) || r.isole.length !== isole || !r.isole.every((i) => isolaValida(i, regole.minibossPerIsola))) return "isole";
  if (!ordiniValidi(r.ordini, isole)) return "ordini";
  if (!ninnoliDeiBossValidi(r, regole)) return "ninnoli dei boss";
  if (!naturale(r.minibossIncontrati) || !naturale(r.membriIncontrati)) return "incontri";
  const dove = r.dove as Partial<Posizione> | undefined;
  if (!dove || typeof dove !== "object" || !naturale(dove.isola) || dove.isola >= isole) return "posizione";
  const boss = rigaDelBoss(r, dove.isola);
  if (!Number.isInteger(dove.riga) || dove.riga! < -1 || dove.riga! > boss || !naturale(dove.tappa)) return "posizione";
  const inMezzo = dove.riga! >= 0 && dove.riga! < boss;
  if (inMezzo ? dove.tappa >= r.isole[dove.isola].righe[dove.riga!].length : dove.tappa !== 0) return "posizione";
  // La strada fatta, se c'è: una tappa per riga fino a dove sei, ognuna dentro la sua riga.
  if (r.percorso !== undefined) {
    const p = r.percorso as unknown;
    if (!Array.isArray(p) || p.length !== dove.riga! + 1 || p[p.length - 1] !== dove.tappa) return "percorso";
    if (!p.every((k, i) => naturale(k) && k < (i === boss ? 1 : r.isole[dove.isola!].righe[i].length))) return "percorso";
  }
  if ((r.patto !== undefined && r.patto !== true) || (r.azzardo !== undefined && r.azzardo !== true)) return "sorprese";
  if (!Array.isArray(r.diario) || !r.diario.every((d) => duellatoValido(d, isole))) return "diario";
  const imprese = r.imprese as Partial<Imprese> | undefined;
  if (imprese !== undefined && (!imprese || typeof imprese !== "object" || !naturale(imprese.colpo) || !naturale(imprese.ko))) return "imprese";
  if (r.puntiMaestria !== undefined) {
    const letti = leggiPunti(r.puntiMaestria);
    if (!letti || Object.keys(letti).length !== Object.keys(r.puntiMaestria).length) return "punti di Maestria";
  }
  return problemaFase(r);
}

/**
 * Una run letta da fuori (il salvataggio) si può usare? Una run che non va la partita la scarta
 * (`normalizzaPartita`): meglio perdere una run rovinata che bloccare la Scalata. Il `try` è
 * l'ultima rete: i controlli guardano ogni campo prima di usarlo, ma una forma che nessuno ha
 * previsto deve dare «non va», non un errore all'apertura del gioco.
 */
export function runValida(x: unknown): x is Run {
  try {
    return problemaRun(x) === null;
  } catch {
    return false;
  }
}
