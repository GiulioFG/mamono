import type { SerieBusta } from "../carte/buste.ts";
import { carta, CARTE, eBase } from "../carte/carte.ts";
import { CARTE_PER_MAZZO } from "../carte/mazzi.ts";
import { nuovoDuello, type StatoDuello } from "../duello/regole.ts";
import { casuale, intero, mescola, type ConSeme } from "../motore/casuale.ts";
import { generaMappa, type Isola, type TipoTappa } from "./mappa.ts";
import { carteOfferibili, mazzoDelCompagno, problemaSostituzione, sostituisci } from "./mazzo.ts";
import { aggiungiStelle, modificheDi, potenziabile, stelleDelDuello } from "./modifiche.ts";
import { eNinnolo, NINNOLI, ninnolo } from "./ninnoli.ts";
import {
  BANCO_MERCANTE,
  BUSTA_VITTORIA,
  CONCHIGLIE_SCALATA,
  ISOLE,
  OFFERTE_PER_SCELTA,
  PERLE,
  PERLE_AZZARDO,
  PERLE_RIPIEGO,
  PREZZI_MERCANTE,
  RIGHE_PER_ISOLA,
} from "./numeri.ts";
import { ordiniDellaRun, sfidante, type Ordini, type Ruolo, type Sfidante } from "./sfidanti.ts";

/**
 * Una run della Scalata (brief §8.1), senza schermo: lo stato e le funzioni che lo fanno avanzare.
 * Come il resto del motore, funzioni pure: prendono una run e ne restituiscono una nuova, e una
 * mossa che non si può fare è un errore. Tutto il caso viene dal seme della run (`Run` è un
 * `ConSeme`): stessa run, stesse scelte, stessa storia, duelli compresi, perché anche il seme di
 * ogni duello esce da lì.
 *
 * Il giro: la mappa (`scegliTappa`), poi secondo la tappa un duello (`aggiornaDuello` dopo ogni
 * azione, `chiudiDuello` alla fine), il mercante (`compra`, `esciDalMercante`) o una sorpresa
 * (`rispondiSorpresa`); dopo una vittoria le offerte (`scegliOfferta`), e si torna alla mappa.
 * Alla prima sconfitta, o battuto il terzo boss, la run è finita: le Conchiglie le dà la partita
 * (`scalata/scalata.ts`).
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
  /** Il ripiego quando non c'è più niente da offrire: album finito, tutto potenziato e tutti i ninnoli. */
  | { o: "perle"; perle: number };

export interface Merce {
  offerta: Exclude<Offerta, { o: "perle" }>;
  prezzo: number;
}

/**
 * Una sorpresa (brief §8.1): una scelta a carte scoperte con un prezzo dichiarato, mai un tiro a
 * caso. Il caso sceglie QUALE sorpresa trovi entrando nella tappa; quello che succede accettandola
 * è scritto prima. Si può sempre lasciar stare.
 * - patto: prendi il ninnolo, ma il duello dopo è col miniboss (e dà il premio del miniboss);
 * - baratto: lasci un tuo ninnolo comune e prendi un raro;
 * - azzardo: prendi delle perle, ma lo sfidante dopo ha il rinforzo di un'isola in più.
 */
export type Sorpresa =
  | { s: "patto"; ninnolo: string }
  | { s: "baratto"; lasci: string; prendi: string }
  | { s: "azzardo"; perle: number };

export type Fase =
  | { f: "mappa" }
  /** Il duello in corso, salvato dopo ogni azione. `pareggi`: quante volte è già stato rigiocato. */
  | { f: "duello"; sfidante: Sfidante; stato: StatoDuello; pareggi: number }
  | { f: "offerte"; offerte: Offerta[] }
  | { f: "mercante"; banco: Merce[] }
  | { f: "sorpresa"; sorpresa: Sorpresa }
  /** La run è finita: quello che la partita darà quando la riscuote. */
  | { f: "fine"; vinta: boolean; conchiglie: number; busta: SerieBusta | null };

/**
 * Dove sei sulla mappa: l'ultima tappa scelta. `riga` -1 = all'inizio dell'isola, prima della
 * prima riga; `RIGHE_PER_ISOLA` = il boss dell'isola.
 */
export interface Posizione {
  isola: number;
  riga: number;
  tappa: number;
}

/**
 * Una riga del diario della run: ogni duello giocato, pareggi compresi. Serve alla fine della run
 * (le Conchiglie si contano da qui) e servirà al diario e alla Maestria della fase 6.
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
  /** La Quota della run: 0 fino alla fase 6, che aggiunge le altre (brief §8.2). */
  quota: number;
  /** Le carte della tua collezione all'inizio della run: da qui vengono le offerte di carte. */
  album: string[];
  compagno: string;
  /** La base che il Fischio cerca all'inizio di ogni duello: il compagno, se non scegli altro. */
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
  /** Quanti miniboss e quanti membri sono già stati presi da `ordini`. */
  minibossIncontrati: number;
  membriIncontrati: number;
  dove: Posizione;
  /** Il patto della sorpresa: il prossimo duello normale è col miniboss. */
  patto?: true;
  /** L'azzardo della sorpresa: il prossimo sfidante ha il rinforzo di un'isola in più. */
  azzardo?: true;
  fase: Fase;
  diario: Duellato[];
}

function copia(r: Run): Run {
  return structuredClone(r);
}

/**
 * Una run nuova col compagno `compagno` (una base di `album`), dal seme `seme`. Il caso della run
 * fa nell'ordine: il mazzo del compagno, la mappa, l'ordine di boss, miniboss e membri.
 */
export function nuovaRun(album: readonly string[], compagno: string, seme: number): Run {
  const caso: ConSeme = { seme };
  const mazzo = mazzoDelCompagno(album, compagno, caso);
  const isole = generaMappa(caso);
  const ordini = ordiniDellaRun(caso, ISOLE);
  return {
    versione: VERSIONE_RUN,
    seme: caso.seme,
    quota: 0,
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
    fase: { f: "mappa" },
    diario: [],
  };
}

function controllaFase<F extends Fase["f"]>(r: Run, f: F): Extract<Fase, { f: F }> {
  if (r.fase.f !== f) throw new Error(`La run non è in fase «${f}» ma «${r.fase.f}».`);
  return r.fase as Extract<Fase, { f: F }>;
}

// ── La mappa ───────────────────────────────────────────────────────────────────────────────────

/**
 * Dove si può andare adesso: l'isola, la riga e gli indici delle tappe raggiungibili. La riga
 * `RIGHE_PER_ISOLA` è il boss (una tappa sola, indice 0). Dopo il boss si passa all'isola dopo.
 */
export function prossimeTappe(r: Run): { isola: number; riga: number; tappe: number[] } {
  const { isola, riga, tappa } = r.dove;
  const tutte = (i: number) => r.isole[i].righe[0].map((_, k) => k);
  if (riga === RIGHE_PER_ISOLA) return { isola: isola + 1, riga: 0, tappe: isola + 1 < ISOLE ? tutte(isola + 1) : [] };
  if (riga === -1) return { isola, riga: 0, tappe: tutte(isola) };
  if (riga === RIGHE_PER_ISOLA - 1) return { isola, riga: RIGHE_PER_ISOLA, tappe: [0] };
  return { isola, riga: riga + 1, tappe: [...r.isole[isola].righe[riga][tappa].verso] };
}

/** Il tipo della tappa `k` fra le prossime: quello della mappa, o «boss». */
export function tipoDellaTappa(r: Run, riga: number, isola: number, k: number): TipoTappa | "boss" {
  return riga === RIGHE_PER_ISOLA ? "boss" : r.isole[isola].righe[riga][k].tipo;
}

/** Vai alla tappa `k` (un indice di `prossimeTappe`): un duello comincia, o il mercante, o una sorpresa. */
export function scegliTappa(r0: Run, k: number): Run {
  controllaFase(r0, "mappa");
  const dopo = prossimeTappe(r0);
  if (!dopo.tappe.includes(k)) throw new Error(`La tappa ${k} non si raggiunge da qui.`);
  const r = copia(r0);
  r.dove = { isola: dopo.isola, riga: dopo.riga, tappa: k };
  const tipo = tipoDellaTappa(r, dopo.riga, dopo.isola, k);
  switch (tipo) {
    case "boss":
      return avviaDuello(r, "boss");
    case "miniboss":
      return avviaDuello(r, "miniboss");
    case "duello": {
      // Il patto: questo duello normale diventa quello col miniboss.
      const ruolo: Ruolo = r.patto ? "miniboss" : "membro";
      delete r.patto;
      return avviaDuello(r, ruolo);
    }
    case "mercante":
      r.fase = { f: "mercante", banco: bancoDelMercante(r) };
      return r;
    case "sorpresa":
      r.fase = { f: "sorpresa", sorpresa: sorpresaACaso(r) };
      return r;
  }
}

// ── I duelli ───────────────────────────────────────────────────────────────────────────────────

/**
 * Lo sfidante del prossimo duello col ruolo `ruolo`, preso dagli ordini della run, col rinforzo
 * dell'isola (più uno con l'azzardo, che si consuma qui). Il miniboss oltre il sesto torna col
 * mazzo diverso, che sceglie il caso della run.
 */
function prossimoSfidante(r: Run, ruolo: Ruolo): Sfidante {
  const gradino = r.dove.isola + (r.azzardo ? 1 : 0);
  delete r.azzardo;
  if (ruolo === "boss") return sfidante(r.ordini.boss[r.dove.isola], "boss", gradino);
  if (ruolo === "miniboss") {
    const n = r.minibossIncontrati++;
    const id = r.ordini.miniboss[n % r.ordini.miniboss.length];
    return sfidante(id, "miniboss", gradino, n >= r.ordini.miniboss.length ? r : undefined);
  }
  const id = r.ordini.membri[r.membriIncontrati++ % r.ordini.membri.length];
  return sfidante(id, "membro", gradino);
}

/**
 * Il duello con `sf`: il tuo mazzo con le tue modifiche, il suo senza (alla Quota 0 le regole
 * per gli sfidanti non cambiano). Il seme esce dal caso della run. La preparazione la fanno, come
 * nell'avventura, chi gioca e l'IA dello sfidante (`preparaIA` al suo livello).
 */
function duelloCon(r: Run, sf: Sfidante): StatoDuello {
  return nuovoDuello({
    seme: Math.floor(casuale(r) * 2 ** 31),
    mazzi: [[...r.mazzo], [...sf.mazzo]],
    nomi: ["Tu", sf.nome],
    modifiche: [modificheDi(r), {}],
  });
}

function avviaDuello(r: Run, ruolo: Ruolo): Run {
  const sf = prossimoSfidante(r, ruolo);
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
  if (esito === "pareggio") {
    r.fase = { f: "duello", sfidante: sf, stato: duelloCon(r, sf), pareggi: fase.pareggi + 1 };
    return r;
  }
  if (esito === "perso") return finisci(r, false);
  r.perle += perle;
  r.stelle = aggiungiStelle(r.stelle, stelle);
  if (sf.ruolo === "boss" && r.dove.isola === ISOLE - 1) return finisci(r, true);
  r.fase = { f: "offerte", offerte: offerteDopo(r, sf.ruolo) };
  return r;
}

/** Le Conchiglie della run (`CONCHIGLIE_SCALATA`), contate dal diario: duelli vinti e boss battuti. */
export function conchiglieDellaRun(diario: readonly Duellato[], vinta: boolean): number {
  const vinti = diario.filter((d) => d.esito === "vinto");
  const boss = vinti.filter((d) => d.ruolo === "boss").length;
  return vinti.length * CONCHIGLIE_SCALATA.perDuello + boss * CONCHIGLIE_SCALATA.perBoss + (vinta ? CONCHIGLIE_SCALATA.vittoria : 0);
}

function finisci(r: Run, vinta: boolean): Run {
  r.fase = { f: "fine", vinta, conchiglie: conchiglieDellaRun(r.diario, vinta), busta: vinta ? BUSTA_VITTORIA : null };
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
 * rari, se ce ne sono; se no quelli normali.
 */
function offerta(r: Run, g: Genere, meglio: boolean, gia: Set<string>): Offerta {
  const ordine: Genere[] = g === "carta" ? ["carta", "potenziamento", "ninnolo"] : g === "potenziamento" ? ["potenziamento", "carta", "ninnolo"] : ["ninnolo", "potenziamento", "carta"];
  for (const genere of ordine) {
    let possibili: Offerta[];
    if (genere === "carta") {
      const carte = carteOfferibili(r.album, r.mazzo);
      const buone = meglio ? carte.filter(migliore) : [];
      possibili = (buone.length ? buone : carte).map((id) => ({ o: "carta", carta: id }));
    } else if (genere === "potenziamento") {
      possibili = r.mazzo.filter((id) => !r.potenziate.includes(id) && potenziabile(id)).map((id) => ({ o: "potenziamento", carta: id }));
    } else {
      const liberi = NINNOLI.filter((n) => !r.ninnoli.includes(n.id));
      const rari = meglio ? liberi.filter((n) => n.rarita === "raro") : liberi.filter((n) => n.rarita === "comune");
      possibili = (rari.length ? rari : liberi).map((n) => ({ o: "ninnolo", ninnolo: n.id }));
    }
    possibili = possibili.filter((o) => !gia.has(chiave(o)));
    if (possibili.length) return possibili[intero(r, possibili.length)];
  }
  return { o: "perle", perle: PERLE_RIPIEGO };
}

/**
 * Le offerte dopo una vittoria, 1 da scegliere fra `OFFERTE_PER_SCELTA` (brief §8.1):
 * - dopo un duello normale una carta, un potenziamento e un ninnolo comune, in ordine a caso: così
 *   ogni scelta è fra tre cose diverse, e non fra tre carte;
 * - dopo il miniboss carte o ninnoli migliori (carte non comuni e rare, ninnoli rari);
 * - dopo il boss tre ninnoli rari: il boss dà un ninnolo raro.
 * Mai la stessa offerta due volte nella stessa scelta: quando non resta niente da offrire, le
 * perle del ripiego compaiono una volta sola, e la scelta ha meno di tre offerte.
 */
function offerteDopo(r: Run, ruolo: Ruolo): Offerta[] {
  const generi: Genere[] =
    ruolo === "boss"
      ? Array.from({ length: OFFERTE_PER_SCELTA }, () => "ninnolo")
      : ruolo === "miniboss"
        ? Array.from({ length: OFFERTE_PER_SCELTA }, (_, k): Genere => (k === 0 ? "carta" : k === 1 ? "ninnolo" : casuale(r) < 0.5 ? "carta" : "ninnolo"))
        : mescola(r, ["carta", "potenziamento", "ninnolo"] as Genere[]).slice(0, OFFERTE_PER_SCELTA);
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
      if (r.potenziate.includes(o.carta)) throw new Error(`${carta(o.carta).nome} è già potenziata.`);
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

/** Il prezzo di una merce in perle (`PREZZI_MERCANTE`). */
export function prezzo(o: Merce["offerta"]): number {
  if (o.o === "carta") return PREZZI_MERCANTE.carta[carta(o.carta).rarita];
  if (o.o === "potenziamento") return PREZZI_MERCANTE.potenziamento;
  return PREZZI_MERCANTE.ninnolo[ninnolo(o.ninnolo).rarita];
}

/**
 * Il banco del mercante, deciso entrando (`BANCO_MERCANTE`): carte dell'album che non sono nel
 * mazzo, potenziamenti di carte del mazzo, un ninnolo comune e uno raro che non hai. Quello che
 * non c'è (album finito, ninnoli tutti presi) manca dal banco, senza ripieghi: il mercante vende
 * quello che ha.
 */
function bancoDelMercante(r: Run): Merce[] {
  const banco: Merce[] = [];
  const metti = (o: Merce["offerta"]) => banco.push({ offerta: o, prezzo: prezzo(o) });
  for (const id of mescola(r, carteOfferibili(r.album, r.mazzo)).slice(0, BANCO_MERCANTE.carte)) metti({ o: "carta", carta: id });
  const daPotenziare = r.mazzo.filter((id) => !r.potenziate.includes(id) && potenziabile(id));
  for (const id of mescola(r, daPotenziare).slice(0, BANCO_MERCANTE.potenziamenti)) metti({ o: "potenziamento", carta: id });
  const liberi = NINNOLI.filter((n) => !r.ninnoli.includes(n.id));
  for (const rarita of ["comune", "raro"] as const) {
    const di = liberi.filter((n) => n.rarita === rarita);
    if (di.length && banco.filter((m) => m.offerta.o === "ninnolo").length < BANCO_MERCANTE.ninnoli) metti({ o: "ninnolo", ninnolo: di[intero(r, di.length)].id });
  }
  return banco;
}

/** Compra la merce `k` del banco; per una carta, `esce` è la carta che le lascia il posto. */
export function compra(r0: Run, k: number, esce?: string): Run {
  const fase = controllaFase(r0, "mercante");
  const m = fase.banco[k];
  if (!m) throw new Error(`Il mercante non ha la merce ${k}.`);
  if (r0.perle < m.prezzo) throw new Error(`Costa ${m.prezzo} perle: ne hai ${r0.perle}.`);
  const r = copia(r0);
  prendi(r, m.offerta, esce);
  r.perle -= m.prezzo;
  (r.fase as Extract<Fase, { f: "mercante" }>).banco.splice(k, 1);
  return r;
}

export function esciDalMercante(r0: Run): Run {
  controllaFase(r0, "mercante");
  const r = copia(r0);
  r.fase = { f: "mappa" };
  return r;
}

// ── Le sorprese ────────────────────────────────────────────────────────────────────────────────

/**
 * La sorpresa della tappa, fra quelle che si possono offrire adesso: il patto se c'è un ninnolo da
 * dare (un raro, se ne restano), il baratto se hai un ninnolo comune e ne resta uno raro, l'azzardo
 * sempre.
 */
function sorpresaACaso(r: Run): Sorpresa {
  const liberi = NINNOLI.filter((n) => !r.ninnoli.includes(n.id));
  const rari = liberi.filter((n) => n.rarita === "raro");
  const miei = r.ninnoli.filter((id) => ninnolo(id).rarita === "comune");
  const possibili: Array<() => Sorpresa> = [() => ({ s: "azzardo", perle: PERLE_AZZARDO })];
  if (liberi.length) {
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

// ── Altro ──────────────────────────────────────────────────────────────────────────────────────

/** La base che il Fischio cerca all'inizio di ogni duello: una base del mazzo. */
export function scegliBaseCercata(r0: Run, id: string): Run {
  if (!r0.mazzo.includes(id) || !eBase(id)) throw new Error(`${id} non è una base del mazzo.`);
  const r = copia(r0);
  r.baseCercata = id;
  return r;
}

/**
 * Una run letta da fuori (il salvataggio) si può usare? Controlla la forma, non la storia: le
 * carte esistono, il mazzo è di 20, la fase è una di quelle note, e un duello in corso ha uno
 * stato. Una run che non va la partita la scarta (`normalizzaPartita`): meglio perdere una run
 * rovinata che bloccare il gioco a ogni apertura.
 */
export function runValida(x: unknown): x is Run {
  if (!x || typeof x !== "object") return false;
  const r = x as Partial<Run>;
  const carte = (v: unknown): v is string[] => Array.isArray(v) && v.every((id) => typeof id === "string" && Object.hasOwn(CARTE, id));
  const fase = r.fase as { f?: unknown; stato?: { giocatori?: unknown } } | undefined;
  return (
    r.versione === VERSIONE_RUN &&
    typeof r.seme === "number" &&
    typeof r.quota === "number" &&
    typeof r.perle === "number" &&
    typeof r.compagno === "string" &&
    typeof r.baseCercata === "string" &&
    carte(r.album) &&
    carte(r.mazzo) &&
    r.mazzo.length === CARTE_PER_MAZZO &&
    r.mazzo.includes(r.compagno) &&
    carte(r.potenziate) &&
    Array.isArray(r.ninnoli) &&
    r.ninnoli.every(eNinnolo) &&
    !!r.stelle &&
    typeof r.stelle === "object" &&
    Array.isArray(r.isole) &&
    r.isole.length === ISOLE &&
    !!r.ordini &&
    !!r.dove &&
    Array.isArray(r.diario) &&
    !!fase &&
    ["mappa", "duello", "offerte", "mercante", "sorpresa", "fine"].includes(fase.f as string) &&
    (fase.f !== "duello" || (Array.isArray(fase.stato?.giocatori) && fase.stato.giocatori.length === 2))
  );
}
