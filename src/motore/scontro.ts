import { carta, type Carta } from "../dati/carte.ts";
import { creatura, type Mossa } from "../dati/creature.ts";
import { intero, mescola } from "./casuale.ts";
import { moltiplicatore, type Tipo } from "./tipi.ts";

/**
 * Le regole di uno scontro: la tua squadra contro una creatura selvatica.
 *
 * Tutte le funzioni che cambiano lo scontro (`giocaCarta`, `fineTurno`) sono PURE: ricevono uno
 * stato e ne restituiscono uno nuovo, senza toccare quello vecchio. L'interfaccia può quindi tenere
 * lo stato precedente per confrontarlo (chi è stato colpito?) e i test possono rigiocare una
 * partita identica partendo dallo stesso seme.
 *
 * La squadra combatte UNA creatura alla volta (`attivo`): è lei che prende i colpi, ed è il SUO
 * tipo che conta in difesa. Le carte invece vengono da tutta la squadra e restano giocabili anche
 * se la creatura che le ha portate è fuori combattimento: il mazzo è uno solo. Quando la creatura
 * in campo va KO entra la successiva; se non ne resta nessuna, lo scontro è perso.
 *
 * Il ritmo del turno:
 *   1. inizio del tuo turno → il tuo blocco sparisce, 3 di energia, peschi 5 carte, la creatura
 *      selvatica sceglie (e ti mostra) cosa farà;
 *   2. giochi carte finché vuoi e finché hai energia;
 *   3. fine turno → le carte in mano vanno negli scarti, il blocco della selvatica sparisce, lei
 *      esegue la mossa annunciata. Il TUO blocco resta fino al tuo turno successivo: è fatto per
 *      parare proprio quel colpo.
 */

export const ENERGIA_PER_TURNO = 3;
export const CARTE_PER_TURNO = 5;
export const MANO_MASSIMA = 10;
/** La cattura riesce se la selvatica ha al massimo questa frazione dei PV (0,35 con la Rete fine). */
export const SOGLIA_CATTURA = 0.25;
export const SOGLIA_CATTURA_RETE = 0.35;
/** Il Guscio: blocco all'inizio di ogni scontro. La Zanna: danni in più per carta. */
const BLOCCO_GUSCIO = 8;
const DANNO_ZANNA = 2;

export interface Combattente {
  creatura: string;
  pv: number;
  pvMax: number;
  blocco: number;
}

/** `forza`: danni in più su ogni colpo. Cresce con il piano della mappa. */
export interface Selvatica extends Combattente {
  forza: number;
}

/**
 * Una creatura della squadra fra uno scontro e l'altro: i PV si portano dietro, il blocco no.
 * `esperienza`: scontri vinti stando in squadra, conta per l'evoluzione (vedi `motore/run.ts`).
 */
export interface MembroSquadra {
  creatura: string;
  pv: number;
  pvMax: number;
  esperienza: number;
}

export type Esito = "in-corso" | "vittoria" | "sconfitta" | "catturata";

export interface StatoScontro {
  seme: number;
  turno: number;
  energia: number;
  squadra: Combattente[];
  /** Indice in `squadra` della creatura in campo. */
  attivo: number;
  nemico: Selvatica;
  /** Id delle carte. L'ultima dell'array è quella in cima: si pesca con pop(). */
  mazzo: string[];
  mano: string[];
  scarti: string[];
  /** Indice, nelle mosse della selvatica, della mossa che farà a fine turno. */
  intenzione: number;
  esito: Esito;
  /** I ninnoli della run: alcuni agiscono in battaglia (vedi `iniziaTurno`, `dannoCarta`). */
  ninnoli: string[];
  /** Cronaca in italiano, dalla più vecchia alla più recente. */
  registro: string[];
}

export const CARTE_BASE = [...Array<string>(4).fill("colpo"), ...Array<string>(4).fill("difesa"), "cattura"];

/** Il mazzo di partenza di una run: le carte base e le 3 carte della creatura iniziale. */
export function mazzoIniziale(idCreatura: string): string[] {
  return [...CARTE_BASE, ...creatura(idCreatura).carte];
}

/** Una creatura a PV pieni, come appena scelta o (nei test) messa in squadra. */
export function membro(idCreatura: string): MembroSquadra {
  const c = creatura(idCreatura);
  return { creatura: c.id, pv: c.pv, pvMax: c.pv, esperienza: 0 };
}

/**
 * Come cresce una selvatica atto per atto: PV moltiplicati per `pv` e `forza` di partenza, a cui
 * si aggiungono +12% di PV e +1 di forza a ogni piano. Il primo atto è quello della fase 1
 * (tarato col giocatore automatico: con +8% e +1 ogni due piani vinceva fino all'80% delle run).
 * Nel terzo atto le creature sono già evolute, quindi il moltiplicatore è più basso del secondo.
 */
export const CRESCITA_ATTO = [
  { pv: 1, forza: 0 },
  { pv: 1.3, forza: 2 },
  { pv: 1.1, forza: 3 },
];
/** Le élite: stessa creatura, più PV e più forza. In cambio lasciano un ninnolo. */
export const ELITE = { pv: 1.5, forza: 3 };

/**
 * PV e forza di una selvatica al piano `piano` (0 = il primo) dell'atto `atto` (0 = il primo).
 * I boss non crescono: i loro numeri sono già quelli dello scontro finale dell'atto.
 */
export function selvaticaAlPiano(idCreatura: string, piano: number, atto = 0, elite = false): Selvatica {
  const c = creatura(idCreatura);
  if (c.ruolo === "boss") return { creatura: c.id, pv: c.pv, pvMax: c.pv, blocco: 0, forza: 0 };
  const crescita = CRESCITA_ATTO[atto];
  const pv = Math.round(c.pv * (crescita.pv + 0.12 * piano) * (elite ? ELITE.pv : 1));
  return { creatura: c.id, pv, pvMax: pv, blocco: 0, forza: crescita.forza + piano + (elite ? ELITE.forza : 0) };
}

export function nuovoScontro(
  seme: number,
  squadra: MembroSquadra[],
  nemico: Selvatica,
  mazzo: string[],
  ninnoli: string[] = [],
): StatoScontro {
  const attivo = squadra.findIndex((m) => m.pv > 0);
  if (attivo < 0) throw new Error("Nessuna creatura della squadra può combattere.");
  const s: StatoScontro = {
    seme,
    turno: 0,
    energia: 0,
    squadra: squadra.map((m) => ({ ...m, blocco: 0 })),
    attivo,
    nemico: { ...nemico },
    mazzo: [...mazzo],
    mano: [],
    scarti: [],
    intenzione: 0,
    esito: "in-corso",
    ninnoli: [...ninnoli],
    registro: [
      creatura(nemico.creatura).ruolo === "boss"
        ? `${creatura(nemico.creatura).nome} si risveglia.`
        : `Ti sbarra la strada ${creatura(nemico.creatura).nome}, creatura selvatica.`,
    ],
  };
  mescola(s, s.mazzo);
  iniziaTurno(s);
  return s;
}

/** La creatura della squadra che sta combattendo adesso. */
export function inCampo(s: StatoScontro): Combattente {
  return s.squadra[s.attivo];
}

/** Il motivo è già scritto per il giocatore: l'interfaccia lo mostra così com'è. */
export type Giocabilita = { ok: true } | { ok: false; motivo: string };

export function puoGiocare(s: StatoScontro, indice: number): Giocabilita {
  if (s.esito !== "in-corso") return { ok: false, motivo: "Lo scontro è finito." };
  const id = s.mano[indice];
  if (id === undefined) return { ok: false, motivo: "Questa carta non è in mano." };
  const c = carta(id);
  if (c.costo > s.energia) return { ok: false, motivo: "Non hai abbastanza energia." };
  if (c.effetti.some((e) => e.tipo === "cattura")) {
    const suo = creatura(s.nemico.creatura);
    if (suo.ruolo === "boss") return { ok: false, motivo: `${suo.nome} non si lascia catturare.` };
    if (s.squadra.some((m) => m.creatura === suo.id)) return { ok: false, motivo: `Hai già ${suo.nome} in squadra.` };
    if (!sottoSoglia(s)) {
      return { ok: false, motivo: `È ancora troppo in forze: portala al ${Math.round(sogliaCattura(s) * 100)}% dei PV o meno.` };
    }
  }
  return { ok: true };
}

/** Vero se ADESSO una carta Cattura riuscirebbe. Per il cartello «Catturabile!». */
export function catturabile(s: StatoScontro): boolean {
  const suo = creatura(s.nemico.creatura);
  return suo.ruolo !== "boss" && !s.squadra.some((m) => m.creatura === suo.id) && sottoSoglia(s);
}

/** Lancia se la carta non si può giocare: l'interfaccia deve chiedere prima a `puoGiocare`. */
export function giocaCarta(stato: StatoScontro, indice: number): StatoScontro {
  const verifica = puoGiocare(stato, indice);
  if (!verifica.ok) throw new Error(verifica.motivo);

  const s = structuredClone(stato);
  const [id] = s.mano.splice(indice, 1);
  const c = carta(id);
  s.energia -= c.costo;
  const tuo = creatura(inCampo(s).creatura);
  const suo = creatura(s.nemico.creatura);

  for (const e of c.effetti) {
    switch (e.tipo) {
      case "danno": {
        const danno = dannoCarta(s, c, suo.tipo, e.valore);
        const subito = colpisci(s.nemico, danno);
        s.registro.push(`${tuo.nome} usa ${c.nome}: ${subito} danni${commentoTipo(c.elemento, suo.tipo)}.`);
        if (s.nemico.pv === 0) {
          s.esito = "vittoria";
          s.registro.push(`${suo.nome} è fuori combattimento.`);
        }
        break;
      }
      case "blocco":
        inCampo(s).blocco += e.valore;
        s.registro.push(`${tuo.nome} usa ${c.nome}: +${e.valore} di blocco.`);
        break;
      case "cura": {
        const m = inCampo(s);
        const prima = m.pv;
        m.pv = Math.min(m.pvMax, m.pv + e.valore);
        s.registro.push(`${tuo.nome} usa ${c.nome}: recupera ${m.pv - prima} PV.`);
        break;
      }
      case "pesca":
        pesca(s, e.valore);
        break;
      case "energia":
        s.energia += e.valore;
        s.registro.push(`${tuo.nome} usa ${c.nome}: +${e.valore} di energia.`);
        break;
      case "cattura":
        s.esito = "catturata";
        s.registro.push(`Hai catturato ${suo.nome}!`);
        break;
    }
    if (s.esito !== "in-corso") break;
  }

  // Negli scarti DOPO aver risolto gli effetti: se una «pesca» rimescola gli scarti, la carta
  // appena giocata non deve tornare subito in mano.
  s.scarti.push(id);
  return s;
}

export function fineTurno(stato: StatoScontro): StatoScontro {
  if (stato.esito !== "in-corso") return stato;
  const s = structuredClone(stato);
  s.scarti.push(...s.mano);
  s.mano = [];

  turnoSelvatica(s);
  if (s.esito === "in-corso") iniziaTurno(s);
  return s;
}

/**
 * Cosa farà la selvatica a fine turno, con il danno GIÀ CALCOLATO su forza e tipo della creatura
 * in campo (ma non sul tuo blocco: quello lo vedi da solo, e cambia mentre giochi le carte).
 */
export function intenzioneNemico(s: StatoScontro): {
  mossa: Mossa;
  danno: number | null;
  blocco: number | null;
  forza: number | null;
} {
  const mossa = creatura(s.nemico.creatura).mosse[s.intenzione];
  let danno: number | null = null;
  let blocco: number | null = null;
  let forza: number | null = null;
  for (const e of mossa.effetti) {
    if (e.tipo === "danno") danno = (danno ?? 0) + dannoSelvatica(s, e.valore);
    else if (e.tipo === "blocco") blocco = (blocco ?? 0) + e.valore;
    else forza = (forza ?? 0) + e.valore;
  }
  return { mossa, danno, blocco, forza };
}

/** La frazione dei PV sotto cui la Cattura riesce, in questo scontro. */
export function sogliaCattura(s: StatoScontro): number {
  return s.ninnoli.includes("rete-fine") ? SOGLIA_CATTURA_RETE : SOGLIA_CATTURA;
}

/** Il danno che una carta farebbe ADESSO alla selvatica, prima del suo blocco. Per l'interfaccia. */
export function dannoPrevisto(s: StatoScontro, c: Carta): number | null {
  const tipoNemico = creatura(s.nemico.creatura).tipo;
  let totale: number | null = null;
  for (const e of c.effetti) {
    if (e.tipo === "danno") totale = (totale ?? 0) + dannoCarta(s, c, tipoNemico, e.valore);
  }
  return totale;
}

// ─────────────────────────── interne ───────────────────────────

function sottoSoglia(s: StatoScontro): boolean {
  return s.nemico.pv <= Math.floor(s.nemico.pvMax * sogliaCattura(s));
}

function iniziaTurno(s: StatoScontro): void {
  s.turno += 1;
  const ha = (id: string) => s.ninnoli.includes(id);
  const primo = s.turno === 1;
  s.energia = ENERGIA_PER_TURNO + (ha("cuore-di-vetta") ? 1 : 0) + (primo && ha("pietra-focaia") ? 1 : 0);
  for (const m of s.squadra) m.blocco = 0;
  if (primo && ha("guscio")) inCampo(s).blocco += BLOCCO_GUSCIO;
  pesca(s, CARTE_PER_TURNO + (ha("astrolabio") ? 1 : 0) + (primo && ha("lente") ? 2 : 0));
  const suo = creatura(s.nemico.creatura);
  // Le creature «cicliche» (i boss) ripetono le mosse sempre nello stesso ordine: si possono
  // imparare, ed è il loro modo di essere giuste pur essendo forti.
  s.intenzione = suo.ciclica ? (s.turno - 1) % suo.mosse.length : intero(s, suo.mosse.length);
}

function turnoSelvatica(s: StatoScontro): void {
  const suo = creatura(s.nemico.creatura);
  s.nemico.blocco = 0;
  const mossa = suo.mosse[s.intenzione];
  for (const e of mossa.effetti) {
    if (e.tipo === "blocco") {
      s.nemico.blocco += e.valore;
      s.registro.push(`${suo.nome} usa ${mossa.nome}: +${e.valore} di blocco.`);
      continue;
    }
    if (e.tipo === "forza") {
      s.nemico.forza += e.valore;
      s.registro.push(`${suo.nome} usa ${mossa.nome}: +${e.valore} di forza.`);
      continue;
    }
    const bersaglio = inCampo(s);
    const tuo = creatura(bersaglio.creatura);
    const danno = dannoSelvatica(s, e.valore);
    const subito = colpisci(bersaglio, danno);
    const parato = danno - subito;
    s.registro.push(
      `${suo.nome} usa ${mossa.nome}: ${subito} danni a ${tuo.nome}` +
        (parato > 0 ? ` (${parato} parati)` : "") +
        `${commentoTipo(suo.tipo, tuo.tipo)}.`,
    );
    if (bersaglio.pv === 0) {
      s.registro.push(`${tuo.nome} non può più combattere.`);
      const prossimo = s.squadra.findIndex((m) => m.pv > 0);
      if (prossimo < 0) {
        s.esito = "sconfitta";
        return;
      }
      s.attivo = prossimo;
      s.registro.push(`Entra in campo ${creatura(s.squadra[prossimo].creatura).nome}.`);
    }
  }
}

/**
 * Pesca fino a `n` carte. Se il mazzo finisce rimescola gli scarti; se finiscono anche quelli si
 * ferma senza errore. Oltre `MANO_MASSIMA` la carta pescata va direttamente negli scarti.
 */
function pesca(s: StatoScontro, n: number): void {
  for (let i = 0; i < n; i++) {
    if (s.mazzo.length === 0) {
      if (s.scarti.length === 0) return;
      s.mazzo = mescola(s, s.scarti);
      s.scarti = [];
    }
    const id = s.mazzo.pop()!;
    if (s.mano.length < MANO_MASSIMA) s.mano.push(id);
    else s.scarti.push(id);
  }
}

/**
 * Prima consuma il blocco, poi i PV (mai sotto zero). Restituisce il danno che ha superato il
 * blocco: può essere più dei PV rimasti, ed è quello che il registro racconta.
 */
function colpisci(bersaglio: Combattente, danno: number): number {
  const assorbito = Math.min(bersaglio.blocco, danno);
  bersaglio.blocco -= assorbito;
  bersaglio.pv -= Math.min(bersaglio.pv, danno - assorbito);
  return danno - assorbito;
}

/** Arrotonda per DIFETTO: 9 × 1,5 = 13, 7 × 0,5 = 3. La Zanna si somma PRIMA del tipo. */
function dannoCarta(s: StatoScontro, c: Carta, tipoBersaglio: Tipo, valore: number): number {
  const base = valore + (s.ninnoli.includes("zanna") ? DANNO_ZANNA : 0);
  if (c.elemento === "neutro") return base;
  return Math.floor(base * moltiplicatore(c.elemento, tipoBersaglio));
}

/** La forza si somma PRIMA del tipo: anche lei è raddoppiata o dimezzata dal vantaggio. */
function dannoSelvatica(s: StatoScontro, valore: number): number {
  const suo = creatura(s.nemico.creatura);
  const tuo = creatura(inCampo(s).creatura);
  return Math.floor((valore + s.nemico.forza) * moltiplicatore(suo.tipo, tuo.tipo));
}

function commentoTipo(attacco: Tipo | "neutro", difesa: Tipo): string {
  if (attacco === "neutro") return "";
  const m = moltiplicatore(attacco, difesa);
  if (m > 1) return " — vantaggio di tipo!";
  if (m < 1) return " — svantaggio di tipo";
  return "";
}
