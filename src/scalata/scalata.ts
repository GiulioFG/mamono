import { avversario, REGIONI_CON_PALESTRE } from "../avventura/avversari.ts";
import { LEGAMI_AIUTO_PER_RUN, LEGAMI_PER_RUN, aiutiStretti, legamiStretti } from "../avventura/legami.ts";
import { chiaveAspetto } from "../carte/aspetti.ts";
import { CARTE } from "../carte/carte.ts";
import { inVendita, PREZZI } from "../avventura/economia.ts";
import { dai, type Partita } from "../avventura/partita.ts";
import type { SerieBusta } from "../carte/buste.ts";
import { casuale } from "../motore/casuale.ts";
import { basiDellAlbum } from "./mazzo.ts";
import { aggiornaPagina } from "./diario.ts";
import { compagnoDelGiorno, giornoValido, recordDellaRun, recordMigliore, type RecordGiorno, type ScalataDelGiorno } from "./giorno.ts";
import { LIVELLO_MASSIMO, livelloMaestria } from "./maestria.ts";
import { CONCHIGLIE_GIORNO, CONCHIGLIE_MAESTRIA } from "./numeri.ts";
import { quotaApertaDopo } from "./quote.ts";
import { conchiglieDellaRun, nuovaRun, nuovaRunDelGiorno, runValida, type Run } from "./run.ts";
import { BOSS } from "./sfidanti.ts";

/**
 * La Scalata dentro la partita: quando si apre, come comincia una run e come finisce. La run vive
 * in `Partita.scalata` (`avventura/partita.ts`): un campo della partita e non un salvataggio a
 * parte, perché così si salva, si esporta e si ricarica con tutto il resto, nello stesso momento,
 * e una run non può restare indietro rispetto alla collezione o alle Monetine che la riguardano.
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
 * `legami`: le carte di cui portarsi il Legame, ognuna con un Legame stretto: al più
 * `LEGAMI_PER_RUN` creature, col livello di adesso, e `LEGAMI_AIUTO_PER_RUN` aiuti, a 1. Lancia
 * per una scelta che non va.
 */
export function iniziaScalata(p0: Partita, compagno: string, quota = 0, legami: readonly string[] = []): Partita {
  const aperta = scalataAperta(p0);
  if (!aperta.si) throw new Error(aperta.perche);
  if (p0.scalata?.fase.f === "fine") throw new Error("La Scalata di prima è finita: riscuotila prima di cominciarne un'altra.");
  if (p0.scalata) throw new Error("Una Scalata è già in corso.");
  if (!Number.isInteger(quota) || quota < 0 || quota > p0.quotaAperta) throw new Error(`La Quota ${quota} non è aperta: puoi scegliere fino alla ${p0.quotaAperta}.`);
  const stretti: Record<string, 1 | 2> = { ...legamiStretti(p0.copie) };
  for (const id of aiutiStretti(p0.copie)) stretti[id] = 1;
  const aiuti = legami.filter((id) => Object.hasOwn(CARTE, id) && CARTE[id].genere === "aiuto");
  if (legami.length - aiuti.length > LEGAMI_PER_RUN) throw new Error(`Puoi portare al massimo ${LEGAMI_PER_RUN} Legami.`);
  if (aiuti.length > LEGAMI_AIUTO_PER_RUN) throw new Error(`Puoi portare il Legame di un aiuto solo.`);
  if (new Set(legami).size !== legami.length || !legami.every((id) => stretti[id])) throw new Error("Questi Legami non si possono portare.");
  const p = structuredClone(p0);
  const seme = Math.floor(casuale(p) * 2 ** 31);
  const album = Object.keys(p.collezione).filter((id) => p.collezione[id] > 0);
  p.scalata = nuovaRun(album, compagno, seme, quota, Object.fromEntries(legami.map((id) => [id, stretti[id]])));
  return p;
}

/**
 * Mette nella partita la run dopo una mossa (`run.ts`): è così che la run si salva. Una run del
 * giorno si salva nel suo posto (`salvaScalataDelGiorno`).
 */
export function salvaScalata(p0: Partita, run: Run): Partita {
  if (!runValida(run) || run.giorno !== undefined) throw new Error("Questa run non si può salvare.");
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
   * Arrivata al livello 5: la cromatica nuova, che entra fra i tuoi aspetti, o le Monetine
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

/** Quello che la riscossione di una run ha dato, per il riepilogo. */
export interface Riscossa {
  partita: Partita;
  /** Le Monetine della run (`Fase` «fine»); quelle della Maestria, se ci sono, le dice `saliti`. */
  conchiglie: number;
  /** La busta di una run vinta, già fra quelle da aprire: va mostrata, non data di nuovo. */
  busta: SerieBusta | null;
  /** La Quota che la run ha aperto vincendo, o null se non ne ha aperta una (persa, o già aperta). */
  quotaNuova: number | null;
  /** Le basi salite di livello di Maestria con questa run (`daiMaestria`), cromatica compresa. */
  saliti: Salita[];
}

/**
 * Chiude una run finita: le Monetine e, se l'hai vinta, la busta (`bustaDellaVittoria`), che va
 * fra quelle da aprire dalla Bottega (`dai`): `busta` lo dice a chi mostra il riepilogo, non va
 * aperta di nuovo. Vinta, apre anche la Quota dopo (`quotaApertaDopo`). La pagina del compagno
 * nel diario si aggiorna in ogni caso (`aggiornaPagina`: colpo e KO sempre, Quota e run più veloce
 * se vinta), e i punti di Maestria della run vanno alle basi (`daiMaestria`). Poi la Scalata è
 * libera per un'altra run. Lancia se la run non è finita.
 *
 * Tutto questo succede una volta sola per run: la partita che esce non ha più la run, quindi una
 * seconda chiamata lancia invece di contare di nuovo Quota, diario e Maestria; e la partita che
 * entra non cambia, quindi rifare la chiamata sulla stessa dà la stessa riscossa, non il doppio.
 */
export function riscuotiScalata(p0: Partita): Riscossa {
  const r = p0.scalata;
  if (!r || r.fase.f !== "fine") throw new Error("Non c'è una Scalata finita da riscuotere.");
  const { conchiglie, vinta } = r.fase;
  const busta = vinta ? bustaDellaVittoria(p0) : null;
  const conPremio = dai(p0, { conchiglie, buste: busta ? [busta] : [] });
  conPremio.quotaAperta = quotaApertaDopo(p0.quotaAperta, r.quota, vinta);
  conPremio.diario = { ...p0.diario, [r.compagno]: aggiornaPagina(p0.diario?.[r.compagno], r, vinta) };
  const { partita: p, saliti } = daiMaestria(conPremio, r.puntiMaestria ?? {});
  p.scalata = null;
  const quotaNuova = p.quotaAperta > p0.quotaAperta ? p.quotaAperta : null;
  return { partita: p, conchiglie, busta, quotaNuova, saliti };
}

/**
 * Lascia la run dov'è e la chiude come persa: le Monetine dei duelli già fatti
 * (`conchiglieDellaRun` sul diario), niente busta. Serve allo schermo per il tasto «abbandona»,
 * anche a metà di un duello (che non conta: nel diario ci sono solo quelli finiti). Una run già
 * finita si riscuote com'è, vinta compresa. Lancia se non c'è una run.
 */
export function abbandonaScalata(p0: Partita): Riscossa {
  const r = p0.scalata;
  if (!r) throw new Error("Non c'è una Scalata da abbandonare.");
  if (r.fase.f === "fine") return riscuotiScalata(p0);
  const persa: Run = { ...r, fase: { f: "fine", vinta: false, conchiglie: conchiglieDellaRun(r.diario, false) } };
  return riscuotiScalata({ ...p0, scalata: persa });
}

// ── La Scalata del giorno ──────────────────────────────────────────────────────────────────────

/**
 * La Scalata del giorno `giorno` vista dalla partita: il compagno del giorno, se te lo presta il
 * gioco, e tentativi, record e premio di quel giorno, che valgono zero e niente se il posto del
 * giorno è vuoto o è di un altro giorno. La run del giorno in corso è `p.scalataDelGiorno.run`:
 * può essere di un giorno prima, perché una run vale per il giorno in cui è cominciata.
 */
export function scalataDiOggi(
  p: Pick<Partita, "collezione" | "scalataDelGiorno">,
  giorno: string,
): { compagno: string; prestato: boolean; tentativi: number; record: RecordGiorno | null; premiata: boolean } {
  const compagno = compagnoDelGiorno(giorno);
  const g = p.scalataDelGiorno?.giorno === giorno ? p.scalataDelGiorno : null;
  return {
    compagno,
    prestato: !((p.collezione[compagno] ?? 0) > 0),
    tentativi: g?.tentativi ?? 0,
    record: g?.record ?? null,
    premiata: g?.premiata ?? false,
  };
}

/**
 * Comincia un tentativo della Scalata del giorno `giorno` («AAAA-MM-GG», l'orologio di chi gioca:
 * `oggi` in `avventura/sfide.ts`). Si apre con la Scalata e convive con una run normale in corso:
 * sono due posti diversi della partita. Il primo tentativo di un giorno nuovo azzera tentativi,
 * record e premio; il caso dei duelli esce dal dado della partita, quindi cambia a ogni tentativo.
 * Lancia se la Scalata è chiusa, se il giorno è scritto male o se c'è ancora una run del giorno
 * (in corso, o finita e non riscossa).
 */
export function iniziaScalataDelGiorno(p0: Partita, giorno: string): Partita {
  const aperta = scalataAperta(p0);
  if (!aperta.si) throw new Error(aperta.perche);
  if (!giornoValido(giorno)) throw new Error(`«${giorno}» non è un giorno (AAAA-MM-GG).`);
  const prima = p0.scalataDelGiorno;
  if (prima?.run?.fase.f === "fine") throw new Error("La Scalata del giorno di prima è finita: riscuotila prima di cominciarne un'altra.");
  if (prima?.run) throw new Error("Una Scalata del giorno è già in corso.");
  const p = structuredClone(p0);
  const stato: ScalataDelGiorno =
    p.scalataDelGiorno?.giorno === giorno ? p.scalataDelGiorno : { giorno, tentativi: 0, record: null, premiata: false, run: null };
  const semeDuelli = Math.floor(casuale(p) * 2 ** 31);
  const collezione = Object.keys(p.collezione).filter((id) => p.collezione[id] > 0);
  stato.tentativi += 1;
  stato.run = nuovaRunDelGiorno(collezione, giorno, stato.tentativi, semeDuelli);
  p.scalataDelGiorno = stato;
  return p;
}

/**
 * Mette nella partita la run del giorno dopo una mossa, come `salvaScalata` per quella normale. La
 * run deve essere quella del tentativo in corso, dello stesso giorno: una copia rimasta da un
 * tentativo di prima, salvata al posto di quella nuova, darebbe di nuovo la Maestria del primo.
 */
export function salvaScalataDelGiorno(p0: Partita, run: Run): Partita {
  const g = p0.scalataDelGiorno;
  if (!g?.run) throw new Error("Non c'è una Scalata del giorno in corso.");
  if (!runValida(run) || run.giorno !== g.giorno || run.tentativo !== g.tentativi) throw new Error("Questa run non si può salvare.");
  return { ...p0, scalataDelGiorno: { ...g, run } };
}

/** Quello che la riscossione della Scalata del giorno ha dato, per il riepilogo. */
export interface RiscossaDelGiorno {
  partita: Partita;
  /** Il premio della prima vittoria del giorno (`CONCHIGLIE_GIORNO`), o 0. */
  conchiglie: number;
  /** La run ha battuto il record del giorno (`recordMigliore`): il primo tentativo lo fa sempre. */
  record: boolean;
  /** Le basi salite di livello di Maestria: solo col primo tentativo, e mai il compagno in prestito. */
  saliti: Salita[];
}

/**
 * Chiude la run del giorno finita: il record del giorno se l'ha battuto, il premio se è la prima
 * vittoria del giorno, i punti di Maestria della run (`daiMaestria`: la run li ha già contati solo
 * se era il primo tentativo, e senza il compagno in prestito). Il diario non cambia: la run del
 * giorno non è una run della Scalata scelta da te. Poi il posto è libero per un altro tentativo.
 * Lancia se non c'è una run del giorno finita.
 */
export function riscuotiScalataDelGiorno(p0: Partita): RiscossaDelGiorno {
  const g = p0.scalataDelGiorno;
  const r = g?.run;
  if (!g || !r || r.fase.f !== "fine") throw new Error("Non c'è una Scalata del giorno finita da riscuotere.");
  const fatto = recordDellaRun(r);
  const record = recordMigliore(fatto, g.record);
  const conchiglie = r.fase.vinta && !g.premiata ? CONCHIGLIE_GIORNO : 0;
  const conPremio = dai(p0, { conchiglie });
  conPremio.scalataDelGiorno = { giorno: g.giorno, tentativi: g.tentativi, record: record ? fatto : g.record, premiata: g.premiata || conchiglie > 0, run: null };
  const { partita, saliti } = daiMaestria(conPremio, r.puntiMaestria ?? {});
  return { partita, conchiglie, record, saliti };
}

/**
 * Lascia la run del giorno dov'è e la chiude come persa, poi la riscuote: conta come un tentativo,
 * col record dei duelli già vinti. Una run già finita si riscuote com'è. Lancia se non c'è.
 */
export function abbandonaScalataDelGiorno(p0: Partita): RiscossaDelGiorno {
  const g = p0.scalataDelGiorno;
  const r = g?.run;
  if (!g || !r) throw new Error("Non c'è una Scalata del giorno da abbandonare.");
  if (r.fase.f === "fine") return riscuotiScalataDelGiorno(p0);
  const persa: Run = { ...r, fase: { f: "fine", vinta: false, conchiglie: 0 } };
  return riscuotiScalataDelGiorno({ ...p0, scalataDelGiorno: { ...g, run: persa } });
}
