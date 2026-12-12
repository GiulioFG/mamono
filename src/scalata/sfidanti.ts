import { carta, eBase, ID_CARTE } from "../carte/carte.ts";
import { forma, ID_FORME, ID_RISVEGLIATE } from "../carte/forme.ts";
import type { Via } from "../carte/modello.ts";
import { AVVERSARI, MAESTRI, avversario } from "../avventura/avversari.ts";
import { REGIONI } from "../avventura/regioni.ts";
import type { Livello } from "../duello/ia.ts";
import { mescola, type ConSeme } from "../motore/casuale.ts";
import { TIPI, type Tipo } from "../motore/tipi.ts";
import { PV_PER_ISOLA, RINFORZO_PER_ISOLA } from "./numeri.ts";

/**
 * Chi si incontra nella Scalata (brief §8.1). Gli sfidanti sono quelli dell'avventura, con i loro
 * mazzi, livelli e piani: i membri delle palestre nei duelli normali, i sei maestri come miniboss,
 * i tre campioni e Nico come boss. Si rimescolano a ogni run, e boss e miniboss non si ripetono
 * nella stessa run. A ogni isola dopo la prima hanno mazzi più forti (`rinforza`), e miniboss e boss
 * hanno PV in meno sulla prima isola e in più sulle altre (`PV_PER_ISOLA`); le altre regole per
 * loro le cambiano le Quote (`quote.ts`), dalla run e non da qui.
 */

export type Ruolo = "membro" | "miniboss" | "boss";

/** Uno sfidante pronto per il duello: tutto quello che serve, così la run salvata basta a sé. */
export interface Sfidante {
  /** L'id in `avventura/avversari.ts`. */
  id: string;
  nome: string;
  ruolo: Ruolo;
  livello: Livello;
  piano: Via;
  mazzo: string[];
  /** Quante carte del suo mazzo sono cambiate col rinforzo (0 sulla prima isola). */
  rinforzo: number;
  /** Il miniboss che torna una seconda volta nella stessa run, con un mazzo diverso. */
  variante?: true;
  /**
   * I ninnoli del boss dalla Quota 4 (`quote.ts`), che diventano le modifiche del suo lato. Assente
   * sotto la Quota 4 e per membri e miniboss: lo sfidante della fase 5 resta quello di prima.
   */
  ninnoli?: string[];
  /**
   * I PV in più (o in meno, se negativi) di ogni sua creatura, in tutte le forme, per l'isola
   * (`PV_PER_ISOLA`): solo miniboss e boss, dalla fase 6 (passo B; negativi sulla prima isola dal
   * passo D). Assente dove è 0, come in ogni sfidante della fase 5, e allora le modifiche del suo
   * lato restano quelle di prima. Mai tanti in meno da lasciare a una creatura 10 PV o meno
   * (`pvDellIsolaValidi`).
   */
  pv?: number;
}

/**
 * I membri delle palestre: livello 1, gli sfidanti dei duelli normali. Come le altre costanti di
 * questo file, `readonly`: `mescola` mescola sul posto, e su un elenco del modulo ogni run
 * cambierebbe la successiva (revisione del passo B, A1). `tsc` rifiuta di passargliele.
 */
export const MEMBRI: readonly string[] = AVVERSARI.filter((a) => a.livello === 1).map((a) => a.id);
/** I boss possibili: i tre campioni e Nico, i campioni delle quattro regioni. */
export const BOSS: readonly string[] = REGIONI.map((r) => r.campione);

/**
 * Le file degli sfidanti della run, decise all'inizio col caso della run. Quelle di maestri e
 * membri si muovono mentre si gioca (`incontra`): chi è già stato incontrato sta davanti,
 * nell'ordine in cui lo si è incontrato, e chi aspetta sta dietro.
 */
export interface Ordini {
  /** `ISOLE` boss diversi, uno per isola. */
  boss: string[];
  /**
   * I sei maestri: prima i tre `MAESTRI_DELLA_PRIMA_ISOLA` in un ordine a caso, poi gli altri tre.
   * Una riga del miniboss offre i prossimi della fila, uno per tappa (`offerto`); oltre il sesto
   * si ricomincia, col mazzo diverso. In una run nata prima del 12/12/2026 solo il primo è fra i
   * tre della prima isola.
   */
  miniboss: string[];
  /** I dodici membri in un ordine a caso, offerti in fila e in giro come i maestri. */
  membri: string[];
}

/**
 * Chi aspetta alla tappa numero `posto` (da 0) fra quelle dello stesso ruolo della riga che hai
 * davanti: il prossimo della fila per la prima, quello dopo per la seconda, e così via. Così tre
 * tappe di duello sono tre scelte vere, con tre sfidanti diversi (richiesta dell'utente del
 * 12/12/2026); prima lo sfidante si pescava dalla fila al momento del duello, e le tappe dello
 * stesso tipo erano identiche.
 *
 * `incontrati` è quanti della fila sono già stati incontrati: stanno davanti, e non si offrono
 * finché ce n'è uno che aspetta. Se quelli che aspettano sono meno delle tappe (gli ultimi maestri
 * alla Quota 10, o col patto), le tappe in più ripiegano su di loro, in giro: meglio lo stesso
 * maestro due volte sulla riga che uno già battuto. Finita la fila si ricomincia da capo, e tutti
 * tornano ad aspettare.
 */
export function offerto(fila: readonly string[], incontrati: number, posto: number): string {
  const davanti = incontrati % fila.length;
  return fila[davanti + (posto % (fila.length - davanti))];
}

/**
 * La fila dopo che, fra le `quante` tappe offerte, hai scelto quella numero `posto`: lo sfidante
 * scelto passa in testa a quelli che aspettavano (cioè al posto `incontrati` della fila, dove chi
 * chiama lo ritrova), e gli altri offerti vanno in fondo, dietro chi non è ancora stato offerto.
 * Così prima di rivedere sulla mappa uno che hai scartato li vedi tutti. Chi è già stato incontrato
 * resta dov'è. Con una tappa sola la fila non cambia: è la fila di prima, presa in ordine.
 */
export function incontra(fila: readonly string[], incontrati: number, quante: number, posto: number): string[] {
  const davanti = incontrati % fila.length;
  const offerti = fila.slice(davanti, davanti + Math.min(quante, fila.length - davanti));
  const scelto = offerto(fila, incontrati, posto);
  return [...fila.slice(0, davanti), scelto, ...fila.slice(davanti + offerti.length), ...offerti.filter((id) => id !== scelto)];
}

/**
 * I maestri fra cui si pesca il miniboss della prima isola: i tre che il mazzo con cui comincia la
 * run batte più spesso, Marina, Corvina e Ardesio, il 56–58% dei duelli contro il 37–49% degli
 * altri tre (passo B, 200 duelli per maestro, coi loro mazzi e il loro livello 2 come
 * nell'avventura). Il miniboss della prima isola è il duello dove finiscono più run: con tutti e
 * sei in fila il giocatore automatico ne vinceva il 57% e ci finivano 406 run su 1200, con questi
 * tre il 61–65% e 334–377 run. Con E3, che dopo i duelli normali non dà più ninnoli, ne vince il
 * 59–61% e ci finiscono 372–396 run (due letture da 1200 su semi diversi, rifatte dopo la
 * revisione del passo B; brief §16). Col passo D, che sulla prima isola toglie 30 PV a ogni
 * creatura del miniboss (`PV_PER_ISOLA`), ne vince il 75% e ci finiscono 238–243 run (brief §17).
 * Gli altri tre restano, dalla seconda isola in poi. Dal 12/12/2026 la riga del miniboss della
 * prima isola li offre tutti e tre, uno per tappa: si sceglie fra questi.
 */
const MAESTRI_DELLA_PRIMA_ISOLA: readonly string[] = ["marina", "corvina", "ardesio"];

/**
 * Gli ordini di una run nuova, col caso della run: `isole` boss diversi, i maestri (i tre della
 * prima isola mescolati, poi gli altri tre mescolati: la prima riga del miniboss offre proprio
 * quei tre) e i membri mescolati tutti. Consuma il caso, quindi conta dove `nuovaRun` la chiama:
 * spostarla cambierebbe la run che esce da ogni seme (non quelle già salvate, che gli ordini li
 * tengono dentro). Mescola sempre copie: fino alla revisione del passo B i maestri della prima
 * isola si mescolavano sul posto, e lo stesso seme non dava più la stessa run nello stesso
 * processo (A1). Fino all'11/12/2026 dei tre della prima isola se ne pescava uno, e gli altri
 * cinque maestri si mescolavano insieme.
 */
export function ordiniDellaRun(caso: ConSeme, isole: number): Ordini {
  const boss = mescola(caso, [...BOSS]).slice(0, isole);
  const dellaPrima = mescola(caso, [...MAESTRI_DELLA_PRIMA_ISOLA]);
  const miniboss = [...dellaPrima, ...mescola(caso, MAESTRI.map((a) => a.id).filter((id) => !dellaPrima.includes(id)))];
  return { boss, miniboss, membri: mescola(caso, [...MEMBRI]) };
}

/**
 * Gli aiuti che il rinforzo toglie, dal primo al più utile: i comuni e i non comuni che servono di
 * meno a chi gioca automatico. L'ordine è fisso, quindi il rinforzo non dipende dal caso. Lo usano
 * anche i giocatori automatici delle misure (`test/scalata-giocatori.ts`): una carta nuova prende
 * il posto del primo che il mazzo ha.
 */
export const DA_TOGLIERE: readonly string[] = ["ancora", "lente", "erbe", "amuleto", "ricordo", "fischietto", "bussola", "taccuino", "rete", "fionda", "seme", "borraccia", "scudo", "fonte"];
/**
 * Gli aiuti che il rinforzo mette, dal più forte: Tamburo ed Esca sono quelli misurati il 06/12 a
 * 6–7 punti di vittorie (`avventura/avversari.ts`), poi i rari che rallentano e pescano. Dopo gli
 * aiuti, la leggendaria del tipo principale (che non conta come base: il mazzo non perde basi).
 */
const DA_METTERE: readonly string[] = ["tamburo", "esca", "sabbia", "zaino", "nebbia", "vento-nuovo"];

/** Le leggendarie, per tipo. */
const LEGGENDARIE: readonly string[] = ID_CARTE.filter((id) => carta(id).genere === "creatura" && !eBase(id));

/**
 * Il mazzo rinforzato: `quante` carte deboli prese da `DA_TOGLIERE` (fra quelle che il mazzo ha)
 * cambiate con carte forti prese da `DA_METTERE` (fra quelle che non ha), nell'ordine; poi le
 * leggendarie. Le basi non cambiano, quindi il mazzo resta valido (20 carte, una copia, le stesse
 * basi). Se finiscono le carte da togliere o da mettere, il rinforzo si ferma lì: un campione ha
 * già quasi tutto, e il suo rinforzo è piccolo.
 */
export function rinforza(mazzo: readonly string[], quante: number): { mazzo: string[]; cambiate: number } {
  const v = [...mazzo];
  const tipoPrincipale = forma(v.find(eBase)!).tipo;
  const forti = [...DA_METTERE, ...[...LEGGENDARIE].sort((a, b) => Number(forma(b).tipo === tipoPrincipale) - Number(forma(a).tipo === tipoPrincipale))];
  let cambiate = 0;
  for (const esce of DA_TOGLIERE) {
    if (cambiate >= quante) break;
    const k = v.indexOf(esce);
    if (k < 0) continue;
    const entra = forti.find((id) => !v.includes(id));
    if (!entra) break;
    v[k] = entra;
    cambiate++;
  }
  return { mazzo: v, cambiate };
}

/**
 * Il mazzo diverso del miniboss che torna (oltre il sesto, brief §8.1): le basi del tipo della sua
 * palestra restano, le altre sei diventano le basi di due tipi che il suo mazzo non ha, scelti col
 * caso della run. Gli aiuti restano i suoi. Il mazzo resta di 20, con 9 basi.
 */
export function mazzoDiverso(mazzo: readonly string[], sigillo: Tipo, caso: ConSeme): string[] {
  const tipiNelMazzo = new Set(mazzo.filter(eBase).map((id) => forma(id).tipo));
  const [t1, t2] = mescola(caso, TIPI.filter((t) => !tipiNelMazzo.has(t)));
  const basiDi = (t: Tipo) => ID_CARTE.filter((id) => eBase(id) && forma(id).tipo === t);
  const nuove = [...basiDi(t1), ...basiDi(t2)];
  const fuori = mazzo.filter((id) => eBase(id) && forma(id).tipo !== sigillo);
  return mazzo.map((id) => (fuori.includes(id) ? nuove[fuori.indexOf(id)] : id));
}

/**
 * Lo sfidante di un duello: `id` dell'avventura, col rinforzo dell'isola `isola` (0 la prima:
 * nessuno). `variante` è il caso per il mazzo diverso del miniboss che torna, assente le altre
 * volte. Livello e piano restano quelli dell'avventura a ogni isola: i membri al 1, i maestri al 2,
 * i boss al 3 (il §8.1). Miniboss e boss hanno in più, o in meno, i PV dell'isola (`PV_PER_ISOLA`),
 * che il duello legge dalle modifiche del loro lato (`modificheSfidante` in `quote.ts`): sulla prima
 * isola giocano come nell'avventura, con le carte e la testa di sempre, ma con meno PV.
 */
export function sfidante(id: string, ruolo: Ruolo, isola: number, variante?: ConSeme): Sfidante {
  const a = avversario(id);
  const base = variante && a.sigillo ? mazzoDiverso(a.mazzo, a.sigillo, variante) : [...a.mazzo];
  const { mazzo, cambiate } = rinforza(base, isola * RINFORZO_PER_ISOLA);
  // I PV dell'isola, per ruolo (i membri non ne hanno), e oltre l'ultima isola (l'azzardo) quelli
  // dell'ultima.
  const perIsola = PV_PER_ISOLA[ruolo];
  const pv = perIsola[Math.min(isola, perIsola.length - 1)];
  return { id, nome: a.nome, ruolo, livello: a.livello, piano: a.piano, mazzo, rinforzo: cambiate, ...(variante ? { variante: true as const } : {}), ...(pv ? { pv } : {}) };
}

/**
 * I PV della creatura più debole del gioco, in qualunque forma: oggi 50, quelli delle basi più
 * piccole. Le forme evolute e risvegliate ne hanno di più della loro base, quindi il minimo è
 * sempre una base o una leggendaria.
 */
const PV_DELLA_PIU_DEBOLE = Math.min(...[...ID_CARTE.filter((id) => carta(id).genere === "creatura"), ...ID_FORME, ...ID_RISVEGLIATE].map((id) => forma(id).pv));

/**
 * I PV dell'isola di uno sfidante salvato con la run (`Sfidante.pv`) si possono giocare? Un intero
 * diverso da 0 (lo 0 non si scrive), e se toglie PV, mai tanti da lasciare alla creatura più debole
 * del gioco 10 PV o meno. Non basta che resti viva: evolvendo o regredendo il duello le lascia
 * addosso al più i suoi PV meno 10 («mai KO cambiando forma», `duello/regole.ts`), che sotto i 10
 * PV sarebbero danni negativi; il limite tiene un margine sopra quel bordo. Coi 30 in meno dei
 * miniboss della prima isola la più debole ne ha 20.
 * Il limite guarda il gioco intero e non il mazzo dello sfidante: i PV dell'isola sono gli stessi
 * per tutti, e una creatura che entra in un mazzo dopo non deve rendere invalida una run salvata.
 */
export function pvDellIsolaValidi(pv: unknown): pv is number {
  return Number.isInteger(pv) && pv !== 0 && (pv as number) > 10 - PV_DELLA_PIU_DEBOLE;
}
