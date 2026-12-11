import { ID_CREATURE_CARTE, carta } from "./carte.ts";

/**
 * GLI ASPETTI delle creature: la carta normale e, se sei fortunato, la sua versione CROMATICA
 * (bordo arcobaleno e velo olografico). Solo l'aspetto cambia: PV, attacchi e regole restano
 * quelli della carta, e nel mazzo una carta è sempre la stessa. Per ogni creatura di cui hai la
 * cromatica scegli dall'album quale delle due mostrare, e nei mazzi e nei duelli la carta si vede
 * così. Gli aiuti non hanno la cromatica.
 *
 * Fino al 06/12/2026 c'erano anche i TEMI (Notturno, Cristallo, Antico, da `asset/aspetti.txt`):
 * li ha tolti la fase 3 del brief delle partite veloci. I salvataggi che li hanno si sistemano con
 * `chiaveDiOggi`: un tema cromatico diventa la cromatica, un tema e basta sparisce.
 *
 * L'immagine della cromatica è `asset/carte/<creatura>-cromatico.png`, facoltativa: finché manca,
 * è la carta normale coi suoi colori (dall'11/12/2026 non si ricolora più), col bordo arcobaleno e
 * il velo olografico (vedi `schermi/carta-vista.ts` e `gioco.css`).
 *
 * Questo file è PURO (niente browser): lo usano il motore delle buste e lo script degli asset.
 */

export interface Aspetto {
  carta: string;
  cromatico: boolean;
}

const CREATURE = new Set(ID_CREATURE_CARTE);

/** Solo le creature hanno la cromatica: gli aiuti no. */
export function haAspetti(idCarta: string): boolean {
  return CREATURE.has(idCarta);
}

export function aspettoBase(idCarta: string): Aspetto {
  return { carta: idCarta, cromatico: false };
}

export function eBase(a: Aspetto): boolean {
  return !a.cromatico;
}

/** Gli aspetti SPECIALI di una carta (quello di base escluso): la cromatica, per le creature. */
export function aspettiDi(idCarta: string): Aspetto[] {
  return haAspetti(idCarta) ? [{ carta: idCarta, cromatico: true }] : [];
}

/**
 * La chiave che si salva nella partita: «favillo/base» o «favillo/base/cromatico». La parte
 * «base» c'è ancora perché lì stava il tema: così i salvataggi di prima si leggono senza giri.
 */
export function chiaveAspetto(a: Aspetto): string {
  return `${a.carta}/base${a.cromatico ? "/cromatico" : ""}`;
}

/** Il contrario di `chiaveAspetto`; null se la chiave non è (più) un aspetto valido. */
export function leggiChiave(chiave: string): Aspetto | null {
  const [idCarta, t, c, ...resto] = chiave.split("/");
  if (!idCarta || t !== "base" || resto.length || (c !== undefined && c !== "cromatico")) return null;
  if (!haAspetti(idCarta)) return null;
  return { carta: idCarta, cromatico: c === "cromatico" };
}

/**
 * Una chiave di un salvataggio di prima della fase 3, riportata a oggi: «favillo/notturno/cromatico»
 * → «favillo/base/cromatico» (la cromatica trovata si tiene), «favillo/notturno» → null (il tema
 * non c'è più). Le chiavi già buone restano come sono; quelle che non si leggono comunque, null.
 */
export function chiaveDiOggi(chiave: string): string | null {
  if (leggiChiave(chiave)) return chiave;
  const [idCarta, t, c, ...resto] = chiave.split("/");
  if (!idCarta || !t || resto.length || c !== "cromatico" || !haAspetti(idCarta)) return null;
  return chiaveAspetto({ carta: idCarta, cromatico: true });
}

/** «Cromatica» o «Normale». */
export function nomeAspetto(a: Aspetto): string {
  return a.cromatico ? "Cromatica" : "Normale";
}

/** «favillo · Cromatica» (col nome della carta, che è quello di `asset/nomi.txt` o l'id). */
export function nomeCompleto(a: Aspetto): string {
  return eBase(a) ? carta(a.carta).nome : `${carta(a.carta).nome} · ${nomeAspetto(a)}`;
}

/** L'id dell'immagine nella cartella `asset/`: «carte/favillo» o «carte/favillo-cromatico». */
export function idAssetAspetto(a: Aspetto): string {
  return `carte/${a.carta}${a.cromatico ? "-cromatico" : ""}`;
}
