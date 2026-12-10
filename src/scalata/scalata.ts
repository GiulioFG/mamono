import { avversario, REGIONI_CON_PALESTRE } from "../avventura/avversari.ts";
import { dai, type Partita } from "../avventura/partita.ts";
import type { SerieBusta } from "../carte/buste.ts";
import { casuale } from "../motore/casuale.ts";
import { basiDellAlbum } from "./mazzo.ts";
import { nuovaRun, runValida, type Run } from "./run.ts";
import { BOSS } from "./sfidanti.ts";

/**
 * La Scalata dentro la partita: quando si apre, come comincia una run e come finisce. La run vive
 * in `Partita.scalata` (`avventura/partita.ts`): un campo della partita e non un salvataggio a
 * parte, perché così si salva, si esporta e si ricarica con tutto il resto, nello stesso momento,
 * e una run non può restare indietro rispetto alla collezione o alle Conchiglie che la riguardano.
 * Il duello in corso ci sta dentro com'è (`StatoDuello`, seme compreso), quindi riaprendo si
 * riparte dallo stesso punto.
 */

/**
 * La Scalata si apre dopo il primo campione battuto, in qualunque regione (brief §8.1): uno dei
 * tre campioni, o Nico, che si sfida solo dopo. Prima, la frase per il lucchetto.
 */
export function scalataAperta(p: Pick<Partita, "vittorie">): { si: true } | { si: false; perche: string } {
  if (BOSS.some((id) => (p.vittorie[id] ?? 0) > 0)) return { si: true };
  const campioni = REGIONI_CON_PALESTRE.map((r) => avversario(r.campione).nome);
  const nomi = `${campioni.slice(0, -1).join(", ")} o ${campioni[campioni.length - 1]}`;
  return { si: false, perche: `Si apre quando batti il tuo primo campione: ${nomi}.` };
}

/** Le basi fra cui scegliere il compagno: quelle della collezione. */
export function compagniPossibili(p: Pick<Partita, "collezione">): string[] {
  return basiDellAlbum(Object.keys(p.collezione).filter((id) => p.collezione[id] > 0));
}

/**
 * Comincia una run col compagno `compagno`. Il seme della run esce dal dado della partita, come
 * quello di ogni duello: una partita salvata e ricaricata comincia la stessa run. Lancia se la
 * Scalata è chiusa, se una run è già in corso o se il compagno non è una base della collezione.
 */
export function iniziaScalata(p0: Partita, compagno: string): Partita {
  const aperta = scalataAperta(p0);
  if (!aperta.si) throw new Error(aperta.perche);
  if (p0.scalata) throw new Error("Una Scalata è già in corso.");
  const p = structuredClone(p0);
  const seme = Math.floor(casuale(p) * 2 ** 31);
  const album = Object.keys(p.collezione).filter((id) => p.collezione[id] > 0);
  p.scalata = nuovaRun(album, compagno, seme);
  return p;
}

/** Mette nella partita la run dopo una mossa (`run.ts`): è così che la run si salva. */
export function salvaScalata(p0: Partita, run: Run): Partita {
  if (!runValida(run)) throw new Error("Questa run non si può salvare.");
  return { ...p0, scalata: run };
}

/**
 * Chiude una run finita: le Conchiglie e, se l'hai vinta, la busta, che va fra quelle da aprire
 * dalla Bottega (`dai`): `busta` lo dice a chi mostra il riepilogo, non va aperta di nuovo. Poi
 * la Scalata è libera per un'altra run. Lancia se la run non è finita.
 */
export function riscuotiScalata(p0: Partita): { partita: Partita; conchiglie: number; busta: SerieBusta | null } {
  const r = p0.scalata;
  if (!r || r.fase.f !== "fine") throw new Error("Non c'è una Scalata finita da riscuotere.");
  const { conchiglie, busta } = r.fase;
  const p = dai(p0, { conchiglie, buste: busta ? [busta] : [] });
  p.scalata = null;
  return { partita: p, conchiglie, busta };
}
