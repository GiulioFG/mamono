import { leggiChiave } from "../carte/aspetti.ts";
import { AVVERSARI, SIGILLI_PER_IL_FARO } from "./avversari.ts";
import type { Premio } from "./economia.ts";
import { completezza, dai, type Partita } from "./partita.ts";

/**
 * Gli OBIETTIVI: traguardi di lungo periodo (vinci, colleziona, apri buste, trova aspetti…) che
 * una volta raggiunti si RISCUOTONO per un premio, una volta sola. Diversi dalle sfide del giorno
 * (`sfide.ts`), che cambiano ogni giorno: questi restano finché non li fai.
 *
 * Ogni obiettivo si MISURA dalla partita (non c'è un contatore suo da tenere allineato): così
 * vale anche per le cose fatte prima che gli obiettivi esistessero, e un salvataggio vecchio li
 * trova già a metà strada. I totali che dipendono da quante carte o quanti sfidanti esistono si
 * contano sui dati, mai scritti a mano: aggiungere una creatura deve spostare il traguardo da sé.
 *
 * Puro: la schermata è `schermi/obiettivi.ts`.
 */

export interface Obiettivo {
  id: string;
  titolo: string;
  descrizione: string;
  /** Quanto manca: `fatto` può superare `totale` (chi ha vinto 40 duelli ne ha vinti anche 10). */
  misura: (p: Partita) => { fatto: number; totale: number };
  premio: Premio;
}

const vittorie = (p: Partita) => Object.values(p.vittorie).reduce((a, b) => a + b, 0);
/** Gli aspetti speciali trovati che rispettano `f` (le chiavi che non si leggono più non contano). */
const aspetti = (p: Partita, f: (tema: string | null, cromatico: boolean) => boolean) =>
  Object.entries(p.aspetti).filter(([k, n]) => {
    const a = n > 0 ? leggiChiave(k) : null;
    return !!a && f(a.tema, a.cromatico);
  }).length;

/** Un obiettivo «arriva a N» su un numero della partita. */
function conta(id: string, titolo: string, descrizione: string, quanto: (p: Partita) => number, totale: number, premio: Premio): Obiettivo {
  return { id, titolo, descrizione, misura: (p) => ({ fatto: quanto(p), totale }), premio };
}

export const OBIETTIVI: Obiettivo[] = [
  // ── Duelli ──
  conta("prima-vittoria", "Prima vittoria", "Vinci il tuo primo duello.", vittorie, 1, { conchiglie: 50 }),
  conta("dieci-vittorie", "Dieci vittorie", "Vinci 10 duelli (anche le rivincite contano).", vittorie, 10, { buste: ["sorgente"] }),
  conta("venticinque-vittorie", "Veterano", "Vinci 25 duelli.", vittorie, 25, { conchiglie: 100, buste: ["abisso"] }),
  {
    id: "tutti-gli-sfidanti",
    titolo: "Giro dell'arcipelago",
    descrizione: "Batti almeno una volta ogni sfidante dell'arcipelago, guardiani del Faro compresi.",
    misura: (p) => ({ fatto: AVVERSARI.filter((a) => (p.vittorie[a.id] ?? 0) > 0).length, totale: AVVERSARI.length }),
    premio: { buste: ["corona"] },
  },

  // ── Sigilli e Faro ──
  conta("primo-sigillo", "Il primo sigillo", "Batti un maestro di circolo e prendi il suo sigillo.", (p) => p.sigilli.length, 1, { conchiglie: 80 }),
  conta("tre-sigilli", "A metà strada", "Raccogli 3 sigilli.", (p) => p.sigilli.length, 3, { buste: ["abisso"] }),
  conta("tutti-i-sigilli", "Le porte del Faro", "Raccogli tutti i sigilli: il Faro si apre.", (p) => p.sigilli.length, SIGILLI_PER_IL_FARO, { conchiglie: 200 }),
  {
    id: "cima-del-faro",
    titolo: "In cima al Faro",
    descrizione: "Sali fino in cima al Faro e vinci l'ultimo duello.",
    misura: (p) => ({ fatto: p.storia["finale"] ? 1 : 0, totale: 1 }),
    premio: { conchiglie: 300, buste: ["corona"] },
  },

  // ── Collezione ──
  {
    id: "meta-album",
    titolo: "Mezzo album",
    descrizione: "Metti insieme metà delle carte dell'album (una copia basta).",
    misura: (p) => {
      const c = completezza(p);
      return { fatto: c.avute, totale: Math.ceil(c.totale / 2) };
    },
    premio: { conchiglie: 50, buste: ["sorgente"] },
  },
  {
    id: "album-completo",
    titolo: "Album completo",
    descrizione: "Ogni carta dell'album, almeno una copia.",
    misura: (p) => {
      const c = completezza(p);
      return { fatto: c.avute, totale: c.totale };
    },
    premio: { conchiglie: 500 },
  },

  // ── Buste e aspetti ──
  conta("dieci-buste", "Strappa e guarda", "Apri 10 buste.", (p) => p.busteAperte, 10, { conchiglie: 60 }),
  conta("cinquanta-buste", "Collezionista", "Apri 50 buste.", (p) => p.busteAperte, 50, { buste: ["abisso"] }),
  conta("cinque-comprate", "Cliente affezionato", "Compra 5 buste in Bottega.", (p) => p.contatori.busteComprate, 5, { buste: ["sorgente"] }),
  conta("aspetto-alternativo", "Un altro aspetto", "Trova in una busta una creatura con un aspetto alternativo.", (p) => aspetti(p, (tema) => tema !== null), 1, { conchiglie: 50 }),
  conta("cromatico", "Che colori!", "Trova una creatura cromatica.", (p) => aspetti(p, (_, cromatico) => cromatico), 1, { conchiglie: 150 }),

  // ── Sfide, luccichii, Conchiglie ──
  conta("prima-sfida", "Accetto la sfida", "Vinci una sfida del giorno.", (p) => p.contatori.sfideVinte, 1, { conchiglie: 40 }),
  conta("dieci-sfide", "Sfidante di professione", "Vinci 10 sfide del giorno.", (p) => p.contatori.sfideVinte, 10, { buste: ["abisso"] }),
  conta("cinque-luccichii", "Occhio fino", "Raccogli 5 luccichii sparsi per l'arcipelago.", (p) => Object.keys(p.trovati).length, 5, { conchiglie: 60 }),
  conta("mille-conchiglie", "Tesoretto", "Guadagna 1000 Conchiglie in tutto (contano anche quelle già spese).", (p) => p.contatori.conchiglieGuadagnate, 1000, { buste: ["corona"] }),
];

export function obiettivo(id: string): Obiettivo {
  const o = OBIETTIVI.find((x) => x.id === id);
  if (!o) throw new Error(`Obiettivo sconosciuto: ${id}`);
  return o;
}

export type StatoObiettivo = "in-corso" | "da-riscuotere" | "riscosso";

export function statoObiettivo(p: Partita, o: Obiettivo): StatoObiettivo {
  if (p.obiettiviRiscossi[o.id]) return "riscosso";
  const m = o.misura(p);
  return m.fatto >= m.totale ? "da-riscuotere" : "in-corso";
}

/** Quanti obiettivi aspettano solo di essere riscossi (il numerino nel menu di pausa). */
export function daRiscuotere(p: Partita): number {
  return OBIETTIVI.filter((o) => statoObiettivo(p, o) === "da-riscuotere").length;
}

/**
 * Riscuote un obiettivo raggiunto: il premio passa da `dai` (le buste vanno fra quelle da aprire).
 * Idempotente: già riscosso, o non ancora raggiunto, `premio` è null e la partita resta com'è.
 */
export function riscuoti(p0: Partita, id: string): { partita: Partita; premio: Premio | null } {
  const o = obiettivo(id);
  if (statoObiettivo(p0, o) !== "da-riscuotere") return { partita: p0, premio: null };
  const p = dai(p0, o.premio);
  p.obiettiviRiscossi[o.id] = true;
  return { partita: p, premio: o.premio };
}
