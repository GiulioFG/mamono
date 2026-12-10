import { leggiChiave } from "../carte/aspetti.ts";
import { NOMI_VIA, VIE_IN_ORDINE } from "../carte/forme.ts";
import { RISVEGLIO_DAL_TURNO } from "../carte/numeri.ts";
import { REGIONI_CON_PALESTRE, SIGILLI_PER_IL_FARO, sfidantiDellaRegione } from "./avversari.ts";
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
 * Gli obiettivi sulle vie (dal 07/12/2026) sono l'eccezione: il registro dei duelli non si salva,
 * quindi si misurano dai contatori che `esitoDuello` aggiorna a fine duello, e partono da zero
 * anche per chi aveva già giocato.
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

/** Tutti i duelli vinti nell'avventura, quelli della Seconda traversata compresi (dal 10/12/2026). */
const vittorie = (p: Partita) => [...Object.values(p.vittorie), ...Object.values(p.traversata.vittorie)].reduce((a, b) => a + b, 0);
/** Le cromatiche trovate (le chiavi che non si leggono più non contano). */
const cromatiche = (p: Partita) => Object.entries(p.aspetti).filter(([k, n]) => n > 0 && !!leggiChiave(k)?.cromatico).length;
/** «Aggro, Control e Utility», dai dati: se una via cambia nome, la descrizione la segue. */
const elencoVie = (() => {
  const nomi = VIE_IN_ORDINE.map((v) => NOMI_VIA[v]);
  return `${nomi.slice(0, -1).join(", ")} e ${nomi[nomi.length - 1]}`;
})();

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
    descrizione: "Batti almeno una volta tutti gli sfidanti delle tre regioni, campioni compresi.",
    misura: (p) => {
      const tutti = REGIONI_CON_PALESTRE.flatMap(sfidantiDellaRegione);
      return { fatto: tutti.filter((a) => (p.vittorie[a.id] ?? 0) > 0).length, totale: tutti.length };
    },
    premio: { buste: ["corona"] },
  },

  // ── Le vie (brief delle vie, §10) ──
  // Premi da obiettivi dei primi duelli: una fase 2, 40 (come la prima sfida); le tre vie anche in
  // duelli diversi, 50; una vittoria con tutte e tre in un duello, una busta (come «Dieci
  // vittorie»). Misurati col livello 3 e i mazzi iniziali contro i primi dodici sfidanti (1080
  // duelli). Il 07/12/2026: fase 2 nel 92% dei duelli, tre vie nello stesso duello nel 39–44%,
  // vittoria con tre vie in un duello su quattro. Rimisurati l'08/12/2026 sui numeri del passo B
  // del gameplay nuovo (anche col livello 2): fase 2 nel 66–70%, tre vie nello stesso duello nel
  // 17–18%, vittoria con tre vie nell'11%. I premi non sono cambiati: se le tre vie, ora più rare,
  // vadano ripagate di più è una domanda aperta nel brief (§13, «Cosa resta aperto»). Chi gioca
  // sempre la stessa via ci arriva solo cambiando apposta.
  conta("fase-due", "Fino in fondo", "Porta una creatura alla fase 2 in un duello.", (p) => p.contatori.fasi2, 1, { conchiglie: 40 }),
  // Il Risveglio (brief del gameplay nuovo, §4.4) vale quanto la prima fase 2: è il traguardo della
  // bestia come la fase 2 lo è dell'umanoide. Misurato l'08/12/2026 col metodo di sopra, sui numeri
  // del passo B (Risveglio a 2 mana dal 5° turno): un tuo Risveglio arriva nel 63–64% dei duelli
  // (giro medio 5,6; due gruppi di semi, livello 3 e 2), una fase 2 nel 66–70% degli stessi
  // duelli. Prima del passo B (4 mana, da subito) erano 54% e 53–58%: arriva più tardi ma più
  // spesso, perché costa meno e i duelli durano di più. Ogni mazzo iniziale ha due basi col
  // Risveglio. Stessa rarità della prima fase 2, stesso premio (brief §13, passo C). La
  // descrizione dice come si fa e da quando: «Evolvi» non fa pensare a un Risveglio, e prima del
  // 5° turno il foglio lo mostra spento.
  conta(
    "primo-risveglio",
    "Il risveglio",
    `Risveglia una creatura in un duello: dal tuo ${RISVEGLIO_DAL_TURNO}° turno tocca una base col Risveglio e scegli «Evolvi».`,
    (p) => p.contatori.risvegli,
    1,
    { conchiglie: 40 },
  ),
  {
    id: "tre-vie",
    titolo: "Tre strade",
    descrizione: `Evolvi almeno una volta in ognuna delle tre vie: ${elencoVie}, anche in duelli diversi.`,
    misura: (p) => ({ fatto: VIE_IN_ORDINE.filter((v) => p.contatori.evoluzioni[v] > 0).length, totale: VIE_IN_ORDINE.length }),
    premio: { conchiglie: 50 },
  },
  conta(
    "vittoria-tre-vie",
    "Tutte le strade",
    "Vinci un duello dopo aver evoluto in tutte e tre le vie in quello stesso duello.",
    (p) => p.contatori.vittorieTreVie,
    1,
    { buste: ["sorgente"] },
  ),

  // ── Sigilli e Faro ──
  conta("primo-sigillo", "Il primo sigillo", "Batti il maestro di una palestra e prendi il suo sigillo.", (p) => p.sigilli.length, 1, { conchiglie: 80 }),
  conta("tre-sigilli", "A metà strada", "Raccogli 3 sigilli.", (p) => p.sigilli.length, 3, { buste: ["abisso"] }),
  conta("tutti-i-sigilli", "Le porte del Faro", "Raccogli tutti i sigilli: il Faro si apre.", (p) => p.sigilli.length, SIGILLI_PER_IL_FARO, { conchiglie: 200 }),
  {
    id: "cima-del-faro",
    titolo: "In cima al Faro",
    descrizione: "Batti Nico in cima al Faro.",
    misura: (p) => ({ fatto: p.storia["finale"] ? 1 : 0, totale: 1 }),
    premio: { conchiglie: 300, buste: ["corona"] },
  },

  // ── Collezione ──
  {
    id: "meta-album",
    titolo: "Mezzo album",
    descrizione: "Metti insieme metà delle carte dell'album.",
    misura: (p) => {
      const c = completezza(p);
      return { fatto: c.avute, totale: Math.ceil(c.totale / 2) };
    },
    premio: { conchiglie: 50, buste: ["sorgente"] },
  },
  {
    id: "album-completo",
    titolo: "Album completo",
    descrizione: "Metti insieme tutte le carte dell'album.",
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
  conta("cromatico", "Che colori!", "Trova una creatura cromatica.", cromatiche, 1, { conchiglie: 150 }),

  // ── Sfide e Conchiglie ──
  conta("prima-sfida", "Accetto la sfida", "Vinci una sfida del giorno.", (p) => p.contatori.sfideVinte, 1, { conchiglie: 40 }),
  conta("dieci-sfide", "Sfidante di professione", "Vinci 10 sfide del giorno.", (p) => p.contatori.sfideVinte, 10, { buste: ["abisso"] }),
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

/** Quanti obiettivi aspettano solo di essere riscossi (il numerino sulla voce «Obiettivi» della regione). */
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
