import { carta, cartaCreatura, costoEvoluzione, eBase, MANA_TOLTO_SABBIA, SOVRACCARICO_FONTE } from "../carte/carte.ts";
import type { Attacco, CartaAiuto, Condizione } from "../carte/modello.ts";
import { casuale, mescola, type ConSeme } from "../motore/casuale.ts";
import type { Tipo } from "../motore/tipi.ts";

/**
 * Le regole del duello di carte. Pure e deterministiche: ogni funzione che cambia qualcosa
 * riceve uno stato, ne fa una COPIA e restituisce la copia cambiata. I dadi (le monete) stanno nel
 * seme dentro lo stato, come nella Spedizione: stesso seme e stesse mosse, stessa partita.
 *
 * Come si gioca (dal 06/12/2026, brief in `docs/brief-partite-veloci.md`):
 * - Ognuno ha un mazzo di 20 carte tutte diverse. Si pescano 5 carte; chi non ha creature Base le
 *   rimescola e ripesca, e l'altro pesca una carta in più per ogni volta. Chi gioca per secondo
 *   pesca una carta in più all'inizio.
 * - Ognuno sceglie gratis la sua creatura ATTIVA fra le Base in mano. La panchina (3 posti) si
 *   riempie poi pagando.
 * - Il MANA: al tuo primo turno ne hai 1, poi uno in più a ogni tuo turno fino a `MANA_MASSIMO`.
 *   A ogni turno si ricarica tutto; quello che non spendi si perde. Paga tutto: evocare,
 *   evolvere, aiuti, attacchi, ritirata. Alcuni effetti ne tolgono per il turno dopo
 *   (`menoMana`: sovraccarico, togli-mana).
 * - A ogni turno: si pesca (chi non può pescare perde), poi in qualunque ordine finché c'è mana:
 *   EVOCARE una creatura (qualsiasi stadio) in panchina pagando il suo costo; EVOLVERE una creatura
 *   in campo giocandoci sopra la sua evoluzione e pagando solo la differenza (`costoEvoluzione`),
 *   anche se è appena entrata; aiuti; al massimo una ritirata. Il turno finisce con un attacco
 *   (che costa il suo mana) o passando. Chi comincia non attacca nel suo primo turno.
 * - Debolezza: danni ×2. Resistenza: −20. Valgono solo sull'attiva.
 * - Le CARTE PREMIO: subito dopo le mani iniziali (prima delle carte in più) ognuno mette da
 *   parte, coperte, le prime `PREMI` carte del suo mazzo. Ogni creatura avversaria che va KO ti fa
 *   prendere un premio in mano.
 * - Si vince prendendo l'ultimo premio, o quando l'avversario resta senza creature in campo, o
 *   quando non può pescare.
 * - Condizioni (solo sull'attiva; passare in panchina o evolvere le toglie): AVVELENATO 10 danni a
 *   ogni fine turno; ADDORMENTATO non attacca né si ritira, a fine turno una moneta lo sveglia;
 *   PARALIZZATO non attacca né si ritira fino alla fine del suo prossimo turno; CONFUSO quando
 *   attacca lancia una moneta, e con croce si fa 20 danni e l'attacco salta.
 *
 * L'interfaccia non applica regole: chiede `possibili` (le mosse legali) e chiama `esegui`. Il
 * `registro` dice cosa è successo, nell'ordine, con una frase già scritta per ogni cosa: è da lì
 * che l'interfaccia ricava messaggi, animazioni e suoni.
 */

export const MANO_INIZIALE = 5;
/**
 * Le carte premio di ognuno, uguali in ogni duello (dal 06/12/2026, brief §16: prima si vinceva con
 * 2, 3 o 4 KO a seconda dell'avversario). Escono dal mazzo: di 20 carte se ne pescano 17.
 */
export const PREMI = 3;
export const POSTI_PANCHINA = 3;
/** Il mana non cresce oltre questo. Il brief diceva 6: Giulio l'ha portato a 8 (06/12/2026). */
export const MANA_MASSIMO = 8;
export const COSTO_RITIRATA = 1;
export const MOLTIPLICATORE_DEBOLEZZA = 2;
export const SCONTO_RESISTENZA = 20;
export const DANNO_VELENO = 10;
export const DANNO_CONFUSIONE = 20;
export const CURA_BORRACCIA = 30;
/** Quanto mana dà la Rete da pesca, solo nel turno in cui la giochi. */
export const MANA_RETE = 2;

/** 0 = chi gioca, 1 = l'avversario guidato dal gioco. */
export type Lato = 0 | 1;
/** Dove sta una creatura: l'attiva, o la panchina all'indice indicato. */
export type Posto = "attiva" | number;

export function altro(l: Lato): Lato {
  return l === 0 ? 1 : 0;
}

export interface InGioco {
  /** Unico nel duello: serve all'interfaccia per riconoscere la stessa creatura fra due stati. */
  id: number;
  /** La carta in cima (lo stadio attuale). */
  carta: string;
  /** Gli stadi precedenti, sotto. Vuoto anche per un'evoluta evocata da sola. */
  sotto: string[];
  danni: number;
  veleno: boolean;
  stato: "addormentato" | "paralizzato" | "confuso" | null;
  /** La paralisi finisce alla fine di questo turno. */
  paralisiFinoAlTurno?: number;
  /** Turno in cui è entrata in campo o si è evoluta (l'interfaccia lo usa per le animazioni). */
  entrataAlTurno: number;
  /** Fino alla fine di questo turno non subisce niente dagli attacchi. */
  protettaFinoAlTurno?: number;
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
  /** Il mana del tuo turno, prima delle penalità: cresce di uno a ogni turno fino a `MANA_MASSIMO`. */
  manaMassimo: number;
  /** Quanto mana in meno avrai nel tuo prossimo turno (sovraccarico, togli-mana). */
  menoMana: number;
  /**
   * Le carte premio, coperte: le prime `PREMI` del mazzo dopo le mani iniziali. Ne prendi una in
   * mano per ogni creatura avversaria che cade (anche per un colpo che si è data da sola). Non si
   * pescano e nessun aiuto le cerca.
   */
  premi: string[];
  /**
   * Quanti premi hai preso: vinci quando arrivano a `PREMI`. Si contano a parte invece di guardare
   * se `premi` è vuoto perché un array vuoto non dice se i premi li hai presi o se non c'erano: con
   * un mazzo troppo corto si vinceva al primo controllo dei KO, senza averne fatto nessuno.
   */
  premiPresi: number;
}

type DatiVoce =
  | { v: "messaggio" }
  | { v: "moneta"; testa: boolean }
  | { v: "pesca"; quante: number }
  /** Una creatura evocata (o cercata da un attacco) arriva in campo. */
  | { v: "in-campo"; carta: string; posto: Posto }
  | { v: "evolve"; carta: string; posto: Posto }
  | { v: "aiuto"; carta: string }
  | { v: "attacco"; carta: string; attacco: string }
  /** `lato` è chi SUBISCE. */
  | { v: "danno"; posto: Posto; quanto: number; effetto: "debolezza" | "resistenza" | null }
  | { v: "cura"; posto: Posto; quanto: number }
  /** Sempre sull'attiva di `lato`. */
  | { v: "condizione"; condizione: Condizione | "guarita" }
  /** L'attiva di `lato` è cambiata (ritirata, scambio, promozione dopo un KO). */
  | { v: "scambio" }
  | { v: "ko"; carta: string; posto: Posto }
  /**
   * `lato` prende un premio (la prima carta dei suoi premi va in fondo alla mano): è chi ha davanti
   * la creatura caduta. `restano` quanti premi gli restano dopo questo.
   */
  | { v: "premio"; restano: number }
  /**
   * Il mana di `lato` è cambiato: `mana` è quanto ne ha adesso, `meno` quanto ne avrà in meno nel
   * suo prossimo turno (sovraccarico, sabbia, fonte). Tutti e due, così lo schermo che rigioca le
   * voci mostra la penalità nel momento in cui arriva, non a fine animazione.
   */
  | { v: "mana"; mana: number; meno: number; penalita?: true }
  | { v: "turno"; turno: number }
  | { v: "fine"; vincitore: Lato | "pareggio" };

/** Una cosa successa nel duello. `lato` = di chi è (vedi i commenti sui singoli casi). */
export type Voce = DatiVoce & { lato: Lato | null; testo: string };

export interface StatoDuello extends ConSeme {
  giocatori: [Giocatore, Giocatore];
  fase: "preparazione" | "turno" | "promozione" | "fine";
  /** Contatore dei turni: 1 è il primo turno di chi comincia, 2 il primo dell'altro. */
  turno: number;
  diTurno: Lato;
  primo: Lato;
  ritirataFatta: boolean;
  /** Chi deve scegliere una nuova attiva dopo un KO. */
  daPromuovere: Lato[];
  dopoPromozione: "fine-turno" | "inizio-turno" | null;
  vincitore: Lato | "pareggio" | null;
  motivo: string | null;
  registro: Voce[];
  prossimoId: number;
}

/** Il bersaglio di un aiuto: una tua creatura, una avversaria, o una carta del mazzo/degli scarti. */
export interface Bersaglio {
  posto?: Posto;
  avversario?: Posto;
  indice?: number;
}

export type Azione =
  /** Evoca la creatura in mano all'indice `mano` in panchina, pagando il suo costo. */
  | { a: "panchina"; mano: number }
  /** Gioca l'evoluzione in mano sopra la creatura in `posto`, pagando `costoEvoluzione`. */
  | { a: "evolvi"; mano: number; posto: Posto }
  | { a: "aiuto"; mano: number; bersaglio?: Bersaglio }
  | { a: "ritirata"; panchina: number }
  | { a: "attacca"; attacco: number }
  | { a: "passa" }
  | { a: "promuovi"; panchina: number };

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

export function pvRimasti(ig: InGioco): number {
  return Math.max(0, cartaCreatura(ig.carta).pv - ig.danni);
}

function haCondizione(ig: InGioco, c: Condizione): boolean {
  return c === "avvelenato" ? ig.veleno : ig.stato === c;
}

/** Il nome di una creatura in una frase: «Favillo» se è tua, «Favillo di Rino» se è sua. */
function chi(s: StatoDuello, lato: Lato, ig: InGioco | string): string {
  const nome = carta(typeof ig === "string" ? ig : ig.carta).nome;
  return lato === 0 ? nome : `${nome} di ${s.giocatori[1].nome}`;
}

/** Il soggetto di una frase: «tu» coniugato, o il nome dell'avversario. */
function frase(s: StatoDuello, lato: Lato, tu: string, lui: string): string {
  return lato === 0 ? tu : `${s.giocatori[1].nome} ${lui}`;
}

function registra(s: StatoDuello, voce: Voce): void {
  s.registro.push(voce);
}

function messaggio(s: StatoDuello, testo: string, lato: Lato | null = null): void {
  registra(s, { v: "messaggio", lato, testo });
}

function moneta(s: StatoDuello, lato: Lato, perche: string): boolean {
  const testa = casuale(s) < 0.5;
  registra(s, { v: "moneta", lato, testa, testo: `${perche}: ${testa ? "testa" : "croce"}!` });
  return testa;
}

function pesca(s: StatoDuello, lato: Lato, quante: number): number {
  const g = s.giocatori[lato];
  const n = Math.min(quante, g.mazzo.length);
  if (n === 0) return 0;
  g.mano.push(...g.mazzo.splice(0, n));
  const carte = n === 1 ? "una carta" : `${n} carte`;
  registra(s, { v: "pesca", lato, quante: n, testo: frase(s, lato, `Peschi ${carte}.`, `pesca ${carte}.`) });
  return n;
}

function nuovaInGioco(s: StatoDuello, id: string): InGioco {
  return { id: s.prossimoId++, carta: id, sotto: [], danni: 0, veleno: false, stato: null, entrataAlTurno: s.turno };
}

/** Togliere una creatura dall'attiva (in panchina) toglie condizioni e protezione. */
function pulisci(ig: InGioco): void {
  ig.veleno = false;
  ig.stato = null;
  delete ig.paralisiFinoAlTurno;
  delete ig.protettaFinoAlTurno;
}

function colpisci(s: StatoDuello, lato: Lato, posto: Posto, danno: number, tipoAttacco: Tipo | null): number {
  const ig = prendi(s.giocatori[lato], posto);
  if (!ig) return 0;
  let d = danno;
  let effetto: "debolezza" | "resistenza" | null = null;
  if (tipoAttacco && posto === "attiva") {
    const c = cartaCreatura(ig.carta);
    if (c.debolezza === tipoAttacco) {
      d *= MOLTIPLICATORE_DEBOLEZZA;
      effetto = "debolezza";
    } else if (c.resistenza === tipoAttacco) {
      d = Math.max(0, d - SCONTO_RESISTENZA);
      effetto = "resistenza";
    }
  }
  if (d <= 0) {
    if (effetto === "resistenza") messaggio(s, `${chi(s, lato, ig)} resiste: nessun danno.`, lato);
    return 0;
  }
  ig.danni += d;
  const nota = effetto === "debolezza" ? " È il suo punto debole!" : effetto === "resistenza" ? " Resiste in parte." : "";
  registra(s, { v: "danno", lato, posto, quanto: d, effetto, testo: `${chi(s, lato, ig)} subisce ${d} danni.${nota}` });
  return d;
}

function cura(s: StatoDuello, lato: Lato, posto: Posto, quanto: number): void {
  const ig = prendi(s.giocatori[lato], posto);
  if (!ig || ig.danni === 0) return;
  const q = Math.min(quanto, ig.danni);
  ig.danni -= q;
  registra(s, { v: "cura", lato, posto, quanto: q, testo: `${chi(s, lato, ig)} recupera ${q} PV.` });
}

/** Spende mana di chi gioca. Le mosse legali lo controllano prima: qui un conto in rosso è un errore. */
function spendi(s: StatoDuello, lato: Lato, quanto: number): void {
  const g = s.giocatori[lato];
  if (quanto > g.mana) throw new Error(`Mana insufficiente: servono ${quanto}, ce ne sono ${g.mana}.`);
  g.mana -= quanto;
}

/** Mana in meno nel prossimo turno di `lato` (si somma: due sovraccarichi pesano il doppio). */
function menoMana(s: StatoDuello, lato: Lato, quanto: number, perche: string): void {
  if (quanto <= 0) return;
  const g = s.giocatori[lato];
  g.menoMana += quanto;
  const n = quanto === 1 ? "un mana" : `${quanto} mana`;
  const testo = `${perche}: ${frase(s, lato, `nel tuo prossimo turno avrai ${n} in meno.`, `avrà ${n} in meno nel suo prossimo turno.`)}`;
  registra(s, { v: "mana", lato, mana: g.mana, meno: g.menoMana, penalita: true, testo });
}

function applicaCondizione(s: StatoDuello, lato: Lato, c: Condizione): void {
  const ig = s.giocatori[lato].attiva;
  if (!ig) return;
  if (c === "avvelenato") ig.veleno = true;
  else {
    ig.stato = c;
    if (c === "paralizzato") ig.paralisiFinoAlTurno = s.turno + 1;
    else delete ig.paralisiFinoAlTurno;
  }
  const dice: Record<Condizione, string> = {
    avvelenato: "è avvelenato",
    addormentato: "si addormenta",
    paralizzato: "è paralizzato",
    confuso: "è confuso",
  };
  registra(s, { v: "condizione", lato, condizione: c, testo: `${chi(s, lato, ig)} ${dice[c]}!` });
}

function termina(s: StatoDuello, vincitore: Lato | "pareggio", motivo: string): void {
  s.fase = "fine";
  s.vincitore = vincitore;
  s.motivo = motivo;
  s.daPromuovere = [];
  // A duello finito non c'è un prossimo turno: niente mana né «−1 al prossimo turno» sul tavolo.
  for (const g of s.giocatori) {
    g.mana = 0;
    g.menoMana = 0;
  }
  const testo =
    vincitore === "pareggio" ? `Pareggio! ${motivo}` : vincitore === 0 ? `Hai vinto! ${motivo}` : `Ha vinto ${s.giocatori[1].nome}. ${motivo}`;
  registra(s, { v: "fine", lato: null, vincitore, testo });
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Inizio del duello
// ─────────────────────────────────────────────────────────────────────────────────────────────

export interface OpzioniDuello {
  seme: number;
  /** [il tuo mazzo, quello dell'avversario]: id di carta, con almeno una Base. */
  mazzi: [string[], string[]];
  /** [il tuo nome, quello dell'avversario]. */
  nomi: [string, string];
}

/**
 * Prepara il tavolo: chi comincia (una moneta), il mazzo mescolato, le 5 carte (ripescate finché
 * c'è una Base), le `PREMI` carte premio messe da parte, poi le carte in più per i rimescolamenti
 * dell'altro e quella di chi gioca per secondo. Poi si aspetta che entrambi scelgano l'attiva con
 * `prepara`. Un mazzo che non basta per la mano e i premi è un errore, non un duello strano.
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
    manaMassimo: 0,
    menoMana: 0,
    premi: [],
    premiPresi: 0,
  });
  const s: StatoDuello = {
    seme: o.seme,
    giocatori: [vuoto(o.nomi[0]), vuoto(o.nomi[1])],
    fase: "preparazione",
    turno: 0,
    diTurno: 0,
    primo: 0,
    ritirataFatta: false,
    daPromuovere: [],
    dopoPromozione: null,
    vincitore: null,
    motivo: null,
    registro: [],
    prossimoId: 1,
  };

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
    if (!o.mazzi[l].some(eBase)) throw new Error(`Il mazzo di ${g.nome} non ha creature Base.`);
    const servono = MANO_INIZIALE + PREMI;
    if (o.mazzi[l].length < servono) {
      throw new Error(`Il mazzo di ${g.nome} ha ${o.mazzi[l].length} carte: ne servono almeno ${servono} (${MANO_INIZIALE} in mano e ${PREMI} premi).`);
    }
    g.mazzo = mescola(s, [...o.mazzi[l]]);
    g.mano = g.mazzo.splice(0, MANO_INIZIALE);
    while (!g.mano.some(eBase)) {
      rimescolamenti[l]++;
      g.mazzo.push(...g.mano);
      mescola(s, g.mazzo);
      g.mano = g.mazzo.splice(0, MANO_INIZIALE);
    }
    if (rimescolamenti[l]) {
      const volte = rimescolamenti[l] === 1 ? "una volta" : `${rimescolamenti[l]} volte`;
      messaggio(s, frase(s, l, `Nessuna creatura Base in mano: hai rimescolato ${volte}.`, `non aveva creature Base: ha rimescolato ${volte}.`), l);
    }
  }
  // I premi subito dopo le mani, PRIMA delle carte in più: così le carte che servono sono sempre
  // mano + premi, e il controllo qui sopra basta. Nell'ordine di prima dipendevano anche dai
  // rimescolamenti (cioè dal seme), e un mazzo corto restava con meno premi del dovuto. Coi mazzi
  // validi non cambia nient'altro: il mazzo è già mescolato e né la messa da parte né le pescate
  // tirano dadi, quindi cambia solo QUALI carte del mazzo mescolato finiscono nei premi e quali in
  // mano (chi gioca per secondo pesca la carta sotto i premi invece di quella sopra). Non c'è una
  // voce nel registro: i dorsi sono sul tavolo fin dall'inizio.
  for (const g of s.giocatori) g.premi = g.mazzo.splice(0, PREMI);
  for (const l of [0, 1] as Lato[]) {
    const extra = rimescolamenti[altro(l)] + (l === s.primo ? 0 : 1);
    if (extra) pesca(s, l, extra);
  }
  return s;
}

/** Sceglie l'attiva (indice nella mano: una creatura Base). È gratis. */
export function prepara(s0: StatoDuello, lato: Lato, attiva: number): StatoDuello {
  if (s0.fase !== "preparazione") throw new Error("Il duello è già cominciato.");
  const g0 = s0.giocatori[lato];
  if (g0.pronto) throw new Error("Hai già preparato il campo.");
  if (!eBase(g0.mano[attiva] ?? "")) throw new Error("Come attiva si sceglie una creatura Base della mano.");

  const s = clona(s0);
  const g = s.giocatori[lato];
  const id = g.mano.splice(attiva, 1)[0];
  g.attiva = nuovaInGioco(s, id);
  g.pronto = true;

  if (s.giocatori[0].pronto && s.giocatori[1].pronto) {
    messaggio(s, "Il duello comincia!");
    iniziaTurno(s, s.primo);
  }
  return s;
}

/** Le creature Base nella mano (indici): fra queste si sceglie l'attiva. */
export function basiInMano(g: Giocatore): number[] {
  return g.mano.map((id, i) => (eBase(id) ? i : -1)).filter((i) => i >= 0);
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Il turno
// ─────────────────────────────────────────────────────────────────────────────────────────────

function iniziaTurno(s: StatoDuello, lato: Lato): void {
  s.turno++;
  s.diTurno = lato;
  s.ritirataFatta = false;
  s.fase = "turno";
  registra(s, { v: "turno", lato, turno: s.turno, testo: lato === 0 ? "Tocca a te." : `Tocca a ${s.giocatori[1].nome}.` });
  const g = s.giocatori[lato];
  g.manaMassimo = Math.min(MANA_MASSIMO, g.manaMassimo + 1);
  g.mana = Math.max(0, g.manaMassimo - g.menoMana);
  const meno = g.manaMassimo - g.mana;
  g.menoMana = 0;
  const quanti = g.mana === 1 ? "un mana" : `${g.mana} mana`;
  registra(s, {
    v: "mana",
    lato,
    mana: g.mana,
    meno: 0,
    testo: frase(s, lato, `Hai ${quanti}`, `ha ${quanti}`) + (meno ? ` (${meno} in meno).` : "."),
  });
  if (g.mazzo.length === 0) {
    termina(s, altro(lato), lato === 0 ? "Non hai più carte da pescare." : `${g.nome} non ha più carte da pescare.`);
    return;
  }
  pesca(s, lato, 1);
}

/**
 * Fra un turno e l'altro: il mana avanzato si perde; poi veleno, sveglia, fine della paralisi
 * (prima l'attiva di chi ha appena giocato), poi i KO che ne vengono fuori, poi il turno dell'altro.
 */
function fineTurno(s: StatoDuello): void {
  const giocato = s.diTurno;
  s.giocatori[giocato].mana = 0;
  for (const l of [giocato, altro(giocato)]) {
    const ig = s.giocatori[l].attiva;
    if (!ig) continue;
    if (ig.veleno) {
      messaggio(s, `${chi(s, l, ig)} soffre per il veleno.`, l);
      colpisci(s, l, "attiva", DANNO_VELENO, null);
    }
    if (ig.stato === "addormentato") {
      if (moneta(s, l, `${chi(s, l, ig)} prova a svegliarsi`)) {
        ig.stato = null;
        registra(s, { v: "condizione", lato: l, condizione: "guarita", testo: `${chi(s, l, ig)} si sveglia.` });
      } else messaggio(s, `${chi(s, l, ig)} dorme ancora.`, l);
    }
    if (ig.stato === "paralizzato" && (ig.paralisiFinoAlTurno ?? 0) <= s.turno) {
      ig.stato = null;
      delete ig.paralisiFinoAlTurno;
      registra(s, { v: "condizione", lato: l, condizione: "guarita", testo: `${chi(s, l, ig)} non è più paralizzato.` });
    }
  }
  controllaKO(s);
  if (s.fase === "fine") return;
  if (s.daPromuovere.length) {
    s.fase = "promozione";
    s.dopoPromozione = "inizio-turno";
    return;
  }
  iniziaTurno(s, altro(giocato));
}

/**
 * Toglie dal campo le creature KO (con gli stadi sotto), dà i premi, decide se qualcuno ha vinto e
 * chi deve scegliere una nuova attiva. Ogni creatura KO fa prendere un premio a chi l'aveva
 * davanti, anche se è caduta per il veleno, per un colpo alla panchina o per un colpo dato a sé.
 */
function controllaKO(s: StatoDuello): void {
  for (const l of [altro(s.diTurno), s.diTurno]) {
    const g = s.giocatori[l];
    const avversario = s.giocatori[altro(l)];
    const via = (ig: InGioco, posto: Posto) => {
      g.scarti.push(ig.carta, ...ig.sotto);
      registra(s, { v: "ko", lato: l, carta: ig.carta, posto, testo: `${chi(s, l, ig)} è KO!` });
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
      // «Hai mandato KO» sarebbe falso quando l'ultima è caduta per un colpo dato a sé stessa: si
      // dice solo dei premi.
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

function dopoAttacco(s: StatoDuello): void {
  // L'attacco chiude il turno: il mana avanzato si perde adesso, non dopo la promozione (fineTurno
  // lo azzererebbe comunque), se no durante la scelta della nuova attiva le gemme restano accese.
  s.giocatori[s.diTurno].mana = 0;
  controllaKO(s);
  if (s.fase === "fine") return;
  if (s.daPromuovere.length) {
    s.fase = "promozione";
    s.dopoPromozione = "fine-turno";
    return;
  }
  fineTurno(s);
}

/** Può attaccare (o ritirarsi): né addormentata né paralizzata. */
export function puoMuoversi(ig: InGioco): boolean {
  return ig.stato !== "addormentato" && ig.stato !== "paralizzato";
}

/** Il costo dell'attacco è già stato pagato da `esegui`. */
function risolviAttacco(s: StatoDuello, lato: Lato, indice: number): void {
  const g = s.giocatori[lato];
  const av = s.giocatori[altro(lato)];
  const att = g.attiva!;
  const c = cartaCreatura(att.carta);
  const a = c.attacchi[indice];
  registra(s, { v: "attacco", lato, carta: att.carta, attacco: a.nome, testo: `${chi(s, lato, att)} usa ${a.nome}!` });

  if (att.stato === "confuso" && !moneta(s, lato, `${chi(s, lato, att)} è confuso`)) {
    messaggio(s, `${chi(s, lato, att)} si colpisce da solo!`, lato);
    colpisci(s, lato, "attiva", DANNO_CONFUSIONE, null);
    dopoAttacco(s);
    return;
  }

  const dif = av.attiva!;
  const protetta = (dif.protettaFinoAlTurno ?? -1) >= s.turno;
  let danno = a.danno;
  let annullato = false;
  for (const e of a.effetti) {
    if (e.e === "moneta-extra" && moneta(s, lato, a.nome)) danno += e.danno;
    if (e.e === "moneta-o-niente" && !moneta(s, lato, a.nome)) annullato = true;
    if (e.e === "monete") {
      let teste = 0;
      for (let k = 0; k < e.quante; k++) if (moneta(s, lato, `${a.nome} (${k + 1}ª)`)) teste++;
      danno = a.danno * teste;
    }
    if (e.e === "potenzia") {
      const extra = Math.min(e.max, g.mana);
      if (extra > 0) {
        g.mana -= extra;
        danno += extra * e.danno;
        const n = extra === 1 ? "un mana" : `${extra} mana`;
        // Una voce «mana», non un messaggio: così lo schermo vede scendere la gemma insieme al testo.
        registra(s, { v: "mana", lato, mana: g.mana, meno: g.menoMana, testo: frase(s, lato, `Potenzia: spendi ${n} in più.`, `spende ${n} in più.`) });
      }
    }
    if (e.e === "per-danno-subito") danno += Math.floor(att.danni / 10) * e.danno;
    if (e.e === "bonus-condizione" && haCondizione(dif, e.condizione)) danno += e.danno;
  }

  if (annullato) {
    messaggio(s, "Non succede niente.", lato);
    dopoAttacco(s);
    return;
  }
  if (protetta) messaggio(s, `${chi(s, altro(lato), dif)} è protetto: l'attacco non gli fa niente.`, altro(lato));
  else if (danno > 0) colpisci(s, altro(lato), "attiva", danno, c.tipo);

  for (const e of a.effetti) {
    switch (e.e) {
      case "condizione":
        if (!protetta && (!e.moneta || moneta(s, lato, a.nome))) applicaCondizione(s, altro(lato), e.condizione);
        break;
      case "cura-se":
        cura(s, lato, "attiva", e.quanto);
        break;
      case "danno-a-se":
        if (!e.moneta || !moneta(s, lato, a.nome)) {
          messaggio(s, `${chi(s, lato, att)} si fa male.`, lato);
          colpisci(s, lato, "attiva", e.quanto, null);
        }
        break;
      case "panchina-avversaria":
        av.panchina.forEach((_, k) => colpisci(s, altro(lato), k, e.quanto, null));
        break;
      case "panchina-propria":
        g.panchina.forEach((_, k) => colpisci(s, lato, k, e.quanto, null));
        break;
      case "sovraccarico":
        menoMana(s, lato, e.quanto, "Sovraccarico");
        break;
      case "togli-mana":
        if (!protetta && (!e.moneta || moneta(s, lato, a.nome))) menoMana(s, altro(lato), 1, a.nome);
        break;
      case "pesca":
        pesca(s, lato, e.quante);
        break;
      case "cerca-base": {
        const k = g.mazzo.findIndex(eBase);
        if (k >= 0 && g.panchina.length < POSTI_PANCHINA) {
          const id = g.mazzo.splice(k, 1)[0];
          g.panchina.push(nuovaInGioco(s, id));
          mescola(s, g.mazzo);
          registra(s, { v: "in-campo", lato, carta: id, posto: g.panchina.length - 1, testo: `${chi(s, lato, id)} arriva in panchina.` });
        } else messaggio(s, "Non trova nessuno.", lato);
        break;
      }
      case "protezione":
        if (!e.moneta || moneta(s, lato, a.nome)) {
          att.protettaFinoAlTurno = s.turno + 1;
          messaggio(s, `${chi(s, lato, att)} si mette al riparo.`, lato);
        }
        break;
    }
  }
  dopoAttacco(s);
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Aiuti
// ─────────────────────────────────────────────────────────────────────────────────────────────

/**
 * I bersagli possibili di un aiuto (il mana lo controlla `possibili`). `[undefined]` = si gioca
 * senza scegliere niente; `[]` = ora non si può giocare (giocarlo non farebbe niente, ed è meglio
 * non sprecarlo per sbaglio).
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
  switch (c.effetto) {
    case "pesca-2":
      return g.mazzo.length ? [undefined] : [];
    case "cura-30":
    case "cura-tutto":
      return danneggiati.map((posto) => ({ posto }));
    case "guarisci":
      return g.attiva && (g.attiva.veleno || g.attiva.stato) ? [undefined] : [];
    case "scambia":
      return g.attiva ? g.panchina.map((_, i) => ({ posto: i })) : [];
    case "cerca-creatura":
      return primiPerCarta(g.mazzo, eCreatura);
    case "mana-2":
    case "togli-mana":
      return [undefined];
    case "recupera-creatura":
      return primiPerCarta(g.scarti, eCreatura);
    case "rimescola-5":
      return g.mazzo.length + g.mano.length > 1 ? [undefined] : [];
    case "richiama":
      return av.attiva ? av.panchina.map((_, i) => ({ avversario: i })) : [];
  }
}

/** Il costo dell'aiuto è già stato pagato da `esegui`. */
function giocaAiuto(s: StatoDuello, lato: Lato, mano: number, b: Bersaglio | undefined): void {
  const g = s.giocatori[lato];
  const av = s.giocatori[altro(lato)];
  const id = g.mano.splice(mano, 1)[0];
  const c = carta(id) as CartaAiuto;
  registra(s, { v: "aiuto", lato, carta: id, testo: frase(s, lato, `Giochi ${c.nome}.`, `gioca ${c.nome}.`) });
  switch (c.effetto) {
    case "pesca-2":
      pesca(s, lato, 2);
      break;
    case "cura-30":
      cura(s, lato, b!.posto!, CURA_BORRACCIA);
      break;
    case "cura-tutto": {
      const ig = prendi(g, b!.posto!)!;
      cura(s, lato, b!.posto!, ig.danni);
      menoMana(s, lato, SOVRACCARICO_FONTE, c.nome);
      break;
    }
    case "guarisci": {
      const ig = g.attiva!;
      pulisci(ig);
      registra(s, { v: "condizione", lato, condizione: "guarita", testo: `${chi(s, lato, ig)} sta di nuovo bene.` });
      break;
    }
    case "scambia": {
      const i = b!.posto as number;
      const vecchia = g.attiva!;
      pulisci(vecchia);
      g.attiva = g.panchina[i];
      g.panchina[i] = vecchia;
      registra(s, { v: "scambio", lato, testo: `${chi(s, lato, g.attiva)} entra in campo.` });
      break;
    }
    case "cerca-creatura": {
      const trovata = g.mazzo.splice(b!.indice!, 1)[0];
      g.mano.push(trovata);
      mescola(s, g.mazzo);
      messaggio(s, frase(s, lato, `Prendi ${carta(trovata).nome} dal mazzo.`, `prende ${carta(trovata).nome} dal mazzo.`), lato);
      break;
    }
    case "mana-2": {
      g.mana += MANA_RETE;
      registra(s, { v: "mana", lato, mana: g.mana, meno: g.menoMana, testo: frase(s, lato, `Hai ${MANA_RETE} mana in più.`, `ha ${MANA_RETE} mana in più.`) });
      break;
    }
    case "recupera-creatura": {
      const presa = g.scarti.splice(b!.indice!, 1)[0];
      g.mano.push(presa);
      messaggio(s, frase(s, lato, `Riprendi ${carta(presa).nome} dagli scarti.`, `riprende ${carta(presa).nome} dagli scarti.`), lato);
      break;
    }
    case "togli-mana":
      menoMana(s, altro(lato), MANA_TOLTO_SABBIA, c.nome);
      break;
    case "rimescola-5":
      g.mazzo.push(...g.mano);
      g.mano = [];
      mescola(s, g.mazzo);
      pesca(s, lato, MANO_INIZIALE);
      break;
    case "richiama": {
      const i = b!.avversario as number;
      const vecchia = av.attiva!;
      pulisci(vecchia);
      av.attiva = av.panchina[i];
      av.panchina[i] = vecchia;
      registra(s, { v: "scambio", lato: altro(lato), testo: `${chi(s, altro(lato), av.attiva)} viene trascinato in campo!` });
      break;
    }
  }
  g.scarti.push(id);
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Le mosse legali e la loro esecuzione
// ─────────────────────────────────────────────────────────────────────────────────────────────

/** Quanto mana costa una mossa a chi la fa, adesso (0 per passare e promuovere). */
export function costoMossa(s: StatoDuello, lato: Lato, az: Azione): number {
  const g = s.giocatori[lato];
  switch (az.a) {
    case "panchina":
    case "aiuto":
      return carta(g.mano[az.mano]).costo;
    case "evolvi":
      return costoEvoluzione(g.mano[az.mano]);
    case "ritirata":
      return COSTO_RITIRATA;
    case "attacca":
      return g.attiva ? cartaCreatura(g.attiva.carta).attacchi[az.attacco].costo : 0;
    case "passa":
    case "promuovi":
      return 0;
  }
}

/** Chi comincia non attacca nel suo primo turno (il turno 1 del duello). */
export function puoAttaccareOra(s: StatoDuello): boolean {
  return s.turno > 1;
}

/** Tutte le mosse che `lato` può fare adesso, mana compreso. Vuoto se non tocca a lui. */
export function possibili(s: StatoDuello, lato: Lato): Azione[] {
  const g = s.giocatori[lato];
  if (s.fase === "promozione") return s.daPromuovere.includes(lato) ? g.panchina.map((_, i) => ({ a: "promuovi", panchina: i })) : [];
  if (s.fase !== "turno" || s.diTurno !== lato) return [];

  const fuori: Azione[] = [];
  const campo = posti(g);
  g.mano.forEach((id, mano) => {
    const c = carta(id);
    if (c.genere === "creatura") {
      if (g.panchina.length < POSTI_PANCHINA && c.costo <= g.mana) fuori.push({ a: "panchina", mano });
      if (c.evolveDa && costoEvoluzione(id) <= g.mana) {
        for (const posto of campo) if (prendi(g, posto)!.carta === c.evolveDa) fuori.push({ a: "evolvi", mano, posto });
      }
    } else if (c.costo <= g.mana) {
      for (const b of bersagliAiuto(s, lato, c)) fuori.push(b ? { a: "aiuto", mano, bersaglio: b } : { a: "aiuto", mano });
    }
  });

  const att = g.attiva;
  if (att && puoMuoversi(att)) {
    if (!s.ritirataFatta && g.panchina.length && g.mana >= COSTO_RITIRATA) {
      g.panchina.forEach((_, panchina) => fuori.push({ a: "ritirata", panchina }));
    }
    if (puoAttaccareOra(s)) {
      cartaCreatura(att.carta).attacchi.forEach((a, attacco) => {
        if (a.costo <= g.mana) fuori.push({ a: "attacca", attacco });
      });
    }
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
  spendi(s, lato, costoMossa(s, lato, az));
  switch (az.a) {
    case "panchina": {
      const id = g.mano.splice(az.mano, 1)[0];
      g.panchina.push(nuovaInGioco(s, id));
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
      const id = g.mano.splice(az.mano, 1)[0];
      const ig = prendi(g, az.posto)!;
      const prima = ig.carta;
      ig.sotto.push(prima);
      ig.carta = id;
      ig.entrataAlTurno = s.turno;
      ig.veleno = false;
      ig.stato = null;
      delete ig.paralisiFinoAlTurno;
      registra(s, { v: "evolve", lato, carta: id, posto: az.posto, testo: `${chi(s, lato, prima)} si evolve in ${carta(id).nome}!` });
      break;
    }
    case "aiuto":
      giocaAiuto(s, lato, az.mano, az.bersaglio);
      break;
    case "ritirata": {
      const vecchia = g.attiva!;
      pulisci(vecchia);
      g.attiva = g.panchina[az.panchina];
      g.panchina[az.panchina] = vecchia;
      s.ritirataFatta = true;
      registra(s, {
        v: "scambio",
        lato,
        testo: `${chi(s, lato, vecchia)} torna in panchina: entra ${carta(g.attiva.carta).nome}.`,
      });
      break;
    }
    case "attacca":
      risolviAttacco(s, lato, az.attacco);
      break;
    case "passa":
      messaggio(s, frase(s, lato, "Passi il turno.", "passa il turno."), lato);
      fineTurno(s);
      break;
    case "promuovi": {
      g.attiva = g.panchina.splice(az.panchina, 1)[0];
      registra(s, { v: "scambio", lato, testo: `${chi(s, lato, g.attiva)} entra in campo.` });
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
  }
  return s;
}

// ─────────────────────────────────────────────────────────────────────────────────────────────
// Previsioni (per l'interfaccia e per l'avversario guidato dal gioco)
// ─────────────────────────────────────────────────────────────────────────────────────────────

/**
 * Il mana che `lato` avrà per un attacco: quello che gli resta se è il suo turno, altrimenti
 * quello del suo prossimo turno (mana massimo +1, meno le penalità già segnate).
 */
export function manaPrevisto(s: StatoDuello, lato: Lato): number {
  const g = s.giocatori[lato];
  if (s.fase === "turno" && s.diTurno === lato) return g.mana;
  return Math.max(0, Math.min(MANA_MASSIMO, g.manaMassimo + 1) - g.menoMana);
}

/**
 * Il danno che ci si può aspettare da un attacco sull'attiva avversaria, adesso: le monete contano
 * a metà, debolezza e resistenza sì, la protezione azzera. Per «potenzia» conta il mana che
 * resterebbe dopo aver pagato l'attacco. Non tira nessuna moneta vera.
 */
export function dannoAtteso(s: StatoDuello, lato: Lato, a: Attacco, ig: InGioco | null = s.giocatori[lato].attiva): number {
  const dif = s.giocatori[altro(lato)].attiva;
  if (!ig || !dif) return 0;
  if ((dif.protettaFinoAlTurno ?? -1) >= s.turno + (s.diTurno === lato ? 0 : 1)) return 0;
  let danno = a.danno;
  let probabilita = 1;
  for (const e of a.effetti) {
    if (e.e === "moneta-extra") danno += e.danno / 2;
    if (e.e === "moneta-o-niente") probabilita = 0.5;
    if (e.e === "monete") danno = (a.danno * e.quante) / 2;
    if (e.e === "potenzia") danno += Math.min(e.max, Math.max(0, manaPrevisto(s, lato) - a.costo)) * e.danno;
    if (e.e === "per-danno-subito") danno += Math.floor(ig.danni / 10) * e.danno;
    if (e.e === "bonus-condizione" && haCondizione(dif, e.condizione)) danno += e.danno;
  }
  const c = cartaCreatura(dif.carta);
  const tipo = cartaCreatura(ig.carta).tipo;
  if (c.debolezza === tipo) danno *= MOLTIPLICATORE_DEBOLEZZA;
  else if (c.resistenza === tipo) danno = Math.max(0, danno - SCONTO_RESISTENZA);
  return danno * probabilita;
}
