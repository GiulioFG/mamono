import { carta, ID_CARTE } from "../carte/carte.ts";
import { evoluzioniDi, forma } from "../carte/forme.ts";
import type { CartaAiuto, Via } from "../carte/modello.ts";
import { TURNO_ANNUNCIO_EVENTO } from "../carte/numeri.ts";
import { intero, mescola, type ConSeme } from "../motore/casuale.ts";
import { mossaIA, valoreMossa, valoreOrdine } from "./ia.ts";
import {
  altro,
  bersagliAiuto,
  bersagliAttacco,
  calcolaColpo,
  chiTocca,
  esegui,
  EVENTI,
  legale,
  possibili,
  PREMI,
  puoAttaccareOra,
  puoMuoversi,
  pvMassimi,
  pvRimasti,
  type Azione,
  type Giocatore,
  type InGioco,
  type Lato,
  type StatoDuello,
} from "./regole.ts";

/**
 * Il livello 3 (brief del gameplay nuovo, §7). Il livello 2 sceglie una mossa alla volta e guarda
 * solo l'attacco di questo turno; il 3 pensa il turno intero e la risposta dell'avversario:
 *
 * 1. **I mondi.** Dalla vista (`vistaIA`, che già toglie l'evento coperto e il seme) toglie anche
 *    quello che una persona al suo posto non vede: la mano dell'avversario, la lista del suo mazzo,
 *    l'ordine dei due mazzi e i premi. Le proprie carte nascoste si ridistribuiscono fra mazzo e
 *    premi; quelle dell'avversario si immaginano fra tutte le carte che possono stare in un mazzo,
 *    meno quelle che si sono viste di lui (`possibiliAvversario`). Tutto a caso, in `MONDI` copie,
 *    con un generatore il cui seme viene solo da cose pubbliche o proprie (`pubblico`). Quindi la
 *    mano vera dell'avversario, la lista del suo mazzo, l'ordine vero dei mazzi e il seme vero non
 *    arrivano mai a una decisione: un test lo verifica.
 * 2. **Le giocate.** Nel primo mondo prova le sequenze delle sue mosse del turno (aiuti, evocare,
 *    evolvere, ritirata) e poi l'attacco o il passo, in un ordine canonico (`fasePasso`) così la
 *    stessa giocata in due ordini diversi si prova una volta sola. Le mosse che il livello 2 non
 *    farebbe mai (`valoreMossa` a -1, per esempio una Borraccia senza danni) non entrano.
 * 3. **La risposta.** Le giocate migliori (`finali`) le gioca in ogni mondo, fa rispondere
 *    l'avversario come giocherebbe il livello 2 (con le carte del mondo, non le sue vere) e guarda
 *    il tavolo che resta (`valuta`). Vince la giocata con la media più alta.
 *
 * Così pensato vincerebbe troppo (il brief vuole i campioni battibili): una parte dei turni la gioca
 * d'istinto, come il livello 2 (`istinto` in `LimitiLivello3`).
 *
 * Restituisce la prima mossa della giocata migliore: l'interfaccia chiede una mossa alla volta, e
 * alla mossa dopo il livello 3 ripensa da capo dal tavolo nuovo, che a quel punto può contenere
 * carte appena pescate. Ripensare costa poco: i tavoli già valutati restano in `memoria`.
 *
 * Deterministico: nessun Math.random, e il lavoro lo limita un numero di nodi, non il tempo. Gli
 * stessi stati danno le stesse mosse su ogni PC.
 */

/**
 * Quanto lavoro fa il livello 3 in una chiamata, e quanto è bravo.
 *
 * `nodi`: il tetto del lavoro. Un nodo è una mossa eseguita (`esegui`); una mossa del livello 2
 * dentro una simulazione ne costa tante quante sono le mosse che quel livello può provare. Non è il
 * tempo, perché il risultato deve essere lo stesso su ogni PC: il tempo lo misura lo script delle
 * misure. Un quarto va alle giocate del primo mondo, il resto alle risposte nei mondi.
 *
 * `istinto`: su cento turni, quanti li gioca d'istinto, come il livello 2 (`distratto`). È la
 * manopola della difficoltà: pensando tutti i turni vince fra il 79 e l'85% contro il livello 2
 * (81,5% sui cinque gruppi di semi insieme), e i campioni, che giocano al livello 3, diventano un
 * muro (il più duro fra l'8 e il 17% per gruppo, 13,3% insieme, per il giocatore automatico con
 * l'evento del seme; misurato dopo la revisione, senza la lista del mazzo). Le altre manopole
 * provate tengono peggio le due soglie insieme: vedi il brief, §14.
 */
export interface LimitiLivello3 {
  nodi: number;
  istinto: number;
}

/**
 * I limiti del gioco: un turno del livello 3 sotto il mezzo secondo su questo PC, misurato dallo
 * script (`scripts/misure-vie.ts`, sezione `livelli`), il 3 almeno al 60% contro il 2 (stessa
 * sezione) e il campione più duro sopra il 15% per il giocatore automatico (sezione `palestre`), le
 * due soglie lette sui cinque gruppi di semi insieme (scelta dell'utente dell'08/12/2026, brief §9:
 * un gruppo solo oscilla di 3-5 punti per caso). Con l'istinto a 55 un turno dura 13-15 ms in media
 * e al più 0,21 s; il 3 contro il 2 vince il 62,0% dei 1500 duelli (fra il 58 e il 67% per
 * gruppo); il campione più duro, sui cinque gruppi insieme, sta al 26,4% con l'evento del seme e
 * fra il 22,2 e il 23,6% con uno dei quattro imposto (per gruppo scende fino al 15,3%). Da quando il
 * livello 3 non sa la lista del mazzo avversario nessun istinto teneva le due soglie gruppo per
 * gruppo: a 60 il 3 contro il 2 scende al 56,7% in un gruppo, a 50 un campione al 13,9% (brief §14,
 * «Correzioni della revisione del passo B»). Congelati: un test che li cambiasse per sbaglio
 * cambierebbe il gioco a tutti i test dopo di lui; per provare altri limiti c'è `limitaLivello3`.
 */
export const LIMITI_GIOCO: Readonly<LimitiLivello3> = Object.freeze({ nodi: 6000, istinto: 55 });

/** Quante giocate migliori guardano la risposta dell'avversario (il brief, §7: «le due o tre»). */
const FINALI = 3;

/** In quanti mondi al più si gioca ognuna, finché i nodi bastano. */
const MONDI = 6;

let limiti: Readonly<LimitiLivello3> = LIMITI_GIOCO;

/**
 * Cambia i limiti del livello 3 (null: quelli del gioco) e restituisce quelli di prima, per
 * rimetterli. La usano i test, per stare sotto il minuto (`test/limiti-ia.ts`) e per guardare il
 * livello 3 senza istinto (`test/livello3.test.ts`).
 */
export function limitaLivello3(l: Readonly<LimitiLivello3> | null): Readonly<LimitiLivello3> {
  const prima = limiti;
  limiti = l ?? LIMITI_GIOCO;
  return prima;
}

/**
 * Un passo di una giocata, pensato in un mondo e da rifare in un altro (o sul tavolo vero). Gli
 * indici della mano e del campo sono gli stessi in tutti i mondi, perché mano e campo si vedono;
 * quelli del mazzo e della mano avversaria no. Per questo la Bussola e il Seme ricordano la carta
 * (`cerca`), la Lente solo che si gioca (l'ordine si sceglie guardando le carte, come al tavolo) e
 * il Furto prende il primo aiuto che trova nella mano di quel mondo.
 */
interface Passo {
  az: Azione;
  cerca?: string;
  lente?: true;
  furto?: true;
}

/**
 * Una giocata: i passi e poi l'attacco o il passo (`fine`). `aperta` quando uno dei passi pesca
 * carte che solo quel mondo conosce (Taccuino, Zaino, Ricordo): da lì il turno lo finisce il livello
 * 2 con le carte pescate, perché pensare oltre vorrebbe dire usare carte che al tavolo non si sanno.
 */
interface Giocata {
  passi: Passo[];
  fine: Passo | null;
  aperta: boolean;
  /** Il voto nel primo mondo, subito dopo il turno: sceglie quali giocate guardano la risposta. */
  voto: number;
}

/** Il seme di un mondo: un intero a 32 bit, come quello delle regole. FNV-1a su una stringa. */
function hash(testo: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < testo.length; i++) {
    h ^= testo.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h | 0;
}

/** Le proprie carte nascoste: il mazzo e i premi, ordinate per nome (QUALI sono, mai dove). */
function nascoste(g: Giocatore): string[] {
  return [...g.mazzo, ...g.premi].sort();
}

/**
 * Le carte che si sono viste di `g`: le creature in campo (la carta della linea, non la forma) e
 * gli scarti. Ordinate, così non conta dove stanno.
 */
function viste(g: Giocatore): string[] {
  const campo = [g.attiva, ...g.panchina].filter((ig) => ig !== null).map((ig) => forma(ig.carta).linea);
  return [...g.scarti, ...campo].sort();
}

/**
 * Le carte fra cui si immaginano mano, mazzo e premi dell'avversario. La lista del suo mazzo non la
 * sa (scelta dell'utente dell'08/12/2026, la revisione del passo B): sono tutte le carte che
 * possono stare in un mazzo (`ID_CARTE`, le 41 della collezione, e una copia sola di ciascuna come
 * vuole la regola del mazzo), meno quelle che si sono viste di lui. Le altre regole del mazzo (le
 * quattro basi) non si impongono: con 18 basi su 41 un mondo che ne ha meno di quattro capita
 * quasi mai. Se non bastano, cosa che succede solo con i mazzi dei test che hanno più copie della
 * stessa carta, si ricomincia la lista da capo.
 */
function possibiliAvversario(g: Giocatore): string[] {
  const fuori = [...ID_CARTE];
  for (const id of viste(g)) {
    const i = fuori.indexOf(id);
    if (i >= 0) fuori.splice(i, 1);
  }
  while (fuori.length < g.mano.length + g.mazzo.length + g.premi.length) fuori.push(...ID_CARTE);
  return fuori;
}

/**
 * Quello da cui vengono il seme dei mondi e la moneta dell'istinto: solo cose che `lato` sa senza
 * barare. Il turno e il lato; QUALI carte ha nascoste lui (mai dove: sono ordinate); le carte viste
 * dell'avversario e quante ne ha in mano, nel mazzo e nei premi. Niente della lista del mazzo
 * avversario, che il livello 3 non conosce. Dentro il turno cambia: con la Bussola, il Seme, il
 * Taccuino, lo Zaino, il Vento nuovo e un premio preso (anche dopo un KO della Fionda) cambiano le
 * sue carte nascoste, con la Nebbia quelle viste dell'avversario; il KO no, la carta va dal campo
 * agli scarti e resta vista. Da lì i mondi sono altri e la memoria
 * non trova i tavoli di prima; finché non cambia, alla mossa dopo li ritrova.
 */
function pubblico(v: StatoDuello, lato: Lato): string {
  const lui = v.giocatori[altro(lato)];
  return `${v.turno}|${lato}|${nascoste(v.giocatori[lato]).join(",")}|${viste(lui).join(",")}|${lui.mano.length},${lui.mazzo.length},${lui.premi.length}`;
}

/**
 * Il mondo numero `k`: la vista con le carte nascoste immaginate. Per `lato` il mazzo e i premi si
 * rimettono insieme e si rimescolano; per l'avversario mano, mazzo e premi si estraggono da
 * `possibiliAvversario`, tenendo quante carte ha in ognuno. L'evento non ancora annunciato si
 * estrae fra i quattro, e il seme del mondo è suo: dentro il mondo i mescolamenti sono veri, ma
 * non quelli del duello. Il registro si svuota: nessuna regola lo legge e copiarlo a ogni mossa
 * era metà del tempo.
 */
function mondo(v: StatoDuello, lato: Lato, seme: number, k: number): StatoDuello {
  const caso: ConSeme = { seme: (seme ^ Math.imul(k + 1, 0x9e3779b1)) | 0 };
  const mio = v.giocatori[lato];
  const mie = mescola(caso, nascoste(mio));
  const io: Giocatore = { ...structuredClone(mio), mazzo: mie.splice(0, mio.mazzo.length), premi: mie };
  const suo = v.giocatori[altro(lato)];
  const sue = mescola(caso, possibiliAvversario(suo));
  const mano = sue.splice(0, suo.mano.length);
  const mazzo = sue.splice(0, suo.mazzo.length);
  const lui: Giocatore = { ...structuredClone({ ...suo, mano: [], mazzo: [], premi: [] }), mano, mazzo, premi: sue.splice(0, suo.premi.length) };
  const giocatori: [Giocatore, Giocatore] = lato === 0 ? [io, lui] : [lui, io];
  const w: StatoDuello = { ...structuredClone({ ...v, registro: [] }), giocatori, seme: caso.seme };
  delete w.eventoCoperto;
  if (w.evento === null && w.turno <= TURNO_ANNUNCIO_EVENTO) w.eventoCoperto = EVENTI[intero(caso, EVENTI.length)];
  return w;
}

/**
 * Le fasi dell'ordine canonico di una giocata: prima gli aiuti che preparano (pescare, cercare,
 * curare, il mana della Rete), poi evocare, poi evolvere, poi la ritirata, e per ultimi gli aiuti
 * che lavorano sull'attiva di quel momento (Scudo, Amuleto, Ancora, Erbe, Tamburo, Esca). Ogni
 * giocata ha un ordine così che arriva allo stesso tavolo: gli aiuti prima perché la Rete e la
 * Bussola servono a evocare, gli aiuti sull'attiva dopo la ritirata perché la ritirata li toglie.
 */
function fasePasso(s: StatoDuello, lato: Lato, az: Azione): number {
  switch (az.a) {
    case "aiuto": {
      const e = (carta(s.giocatori[lato].mano[az.mano]) as CartaAiuto).effetto;
      return e === "scudo" || e === "amuleto" || e === "ancora" || e === "guarisci" || e === "tamburo" || e === "richiama" ? 4 : 0;
    }
    case "panchina":
      return 1;
    case "evolvi":
      return 2;
    case "ritirata":
      return 3;
    default:
      return 5;
  }
}

/**
 * Dentro una fase, una sola delle permutazioni: gli aiuti e le creature della mano dall'indice più
 * alto al più basso (giocarne uno non sposta quelli prima di lui), le evoluzioni dalla creatura con
 * l'id più basso (anche due di fila sulla stessa, il passo dalla fase 1 alla 2).
 */
function chiave(s: StatoDuello, lato: Lato, az: Azione): number {
  if (az.a === "aiuto" || az.a === "panchina") return -az.mano;
  if (az.a === "evolvi") {
    const g = s.giocatori[lato];
    return (az.posto === "attiva" ? g.attiva! : g.panchina[az.posto]).id;
  }
  return 0;
}

/** Gli aiuti che pescano carte che solo il mondo sa: dopo di loro la giocata è `aperta`. */
function pesca(s: StatoDuello, lato: Lato, az: Azione): boolean {
  if (az.a !== "aiuto") return false;
  const e = (carta(s.giocatori[lato].mano[az.mano]) as CartaAiuto).effetto;
  return e === "pesca-2" || e === "zaino" || e === "rimescola";
}

/** Conta il lavoro di una chiamata: le funzioni qui sotto lo fanno salire, `nodi` lo legge. */
let nodi = 0;

/** `esegui`, contato. */
function fai(s: StatoDuello, lato: Lato, az: Azione): StatoDuello {
  nodi++;
  return esegui(s, lato, az);
}

/**
 * La risposta: fa giocare all'avversario il suo turno come lo giocherebbe il livello 2, con le carte
 * del mondo, finché non tocca di nuovo a `me` nel suo turno o il duello finisce. Le promozioni di
 * `me` le sceglie il livello 3 (costano niente: non c'è una ricerca dietro), le sue il 2. Ogni
 * mossa del livello 2 costa i nodi delle mosse che può provare: è il conto che tiene il limite
 * vicino al tempo vero.
 *
 * Guardare un giro più in là (il mio turno dopo, giocato dal livello 2, e la sua seconda risposta)
 * l'ho provato: senza istinto contro il livello 2 vinceva l'85% invece dell'82% (150 duelli su due
 * gruppi di semi) e un turno durava il doppio. La forza in più l'istinto la butterebbe via.
 */
function avanza(s0: StatoDuello, me: Lato): StatoDuello {
  let s = s0;
  for (let passi = 0; passi < 300 && s.fase !== "fine"; passi++) {
    const l = chiTocca(s);
    if (s.fase === "turno" && l === me && s.diTurno === me) return s;
    nodi += s.fase === "turno" ? possibili(s, l).length : 1;
    s = esegui(s, l, mossaIA(s, l, s.fase === "promozione" && l === me ? 3 : 2));
  }
  return s;
}

/**
 * Dopo una mossa di `lato`, la Nebbia può lasciare all'avversario la scelta di cosa scartare: la fa
 * il livello 2 per lui, con le carte del mondo, e il turno riprende.
 */
function assesta(s0: StatoDuello, lato: Lato): StatoDuello {
  let s = s0;
  while (s.fase === "scarto" && s.daScartare && s.daScartare.lato !== lato) s = fai(s, s.daScartare.lato, mossaIA(s, s.daScartare.lato, 2));
  return s;
}

/**
 * Un passo pensato altrove, rifatto sul tavolo `s` (vedi `Passo`). Null se lì non si può fare: la
 * carta cercata è fra i premi di quel mondo e il mazzo non ha nient'altro da dare.
 */
function traduci(p: Passo, s: StatoDuello, lato: Lato): Azione | null {
  if (p.furto) {
    const b = bersagliAttacco(s, lato)[0];
    return b === undefined ? { a: "attacca" } : { a: "attacca", bersaglio: b };
  }
  if (p.az.a !== "aiuto" || (!p.cerca && !p.lente)) return p.az;
  const g = s.giocatori[lato];
  const c = carta(g.mano[p.az.mano]) as CartaAiuto;
  const bersagli = bersagliAiuto(s, lato, c).filter((b) => b !== undefined);
  if (!bersagli.length) return null;
  if (p.lente) {
    // L'ordine migliore delle carte che la Lente fa guardare: questo sì, lo si sceglie vedendole.
    let meglio = bersagli[0];
    for (const b of bersagli) if (valoreOrdine(s, lato, b.ordine!) > valoreOrdine(s, lato, meglio.ordine!)) meglio = b;
    return { a: "aiuto", mano: p.az.mano, bersaglio: meglio };
  }
  // Se la carta pensata qui non c'è (è fra i premi), un'altra: la prima per nome, non per posto nel
  // mazzo, che non si vede.
  const perNome = [...bersagli].sort((x, y) => (g.mazzo[x.indice!] < g.mazzo[y.indice!] ? -1 : 1));
  const trovata = bersagli.find((b) => g.mazzo[b.indice!] === p.cerca) ?? perNome[0];
  return { a: "aiuto", mano: p.az.mano, bersaglio: trovata };
}

/**
 * Il passo da ricordare per la mossa `az`, pensata sul tavolo `s` (vedi `Passo`). Ogni attacco col
 * Furto diventa «furto», anche senza bersaglio: se nella mano di quel mondo non c'erano aiuti e in
 * quella vera sì, `{a: "attacca"}` al tavolo vero non sarebbe legale, la mossa ripiegherebbe sul
 * passo, e la scelta dipenderebbe dalla mano vera (la revisione del passo B, M1). Il bersaglio lo
 * sceglie `traduci` sul tavolo dove si gioca.
 */
function passo(s: StatoDuello, lato: Lato, az: Azione): Passo {
  if (az.a === "attacca" && forma(s.giocatori[lato].attiva!.carta).attacco.effetto?.e === "furto") return { az, furto: true };
  if (az.a !== "aiuto" || !az.bersaglio) return { az };
  const e = (carta(s.giocatori[lato].mano[az.mano]) as CartaAiuto).effetto;
  if (e === "lente") return { az, lente: true };
  if ((e === "cerca-creatura" || e === "seme") && az.bersaglio.indice !== undefined) return { az, cerca: s.giocatori[lato].mazzo[az.bersaglio.indice] };
  return { az };
}

/**
 * Le mosse che una giocata può fare dal tavolo `s`, dopo l'ultima (`fase`, `ultima`): l'ordine
 * canonico (`fasePasso`, `chiave`), le mosse che il livello 2 farebbe almeno una volta
 * (`valoreMossa` sopra zero), al più `EVOLUZIONI_PER_CREATURA` forme per creatura, e una Lente sola,
 * se un suo ordine vale qualcosa (quale, si sceglie dopo, guardando). Il voto però non vede cosa fa
 * la Lente: vede la carta in meno in mano, non la carta che si pescherà (vedi il brief, §14). Le
 * evoluzioni non passano il filtro del livello 2, e la
 * ritirata solo in parte: sono le scelte su cui il livello 3 deve guardare più lontano di lui. Con
 * la ritirata filtrata come per il livello 2 il 3 (senza istinto) vince il 55-58% contro il 2,
 * così il 79-85%.
 */
function candidate(s: StatoDuello, lato: Lato, fase: number, ultima: number, piano: Via | undefined, fissa: boolean): Azione[] {
  const fuori: Azione[] = [];
  const evoluzioni = new Map<number, Array<{ az: Azione; v: number }>>();
  // Una Lente sola, col miglior ordine per il livello 2, al posto della prima che `possibili` dà.
  let lente: Azione | null = null;
  let valoreLente = 0;
  let doveLente = -1;
  for (const az of possibili(s, lato)) {
    if (az.a === "attacca" || az.a === "passa") continue;
    const f = fasePasso(s, lato, az);
    if (f < fase || (f === fase && f !== 3 && chiave(s, lato, az) <= ultima && !(f === 2 && chiave(s, lato, az) === ultima))) continue;
    if (f === 3 && fase === 3) continue;
    if (az.a === "evolvi") {
      const v = valoreMossa(s, lato, az, 3, piano, fissa);
      if (v === -1 && fissa) continue;
      const id = chiave(s, lato, az);
      evoluzioni.set(id, [...(evoluzioni.get(id) ?? []), { az, v }]);
      continue;
    }
    if (az.a === "ritirata") {
      // Verso chi ha più PV, o per le ragioni del livello 2 (chi colpisce meglio, il veleno, la
      // confusione). Verso chi ne ha meno non salva niente: il colpo che arriva lo prende lui, e il
      // voto se ne accorge male, perché conta il colpo di chi va in panchina come se restasse.
      const g = s.giocatori[lato];
      if (pvRimasti(g.panchina[az.panchina]) > pvRimasti(g.attiva!) || valoreMossa(s, lato, az, 3, piano, fissa) > 0) fuori.push(az);
      continue;
    }
    if (az.a === "aiuto" && (carta(s.giocatori[lato].mano[az.mano]) as CartaAiuto).effetto === "lente") {
      // Entra se un ordine qualunque vale qualcosa per il livello 2, non solo il primo (le prime tre
      // carte del mondo sono a caso: guardare un ordine solo la faceva entrare a caso, la revisione
      // del passo B, m3). Quale ordine conta poco: al tavolo lo sceglie `traduci`, guardando.
      if (doveLente < 0) doveLente = fuori.length;
      const v = valoreMossa(s, lato, az, 3, piano, fissa);
      if (v > valoreLente) {
        lente = az;
        valoreLente = v;
      }
      continue;
    }
    if (az.a === "panchina" || valoreMossa(s, lato, az, 3, piano, fissa) > 0) fuori.push(az);
  }
  if (lente) fuori.splice(doveLente, 0, lente);
  for (const forme of evoluzioni.values()) {
    forme.sort((x, y) => y.v - x.v);
    fuori.push(...forme.slice(0, EVOLUZIONI_PER_CREATURA).map((x) => x.az));
  }
  return fuori;
}

/**
 * Quante forme per creatura entrano nelle giocate, le migliori per il livello 2 (`valoreMossa`).
 * Le altre quasi mai vincono, e ognuna moltiplica le giocate.
 */
const EVOLUZIONI_PER_CREATURA = 3;

/**
 * Tutte le giocate del turno dal tavolo `s` del primo mondo, ognuna col suo voto subito dopo il
 * turno (`valuta`, con l'avversario che deve ancora muovere). Si ferma quando i nodi superano
 * `nodiGiocate`: le prime provate sono quelle che il livello 2 preferisce, perché le candidate
 * escono nell'ordine di `possibili` e il primo ramo di ogni passo è la mossa che valuta di più.
 */
function giocate(s0: StatoDuello, lato: Lato, piano: Via | undefined, fissa: boolean): Giocata[] {
  const fuori: Giocata[] = [];
  const tetto = nodi + limiti.nodi / 4;
  const visita = (s: StatoDuello, passi: Passo[], fase: number, ultima: number) => {
    // Le fini: ogni attacco possibile e il passo.
    for (const az of possibili(s, lato)) {
      if (az.a !== "attacca" && az.a !== "passa") continue;
      if (nodi > tetto && fuori.length) return;
      const dopo = chiudi(fai(s, lato, az), lato);
      fuori.push({ passi, fine: passo(s, lato, az), aperta: false, voto: valuta(dopo, lato, piano) });
    }
    for (const az of candidate(s, lato, fase, ultima, piano, fissa)) {
      if (nodi > tetto) return;
      const p = passo(s, lato, az);
      const dopo = assesta(fai(s, lato, az), lato);
      if (dopo.fase === "fine" || dopo.diTurno !== lato || dopo.fase !== "turno") {
        fuori.push({ passi: [...passi, p], fine: null, aperta: false, voto: valuta(chiudi(dopo, lato), lato, piano) });
        continue;
      }
      if (pesca(s, lato, az)) {
        const fine = chiudi(avanzaTurno(dopo, lato), lato);
        fuori.push({ passi: [...passi, p], fine: null, aperta: true, voto: valuta(fine, lato, piano) });
        continue;
      }
      visita(dopo, [...passi, p], fasePasso(s, lato, az), chiave(s, lato, az));
    }
  };
  visita(s0, [], 0, -Infinity);
  return fuori;
}

/** Il resto del turno di `lato` giocato dal livello 2: la fine di una giocata `aperta`. */
function avanzaTurno(s0: StatoDuello, lato: Lato): StatoDuello {
  let s = s0;
  const turno = s.turno;
  for (let passi = 0; passi < 40 && s.fase === "turno" && s.diTurno === lato && s.turno === turno && chiTocca(s) === lato; passi++) {
    nodi += possibili(s, lato).length;
    s = assesta(esegui(s, lato, mossaIA(s, lato, 2)), lato);
  }
  return s;
}

/** Dopo la fine del turno di `lato`: le promozioni (dell'avversario al livello 2, sue al 3). */
function chiudi(s0: StatoDuello, lato: Lato): StatoDuello {
  let s = s0;
  while (s.fase === "promozione") {
    const l = chiTocca(s);
    s = fai(s, l, mossaIA(s, l, l === lato ? 3 : 2));
  }
  return s;
}

/** Il punteggio di un duello finito: abbastanza grande da battere qualunque tavolo. */
const VITTORIA = 100_000;

/** Quanto vale un premio, nei punti di `valuta` (dove un PV vale 1). */
const PESO_PREMIO = 300;

/**
 * Quanto vale un'abilità di una forma risvegliata a PV pieni (brief del gameplay nuovo, §4.4): la
 * pioggia toglie 10 PV a ogni turno, le altre ne valgono circa altrettanti in danni, cure o colpi
 * presi in meno. A PV pieni perché il valore si scala coi PV che restano (`valoreCreatura`).
 */
const VALORE_ABILITA = 40;

/**
 * Quanto vale una creatura in campo: i PV che le restano e il suo colpo, con qualcosa in più se può
 * ancora evolvere (il mana che ci metterà diventerà PV e danni). Il colpo vale una volta e mezza i
 * PV perché è quello che prende i premi, ed è quello di `calcolaColpo` contro l'attiva di adesso:
 * così il Branco, il Focolare, le debolezze e le resistenze contano, e una Brace evocata accanto a
 * una Pietra col Branco vale meno di una Pietra. Contro l'attiva anche per chi è in panchina: è
 * quella che troverà davanti se entra. L'abilità vale in proporzione ai PV che restano: colpire la
 * risvegliata che fa piovere avvicina il momento in cui smette, e il voto lo deve vedere prima del KO.
 */
function valoreCreatura(s: StatoDuello, l: Lato, ig: InGioco, piano: Via | undefined): number {
  const f = forma(ig.carta);
  const pianoBonus = piano && f.via === piano ? 15 : 0;
  const dif = s.giocatori[altro(l)].attiva;
  const colpo = dif ? calcolaColpo(s, l, ig, dif).danno : f.attacco.danno;
  const abilita = f.abilita ? (VALORE_ABILITA * pvRimasti(ig)) / pvMassimi(ig) : 0;
  return pvRimasti(ig) + 1.5 * colpo + abilita + (evoluzioniDi(ig.carta).length ? 10 : 0) + pianoBonus;
}

/** Il tavolo di `l` senza l'avversario: le creature, la mano, la panchina vuota (un KO e si perde). */
function valoreLato(s: StatoDuello, l: Lato, piano: Via | undefined): number {
  const g = s.giocatori[l];
  let v = 0;
  for (const ig of [g.attiva, ...g.panchina]) if (ig) v += valoreCreatura(s, l, ig, piano);
  v += Math.min(g.mano.length, 6) * 6;
  if (!g.panchina.length) v -= 80;
  // Il mazzo: un turno senza carta da pescare è la sconfitta, e manca poco quando restano due o tre carte.
  if (g.mazzo.length < 3) v -= (3 - g.mazzo.length) * 40;
  return v;
}

/**
 * Il voto di un tavolo per `me`: i premi, le creature delle due parti (`valoreLato`) e la minaccia
 * di chi muove adesso: se la sua attiva manda KO l'altra con un colpo, quel premio è quasi preso.
 * Un duello finito vale `VITTORIA`, o il suo contrario; il pareggio poco meno di zero.
 */
function valuta(s: StatoDuello, me: Lato, piano?: Via): number {
  if (s.fase === "fine") return s.vincitore === me ? VITTORIA : s.vincitore === "pareggio" ? -PESO_PREMIO : -VITTORIA;
  const op = altro(me);
  let v = PESO_PREMIO * (s.giocatori[me].premiPresi - s.giocatori[op].premiPresi);
  v += valoreLato(s, me, piano) - valoreLato(s, op, undefined);
  if (s.fase === "turno" && puoAttaccareOra(s)) {
    const x = s.diTurno;
    const att = s.giocatori[x].attiva;
    const dif = s.giocatori[altro(x)].attiva;
    if (att && dif && puoMuoversi(att) && calcolaColpo(s, x, att, dif).danno >= pvRimasti(dif)) {
      const vince = s.giocatori[x].premiPresi + 1 >= PREMI || !s.giocatori[altro(x)].panchina.length;
      v += (x === me ? 1 : -1) * (vince ? VITTORIA / 10 : PESO_PREMIO / 2);
    }
  }
  return v;
}

/**
 * I tavoli già valutati, per chiave (il tavolo intero senza registro, chi valuta, piano e `fissa`): quando
 * il livello 3 ripensa alla mossa dopo, le giocate che non sono cambiate costano niente. Il valore
 * è lo stesso che si otterrebbe rifacendo il conto, e anche i nodi che costò: così il limite si
 * consuma uguale con la memoria piena o vuota, e la mossa non dipende da cosa si è giocato prima.
 * I limiti non servono nella chiave: il voto non dipende da loro. Vale un turno solo: il tavolo
 * contiene il turno, quindi uno di un turno passato non si ritrova più, e tenerlo faceva salire la
 * memoria fino a circa 30 MB prima del tetto (la revisione del passo B, m2). `turnoInMemoria` dice
 * di quale turno sono; il tetto resta per un turno lunghissimo.
 */
const memoria = new Map<string, { voto: number; nodi: number }>();
const MEMORIA_MASSIMA = 20_000;
let turnoInMemoria = -1;

/**
 * La giocata `g` nel mondo `w`, la risposta dell'avversario, e il voto del tavolo che resta. Se un
 * passo in quel mondo non si può fare (`traduci` null) si salta: è la giocata come sarebbe andata.
 */
function provaNelMondo(w: StatoDuello, lato: Lato, g: Giocata, piano: Via | undefined, fissa: boolean): number {
  let s = w;
  for (const p of g.passi) {
    if (s.fase !== "turno" || s.diTurno !== lato) break;
    const az = traduci(p, s, lato);
    // In un altro mondo un passo può non esserci più (la Bussola ha trovato un'altra creatura, che
    // ha preso un altro posto): si salta, come al tavolo.
    if (!az || !legale(s, lato, az)) continue;
    s = assesta(fai(s, lato, az), lato);
  }
  if (s.fase === "turno" && s.diTurno === lato) {
    const az = g.fine ? traduci(g.fine, s, lato) : null;
    s = az && legale(s, lato, az) ? fai(s, lato, az) : avanzaTurno(s, lato);
  }
  const { registro: _r, ...resto } = s;
  void _r;
  const k = `${lato}|${piano ?? ""}|${fissa}|${JSON.stringify(resto)}`;
  const visto = memoria.get(k);
  if (visto) {
    nodi += visto.nodi;
    return visto.voto;
  }
  const prima = nodi;
  const voto = valuta(avanza(s, lato), lato, piano);
  if (memoria.size >= MEMORIA_MASSIMA) memoria.clear();
  memoria.set(k, { voto, nodi: nodi - prima });
  return voto;
}

/**
 * Se questa mossa il livello 3 la gioca d'istinto, come il 2 (`istinto` mosse su cento, a monete
 * che girano a ogni turno). La moneta viene da `pubblico`, come il seme dei mondi: quasi sempre
 * vale per il turno intero, ma gira a metà turno quando `pubblico` cambia (la Bussola, il Seme, il
 * Taccuino, lo Zaino, il Vento nuovo, un premio preso, la Nebbia). Il 2 gioca
 * nel primo mondo, non sul tavolo vero: anche d'istinto il livello 3 non vede la mano avversaria,
 * la lista del suo mazzo né l'ordine dei mazzi.
 */
function distratto(v: StatoDuello, lato: Lato): boolean {
  if (limiti.istinto <= 0) return false;
  const h = hash(`istinto|${pubblico(v, lato)}`);
  return ((h >>> 0) % 100) < limiti.istinto;
}

/**
 * La mossa del livello 3 nel suo turno. `v` è già la vista (`vistaIA`): qui si toglie il resto
 * (`mondo`). Chiamata da `mossaIA` dopo il controllo delle mosse che vincono subito.
 */
export function mossaLivello3(v: StatoDuello, lato: Lato, piano: Via | undefined, fissa: boolean): Azione {
  nodi = 0;
  if (v.turno !== turnoInMemoria) {
    memoria.clear();
    turnoInMemoria = v.turno;
  }
  const seme = hash(pubblico(v, lato));
  const radice = mondo(v, lato, seme, 0);
  // Un passo pensato in un mondo, sul tavolo vero; null se lì non si può fare. Succede quando il
  // mondo aveva nel mazzo la creatura che la Bussola cerca e al tavolo vero è fra i premi: che la
  // Bussola non si possa giocare lo dice anche lo schermo, quindi saperlo non è barare.
  const vera = (p: Passo | null) => {
    const az = p && traduci(p, v, lato);
    return az && legale(v, lato, az) ? az : null;
  };
  if (distratto(v, lato)) {
    const az = vera(passo(radice, lato, mossaIA(radice, lato, 2, piano, fissa)));
    if (az) return az;
  }
  const tutte = giocate(radice, lato, piano, fissa);
  // Le migliori del primo mondo, una per prima mossa: si gioca solo la prima, e tre giocate con la
  // stessa prima mossa non lascerebbero ai mondi della risposta niente da scegliere. Con la chiave
  // sulla giocata intera succedeva nel 13% delle chiamate (la revisione del passo B, m1). Gli
  // attacchi col Furto sono una mossa sola qualunque sia il bersaglio pensato: al tavolo `traduci`
  // li gioca tutti allo stesso modo.
  const ordinate = [...tutte].sort((x, y) => y.voto - x.voto);
  const finali: Giocata[] = [];
  const prime = new Set<string>();
  for (const g of ordinate) {
    const p = g.passi[0] ?? g.fine;
    const k = p?.furto ? "furto" : JSON.stringify(p?.az);
    if (prime.has(k)) continue;
    prime.add(k);
    finali.push(g);
    if (finali.length >= FINALI) break;
  }
  let scelta = finali[0];
  if (finali.length > 1) {
    // Nel primo mondo la risposta la guardano sempre le prime due, la terza se i nodi bastano. Poi
    // un mondo alla volta, tutte quelle guardate nello stesso mondo: col limite raggiunto si smette
    // fra un mondo e l'altro, così ogni giocata ha i suoi voti negli stessi mondi delle altre.
    const somme: number[] = [];
    for (const g of finali) {
      if (somme.length >= 2 && nodi > limiti.nodi) break;
      somme.push(provaNelMondo(radice, lato, g, piano, fissa));
    }
    for (let k = 1; k < MONDI && nodi <= limiti.nodi; k++) {
      const w = mondo(v, lato, seme, k);
      somme.forEach((_, i) => (somme[i] += provaNelMondo(w, lato, finali[i], piano, fissa)));
    }
    let meglio = 0;
    for (let i = 1; i < somme.length; i++) if (somme[i] > somme[meglio]) meglio = i;
    scelta = finali[meglio];
  }
  // La prima mossa della giocata scelta; se al tavolo vero non si può, quella della migliore dopo.
  for (const g of [scelta, ...finali, ...ordinate]) {
    const az = vera(g.passi[0] ?? g.fine);
    if (az) return az;
  }
  return { a: "passa" };
}
