import { DANNO_LEGAME, PV_LEGAME, testoLegame, type LivelloLegame } from "../avventura/legami.ts";
import { carta } from "../carte/carte.ts";
import { forma } from "../carte/forme.ts";
import type { AiutoPotenziato, Lato, Modifiche, Voce } from "../duello/regole.ts";
import { ninnolo } from "./ninnoli.ts";
import { AIUTI_LEGAME, AIUTI_POTENZIATI, DANNO_PER_STELLA, PV_POTENZIAMENTO, STELLE_MASSIME } from "./numeri.ts";

/**
 * Dalla run al duello: ninnoli, potenziamenti e stelle diventano le `Modifiche` del tuo lato, che
 * le regole e l'IA leggono (`duello/regole.ts`). E dal duello alla run: le stelle dei veterani si
 * contano dal registro.
 */

/** La parte della run che conta per le modifiche: così le funzioni si provano senza una run intera. */
export interface Equipaggiamento {
  compagno: string;
  baseCercata: string;
  ninnoli: string[];
  /** Le carte del mazzo potenziate (una volta sola ciascuna). */
  potenziate: string[];
  /** Le stelle dei veterani, per carta (la linea). */
  stelle: Record<string, number>;
  /** I Legami della run, per carta (la linea): 1 = PV in più, 2 = anche danni (`legami.ts`). */
  legami?: Readonly<Record<string, number>>;
}

/**
 * Cosa fa il potenziamento di `id`, in una frase: per le creature (basi e leggendarie) i PV in più
 * in tutte le forme, per gli aiuti il numero nuovo o il mana in meno (`AIUTI_POTENZIATI`, o
 * `AIUTI_LEGAME` per i cinque che hanno il + solo col Legame). Lancia per un aiuto che un + non
 * ce l'ha proprio: chiederne la frase è un errore di chi chiama.
 */
export function testoPotenziamento(id: string): string {
  const c = carta(id);
  if (c.genere === "creatura") return `${c.nome}+ ha ${PV_POTENZIAMENTO} PV in più, in tutte le sue forme.`;
  const p = piuDellAiuto(id);
  if (!p) throw new Error(`${c.nome} non si potenzia.`);
  if (p.sconto) return `${c.nome}+ costa ${Math.max(0, c.costo - p.sconto)} mana invece di ${c.costo}.`;
  const frasi: Record<string, string> = {
    taccuino: `${c.nome}+ pesca ${p.numero} carte.`,
    borraccia: `${c.nome}+ toglie ${p.numero} danni.`,
    rete: `${c.nome}+ dà ${p.numero} mana in più.`,
    lente: `${c.nome}+ guarda le prime ${p.numero} carte.`,
    fionda: `${c.nome}+ fa ${p.numero} danni.`,
    zaino: `${c.nome}+ pesca finché hai ${p.numero} carte in mano.`,
    tamburo: `${c.nome}+ dà ${p.numero} danni in più all'attacco.`,
    fonte: `${c.nome}+ toglie solo ${p.numero} mana nel turno dopo.`,
    bussola: `${c.nome}+ prende anche la prima creatura dall'alto del mazzo.`,
    fischietto: `${c.nome}+ cura di ${p.numero} PV la creatura che esce.`,
    erbe: `${c.nome}+ cura anche ${p.numero} PV.`,
    ancora: `${c.nome}+ dà anche ${p.numero} danni in meno fino al prossimo turno.`,
    amuleto: `${c.nome}+ dà anche ${p.numero} danni in meno fino al prossimo turno.`,
  };
  return frasi[id] ?? `${c.nome}+.`;
}

/** Il + dell'aiuto `id`: quello del mercante o, se non ce l'ha, quello che dà solo il Legame. */
export function piuDellAiuto(id: string): AiutoPotenziato | null {
  return AIUTI_POTENZIATI[id] ?? AIUTI_LEGAME[id] ?? null;
}

/**
 * Cosa dà il Legame della carta `id` a `livello`, in una frase: per una creatura PV (e danni), per
 * un aiuto il suo + già dall'inizio della run.
 */
export function testoLegameCarta(id: string, livello: LivelloLegame): string {
  if (carta(id).genere === "creatura") return testoLegame(livello);
  // Senza il punto finale della frase del +: chi la usa la mette in mezzo a una frase sua.
  return livello ? `parte già potenziato: ${testoPotenziamento(id).replace(/\.$/, "")}` : "nessun Legame";
}

/**
 * La carta `id` si potenzia? Tutte le creature sì; degli aiuti solo quelli in
 * `AIUTI_POTENZIATI`: gli aiuti da 1 mana senza un numero da alzare no, perché lo sconto li
 * renderebbe gratis (decisione D3 della revisione del passo A, brief §16).
 */
export function potenziabile(id: string): boolean {
  return carta(id).genere === "creatura" || Object.hasOwn(AIUTI_POTENZIATI, id);
}

/**
 * Le modifiche del tuo lato in un duello della run. Le stelle valgono per la carta anche se è
 * uscita dal mazzo e ci è tornata (sono della creatura, non del posto); il potenziamento no: chi
 * sostituisce una carta potenziata lo perde, e lo toglie dalla run chi la sostituisce
 * (`run.ts`). Le modifiche degli sfidanti le fanno le Quote (`modificheSfidante` in `quote.ts`):
 * alla Quota 0 sono vuote.
 */
export function modificheDi(e: Equipaggiamento): Modifiche {
  const m: Modifiche = {};
  for (const id of e.ninnoli) ninnolo(id).applica(m, e);
  for (const id of e.potenziate) {
    if (carta(id).genere === "creatura") {
      const pv = (m.pvCarta ??= {});
      pv[id] = (pv[id] ?? 0) + PV_POTENZIAMENTO;
    } else (m.aiuti ??= {})[id] = { ...AIUTI_POTENZIATI[id] };
  }
  for (const [id, n] of Object.entries(e.stelle)) {
    if (n <= 0) continue;
    const d = (m.dannoCarta ??= {});
    d[id] = (d[id] ?? 0) + Math.min(n, STELLE_MASSIME) * DANNO_PER_STELLA;
  }
  // I Legami si sommano a potenziamento e stelle: i danni restano dentro il `TETTO_BONUS` delle regole.
  for (const [id, livello] of Object.entries(e.legami ?? {})) {
    if (carta(id).genere === "aiuto") {
      // L'aiuto col Legame parte col suo +, anche se nel mazzo non c'è ancora: vale quando entra.
      const p = piuDellAiuto(id);
      if (livello >= 1 && p) (m.aiuti ??= {})[id] = { ...p };
      continue;
    }
    if (livello >= 1) {
      const pv = (m.pvCarta ??= {});
      pv[id] = (pv[id] ?? 0) + PV_LEGAME;
    }
    if (livello >= 2) {
      const d = (m.dannoCarta ??= {});
      d[id] = (d[id] ?? 0) + DANNO_LEGAME;
    }
  }
  return m;
}

/**
 * Le stelle che il duello ha dato alle carte di `lato`: una per ogni KO avversario fatto con un
 * attacco (brief §8.1), alla carta (la linea) della forma che ha attaccato. Veleno, Burrasca,
 * Piove su di te, Fionda e contraccolpo non ne danno: lo dice la causa nella voce del KO, che le
 * regole scrivono solo nei duelli della Scalata. Il tetto lo mette `aggiungiStelle`.
 */
export function stelleDelDuello(registro: readonly Voce[], lato: Lato = 0): Record<string, number> {
  const stelle: Record<string, number> = {};
  for (const v of registro) {
    if (v.v !== "ko" || v.lato === lato || v.causa !== "attacco" || !v.da) continue;
    const linea = forma(v.da).linea;
    stelle[linea] = (stelle[linea] ?? 0) + 1;
  }
  return stelle;
}

/**
 * Le stelle di prima più quelle nuove, al più `massimo` per carta: `STELLE_MASSIME`, o meno dalla
 * Quota 1 (`quote.ts`). Una tabella nuova.
 */
export function aggiungiStelle(prima: Record<string, number>, nuove: Record<string, number>, massimo = STELLE_MASSIME): Record<string, number> {
  const dopo = { ...prima };
  for (const [id, n] of Object.entries(nuove)) dopo[id] = Math.min(massimo, (dopo[id] ?? 0) + n);
  return dopo;
}
