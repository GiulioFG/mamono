import { haAspetti, type Aspetto } from "../carte/aspetti.ts";
import { BUSTE, type SerieBusta } from "../carte/buste.ts";
import type { Rarita } from "../carte/modello.ts";
import { casuale, type ConSeme } from "../motore/casuale.ts";
import { dorso } from "./dorsi.ts";

/**
 * L'ECONOMIA dell'avventura, tutta qui: la valuta, quanto costano le buste e quando si possono
 * comprare, quanto si guadagna, e la PROBABILITÀ delle cromatiche. Per cambiare l'equilibrio
 * del gioco si toccano questi numeri e basta (il negozio li mostra in chiaro, così chi gioca sa
 * cosa sta comprando).
 *
 * Puro: niente pagina. Lo usa `partita.ts`.
 */

/**
 * Il nome della valuta che vede chi gioca. Fino al 12/12/2026 erano le Conchiglie: nel codice
 * campi e funzioni si chiamano ancora `conchiglie` perché quei nomi stanno dentro i salvataggi
 * (`Partita.conchiglie`, `contatori.conchiglieGuadagnate`, la fine di una run della Scalata).
 * Rinominarli farebbe perdere il saldo a chi ha già una partita: il nome si cambia qui e basta.
 */
export const VALUTA = { una: "Monetina", tante: "Monetine" } as const;

/** «1 Monetina», «120 Monetine». */
export function conchiglie(n: number): string {
  return `${n} ${n === 1 ? VALUTA.una : VALUTA.tante}`;
}

/** Quello che si vince (obiettivi, sfide). Le buste vanno fra quelle da aprire. */
export interface Premio {
  conchiglie?: number;
  buste?: SerieBusta[];
  /**
   * Un dorso delle carte (l'id in `dorsi.ts`), dal 12/12/2026: solo negli obiettivi dei dorsi. Non
   * è una cosa che la partita riceve: il dorso è aperto da quando l'obiettivo è raggiunto, anche
   * prima di riscuoterlo (`dorsoSbloccato` in `obiettivi.ts`). Sta nel premio perché si legga e
   * si veda accanto alle Monetine, come ogni altra cosa che un obiettivo dà.
   */
  dorso?: string;
}

/** Un premio in parole, per i riquadri: «70 Monetine e una Busta Sorgente». */
export function testoPremio(premio: Premio): string {
  const pezzi: string[] = [];
  if (premio.conchiglie) pezzi.push(conchiglie(premio.conchiglie));
  const quante = new Map<SerieBusta, number>();
  for (const b of premio.buste ?? []) quante.set(b, (quante.get(b) ?? 0) + 1);
  for (const [b, n] of quante) pezzi.push(n === 1 ? `una ${BUSTE[b].nome}` : `${n} ${BUSTE[b].nome.replace("Busta", "Buste")}`);
  if (premio.dorso) pezzi.push(`il dorso «${dorso(premio.dorso).nome}»`);
  if (!pezzi.length) return "niente";
  return pezzi.length === 1 ? pezzi[0] : `${pezzi.slice(0, -1).join(", ")} e ${pezzi.at(-1)}`;
}

// ── Il negozio ──────────────────────────────────────────────────────────────────────────────

export const PREZZI: Record<SerieBusta, number> = { sorgente: 100, abisso: 150, corona: 300 };

/** In vendita da quando: la Sorgente dal primo mazzo, l'Abisso dal primo sigillo, la Corona dal Faro. */
export function inVendita(p: { sigilli: readonly unknown[]; storia: Record<string, boolean> }, serie: SerieBusta): { si: true } | { si: false; perche: string } {
  if (!p.storia["mazzo-scelto"]) return { si: false, perche: "Prima ti serve un mazzo." };
  if (serie === "abisso" && p.sigilli.length < 1) return { si: false, perche: "Arriva col primo sigillo." };
  if (serie === "corona" && !p.storia["faro-aperto"]) return { si: false, perche: "Arriva quando il Faro si apre (tutti e sei i sigilli)." };
  return { si: true };
}

// ── I guadagni ──────────────────────────────────────────────────────────────────────────────

export const GUADAGNI = {
  /** La prima volta che batti qualcuno. */
  primaVittoria: 60,
  /** …se è un maestro, un campione o Nico (`importante` in `avversari.ts`). */
  primaVittoriaMaestro: 120,
  rivincita: 25,
  pareggio: 10,
  /** Anche perdendo si impara qualcosa. */
  sconfitta: 5,
} as const;

export function conchiglieDuello(esito: "vinto" | "perso" | "pareggio", primaVittoria: boolean, importante: boolean): number {
  if (esito === "perso") return GUADAGNI.sconfitta;
  if (esito === "pareggio") return GUADAGNI.pareggio;
  if (!primaVittoria) return GUADAGNI.rivincita;
  return importante ? GUADAGNI.primaVittoriaMaestro : GUADAGNI.primaVittoria;
}

// ── I doppioni ──────────────────────────────────────────────────────────────────────────────

/**
 * Una copia per carta anche nella collezione (dal 06/12/2026): una carta che hai già, appena esce
 * da una busta, diventa questo numero di Monetine. Una cromatica no: quella si tiene sempre.
 * Numeri del brief (sezione 8), da tarare giocando.
 */
export const VALORE_DOPPIONE: Record<Rarita, number> = { comune: 5, noncomune: 10, rara: 25 };

// ── La cromatica nelle buste ────────────────────────────────────────────────────────────────

/**
 * Ogni creatura che esce da una busta è CROMATICA con questa probabilità (tirata indipendente per
 * creatura). Con circa 3 creature a busta: una cromatica ogni 110 buste circa, quindi la garanzia
 * qui sotto scatta spesso prima. Fino al 06/12/2026 c'era
 * anche il 4% di «aspetto alternativo» (i temi): la fase 3 l'ha tolto.
 */
export const PROBABILITA = { cromatico: 0.003 } as const;

/**
 * La GARANZIA: dopo tante buste di fila senza nessuna cromatica, la successiva ne ha una di sicuro
 * (l'ultima creatura della busta). Il contatore riparte da zero a ogni cromatica, garantita o no:
 * 100 vuol dire «dopo 99 buste senza», come dice il brief.
 */
export const GARANZIA_CROMATICO = 100;

/**
 * Gli aspetti delle carte di una busta (null = la carta normale), nello stesso ordine delle carte.
 * `garantito`: questa busta deve avere una cromatica (vedi `GARANZIA_CROMATICO`).
 */
export function tiraAspetti(s: ConSeme, carte: readonly string[], garantito: boolean): Array<Aspetto | null> {
  const fuori = carte.map((id): Aspetto | null => (haAspetti(id) && casuale(s) < PROBABILITA.cromatico ? { carta: id, cromatico: true } : null));
  if (garantito && !fuori.some((a) => a?.cromatico)) {
    const ultima = carte.map((id, i) => (haAspetti(id) ? i : -1)).filter((i) => i >= 0).pop();
    if (ultima !== undefined) fuori[ultima] = { carta: carte[ultima], cromatico: true };
  }
  return fuori;
}
