import { avversario, REGIONI_CON_PALESTRE } from "../avventura/avversari.ts";
import { chiaveAspetto } from "../carte/aspetti.ts";
import { inVendita, PREZZI } from "../avventura/economia.ts";
import { dai, type Partita } from "../avventura/partita.ts";
import type { SerieBusta } from "../carte/buste.ts";
import { casuale } from "../motore/casuale.ts";
import { basiDellAlbum } from "./mazzo.ts";
import { aggiornaPagina } from "./diario.ts";
import { LIVELLO_MASSIMO, livelloMaestria } from "./maestria.ts";
import { CONCHIGLIE_MAESTRIA } from "./numeri.ts";
import { quotaApertaDopo } from "./quote.ts";
import { conchiglieDellaRun, nuovaRun, runValida, type Run } from "./run.ts";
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
 * Comincia una run col compagno `compagno` alla Quota `quota` (0 se non si dice). Il seme della
 * run esce dal dado della partita, come quello di ogni duello: una partita salvata e ricaricata
 * comincia la stessa run. Lancia se la Scalata è chiusa, se c'è ancora una run (in corso, o finita
 * e non riscossa: il messaggio dice quale delle due, perché la cosa da fare è diversa), se la
 * Quota non è ancora aperta (`quotaAperta`) o se il compagno non è una base della collezione.
 */
export function iniziaScalata(p0: Partita, compagno: string, quota = 0): Partita {
  const aperta = scalataAperta(p0);
  if (!aperta.si) throw new Error(aperta.perche);
  if (p0.scalata?.fase.f === "fine") throw new Error("La Scalata di prima è finita: riscuotila prima di cominciarne un'altra.");
  if (p0.scalata) throw new Error("Una Scalata è già in corso.");
  if (!Number.isInteger(quota) || quota < 0 || quota > p0.quotaAperta) throw new Error(`La Quota ${quota} non è aperta: puoi scegliere fino alla ${p0.quotaAperta}.`);
  const p = structuredClone(p0);
  const seme = Math.floor(casuale(p) * 2 ** 31);
  const album = Object.keys(p.collezione).filter((id) => p.collezione[id] > 0);
  p.scalata = nuovaRun(album, compagno, seme, quota);
  return p;
}

/** Mette nella partita la run dopo una mossa (`run.ts`): è così che la run si salva. */
export function salvaScalata(p0: Partita, run: Run): Partita {
  if (!runValida(run)) throw new Error("Questa run non si può salvare.");
  return { ...p0, scalata: run };
}

/**
 * La busta di una run vinta: la più cara che la Bottega vende adesso (`inVendita`, la stessa
 * regola del negozio), quindi la Corona solo col Faro aperto. L'ha deciso l'utente dopo la
 * revisione del passo A (brief §16, D2); prima era sempre una Corona. Si sceglie quando la run si
 * riscuote, non quando finisce: conta la partita di quel momento. Se la Bottega non vende ancora
 * niente (non succede: la Scalata si apre dopo un campione, quindi un mazzo c'è), la più economica.
 */
export function bustaDellaVittoria(p: Pick<Partita, "sigilli" | "storia">): SerieBusta {
  const serie = (Object.keys(PREZZI) as SerieBusta[]).sort((a, b) => PREZZI[b] - PREZZI[a]);
  return serie.find((s) => inVendita(p, s).si) ?? serie[serie.length - 1];
}

/** Una base che una run ha fatto salire di livello di Maestria. */
export interface Salita {
  base: string;
  /** Il livello prima e dopo la run. */
  da: number;
  a: number;
  /**
   * Arrivata al livello 5: la cromatica nuova, che entra fra i tuoi aspetti, o le Conchiglie
   * (`CONCHIGLIE_MAESTRIA`) se quella cromatica ce l'avevi già.
   */
  cromatica?: "nuova" | "conchiglie";
}

/**
 * Somma i punti di Maestria di una run (`punti`, per base) a quelli della partita, e dà il premio
 * di chi arriva al livello 5: la cromatica della base, che diventa quella mostrata se la base si
 * mostrava normale (come una cromatica trovata in una busta), o `CONCHIGLIE_MAESTRIA` se c'era già.
 * Gli altri premi (cornici, titolo, dorso) non sono cose da dare: si leggono dal livello
 * (`premiDelLivello`). Restituisce le basi salite, nell'ordine dei punti.
 */
export function daiMaestria(p0: Partita, punti: Readonly<Record<string, number>>): { partita: Partita; saliti: Salita[] } {
  const p = structuredClone(p0);
  const saliti: Salita[] = [];
  let conchiglie = 0;
  for (const [base, n] of Object.entries(punti)) {
    if (n <= 0) continue;
    const prima = p.maestria[base] ?? 0;
    p.maestria[base] = prima + n;
    const da = livelloMaestria(prima);
    const a = livelloMaestria(prima + n);
    if (a === da) continue;
    const salita: Salita = { base, da, a };
    if (a === LIVELLO_MASSIMO) {
      const k = chiaveAspetto({ carta: base, cromatico: true });
      if ((p.aspetti[k] ?? 0) > 0) {
        salita.cromatica = "conchiglie";
        conchiglie += CONCHIGLIE_MAESTRIA;
      } else {
        salita.cromatica = "nuova";
        p.aspetti[k] = 1;
        if (!p.aspettoScelto[base]) p.aspettoScelto[base] = k;
      }
    }
    saliti.push(salita);
  }
  return { partita: conchiglie ? dai(p, { conchiglie }) : p, saliti };
}

/**
 * Chiude una run finita: le Conchiglie e, se l'hai vinta, la busta (`bustaDellaVittoria`), che va
 * fra quelle da aprire dalla Bottega (`dai`): `busta` lo dice a chi mostra il riepilogo, non va
 * aperta di nuovo. Vinta, apre anche la Quota dopo (`quotaApertaDopo`). La pagina del compagno
 * nel diario si aggiorna in ogni caso (`aggiornaPagina`: colpo e KO sempre, Quota e run più veloce
 * se vinta), e i punti di Maestria della run vanno alle basi (`daiMaestria`). Poi la Scalata è
 * libera per un'altra run. Lancia se la run non è finita.
 */
export function riscuotiScalata(p0: Partita): { partita: Partita; conchiglie: number; busta: SerieBusta | null } {
  const r = p0.scalata;
  if (!r || r.fase.f !== "fine") throw new Error("Non c'è una Scalata finita da riscuotere.");
  const { conchiglie, vinta } = r.fase;
  const busta = vinta ? bustaDellaVittoria(p0) : null;
  const conPremio = dai(p0, { conchiglie, buste: busta ? [busta] : [] });
  conPremio.quotaAperta = quotaApertaDopo(p0.quotaAperta, r.quota, vinta);
  conPremio.diario = { ...p0.diario, [r.compagno]: aggiornaPagina(p0.diario?.[r.compagno], r, vinta) };
  const { partita: p } = daiMaestria(conPremio, r.puntiMaestria ?? {});
  p.scalata = null;
  return { partita: p, conchiglie, busta };
}

/**
 * Lascia la run dov'è e la chiude come persa: le Conchiglie dei duelli già fatti
 * (`conchiglieDellaRun` sul diario), niente busta. Serve allo schermo per il tasto «abbandona»,
 * anche a metà di un duello (che non conta: nel diario ci sono solo quelli finiti). Una run già
 * finita si riscuote com'è, vinta compresa. Lancia se non c'è una run.
 */
export function abbandonaScalata(p0: Partita): { partita: Partita; conchiglie: number; busta: SerieBusta | null } {
  const r = p0.scalata;
  if (!r) throw new Error("Non c'è una Scalata da abbandonare.");
  if (r.fase.f === "fine") return riscuotiScalata(p0);
  const persa: Run = { ...r, fase: { f: "fine", vinta: false, conchiglie: conchiglieDellaRun(r.diario, false) } };
  return riscuotiScalata({ ...p0, scalata: persa });
}
