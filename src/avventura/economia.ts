import { haAspetti, temiPossibili, type Aspetto } from "../carte/aspetti.ts";
import { BUSTE, type SerieBusta } from "../carte/buste.ts";
import { casuale, intero, type ConSeme } from "../motore/casuale.ts";

/**
 * L'ECONOMIA dell'avventura, tutta qui: la valuta, quanto costano le buste e quando si possono
 * comprare, quanto si guadagna, e le PROBABILITÀ degli aspetti speciali. Per cambiare l'equilibrio
 * del gioco si toccano questi numeri e basta (il negozio li mostra in chiaro, così chi gioca sa
 * cosa sta comprando).
 *
 * Puro: niente pagina. Lo usa `partita.ts`.
 */

export const VALUTA = { una: "Conchiglia", tante: "Conchiglie" } as const;

/** «1 Conchiglia», «120 Conchiglie». */
export function conchiglie(n: number): string {
  return `${n} ${n === 1 ? VALUTA.una : VALUTA.tante}`;
}

/** Quello che si vince (obiettivi, sfide, luccichii). Le buste vanno fra quelle da aprire. */
export interface Premio {
  conchiglie?: number;
  buste?: SerieBusta[];
}

/** Un premio in parole, per i riquadri: «70 Conchiglie e una Busta Sorgente». */
export function testoPremio(premio: Premio): string {
  const pezzi: string[] = [];
  if (premio.conchiglie) pezzi.push(conchiglie(premio.conchiglie));
  const quante = new Map<SerieBusta, number>();
  for (const b of premio.buste ?? []) quante.set(b, (quante.get(b) ?? 0) + 1);
  for (const [b, n] of quante) pezzi.push(n === 1 ? `una ${BUSTE[b].nome}` : `${n} ${BUSTE[b].nome.replace("Busta", "Buste")}`);
  if (!pezzi.length) return "niente";
  return pezzi.length === 1 ? pezzi[0] : `${pezzi.slice(0, -1).join(", ")} e ${pezzi.at(-1)}`;
}

// ── Il negozio ──────────────────────────────────────────────────────────────────────────────

export const PREZZI: Record<SerieBusta, number> = { sorgente: 100, abisso: 150, corona: 300 };

/** In vendita da quando: la Sorgente dal primo mazzo, l'Abisso dal primo sigillo, la Corona dal Faro. */
export function inVendita(p: { sigilli: readonly unknown[]; storia: Record<string, boolean> }, serie: SerieBusta): { si: true } | { si: false; perche: string } {
  if (!p.storia["mazzo-scelto"]) return { si: false, perche: "Prima ti serve un mazzo: parla con la professoressa." };
  if (serie === "abisso" && p.sigilli.length < 1) return { si: false, perche: "Arriva col primo sigillo." };
  if (serie === "corona" && !p.storia["faro-aperto"]) return { si: false, perche: "Arriva quando il Faro si apre (tutti e sei i sigilli)." };
  return { si: true };
}

// ── I guadagni ──────────────────────────────────────────────────────────────────────────────

export const GUADAGNI = {
  /** La prima volta che batti qualcuno. */
  primaVittoria: 60,
  /** …se è un maestro di circolo o un guardiano del Faro. */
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

// ── Gli aspetti nelle buste ─────────────────────────────────────────────────────────────────

/**
 * Per OGNI creatura che esce da una busta, tirate indipendenti:
 * - `alternativo`: ha uno dei temi (scelto a caso fra quelli della creatura);
 * - `cromatico`: è cromatica (anche insieme a un tema: un Notturno cromatico è il colpo grosso).
 *
 * Con circa 5 creature a busta: un aspetto alternativo in 1 busta su 5, un cromatico in 1 su 70.
 */
export const PROBABILITA = { alternativo: 0.04, cromatico: 0.003 } as const;

/**
 * La GARANZIA: dopo tante buste di fila senza nessun cromatico, la successiva ne ha uno di sicuro
 * (l'ultima creatura della busta). Il contatore riparte da zero a ogni cromatico, garantito o no.
 */
export const GARANZIA_CROMATICO = 100;

/**
 * Gli aspetti delle carte di una busta (null = aspetto di base), nello stesso ordine delle carte.
 * `garantito`: questa busta deve avere un cromatico (vedi `GARANZIA_CROMATICO`).
 */
export function tiraAspetti(s: ConSeme, carte: readonly string[], garantito: boolean): Array<Aspetto | null> {
  const fuori = carte.map((id): Aspetto | null => {
    if (!haAspetti(id)) return null;
    const temi = temiPossibili(id);
    // Sempre due tirate per creatura, anche senza temi: così le probabilità di una non dipendono dall'altra.
    const alt = casuale(s) < PROBABILITA.alternativo;
    const cromatico = casuale(s) < PROBABILITA.cromatico;
    const tema = alt && temi.length ? temi[intero(s, temi.length)] : null;
    return tema || cromatico ? { carta: id, tema, cromatico } : null;
  });
  if (garantito && !fuori.some((a) => a?.cromatico)) {
    const ultima = carte.map((id, i) => (haAspetti(id) ? i : -1)).filter((i) => i >= 0).pop();
    if (ultima !== undefined) fuori[ultima] = { carta: carte[ultima], tema: fuori[ultima]?.tema ?? null, cromatico: true };
  }
  return fuori;
}
