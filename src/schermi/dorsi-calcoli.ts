import { DORSI } from "../avventura/dorsi.ts";
import { dorsoInUso, dorsoSbloccato, obiettivoDelDorso, statoObiettivo } from "../avventura/obiettivi.ts";
import type { Partita } from "../avventura/partita.ts";

/**
 * I conti dello schermo dei dorsi (`dorsi.ts`), a parte dallo schermo perché quello importa il
 * menu e gli avvisi, che vogliono una pagina, e i test non ce l'hanno: qui c'è cosa si vede di
 * ogni dorso, e cosa risponde lo schermo quando lo tocchi.
 */

/** In uso, aperto (si può scegliere) o chiuso (manca l'obiettivo). */
export type StatoDorso = "in-uso" | "aperto" | "chiuso";

export interface DorsoVista {
  id: string;
  nome: string;
  disegno: string;
  stato: StatoDorso;
  /**
   * L'obiettivo che lo apre, con l'avanzamento di adesso (`fatto` non supera `totale`); null per
   * quello di serie. `daRiscuotere`: è raggiunto ma le sue Monetine aspettano ancora negli
   * Obiettivi. Il dorso è già aperto lo stesso (`dorsoSbloccato`).
   */
  obiettivo: { titolo: string; descrizione: string; fatto: number; totale: number; daRiscuotere: boolean } | null;
}

/** Tutti i dorsi nell'ordine di `DORSI`, come li mostra lo schermo. */
export function vistaDorsi(p: Partita): DorsoVista[] {
  const inUso = dorsoInUso(p);
  return DORSI.map((d) => {
    const o = obiettivoDelDorso(d.id);
    const m = o?.misura(p);
    return {
      id: d.id,
      nome: d.nome,
      disegno: d.disegno,
      stato: d.id === inUso ? "in-uso" : dorsoSbloccato(p, d.id) ? "aperto" : "chiuso",
      obiettivo: o && m ? { titolo: o.titolo, descrizione: o.descrizione, fatto: Math.min(m.fatto, m.totale), totale: m.totale, daRiscuotere: statoObiettivo(p, o) === "da-riscuotere" } : null,
    };
  });
}

/** La riga sotto il nome: cosa succede toccandolo, o perché è chiuso. */
export function scrittaStato(d: DorsoVista): string {
  if (d.stato === "in-uso") return "In uso";
  if (d.stato === "aperto") return "Tocca per usarlo";
  return "Chiuso";
}

/**
 * Cosa dice lo schermo a chi tocca un dorso: quello chiuso ripete l'obiettivo e a che punto sei,
 * perché su un telefono la tessera è piccola e la descrizione si legge male.
 */
export function rispostaAlTocco(d: DorsoVista): string {
  if (d.stato === "in-uso") return `«${d.nome}» è già il dorso delle tue carte.`;
  if (d.stato === "aperto") return `Dorso «${d.nome}» in uso: lo vedi sul mazzo, sui premi e nelle buste.`;
  const o = d.obiettivo!;
  return `Ancora chiuso. ${o.descrizione} Sei a ${o.fatto} su ${o.totale}.`;
}
