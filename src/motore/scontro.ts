import { carta, type Carta } from "../dati/carte.ts";
import { creatura, type Mossa } from "../dati/creature.ts";
import { intero, mescola } from "./casuale.ts";
import { moltiplicatore, type Tipo } from "./tipi.ts";

/**
 * Le regole di uno scontro: una creatura tua contro una selvatica.
 *
 * Tutte le funzioni che cambiano lo scontro (`giocaCarta`, `fineTurno`) sono PURE: ricevono uno
 * stato e ne restituiscono uno nuovo, senza toccare quello vecchio. L'interfaccia può quindi tenere
 * lo stato precedente per confrontarlo (chi è stato colpito?) e i test possono rigiocare una
 * partita identica partendo dallo stesso seme.
 *
 * Il ritmo del turno (come nei giochi di carte del genere):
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
/** La cattura riesce se la selvatica ha al massimo questa frazione dei PV. */
export const SOGLIA_CATTURA = 0.25;

export interface Combattente {
  creatura: string;
  pv: number;
  pvMax: number;
  blocco: number;
}

export type Esito = "in-corso" | "vittoria" | "sconfitta" | "catturata";

export interface StatoScontro {
  seme: number;
  turno: number;
  energia: number;
  giocatore: Combattente;
  nemico: Combattente;
  /** Id delle carte. L'ultima dell'array è quella in cima: si pesca con pop(). */
  mazzo: string[];
  mano: string[];
  scarti: string[];
  /** Indice, nelle mosse della selvatica, della mossa che farà a fine turno. */
  intenzione: number;
  esito: Esito;
  /** Cronaca in italiano, dalla più vecchia alla più recente. */
  registro: string[];
}

/** Il mazzo di partenza: 4 Colpo, 4 Difesa, 1 Cattura e le 3 carte della creatura. */
export function mazzoIniziale(idCreatura: string): string[] {
  return [
    ...Array<string>(4).fill("colpo"),
    ...Array<string>(4).fill("difesa"),
    "cattura",
    ...creatura(idCreatura).carte,
  ];
}

export function nuovoScontro(
  seme: number,
  idGiocatore: string,
  idNemico: string,
  mazzo: string[] = mazzoIniziale(idGiocatore),
): StatoScontro {
  const g = creatura(idGiocatore);
  const n = creatura(idNemico);
  const s: StatoScontro = {
    seme,
    turno: 0,
    energia: 0,
    giocatore: { creatura: g.id, pv: g.pv, pvMax: g.pv, blocco: 0 },
    nemico: { creatura: n.id, pv: n.pv, pvMax: n.pv, blocco: 0 },
    mazzo: [...mazzo],
    mano: [],
    scarti: [],
    intenzione: 0,
    esito: "in-corso",
    registro: [`Ti sbarra la strada ${n.nome}, creatura selvatica.`],
  };
  mescola(s, s.mazzo);
  iniziaTurno(s);
  return s;
}

/** Il motivo è già scritto per il giocatore: l'interfaccia lo mostra così com'è. */
export type Giocabilita = { ok: true } | { ok: false; motivo: string };

export function puoGiocare(s: StatoScontro, indice: number): Giocabilita {
  if (s.esito !== "in-corso") return { ok: false, motivo: "Lo scontro è finito." };
  const id = s.mano[indice];
  if (id === undefined) return { ok: false, motivo: "Questa carta non è in mano." };
  const c = carta(id);
  if (c.costo > s.energia) return { ok: false, motivo: "Non hai abbastanza energia." };
  if (c.effetti.some((e) => e.tipo === "cattura") && !catturabile(s)) {
    return { ok: false, motivo: "È ancora troppo in forze: portala al 25% dei PV o meno." };
  }
  return { ok: true };
}

/** Vero se la selvatica è abbastanza debole da essere catturata. */
export function catturabile(s: StatoScontro): boolean {
  return s.nemico.pv <= Math.floor(s.nemico.pvMax * SOGLIA_CATTURA);
}

/** Lancia se la carta non si può giocare: l'interfaccia deve chiedere prima a `puoGiocare`. */
export function giocaCarta(stato: StatoScontro, indice: number): StatoScontro {
  const verifica = puoGiocare(stato, indice);
  if (!verifica.ok) throw new Error(verifica.motivo);

  const s = structuredClone(stato);
  const [id] = s.mano.splice(indice, 1);
  const c = carta(id);
  s.energia -= c.costo;
  const tuo = creatura(s.giocatore.creatura);
  const suo = creatura(s.nemico.creatura);

  for (const e of c.effetti) {
    switch (e.tipo) {
      case "danno": {
        const danno = dannoCarta(c, suo.tipo, e.valore);
        const subito = colpisci(s.nemico, danno);
        s.registro.push(`${tuo.nome} usa ${c.nome}: ${subito} danni${commentoTipo(c.elemento, suo.tipo)}.`);
        if (s.nemico.pv === 0) {
          s.esito = "vittoria";
          s.registro.push(`${suo.nome} è fuori combattimento.`);
        }
        break;
      }
      case "blocco":
        s.giocatore.blocco += e.valore;
        s.registro.push(`${tuo.nome} usa ${c.nome}: +${e.valore} di blocco.`);
        break;
      case "cura": {
        const prima = s.giocatore.pv;
        s.giocatore.pv = Math.min(s.giocatore.pvMax, s.giocatore.pv + e.valore);
        s.registro.push(`${tuo.nome} usa ${c.nome}: recupera ${s.giocatore.pv - prima} PV.`);
        break;
      }
      case "pesca":
        pesca(s, e.valore);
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
  if (s.giocatore.pv === 0) {
    s.esito = "sconfitta";
    s.registro.push(`${creatura(s.giocatore.creatura).nome} non può più combattere.`);
    return s;
  }
  iniziaTurno(s);
  return s;
}

/**
 * Cosa farà la selvatica a fine turno, con il danno GIÀ CALCOLATO sul tipo della tua creatura
 * (ma non sul tuo blocco: quello lo vedi da solo, e cambia mentre giochi le carte).
 */
export function intenzioneNemico(s: StatoScontro): { mossa: Mossa; danno: number | null; blocco: number | null } {
  const suo = creatura(s.nemico.creatura);
  const tuo = creatura(s.giocatore.creatura);
  const mossa = suo.mosse[s.intenzione];
  let danno: number | null = null;
  let blocco: number | null = null;
  for (const e of mossa.effetti) {
    if (e.tipo === "danno") danno = (danno ?? 0) + Math.floor(e.valore * moltiplicatore(suo.tipo, tuo.tipo));
    else blocco = (blocco ?? 0) + e.valore;
  }
  return { mossa, danno, blocco };
}

/** Il danno che una carta farebbe ADESSO alla selvatica, prima del suo blocco. Per l'interfaccia. */
export function dannoPrevisto(s: StatoScontro, c: Carta): number | null {
  const tipoNemico = creatura(s.nemico.creatura).tipo;
  let totale: number | null = null;
  for (const e of c.effetti) {
    if (e.tipo === "danno") totale = (totale ?? 0) + dannoCarta(c, tipoNemico, e.valore);
  }
  return totale;
}

// ─────────────────────────── interne ───────────────────────────

function iniziaTurno(s: StatoScontro): void {
  s.turno += 1;
  s.energia = ENERGIA_PER_TURNO;
  s.giocatore.blocco = 0;
  pesca(s, CARTE_PER_TURNO);
  s.intenzione = intero(s, creatura(s.nemico.creatura).mosse.length);
}

function turnoSelvatica(s: StatoScontro): void {
  const suo = creatura(s.nemico.creatura);
  const tuo = creatura(s.giocatore.creatura);
  s.nemico.blocco = 0;
  const mossa = suo.mosse[s.intenzione];
  for (const e of mossa.effetti) {
    if (e.tipo === "danno") {
      const danno = Math.floor(e.valore * moltiplicatore(suo.tipo, tuo.tipo));
      const subito = colpisci(s.giocatore, danno);
      const parato = danno - subito;
      s.registro.push(
        `${suo.nome} usa ${mossa.nome}: ${subito} danni` +
          (parato > 0 ? ` (${parato} parati)` : "") +
          `${commentoTipo(suo.tipo, tuo.tipo)}.`,
      );
    } else {
      s.nemico.blocco += e.valore;
      s.registro.push(`${suo.nome} usa ${mossa.nome}: +${e.valore} di blocco.`);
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
  const subito = Math.min(bersaglio.pv, danno - assorbito);
  bersaglio.pv -= subito;
  return danno - assorbito;
}

/** Arrotonda per DIFETTO: 9 × 1,5 = 13, 7 × 0,5 = 3. */
function dannoCarta(c: Carta, tipoBersaglio: Tipo, valore: number): number {
  if (c.elemento === "neutro") return valore;
  return Math.floor(valore * moltiplicatore(c.elemento, tipoBersaglio));
}

function commentoTipo(attacco: Tipo | "neutro", difesa: Tipo): string {
  if (attacco === "neutro") return "";
  const m = moltiplicatore(attacco, difesa);
  if (m > 1) return " — vantaggio di tipo!";
  if (m < 1) return " — svantaggio di tipo";
  return "";
}
