import { aspettoBase, chiaveAspetto, chiaveDiOggi, eBase, leggiChiave, type Aspetto } from "../carte/aspetti.ts";
import { apriBusta, type SerieBusta } from "../carte/buste.ts";
import { CARTE } from "../carte/carte.ts";
import { eRisvegliata, FORME, ID_DI_PRIMA, VIE_IN_ORDINE } from "../carte/forme.ts";
import { mazzoIniziale, nomeDiOggi, problemiMazzo } from "../carte/mazzi.ts";
import type { Rarita, Via } from "../carte/modello.ts";
import type { Lato, Voce } from "../duello/regole.ts";
import { casuale, type ConSeme } from "../motore/casuale.ts";
import { leggiDiario, type PaginaDiario } from "../scalata/diario.ts";
import { leggiGiorno, type ScalataDelGiorno } from "../scalata/giorno.ts";
import { leggiPunti } from "../scalata/maestria.ts";
import { QUOTA_MASSIMA } from "../scalata/numeri.ts";
import { runValida, type Run } from "../scalata/run.ts";
import type { Tipo } from "../motore/tipi.ts";
import { AVVERSARI, FINALE, SIGILLI_PER_IL_FARO, avversario, importante as eImportante } from "./avversari.ts";
import { contaCopie, livelloDi, type LivelloLegame } from "./legami.ts";
import { GARANZIA_CROMATICO, PREZZI, VALORE_DOPPIONE, conchiglie, conchiglieDuello, inVendita, tiraAspetti, type Premio } from "./economia.ts";

/**
 * Tutto quello che l'avventura ricorda: collezione, mazzi, sigilli, chi hai battuto, in che regione sei.
 * Funzioni pure come nel resto del motore: prendono una partita e ne restituiscono una nuova.
 * Il seme dentro la partita fa da dado per le buste e per i semi dei duelli, così una partita
 * salvata e ricaricata apre le stesse buste.
 */

export interface MazzoSalvato {
  nome: string;
  carte: string[];
}

/**
 * La versione del salvataggio. 2 dal 06/12/2026: col duello a mana i mazzi salvati (40 carte, con
 * energie e copie ripetute) non valgono più, e una collezione con le energie dentro non ha senso.
 * Un salvataggio della 1 non si converte: si ricomincia (`partitaVecchia` serve a dirlo).
 *
 * Il percorso corto (sempre 06/12/2026) non ha cambiato versione: un salvataggio della 2 fatto col
 * mondo a caselle ha in più posizione, nome e luccichii, che `normalizzaPartita` toglie, e gli
 * manca la regione, che vale «nessuna» (si riparte dalla scelta della regione).
 */
export const VERSIONE_PARTITA = 2;

export interface Partita extends ConSeme {
  versione: typeof VERSIONE_PARTITA;
  /**
   * id della carta → 1 se ce l'hai. È ancora un numero perché fino al 06/12/2026 contava le copie:
   * da allora una copia per carta, e i doppioni diventano Monetine (`VALORE_DOPPIONE`).
   */
  collezione: Record<string, number>;
  /** Sempre `POSTI_MAZZO` posti; un posto vuoto ha zero carte. */
  mazzi: MazzoSalvato[];
  mazzoAttivo: number;
  sigilli: Tipo[];
  vittorie: Record<string, number>;
  sconfitte: Record<string, number>;
  /** La regione in cui eri l'ultima volta (id in `regioni.ts`): «Continua» riparte da lì. Null = nessuna. */
  regione: string | null;
  /** Le tappe della storia (mazzo scelto, faro aperto, finale…). */
  storia: Record<string, boolean>;
  busteAperte: number;
  /** Carte viste almeno una volta (anche in mano agli avversari): l'album le mostra in chiaro. */
  viste: Record<string, true>;

  // ── Dal 05/12/2026 (i salvataggi di prima li completa `normalizzaPartita`) ──
  /** La valuta (vedi `economia.ts`). */
  conchiglie: number;
  /** Le cromatiche trovate: chiave (`chiaveAspetto`) → copie trovate. */
  aspetti: Record<string, number>;
  /** id della carta → chiave dell'aspetto da mostrare (assente = quello di base). */
  aspettoScelto: Record<string, string>;
  /** Buste vinte (obiettivi, sfide, o duelli aperti «più tardi»), che aspettano di essere aperte dalla Bottega. */
  busteDaAprire: SerieBusta[];
  obiettiviRiscossi: Record<string, true>;
  /**
   * Le sfide del giorno (vedi `sfide.ts`): `giorno` (AAAA-MM-GG) a cui valgono, gli sfidanti
   * fissati la prima volta che le si guarda quel giorno, e gli id di quelle già vinte.
   */
  sfide: { giorno: string; avversari: string[]; vinte: string[] };
  contatori: Contatori;

  // ── Dal 10/12/2026 (fase 7 del brief del gameplay nuovo): la Seconda traversata ──
  /**
   * Lo stato della Seconda traversata: sigilli d'argento, chi hai battuto, cornici riscosse. Sta
   * a parte da `sigilli`, `vittorie` e `sconfitte`, che restano della prima traversata. Un
   * salvataggio di prima la prende vuota (`leggiTraversata`).
   */
  traversata: StatoTraversata;

  // ── Dal 10/12/2026 (fase 5 del brief del gameplay nuovo) ──
  /**
   * La run della Scalata in corso o finita da riscuotere, duello in corso compreso; null quando
   * non ce n'è una (`scalata/scalata.ts`). Sta qui perché si salvi con tutto il resto: riaprendo
   * il gioco sei nello stesso punto della run, e dello stesso duello. Una run che non si legge
   * più (`runValida`) la toglie `normalizzaPartita`.
   */
  scalata: Run | null;

  // ── Dal 10/12/2026 (fase 6) ──
  /**
   * La Quota più alta che puoi scegliere cominciando una run (brief §8.2): 0 all'inizio, e vincere
   * alla Quota N apre la N+1, fino a `QUOTA_MASSIMA` (`riscuotiScalata`).
   */
  quotaAperta: number;
  /**
   * Il diario della Scalata, per id del compagno (`scalata/diario.ts`): Quota più alta, run più
   * veloce, colpo più forte e KO. Si aggiorna quando una run si riscuote.
   */
  diario: Record<string, PaginaDiario>;
  /**
   * I punti di Maestria di ogni base (`scalata/maestria.ts`): il livello si legge da qui
   * (`livelloMaestria`), e il premio del livello 5 lo dà la riscossione della run (`daiMaestria`).
   */
  maestria: Record<string, number>;
  /**
   * La Scalata del giorno (brief §8.4, `scalata/giorno.ts`): il giorno, i tentativi, il record, il
   * premio della prima vittoria e la run del giorno in corso. Un posto suo, accanto a `scalata`:
   * le due run vanno avanti insieme, ognuna per conto suo. null finché non ne cominci una.
   */
  scalataDelGiorno: ScalataDelGiorno | null;
  // ── Fine dei campi della fase 6 ──

  // ── Dal 12/12/2026: i dorsi da sbloccare ──
  /**
   * Il dorso delle tue carte che hai scelto (un id di `dorsi.ts`). Assente = quello di serie, il
   * Sigillo: così un salvataggio di prima vale già. Quali dorsi sono aperti NON si salva: si
   * legge dagli obiettivi (`dorsoSbloccato` in `obiettivi.ts`). Chi legge il dorso passa da
   * `dorsoInUso`, che ripiega sul Sigillo se l'id non esiste più o non è (più) aperto.
   */
  dorso?: string;

  // ── Dal 14/12/2026: i Legami (`legami.ts`) ──
  /**
   * Le copie trovate di ogni creatura, la prima compresa (dal primo mazzo, da una busta, da una
   * cromatica): il Legame si legge da qui (`livelloLegame`). La collezione tiene una copia sola,
   * e il doppione resta Monetine: questo è un conto a parte. Un salvataggio di prima parte dalle
   * copie della sua collezione, quelle di prima del 06/12/2026 comprese.
   */
  copie: Record<string, number>;
}

export interface Contatori {
  /** Buste aperte di fila senza nessun cromatico (vedi `GARANZIA_CROMATICO`). */
  busteSenzaCromatico: number;
  busteComprate: number;
  sfideVinte: number;
  /** Tutte quelle mai guadagnate (anche quelle già spese). */
  conchiglieGuadagnate: number;

  // ── Dal 07/12/2026 (fase 2 delle vie): servono agli obiettivi sulle vie. Contano dai duelli
  // giocati da allora: il registro dei duelli di prima non è salvato, quindi partono da zero. ──
  /** Le tue evoluzioni nei duelli, per via: ogni cambio di forma conta, anche dalla fase 1 alla 2. */
  evoluzioni: Record<Via, number>;
  /** Quante volte una tua creatura è arrivata alla fase 2 (per gradi o col salto). */
  fasi2: number;
  /** I duelli vinti in cui avevi evoluto in tutte e tre le vie, in quello stesso duello. */
  vittorieTreVie: number;
  /**
   * Dall'08/12/2026 (fase 2 del brief del gameplay nuovo): le tue creature risvegliate nei duelli.
   * Il Risveglio non ha una via, quindi non entra in `evoluzioni`; serve all'obiettivo del primo
   * Risveglio, e come gli altri parte da zero.
   */
  risvegli: number;
}

export const POSTI_MAZZO = 4;

/** Una partita appena cominciata: niente nome da scrivere, si parte dalla scelta del mazzo. */
export function nuovaPartita(seme: number): Partita {
  return {
    versione: VERSIONE_PARTITA,
    seme,
    collezione: {},
    mazzi: Array.from({ length: POSTI_MAZZO }, (_, i) => ({ nome: `Mazzo ${i + 1}`, carte: [] })),
    mazzoAttivo: 0,
    sigilli: [],
    vittorie: {},
    sconfitte: {},
    storia: {},
    busteAperte: 0,
    traversata: traversataVuota(),
    viste: {},
    ...campiNuovi(),
    ...campiDellaFase6(),
    copie: {},
  };
}

function campiNuovi(): Pick<Partita, "conchiglie" | "aspetti" | "aspettoScelto" | "busteDaAprire" | "obiettiviRiscossi" | "sfide" | "regione" | "contatori" | "scalata"> {
  return {
    conchiglie: 0,
    aspetti: {},
    aspettoScelto: {},
    busteDaAprire: [],
    obiettiviRiscossi: {},
    sfide: { giorno: "", avversari: [], vinte: [] },
    regione: null,
    contatori: {
      busteSenzaCromatico: 0,
      busteComprate: 0,
      sfideVinte: 0,
      conchiglieGuadagnate: 0,
      evoluzioni: { aggro: 0, control: 0, utility: 0 },
      fasi2: 0,
      vittorieTreVie: 0,
      risvegli: 0,
    },
    scalata: null,
  };
}

// ── Fase 6 (Quote, diario, Maestria, Scalata del giorno): i campi e la loro lettura ──

/**
 * I campi della fase 6 in una partita nuova: aperta solo la Quota 0, diario e Maestria vuoti, e
 * nessuna Scalata del giorno.
 */
function campiDellaFase6(): Pick<Partita, "quotaAperta" | "diario" | "maestria" | "scalataDelGiorno"> {
  return { quotaAperta: 0, diario: {}, maestria: {}, scalataDelGiorno: null };
}

/**
 * I campi della fase 6 di un salvataggio `p`, letti in `q` (`leggiSalvataggio`): un salvataggio di
 * prima, che non li ha, prende quelli di una partita nuova. Come i contatori, un numero rovinato
 * vale 0, e la Quota aperta si ferma alla più alta; diario e Maestria perdono le voci che non si
 * leggono; la Scalata del giorno rovinata si perde tutta, e la sua run da sola se è rovinata, di un
 * altro giorno o di un altro tentativo. Una run del giorno nel posto della Scalata normale si
 * perde. Va chiamata dopo il controllo di `q.scalata` con `runValida`.
 */
function leggiCampiDellaFase6(q: Partita, p: Partial<Partita>): void {
  if (q.scalata?.giorno !== undefined) q.scalata = null;
  const aperta = p.quotaAperta;
  q.quotaAperta = typeof aperta === "number" && Number.isInteger(aperta) && aperta >= 0 ? Math.min(aperta, QUOTA_MASSIMA) : 0;
  q.diario = leggiDiario(p.diario);
  q.maestria = leggiPunti(p.maestria) ?? {};
  const g = leggiGiorno(p.scalataDelGiorno);
  if (g?.run && (!runValida(g.run) || g.run.giorno !== g.giorno || g.run.tentativo !== g.tentativi)) g.run = null;
  q.scalataDelGiorno = g;
}

// ── Fine della fase 6 ──

/**
 * Completa un salvataggio di prima delle Monetine e degli aspetti (o a cui manca qualche campo):
 * quello che c'è resta, quello che manca prende il valore di una partita nuova. Da chiamare su
 * ogni partita letta da fuori, dopo `partitaValida`. Toglie anche i campi del mondo a caselle
 * (posizione, nome, luccichii), che non servono più a niente, e converte le evolute di prima
 * (`convertiForme`).
 */
export function normalizzaPartita(p: Partita): Partita {
  return leggiSalvataggio(p).partita;
}

/**
 * `normalizzaPartita` più le Monetine che la lettura ha dato: doppioni ed evolute di prima
 * convertiti. È il numero che il titolo dice una volta (`schermi/stato.ts`): contarlo qui, e non
 * rifacendo i conti da fuori, tiene l'avviso uguale a quello che la partita ha davvero ricevuto.
 */
export function leggiSalvataggio(p: Partita): { partita: Partita; conchiglie: number } {
  const vuoti = campiNuovi();
  const q = { ...vuoti, ...p } as Partita;
  for (const vecchio of ["posizione", "nome", "trovati"]) delete (q as unknown as Record<string, unknown>)[vecchio];
  if (typeof q.regione !== "string") q.regione = null;
  q.traversata = leggiTraversata((p as { traversata?: unknown }).traversata);
  // Ogni contatore passa da `num`: un valore rovinato («tante», -3, 2.5, NaN) o assente vale 0.
  // Un salvataggio buono ha solo interi da 0 in su, quindi per lui non cambia niente; uno rovinato
  // farebbe leggere agli obiettivi `NaN` o un testo, e la barra resterebbe ferma per sempre.
  // Le evoluzioni stanno un livello più giù e si completano via per via.
  const num = (x: unknown) => (typeof x === "number" && Number.isInteger(x) && x >= 0 ? x : 0);
  const c: Partial<Record<keyof Contatori, unknown>> = p.contatori && typeof p.contatori === "object" ? p.contatori : {};
  const ev: Partial<Record<Via, unknown>> = c.evoluzioni && typeof c.evoluzioni === "object" ? c.evoluzioni : {};
  q.contatori = {
    busteSenzaCromatico: num(c.busteSenzaCromatico),
    busteComprate: num(c.busteComprate),
    sfideVinte: num(c.sfideVinte),
    conchiglieGuadagnate: num(c.conchiglieGuadagnate),
    evoluzioni: Object.fromEntries(VIE_IN_ORDINE.map((v) => [v, num(ev[v])])) as Record<Via, number>,
    fasi2: num(c.fasi2),
    vittorieTreVie: num(c.vittorieTreVie),
    risvegli: num(c.risvegli),
  };
  q.sfide =
    p.sfide && typeof p.sfide.giorno === "string" && Array.isArray(p.sfide.vinte)
      ? { ...p.sfide, avversari: sfidantiAncoraVeri(p.sfide.avversari) }
      : vuoti.sfide;
  if (!Array.isArray(q.busteDaAprire)) q.busteDaAprire = [];
  // Il dorso scelto: un testo o niente. Se è di un dorso che c'è lo decide `dorsoInUso`, quando
  // serve: qui non si butta, così un dorso tolto e poi rimesso nel gioco torna quello scelto.
  if (typeof q.dorso !== "string") delete q.dorso;
  if (q.scalata !== null && !runValida(q.scalata)) q.scalata = null;
  leggiCampiDellaFase6(q, p);
  if (typeof q.conchiglie !== "number" || !Number.isFinite(q.conchiglie)) q.conchiglie = 0;
  q.copie = leggiCopie((p as { copie?: unknown }).copie, p.collezione);
  const daiForme = convertiForme(q);
  Object.assign(q, aspettiDiOggi(q));
  const daiDoppioni = valoreDoppioni(q.collezione, q.aspetti);
  if (daiDoppioni > 0) {
    q.collezione = Object.fromEntries(Object.entries(q.collezione).map(([id, n]) => [id, n > 1 ? 1 : n]));
    guadagna(q, daiDoppioni);
  }
  if (daiForme > 0) guadagna(q, daiForme);
  // I mazzi perdono le carte che non esistono più (le evolute di prima): restano incompleti, e
  // l'editor chiede di completarli. Senza, `carta()` lancerebbe aprendo il mazzo.
  // E prendono il nome di oggi se portano ancora quello che il gioco dava prima del 12/12/2026
  // («Mazzo di Favillo» → «Mazzo di Cinerio»): un nome scritto da chi gioca non si tocca.
  q.mazzi = q.mazzi.map((m) => {
    const carte = Array.isArray(m?.carte) ? m.carte.filter((id) => typeof id === "string" && Object.hasOwn(CARTE, id)) : [];
    const nome = typeof m?.nome === "string" ? nomeDiOggi(m.nome) : "";
    return carte.length === m?.carte?.length && nome === m.nome ? m : { ...m, nome, carte };
  });
  return { partita: q, conchiglie: daiDoppioni + daiForme };
}

/**
 * La rarità che avevano le evolute e le supreme quando erano carte (fino al 06/12/2026, brief
 * delle vie): serve solo a pagarle come doppioni di allora quando un salvataggio di prima le
 * converte. Le rare erano le prime evolute delle linee più forti e le tre supreme; le altre non
 * comuni. Le chiavi sono gli id che quelle carte avevano: sono i valori di `ID_DI_PRIMA`, e un
 * test controlla che siano proprio quelli.
 */
export const RARITA_DI_PRIMA: Record<string, Rarita> = {
  fiammardo: "rara", fiammagno: "rara", tizzonante: "noncomune", ceneraccio: "noncomune",
  muschione: "rara", selvarbo: "rara", frondosa: "noncomune", quercione: "rara",
  grevone: "rara", basaltone: "noncomune", macigno: "noncomune",
  saettone: "rara", anellampo: "noncomune", nembone: "rara",
  ondalta: "rara", marosone: "rara", scogliera: "noncomune", medusalta: "noncomune",
  foscuro: "rara", caligine: "noncomune", tenebrone: "rara",
};

/**
 * La linea di ogni evoluta di prima, dal suo id: è il prefisso della chiave di `ID_DI_PRIMA`
 * («tizzone-aggro-1» → «tizzone»). Non si chiede a `FORME`, come si faceva fino alla fase 2 del
 * brief del gameplay nuovo: otto di quelle forme non ci sono più (§4.5), e `FORME["tizzonante"]`
 * avrebbe fatto lanciare la lettura. Un salvataggio che non si apre, a «Nuova partita», si
 * sovrascrive.
 */
const LINEA_DI_PRIMA: Record<string, string> = Object.fromEntries(
  Object.entries(ID_DI_PRIMA).map(([schema, id]) => [id, schema.replace(/-(aggro|control|utility)-[12]$/, "")]),
);

/**
 * Le evolute e le supreme di un salvataggio di prima, che adesso sono forme e non carte (brief
 * delle vie, §10). Cambia `q` sul posto e dice quante Monetine valgono (da dare a parte).
 * Valgono anche quelle che come forme non esistono più: la linea la dice `LINEA_DI_PRIMA`.
 *
 * - La prima copia diventa la BASE della sua linea, se manca: chi aveva solo Fiammardo deve poter
 *   ancora arrivarci. Se la base c'è già, vale come un doppione di allora (`RARITA_DI_PRIMA`).
 * - Le copie in più, come tutti i doppioni, Monetine.
 * - Le cromatiche passano alla base (la cromatica è la carta, §9) e non si pagano: come in
 *   `valoreDoppioni`, una cromatica non è un doppione. Prima contavano anche nella collezione,
 *   quindi si tolgono dalle copie in più. Con la cromatica passa anche la scelta dell'album, se la
 *   base non ne aveva una.
 * - Le evolute escono da collezione e `viste`: l'album le cercherebbe come carte.
 */
function convertiForme(q: Partita): number {
  const vecchia = (id: string) => Object.hasOwn(RARITA_DI_PRIMA, id);
  const aspetti: Record<string, number> = {};
  const cromatiche = new Map<string, number>();
  for (const [k, n] of Object.entries(q.aspetti ?? {})) {
    const [id, ...resto] = k.split("/");
    if (!vecchia(id)) {
      aspetti[k] = typeof aspetti[k] === "number" && typeof n === "number" ? aspetti[k] + n : n;
      continue;
    }
    if (typeof n !== "number" || !(n > 0)) continue;
    // «fiammardo/notturno/cromatico» → «favillo/notturno/cromatico»: i temi li sistema poi `aspettiDiOggi`.
    const nuova = [LINEA_DI_PRIMA[id], ...resto].join("/");
    aspetti[nuova] = (typeof aspetti[nuova] === "number" ? aspetti[nuova] : 0) + n;
    if (resto.at(-1) === "cromatico") cromatiche.set(id, (cromatiche.get(id) ?? 0) + n);
  }
  const aspettoScelto: Record<string, string> = {};
  for (const [id, k] of Object.entries(q.aspettoScelto ?? {})) if (!vecchia(id)) aspettoScelto[id] = k;
  for (const [id, k] of Object.entries(q.aspettoScelto ?? {})) {
    if (!vecchia(id) || typeof k !== "string") continue;
    const linea = LINEA_DI_PRIMA[id];
    const [carta, ...resto] = k.split("/");
    if (carta === id && !aspettoScelto[linea]) aspettoScelto[linea] = [linea, ...resto].join("/");
  }
  const collezione = { ...q.collezione };
  const viste: Record<string, true> = { ...(q.viste ?? {}) };
  let valore = 0;
  for (const [id, n] of Object.entries(q.collezione)) {
    if (!vecchia(id)) continue;
    delete collezione[id];
    if (typeof n !== "number" || !(n >= 1)) continue;
    const linea = LINEA_DI_PRIMA[id];
    let copie = 1 + Math.max(0, Math.floor(n - 1 - (cromatiche.get(id) ?? 0)));
    if (!((collezione[linea] ?? 0) > 0)) {
      collezione[linea] = 1;
      viste[linea] = true;
      copie--;
    }
    valore += copie * VALORE_DOPPIONE[RARITA_DI_PRIMA[id]];
  }
  for (const id of Object.keys(viste)) if (vecchia(id)) delete viste[id];
  Object.assign(q, { aspetti, aspettoScelto, collezione, viste });
  return valore;
}

/**
 * Quante Monetine valgono le copie in più di una collezione. I salvataggi di prima della
 * collezione a una copia le tengono ancora: `normalizzaPartita` le cambia come se fossero appena
 * uscite da una busta, e il titolo lo dice (`stato.ts`). Una carta che il gioco non conosce più non
 * vale niente.
 *
 * Prima ogni copia trovata contava nella collezione, cromatiche comprese, e le cromatiche anche in
 * `aspetti` (coi temi di allora: si riportano a oggi). Una cromatica si tiene sempre, quindi le sue
 * copie non sono doppioni: si tolgono dal conto. `Object.hasOwn`, non `CARTE[id]`: in un salvataggio
 * rovinato «constructor» o «toString» sono chiavi, e `CARTE.constructor` esiste (dava NaN, e la
 * conversione saltava per sempre).
 */
export function valoreDoppioni(collezione: Record<string, number>, aspetti: Record<string, number> = {}): number {
  const cromatiche = new Map<string, number>();
  for (const [k, n] of Object.entries(aspettiDiOggi({ aspetti, aspettoScelto: {} }).aspetti)) {
    const a = leggiChiave(k);
    if (a?.cromatico) cromatiche.set(a.carta, (cromatiche.get(a.carta) ?? 0) + n);
  }
  let n = 0;
  for (const [id, quante] of Object.entries(collezione)) {
    if (!Object.hasOwn(CARTE, id) || typeof quante !== "number") continue;
    const inPiu = Math.floor(quante - 1 - (cromatiche.get(id) ?? 0));
    if (inPiu > 0) n += inPiu * VALORE_DOPPIONE[CARTE[id].rarita];
  }
  return n;
}

/**
 * Gli aspetti di un salvataggio riportati a oggi (vedi `chiaveDiOggi`): i temi spariscono, le
 * cromatiche trovate con un tema diventano la cromatica e si sommano (un Notturno cromatico più
 * un Antico cromatico = due copie della cromatica). La scelta dell'album segue: chi mostrava un
 * tema cromatico mostra la cromatica, chi mostrava un tema e basta torna alla carta normale.
 */
function aspettiDiOggi(p: Pick<Partita, "aspetti" | "aspettoScelto">): Pick<Partita, "aspetti" | "aspettoScelto"> {
  const aspetti: Record<string, number> = {};
  for (const [k, n] of Object.entries(p.aspetti ?? {})) {
    const nuova = typeof n === "number" && n > 0 ? chiaveDiOggi(k) : null;
    if (nuova) aspetti[nuova] = (aspetti[nuova] ?? 0) + n;
  }
  const aspettoScelto: Record<string, string> = {};
  for (const [id, k] of Object.entries(p.aspettoScelto ?? {})) {
    const nuova = typeof k === "string" ? chiaveDiOggi(k) : null;
    // Solo se è della carta giusta: un salvataggio rovinato poteva vestire favillo con la cromatica di ondina.
    if (nuova && aspetti[nuova] && leggiChiave(nuova)?.carta === id) aspettoScelto[id] = nuova;
  }
  return { aspetti, aspettoScelto };
}

/**
 * Gli sfidanti delle sfide di oggi, se esistono ancora tutti; se no, nessuno, e `fissaGiorno` li
 * ripesca. Un salvataggio del mondo a caselle fissava spesso Teo o il primo Nico, che non ci sono
 * più: rimasti lì, la regione si apriva su un errore fino a mezzanotte.
 */
function sfidantiAncoraVeri(ids: unknown): string[] {
  if (!Array.isArray(ids)) return [];
  const veri = new Set(AVVERSARI.map((a) => a.id));
  return ids.every((id) => typeof id === "string" && veri.has(id)) ? (ids as string[]) : [];
}

function copia(p: Partita): Partita {
  return structuredClone(p);
}

/** Una copia per carta: una carta che hai già non cambia niente qui (i doppioni li conta chi apre la busta). */
function aggiungi(p: Partita, carte: string[]): void {
  for (const id of carte) {
    p.collezione[id] = 1;
    p.viste[id] = true;
    contaUnaCopia(p, id);
  }
}

/** Una copia in più di `id` nel conto dei Legami, se è una creatura. */
function contaUnaCopia(p: Partita, id: string): void {
  if (contaCopie(id)) p.copie[id] = (p.copie[id] ?? 0) + 1;
}

/**
 * Le copie di un salvataggio: quelle salvate, se si leggono (un numero rovinato vale 0), sennò
 * quelle della collezione di allora, che prima del 06/12/2026 contava ancora i doppioni. Chiamata
 * prima che la lettura riporti la collezione a una copia per carta.
 */
function leggiCopie(salvate: unknown, collezione: Record<string, number> | undefined): Record<string, number> {
  const fuori: Record<string, number> = {};
  const intero = (x: unknown) => (typeof x === "number" && Number.isInteger(x) && x > 0 ? x : 0);
  if (salvate && typeof salvate === "object" && !Array.isArray(salvate)) {
    for (const [id, n] of Object.entries(salvate)) if (contaCopie(id) && intero(n)) fuori[id] = intero(n);
    // Gli aiuti si contano dal 14/12/2026 sera, e i salvataggi di quel pomeriggio avevano già le
    // copie delle sole creature: un aiuto che manca parte dalla collezione (1 se ce l'hai).
    for (const [id, n] of Object.entries(collezione ?? {})) if (contaCopie(id) && CARTE[id].genere === "aiuto" && !(id in fuori) && intero(n)) fuori[id] = intero(n);
    return fuori;
  }
  for (const [id, n] of Object.entries(collezione ?? {})) if (contaCopie(id) && intero(n)) fuori[id] = intero(n);
  return fuori;
}

export function segnaViste(p0: Partita, carte: string[]): Partita {
  if (carte.every((id) => p0.viste[id])) return p0;
  const p = copia(p0);
  for (const id of carte) if (CARTE[id]) p.viste[id] = true;
  return p;
}

/** Il primo mazzo: le sue carte entrano nella collezione e nel primo posto. */
export function scegliMazzoIniziale(p0: Partita, id: string): Partita {
  if (p0.storia["mazzo-scelto"]) throw new Error("Il mazzo iniziale l'hai già scelto.");
  const m = mazzoIniziale(id);
  const p = copia(p0);
  aggiungi(p, m.carte);
  p.mazzi[0] = { nome: m.nome, carte: [...m.carte] };
  p.mazzoAttivo = 0;
  p.storia["mazzo-scelto"] = true;
  p.storia[`iniziale-${id}`] = true;
  return p;
}

export function segnaStoria(p0: Partita, tappa: string): Partita {
  if (p0.storia[tappa]) return p0;
  const p = copia(p0);
  p.storia[tappa] = true;
  return p;
}

/** Ricorda in che regione sei (per «Continua»). La stessa partita se non cambia niente. */
export function scegliRegione(p0: Partita, id: string): Partita {
  if (p0.regione === id) return p0;
  const p = copia(p0);
  p.regione = id;
  return p;
}

/** Il mazzo con cui si gioca adesso, o null se il posto attivo non è un mazzo valido. */
export function mazzoInUso(p: Partita): string[] | null {
  const m = p.mazzi[p.mazzoAttivo];
  return m && problemiMazzo(m.carte, p.collezione).length === 0 ? m.carte : null;
}

/** Salva un mazzo in un posto. Restituisce i problemi se non va (e allora non salva niente). */
export function salvaMazzo(p0: Partita, posto: number, nome: string, carte: string[]): { partita: Partita; problemi: string[] } {
  const problemi = problemiMazzo(carte, p0.collezione);
  if (problemi.length) return { partita: p0, problemi };
  const p = copia(p0);
  p.mazzi[posto] = { nome: nome.trim() || `Mazzo ${posto + 1}`, carte: [...carte] };
  return { partita: p, problemi: [] };
}

/** Svuota un posto (non si può svuotare quello in uso: con cosa giocheresti?). */
export function svuotaMazzo(p0: Partita, posto: number): Partita {
  if (posto === p0.mazzoAttivo) throw new Error("Non si svuota il mazzo in uso.");
  const p = copia(p0);
  p.mazzi[posto] = { nome: `Mazzo ${posto + 1}`, carte: [] };
  return p;
}

export function usaMazzo(p0: Partita, posto: number): Partita {
  const m = p0.mazzi[posto];
  if (!m || problemiMazzo(m.carte, p0.collezione).length) throw new Error("Questo posto non ha un mazzo valido.");
  const p = copia(p0);
  p.mazzoAttivo = posto;
  return p;
}

export type Permesso = { si: true } | { si: false; perche: string };

/** Si può sfidare? Il «perché no» è una frase da mostrare sotto il nome dello sfidante. */
export function puoSfidare(p: Partita, id: string): Permesso {
  const a = avversario(id);
  if (!mazzoInUso(p)) return { si: false, perche: "Ti serve un mazzo valido: sistemalo in «Mazzi»." };
  const sigilliMancanti = (a.sigilli ?? []).filter((t) => !p.sigilli.includes(t));
  if (sigilliMancanti.length) {
    const servono = a.sigilli!.length;
    return {
      si: false,
      perche: servono === SIGILLI_PER_IL_FARO ? `Servono tutti e sei i sigilli: ne hai ${p.sigilli.length}.` : `Servono i ${servono} sigilli della regione: ne hai ${servono - sigilliMancanti.length}.`,
    };
  }
  const mancano = (a.richiede ?? []).filter((r) => !p.vittorie[r]);
  if (mancano.length) {
    const nomi = mancano.map((r) => avversario(r).nome).join(" e ");
    return { si: false, perche: `Prima devi battere ${nomi}.` };
  }
  return { si: true };
}

export function battuto(p: Partita, id: string): boolean {
  return (p.vittorie[id] ?? 0) > 0;
}

/** Un seme nuovo per un duello (fa avanzare il dado della partita). */
export function semeDuello(p0: Partita): { partita: Partita; seme: number } {
  const p = copia(p0);
  const seme = Math.floor(casuale(p) * 2 ** 31);
  return { partita: p, seme };
}

export interface Esito {
  partita: Partita;
  /** Le buste vinte, da aprire subito. */
  buste: SerieBusta[];
  /** Il sigillo vinto adesso (null se non c'era o l'avevi già). */
  sigillo: Tipo | null;
  primaVittoria: boolean;
  /** Le Monetine guadagnate (anche perdendo se ne prende qualcuna). */
  conchiglie: number;
}

/** Le tue vie in un duello, lette dal suo registro (`vieDelDuello`). */
export interface VieDelDuello {
  /** Le evoluzioni per via: ogni voce «evolve» conta, anche quella dalla fase 1 alla 2. */
  evoluzioni: Record<Via, number>;
  /** Le voci «evolve» che portano alla fase 2, per gradi o col salto. */
  fasi2: number;
  /** I Risvegli: voci «evolve» anche loro, ma senza via (brief del gameplay nuovo, §4.4). */
  risvegli: number;
}

/**
 * Le evoluzioni di `lato` in un duello, contate dal registro: la voce «evolve» ha la forma
 * d'arrivo, e la forma dice via e fase (`FORME`); i Risvegli si contano a parte. Una forma che il
 * gioco non conosce più non conta: il registro è dei duelli, che non si salvano, ma un id strano
 * non deve far cadere la fine del duello. Le sfide del giorno contano dallo stesso registro
 * (`sfide.ts`).
 */
export function vieDelDuello(registro: ReadonlyArray<Pick<Voce, "v" | "lato"> & { carta?: string }>, lato: Lato = 0): VieDelDuello {
  const fuori: VieDelDuello = { evoluzioni: { aggro: 0, control: 0, utility: 0 }, fasi2: 0, risvegli: 0 };
  for (const v of registro) {
    if (v.v !== "evolve" || v.lato !== lato || !v.carta) continue;
    if (eRisvegliata(v.carta)) fuori.risvegli++;
    if (!Object.hasOwn(FORME, v.carta)) continue;
    const f = FORME[v.carta];
    fuori.evoluzioni[f.via!]++;
    if (f.fase === 2) fuori.fasi2++;
  }
  return fuori;
}

/**
 * Registra come è finito un duello e cosa ne viene. Pareggio e sconfitta non danno buste.
 *
 * Con `registro` (quello del duello finito, dove tu sei il lato 0) conta anche le tue evoluzioni
 * per gli obiettivi sulle vie: anche perdendo o arrendendoti, perché una creatura arrivata alla
 * fase 2 ci è arrivata comunque; la vittoria con tutte e tre le vie solo vincendo. Senza, i
 * contatori delle vie restano come sono (i test che non giocano un duello vero).
 *
 * Con `resa` (ti sei arreso dalla pausa) è una sconfitta come le altre, ma senza le Monetine di
 * consolazione: arrendersi subito non deve essere un modo per guadagnarle (Giulio, 12/12/2026).
 */
export function esitoDuello(p0: Partita, id: string, esito: "vinto" | "perso" | "pareggio", registro?: Parameters<typeof vieDelDuello>[0], resa = false): Esito {
  const a = avversario(id);
  const p = copia(p0);
  for (const c of a.mazzo) p.viste[c] = true;
  if (registro) {
    const d = vieDelDuello(registro, 0);
    for (const v of VIE_IN_ORDINE) p.contatori.evoluzioni[v] += d.evoluzioni[v];
    p.contatori.fasi2 += d.fasi2;
    p.contatori.risvegli += d.risvegli;
    if (esito === "vinto" && VIE_IN_ORDINE.every((v) => d.evoluzioni[v] > 0)) p.contatori.vittorieTreVie++;
  }
  const importante = eImportante(a);
  if (esito !== "vinto") {
    p.sconfitte[id] = (p.sconfitte[id] ?? 0) + 1;
    const n = resa ? 0 : conchiglieDuello(esito, false, importante);
    guadagna(p, n);
    return { partita: p, buste: [], sigillo: null, primaVittoria: false, conchiglie: n };
  }
  const primaVittoria = !p.vittorie[id];
  p.vittorie[id] = (p.vittorie[id] ?? 0) + 1;
  let sigillo: Tipo | null = null;
  if (a.sigillo && !p.sigilli.includes(a.sigillo)) {
    sigillo = a.sigillo;
    p.sigilli.push(a.sigillo);
  }
  if (p.sigilli.length >= SIGILLI_PER_IL_FARO) p.storia["faro-aperto"] = true;
  if (id === FINALE) p.storia["finale"] = true;
  const n = conchiglieDuello("vinto", primaVittoria, importante);
  guadagna(p, n);
  return { partita: p, buste: primaVittoria ? [...a.buste] : [a.rivincita], sigillo, primaVittoria, conchiglie: n };
}

function guadagna(p: Partita, n: number): void {
  p.conchiglie += n;
  p.contatori.conchiglieGuadagnate += n;
}

// ── La Seconda traversata (fase 7 del brief del gameplay nuovo, 10/12/2026) ─────────────────────
// Qui solo lo stato salvato e la sua lettura. Chi si sfida, i premi e l'esito di un duello stanno
// in `traversata.ts`, che importa da questo file e non il contrario.

/** Quello che la Seconda traversata ricorda (brief §8.5). Tutto a parte dalla prima traversata. */
export interface StatoTraversata {
  /** I sigilli d'argento, quelli dei maestri della traversata, nell'ordine in cui li hai presi. */
  sigilli: Tipo[];
  /** Chi hai battuto nella traversata (gli id sono quelli di `AVVERSARI`), e quante volte. */
  vittorie: Record<string, number>;
  sconfitte: Record<string, number>;
  /** Le cornici della traversata riscosse (gli id di `CORNICI` in `traversata.ts`). */
  cornici: string[];
}

export function traversataVuota(): StatoTraversata {
  return { sigilli: [], vittorie: {}, sconfitte: {}, cornici: [] };
}

/**
 * Lo stato della traversata di un salvataggio letto da fuori. Un salvataggio di prima della fase 7
 * non ce l'ha, e la prende vuota. In uno rovinato resta solo quello che si legge: i sigilli che
 * un maestro dà, una volta sola; i conti interi da 1 in su e degli sfidanti che esistono; le
 * cornici scritte come testo, una volta sola. Quelle che il gioco non conosce più le ignora l'album.
 */
function leggiTraversata(x: unknown): StatoTraversata {
  const t: Partial<Record<keyof StatoTraversata, unknown>> = x && typeof x === "object" ? x : {};
  const ids = new Set(AVVERSARI.map((a) => a.id));
  const sigilli = new Set<string>(AVVERSARI.flatMap((a) => (a.sigillo ? [a.sigillo] : [])));
  const conti = (c: unknown): Record<string, number> =>
    c && typeof c === "object"
      ? Object.fromEntries(Object.entries(c).filter(([id, n]) => ids.has(id) && typeof n === "number" && Number.isInteger(n) && n > 0))
      : {};
  const elenco = (v: unknown) => (Array.isArray(v) ? [...new Set(v.filter((s): s is string => typeof s === "string"))] : []);
  return {
    sigilli: elenco(t.sigilli).filter((s): s is Tipo => sigilli.has(s)),
    vittorie: conti(t.vittorie),
    sconfitte: conti(t.sconfitte),
    cornici: elenco(t.cornici),
  };
}

export interface BustaAperta {
  partita: Partita;
  carte: string[];
  /** La cromatica di ogni carta, nello stesso ordine (null = la carta normale). */
  aspetti: Array<Aspetto | null>;
  /**
   * Le Monetine di ogni carta, nello stesso ordine: più di zero se l'avevi già (anche perché è
   * uscita prima nella stessa busta), e allora è un doppione e non entra nella collezione. Già
   * sommate alle Monetine della partita.
   */
  doppioni: number[];
  /**
   * Le copie trovate di ogni carta contando fino a lei, nello stesso ordine (0 per un aiuto): due
   * Favillo nella stessa busta danno 8 e 9, non 9 e 9, così si sa con quale si è stretto il Legame.
   */
  copie: number[];
  /** I Legami stretti da questa busta, nell'ordine in cui si sono stretti. */
  legami: Array<{ id: string; livello: Exclude<LivelloLegame, 0> }>;
}

/**
 * Apre una busta: le carte nuove (e le cromatiche trovate) entrano subito nella collezione, quelle
 * che avevi già diventano Monetine (`VALORE_DOPPIONE`). Una cromatica si tiene sempre, anche
 * se la creatura ce l'hai: è il premio, non un doppione. Trovata per una creatura che si mostrava
 * normale, diventa quella mostrata (si deve vedere); chi preferisce l'altra lo cambia dall'album.
 */
export function apriBustaPartita(p0: Partita, serie: SerieBusta): BustaAperta {
  const p = copia(p0);
  const garantito = p.contatori.busteSenzaCromatico + 1 >= GARANZIA_CROMATICO;
  const carte = apriBusta(p, serie, garantito);
  const aspetti = tiraAspetti(p, carte, garantito);
  const legami: BustaAperta["legami"] = [];
  const copie: number[] = [];
  const doppioni = carte.map((id, i) => {
    const prima = livelloDi(id, p.copie[id] ?? 0);
    let valore = 0;
    if (aspetti[i] || !((p.collezione[id] ?? 0) > 0)) aggiungi(p, [id]);
    else {
      contaUnaCopia(p, id);
      valore = VALORE_DOPPIONE[CARTE[id].rarita];
    }
    const dopo = livelloDi(id, p.copie[id] ?? 0);
    if (dopo > prima) legami.push({ id, livello: dopo as 1 | 2 });
    copie.push(contaCopie(id) ? p.copie[id] : 0);
    return valore;
  });
  guadagna(p, doppioni.reduce((a, b) => a + b, 0));
  for (const a of aspetti) {
    if (!a) continue;
    const k = chiaveAspetto(a);
    p.aspetti[k] = (p.aspetti[k] ?? 0) + 1;
    if (!p.aspettoScelto[a.carta]) p.aspettoScelto[a.carta] = k;
  }
  p.contatori.busteSenzaCromatico = aspetti.some((a) => a?.cromatico) ? 0 : p.contatori.busteSenzaCromatico + 1;
  p.busteAperte++;
  return { partita: p, carte, aspetti, doppioni, copie, legami };
}

// ── Monetine, premi, buste da aprire ──────────────────────────────────────────────────────

/**
 * Dà un premio: le Monetine si sommano, le buste vanno fra quelle da aprire. Il dorso di un
 * premio non si dà: è aperto da quando il suo obiettivo è raggiunto (`Premio.dorso`).
 */
export function dai(p0: Partita, premio: Premio): Partita {
  const p = copia(p0);
  if (premio.conchiglie) guadagna(p, premio.conchiglie);
  if (premio.buste?.length) p.busteDaAprire.push(...premio.buste);
  return p;
}

/** Compra una busta: le Monetine si scalano subito, la busta si apre (vedi `schermi/buste.ts`). */
export function compraBusta(p0: Partita, serie: SerieBusta): { partita: Partita } | { errore: string } {
  const v = inVendita(p0, serie);
  if (!v.si) return { errore: v.perche };
  const prezzo = PREZZI[serie];
  if (p0.conchiglie < prezzo) return { errore: `Ti servono ${conchiglie(prezzo)}: ne hai ${p0.conchiglie}.` };
  const p = copia(p0);
  p.conchiglie -= prezzo;
  p.contatori.busteComprate++;
  return { partita: p };
}

/** Toglie le buste da aprire dall'inventario, per aprirle adesso (tutte insieme). */
export function prendiBusteDaAprire(p0: Partita): { partita: Partita; buste: SerieBusta[] } {
  if (!p0.busteDaAprire.length) return { partita: p0, buste: [] };
  const p = copia(p0);
  const buste = p.busteDaAprire.splice(0);
  return { partita: p, buste };
}

// ── Gli aspetti ─────────────────────────────────────────────────────────────────────────────

/** Gli aspetti di una carta che hai (quello di base, se hai la carta, per primo). */
export function aspettiPosseduti(p: Partita, idCarta: string): Aspetto[] {
  const fuori: Aspetto[] = (p.collezione[idCarta] ?? 0) > 0 ? [aspettoBase(idCarta)] : [];
  for (const [k, n] of Object.entries(p.aspetti)) {
    if (n <= 0) continue;
    const a = leggiChiave(k);
    if (a && a.carta === idCarta) fuori.push(a);
  }
  return fuori;
}

/** Come si mostra una tua carta: l'aspetto scelto, se ce l'hai ancora (una chiave che non si legge più vale la carta normale). */
export function aspettoMostrato(p: Pick<Partita, "aspettoScelto" | "aspetti">, idCarta: string): Aspetto {
  const k = p.aspettoScelto[idCarta];
  const a = k && (p.aspetti[k] ?? 0) > 0 ? leggiChiave(k) : null;
  return a && a.carta === idCarta ? a : aspettoBase(idCarta);
}

/** Sceglie come mostrare una carta. Solo un aspetto che hai (o quello di base). */
export function scegliAspetto(p0: Partita, a: Aspetto): Partita {
  const p = copia(p0);
  if (eBase(a)) delete p.aspettoScelto[a.carta];
  else {
    const k = chiaveAspetto(a);
    if (!((p.aspetti[k] ?? 0) > 0)) throw new Error("Questo aspetto non ce l'hai.");
    p.aspettoScelto[a.carta] = k;
  }
  return p;
}

/** Quante carte diverse hai, su quante esistono. */
export function completezza(p: Partita): { avute: number; totale: number } {
  const ids = Object.keys(CARTE);
  return { avute: ids.filter((id) => (p.collezione[id] ?? 0) > 0).length, totale: ids.length };
}

/** Controlla un salvataggio letto da fuori: meglio rifiutarlo che giocare con una partita a metà. */
export function partitaValida(x: unknown): x is Partita {
  if (!x || typeof x !== "object") return false;
  const p = x as Partial<Partita>;
  return (
    p.versione === VERSIONE_PARTITA &&
    typeof p.seme === "number" &&
    !!p.collezione &&
    typeof p.collezione === "object" &&
    Array.isArray(p.mazzi) &&
    p.mazzi.length === POSTI_MAZZO &&
    Array.isArray(p.sigilli) &&
    !!p.storia &&
    !!p.vittorie
  );
}

/** Un salvataggio di una versione precedente: esiste, ma non si può più giocare. */
export function partitaVecchia(x: unknown): boolean {
  if (!x || typeof x !== "object") return false;
  const v = (x as { versione?: unknown }).versione;
  return typeof v === "number" && v < VERSIONE_PARTITA;
}
