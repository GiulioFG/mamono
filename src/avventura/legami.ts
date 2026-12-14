import { CARTE } from "../carte/carte.ts";

/**
 * I LEGAMI (14/12/2026, scelta di Giulio): le copie di una creatura trovate nelle buste non sono
 * più solo Monetine. A 8 copie la carta stringe il Legame 1 (+10 PV), a 20 il Legame 2 (anche +10
 * danni agli attacchi), in tutte le sue forme. Valgono nella Scalata, e al massimo 2 per run,
 * scelti all'inizio: senza tetto, a forza di buste la Scalata diventerebbe facile.
 *
 * Si chiamano Legami e non potenziamenti perché la Scalata ha già il suo «potenziamento» (la carta
 * col +, che si compra durante la run e si perde con lei): due cose diverse col nome uguale
 * sarebbero la prima domanda di chi gioca.
 *
 * Le soglie le ha scelte Giulio guardando i conti: una base esce in media 0,18 volte per busta
 * Sorgente, 0,33 Abisso e 0,09 Corona, quindi 8 copie sono ~45 buste Sorgente (~24 Abisso) e 20
 * sono ~110 (~60). Le 10 e 30 di partenza volevano dire ~170 buste per il secondo, per una carta.
 */
export const SOGLIE_LEGAME = [8, 20] as const;
/** I PV in più del Legame 1 (e del 2, che lo comprende), in tutte le forme della linea. */
export const PV_LEGAME = 10;
/** I danni in più agli attacchi del Legame 2: passano dal `TETTO_BONUS` delle regole come le stelle. */
export const DANNO_LEGAME = 10;
/** Quanti Legami si portano in una run della Scalata. */
export const LEGAMI_PER_RUN = 2;

export type LivelloLegame = 0 | 1 | 2;

/** Il Legame che danno `copie` copie trovate. */
export function livelloLegame(copie: number): LivelloLegame {
  if (copie >= SOGLIE_LEGAME[1]) return 2;
  if (copie >= SOGLIE_LEGAME[0]) return 1;
  return 0;
}

/** Quante copie servono per il Legame dopo, o null se c'è già il 2. */
export function prossimaSoglia(copie: number): number | null {
  return SOGLIE_LEGAME.find((s) => copie < s) ?? null;
}

/**
 * Le copie di questa carta si contano? Solo le creature: dalle buste escono le basi e le
 * leggendarie, e un aiuto non ha PV né attacchi a cui dare il Legame.
 */
export function contaCopie(id: string): boolean {
  return Object.hasOwn(CARTE, id) && CARTE[id].genere === "creatura";
}

/** Le carte con un Legame stretto, col suo livello: fra queste si scelgono i 2 della run. */
export function legamiStretti(copie: Readonly<Record<string, number>>): Record<string, 1 | 2> {
  const fuori: Record<string, 1 | 2> = {};
  for (const [id, n] of Object.entries(copie)) {
    const l = livelloLegame(n);
    if (l > 0 && contaCopie(id)) fuori[id] = l as 1 | 2;
  }
  return fuori;
}

/**
 * Le copie come si leggono sotto una carta: «7/8 copie» finché c'è un Legame da stringere (il
 * numero dopo la barra è la soglia del prossimo), «23 copie» quando c'è già il 2.
 */
export function testoCopie(copie: number): string {
  const s = prossimaSoglia(copie);
  return s === null ? `${copie} copie` : `${copie}/${s} copie`;
}

/**
 * Il Legame stretto proprio con questa copia (la `copie`-esima), o 0. Le copie salgono di una alla
 * volta, quindi una soglia la si tocca sempre esattamente: non serve sapere quante erano prima.
 */
export function legameAppena(copie: number): LivelloLegame {
  return (SOGLIE_LEGAME as readonly number[]).includes(copie) ? livelloLegame(copie) : 0;
}

/** Cosa fa un Legame, in una frase da mettere sotto la carta. */
export function testoLegame(livello: LivelloLegame): string {
  if (livello === 2) return `+${PV_LEGAME} PV e +${DANNO_LEGAME} danni agli attacchi, in tutte le forme`;
  if (livello === 1) return `+${PV_LEGAME} PV in tutte le forme`;
  return "nessun Legame";
}
