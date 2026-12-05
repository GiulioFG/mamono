import { ID_CREATURE_CARTE, carta } from "./carte.ts";

/**
 * GLI ASPETTI delle creature: lo stesso Favillo, disegnato in un altro modo. Solo l'aspetto
 * cambia: PV, attacchi e regole restano quelli della carta, e nel mazzo una carta è sempre la
 * stessa. Per ogni creatura scegli quale aspetto mostrare fra quelli trovati (dall'album), e tutte
 * le sue copie, nei mazzi e nei duelli, si vedono così.
 *
 * Un aspetto è un TEMA (o nessuno: l'aspetto di base) più, se sei fortunato, la versione
 * CROMATICA: colori diversi e un riflesso che luccica. Quindi per ogni creatura ci sono:
 *
 *     base cromatico · notturno · notturno cromatico · cristallo · … (2 per tema + 1)
 *
 * I temi li decide `asset/aspetti.txt` (letto da `dati/temi-tuoi.ts`); senza il file valgono
 * `TEMI_PREDEFINITI`. L'immagine di un aspetto sta in `asset/aspetti/<creatura>-<tema>.png` (e
 * `-cromatico`): finché manca, il gioco ridisegna l'illustrazione normale con colori e sfondo del
 * tema (vedi `schermi/carta-vista.ts`).
 *
 * Questo file è PURO (niente browser): lo usano il motore delle buste e lo script degli asset.
 */

export interface Tema {
  /** Minuscole, cifre e trattini: finisce nel nome del file. */
  id: string;
  nome: string;
  /** Solo per queste carte (assente = per tutte le creature). */
  solo?: string[];
}

export interface Aspetto {
  carta: string;
  /** null = l'aspetto di base. */
  tema: string | null;
  cromatico: boolean;
}

export const TEMI_PREDEFINITI: readonly Tema[] = [
  { id: "notturno", nome: "Notturno" },
  { id: "cristallo", nome: "Cristallo" },
  { id: "antico", nome: "Antico" },
];

/** Parole che non possono essere un tema: hanno già un significato nella chiave. */
export const TEMI_RISERVATI = new Set(["base", "cromatico"]);

let attivi: readonly Tema[] = TEMI_PREDEFINITI;

/** I temi in gioco adesso. */
export function temi(): readonly Tema[] {
  return attivi;
}

/** Cambia i temi (lo fanno `dati/temi-tuoi.ts` nel gioco e lo script degli asset). */
export function impostaTemi(t: readonly Tema[]): void {
  attivi = t;
}

export function tema(id: string): Tema | undefined {
  return attivi.find((t) => t.id === id);
}

const CREATURE = new Set(ID_CREATURE_CARTE);

/** Solo le creature hanno aspetti: aiuti ed energie no. */
export function haAspetti(idCarta: string): boolean {
  return CREATURE.has(idCarta);
}

function temiDi(idCarta: string): Tema[] {
  return attivi.filter((t) => !t.solo || t.solo.includes(idCarta));
}

export function aspettoBase(idCarta: string): Aspetto {
  return { carta: idCarta, tema: null, cromatico: false };
}

export function eBase(a: Aspetto): boolean {
  return a.tema === null && !a.cromatico;
}

/** Gli aspetti SPECIALI di una creatura (quello di base escluso), in ordine d'album. */
export function aspettiDi(idCarta: string): Aspetto[] {
  if (!haAspetti(idCarta)) return [];
  const fuori: Aspetto[] = [{ carta: idCarta, tema: null, cromatico: true }];
  for (const t of temiDi(idCarta)) fuori.push({ carta: idCarta, tema: t.id, cromatico: false }, { carta: idCarta, tema: t.id, cromatico: true });
  return fuori;
}

/** Solo i temi (non cromatici): quelli che una busta pesca come «aspetto alternativo». */
export function temiPossibili(idCarta: string): string[] {
  return haAspetti(idCarta) ? temiDi(idCarta).map((t) => t.id) : [];
}

/**
 * La chiave che si salva nella partita: «favillo/base», «favillo/base/cromatico»,
 * «favillo/notturno», «favillo/notturno/cromatico». Leggibile apposta: è anche nei salvataggi.
 */
export function chiaveAspetto(a: Aspetto): string {
  return `${a.carta}/${a.tema ?? "base"}${a.cromatico ? "/cromatico" : ""}`;
}

/** Il contrario di `chiaveAspetto`; null se la chiave non è (più) un aspetto valido. */
export function leggiChiave(chiave: string): Aspetto | null {
  const [idCarta, t, c, ...resto] = chiave.split("/");
  if (!idCarta || !t || resto.length || (c !== undefined && c !== "cromatico")) return null;
  if (!haAspetti(idCarta)) return null;
  const a: Aspetto = { carta: idCarta, tema: t === "base" ? null : t, cromatico: c === "cromatico" };
  if (a.tema !== null && !temiDi(idCarta).some((x) => x.id === a.tema)) return null;
  return a;
}

/** «Notturno», «Notturno cromatico», «Cromatico», «Normale». */
export function nomeAspetto(a: Aspetto): string {
  const t = a.tema ? (tema(a.tema)?.nome ?? a.tema) : null;
  if (t && a.cromatico) return `${t} cromatico`;
  if (t) return t;
  return a.cromatico ? "Cromatico" : "Normale";
}

/** «Favillo · Notturno cromatico». */
export function nomeCompleto(a: Aspetto): string {
  return eBase(a) ? carta(a.carta).nome : `${carta(a.carta).nome} · ${nomeAspetto(a)}`;
}

/** L'id dell'immagine nella cartella `asset/`: «aspetti/favillo-notturno-cromatico». */
export function idAssetAspetto(a: Aspetto): string {
  if (eBase(a)) return `creature/${a.carta}`;
  return `aspetti/${[a.carta, ...(a.tema ? [a.tema] : []), ...(a.cromatico ? ["cromatico"] : [])].join("-")}`;
}
