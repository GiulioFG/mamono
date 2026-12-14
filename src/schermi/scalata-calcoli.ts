import { avversario, PALESTRE, type Avversario } from "../avventura/avversari.ts";
import { conchiglie } from "../avventura/economia.ts";
import type { Partita } from "../avventura/partita.ts";
import type { SerieBusta } from "../carte/buste.ts";
import { carta, CARTE, eBase, ID_CARTE } from "../carte/carte.ts";
import { forma } from "../carte/forme.ts";
import type { StatoDuello } from "../duello/regole.ts";
import type { Tipo } from "../motore/tipi.ts";
import { turniDellaRun, type PaginaDiario } from "../scalata/diario.ts";
import type { RecordGiorno } from "../scalata/giorno.ts";
import { LIVELLO_MASSIMO, livelloMaestria, premiDelLivello, type PremioMaestria } from "../scalata/maestria.ts";
import { tutteRaggiungibili, type TipoTappa } from "../scalata/mappa.ts";
import { problemaSostituzione } from "../scalata/mazzo.ts";
import { testoPotenziamento } from "../scalata/modifiche.ts";
import { ninnolo } from "../scalata/ninnoli.ts";
import { CONCHIGLIE_GIORNO, CONCHIGLIE_MAESTRIA, DANNO_PER_STELLA, PERLE, QUOTA_MASSIMA, RINFORZO_PER_ISOLA, SOGLIE_MAESTRIA, STELLE_MASSIME } from "../scalata/numeri.ts";
import { QUOTE, quotaApertaDopo, regoleDellaQuota } from "../scalata/quote.ts";
import {
  aggiornaDuello,
  chiudiDuello,
  conchiglieDellaRun,
  prezzoDaPagare,
  prossimeTappe,
  rigaDelBoss,
  sfidanteDellaTappa,
  tappeChiuse,
  tipoDellaTappa,
  type Esercizio,
  type Merce,
  type Offerta,
  type Run,
  type Sorpresa,
} from "../scalata/run.ts";
import {
  abbandonaScalata,
  abbandonaScalataDelGiorno,
  salvaScalata,
  salvaScalataDelGiorno,
  scalataAperta,
  scalataDiOggi,
  type Riscossa,
  type RiscossaDelGiorno,
  type Salita,
} from "../scalata/scalata.ts";
import type { Sfidante } from "../scalata/sfidanti.ts";
import type { SegniCarta } from "./carta-vista.ts";

/**
 * I conti delle schermate della Scalata (`scalata.ts`) e del suo duello (`duello.ts`), senza DOM:
 * cosa dice la voce nella scelta della regione, com'è fatta la mappa di un'isola, le frasi delle
 * offerte, del mercante e delle sorprese, quali carte possono lasciare il posto, il riepilogo, e il
 * giro del salvataggio del duello a metà. Le regole stanno nel motore (`src/scalata/`): qui si
 * leggono e si mettono in parole, e una mossa che il motore rifiuta resta un suo errore.
 */

// ── La voce nella scelta della regione ─────────────────────────────────────────────────────────

/** Lo stato della voce «La Scalata»: chiusa (col lucchetto), da cominciare, in corso o da riscuotere. */
export interface VoceScalata {
  stato: "chiusa" | "nuova" | "in-corso" | "finita";
  testo: string;
}

/** L'isola in cui sei adesso: sulla mappa, dopo un boss, è già quella dopo. Da 0. */
export function isolaDiAdesso(r: Run): number {
  return r.fase.f === "mappa" ? Math.min(prossimeTappe(r).isola, r.isole.length - 1) : r.dove.isola;
}

/**
 * Dove sei in una run, in poche parole: «isola 2 di 3, sulla mappa». La Scalata del giorno ha
 * un'isola sola, e l'isola non si dice: «sulla mappa».
 */
export function doveSei(r: Run): string {
  const cosa: Record<Run["fase"]["f"], string> = {
    mappa: "sulla mappa",
    duello: r.fase.f === "duello" ? `in duello con ${r.fase.sfidante.nome}` : "",
    offerte: "un premio da scegliere",
    mercante: "dal mercante",
    sorpresa: "davanti a una sorpresa",
    allenamento: "all'allenamento",
    fine: "finita",
  };
  return r.isole.length > 1 ? `isola ${isolaDiAdesso(r) + 1} di ${r.isole.length}, ${cosa[r.fase.f]}` : cosa[r.fase.f];
}

/** Lo stato della run normale, in una voce: la voce dell'entrata «La Scalata», e quella della regione se c'è. */
function voceRunNormale(p: Pick<Partita, "vittorie" | "scalata">): VoceScalata {
  const r = p.scalata;
  if (r?.fase.f === "fine") return { stato: "finita", testo: r.fase.vinta ? "Run vinta: ritira i premi." : "Run finita: ritira le Monetine." };
  if (r) return { stato: "in-corso", testo: `Run in corso con ${carta(r.compagno).nome}${r.quota ? ` alla Quota ${r.quota}` : ""}: ${doveSei(r)}. Riprendila da qui.` };
  const aperta = scalataAperta(p);
  return aperta.si ? { stato: "nuova", testo: "Scegli un compagno e comincia una run." } : { stato: "chiusa", testo: aperta.perche };
}

/**
 * La voce della Scalata nella scelta della regione. Una run, in corso o finita, si riprende da lì
 * anche se la Scalata fosse chiusa: non succede (le vittorie non si perdono), ma una run salvata
 * non deve restare irraggiungibile dietro un lucchetto. Senza una run normale, dice la Scalata
 * del giorno in corso, se c'è.
 */
export function voceScalata(p: Pick<Partita, "vittorie" | "scalata"> & Partial<Pick<Partita, "scalataDelGiorno">>): VoceScalata {
  const v = voceRunNormale(p);
  const g = p.scalataDelGiorno?.run;
  if (v.stato !== "nuova" || !g) return v;
  return g.fase.f === "fine"
    ? { stato: "finita", testo: "Scalata del giorno finita: guarda com'è andata." }
    : { stato: "in-corso", testo: `Scalata del giorno in corso con ${carta(g.compagno).nome}: ${doveSei(g)}. Riprendila da qui.` };
}

// ── La Scalata del giorno ──────────────────────────────────────────────────────────────────────

/** Quale Scalata: la run normale (`Partita.scalata`) o quella del giorno (`Partita.scalataDelGiorno.run`). */
export type Posto = "normale" | "giorno";

/** Il posto di una run: una run del giorno ha la sua data. */
export function postoDi(r: Pick<Run, "giorno">): Posto {
  return r.giorno === undefined ? "normale" : "giorno";
}

/** La run di un posto della partita, o null. */
export function runDelPosto(p: Pick<Partita, "scalata"> & Partial<Pick<Partita, "scalataDelGiorno">>, posto: Posto): Run | null {
  return posto === "giorno" ? (p.scalataDelGiorno?.run ?? null) : p.scalata;
}

/** Mette la run dopo una mossa nel suo posto (`salvaScalata` o `salvaScalataDelGiorno`, che lanciano come sempre). */
export function salvaNelPosto(p: Partita, posto: Posto, r: Run): Partita {
  return posto === "giorno" ? salvaScalataDelGiorno(p, r) : salvaScalata(p, r);
}

const MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];

/**
 * Di quando è un giorno («AAAA-MM-GG»), visto da `oggi`: «di oggi», «di ieri», o «del 9 dicembre»
 * (con l'anno se non è quello di oggi). L'articolo si apostrofa davanti a 8 e 11 («dell'8»), e
 * il primo del mese è «del primo».
 */
export function quandoInParole(giorno: string, oggi: string): string {
  if (giorno === oggi) return "di oggi";
  const [a, m, d] = giorno.split("-").map(Number);
  const [ao, mo, dop] = oggi.split("-").map(Number);
  const ieri = new Date(Date.UTC(ao, mo - 1, dop - 1));
  if (ieri.getUTCFullYear() === a && ieri.getUTCMonth() === m - 1 && ieri.getUTCDate() === d) return "di ieri";
  const articolo = d === 1 ? "del primo" : d === 8 || d === 11 ? `dell'${d}` : `del ${d}`;
  return `${articolo} ${MESI[m - 1]}${a !== ao ? ` ${a}` : ""}`;
}

/** Un record del giorno in parole: «vinta in 52 turni», o «3 duelli vinti in 40 turni». */
export function recordInParole(r: RecordGiorno): string {
  return r.vinta ? `vinta in ${r.turni} turni` : `${r.vinti} ${r.vinti === 1 ? "duello vinto" : "duelli vinti"} in ${r.turni} turni`;
}

/** La pagina della Scalata del giorno quando non c'è un tentativo in corso. */
export interface GiornoVista {
  compagno: string;
  nome: string;
  prestato: boolean;
  tentativi: number;
  /** Le righe della pagina: il record, il premio della prima vittoria, la Maestria. */
  righe: string[];
  /** Il pulsante per cominciare: «Comincia il tentativo N». */
  comincia: string;
}

/**
 * La Scalata del giorno `giorno` vista dalla sua pagina (`scalataDiOggi`): il compagno del giorno e
 * se è in prestito, i tentativi, il record, il premio della prima vittoria (`CONCHIGLIE_GIORNO`) e
 * la Maestria, che conta solo il primo tentativo e mai il compagno in prestito.
 */
export function giornoVista(p: Pick<Partita, "collezione" | "scalataDelGiorno">, giorno: string): GiornoVista {
  const g = scalataDiOggi(p, giorno);
  const righe = [
    g.record ? `Il record di oggi: ${recordInParole(g.record)}.` : "Nessun record, per ora: il primo tentativo lo fa di sicuro.",
    g.premiata ? `Il premio della prima vittoria (${CONCHIGLIE_GIORNO} Monetine) l'hai già preso oggi.` : `La prima vittoria di oggi vale ${CONCHIGLIE_GIORNO} Monetine.`,
    g.tentativi
      ? "La Maestria l'ha già data il primo tentativo: adesso conta il record."
      : g.prestato
        ? "Il primo tentativo dà Maestria alle basi del mazzo, tranne il compagno in prestito."
        : "Il primo tentativo dà Maestria alle basi del mazzo.",
  ];
  return { compagno: g.compagno, nome: carta(g.compagno).nome, prestato: g.prestato, tentativi: g.tentativi, righe, comincia: `Comincia il tentativo ${g.tentativi + 1}` };
}

/** La voce dell'entrata «La Scalata del giorno»: il tentativo da riprendere (anche di un giorno prima), o quello di oggi. */
function voceDelGiorno(p: Pick<Partita, "collezione" | "scalataDelGiorno">, giorno: string): VoceEntrata {
  const r = p.scalataDelGiorno?.run;
  const voce = (testo: string, segno: string | null): VoceEntrata => ({ id: "giorno", titolo: "La Scalata del giorno", testo, segno });
  if (r) {
    const segno = r.fase.f === "fine" ? "da ritirare" : "in corso";
    if (r.giorno !== giorno) {
      const cosa = r.fase.f === "fine" ? "guarda com'è andato" : "finiscilo";
      return voce(`Il tentativo ${quandoInParole(r.giorno!, giorno)} è ancora aperto: ${cosa}, poi tocca alla Scalata di oggi.`, segno);
    }
    return voce(r.fase.f === "fine" ? `Tentativo ${r.tentativo} finito: guarda com'è andato.` : `Tentativo ${r.tentativo} in corso con ${carta(r.compagno).nome}: ${doveSei(r)}.`, segno);
  }
  const g = scalataDiOggi(p, giorno);
  const parti = [`Oggi con ${carta(g.compagno).nome}${g.prestato ? ", in prestito" : ""}: un'isola sola, quante volte vuoi.`];
  if (g.tentativi) parti.push(`Tentativi: ${g.tentativi}${g.record ? `, record: ${recordInParole(g.record)}` : ""}.`);
  if (!g.premiata) parti.push(`La prima vittoria vale ${CONCHIGLIE_GIORNO} Monetine.`);
  return voce(parti.join(" "), null);
}

/**
 * Le novità di una run del giorno riscossa (`riscuotiScalataDelGiorno` o
 * `abbandonaScalataDelGiorno`) rispetto alla partita di prima, che ha ancora il tentativo: il
 * record del giorno (nuovo o no), il premio della prima vittoria, e perché la Maestria c'è o no.
 * Niente Quota e niente diario: la Scalata del giorno non li tocca.
 */
export function novitaDelGiorno(prima: Pick<Partita, "scalataDelGiorno">, riscossa: Pick<RiscossaDelGiorno, "partita" | "conchiglie" | "record" | "saliti">): Novita {
  const g = prima.scalataDelGiorno;
  const r = g?.run;
  if (!g || !r) throw new Error("Non c'è una Scalata del giorno da riassumere.");
  const vinta = r.fase.f === "fine" && r.fase.vinta;
  const nuovo = riscossa.partita.scalataDelGiorno?.record ?? null;
  const righe: string[] = [];
  if (riscossa.record && nuovo) righe.push(g.record ? `Nuovo record del giorno: ${recordInParole(nuovo)} (era ${recordInParole(g.record)}).` : `Il record del giorno: ${recordInParole(nuovo)}.`);
  else if (g.record) righe.push(`Il record del giorno resta: ${recordInParole(g.record)}.`);
  if (riscossa.conchiglie) righe.push(`La prima vittoria del giorno: ${riscossa.conchiglie} Monetine.`);
  else if (vinta) righe.push("Il premio della prima vittoria l'avevi già preso.");
  if ((r.tentativo ?? 1) > 1) righe.push("La Maestria la dà solo il primo tentativo del giorno.");
  else if (r.prestato) righe.push("Il compagno in prestito non prende Maestria; le altre basi del mazzo sì.");
  return { quota: null, saliti: riscossa.saliti.map(salitaVista), diario: null, giorno: righe };
}

// ── L'entrata della Scalata e il diario ────────────────────────────────────────────────────────

/** Una voce dell'entrata della Scalata: dove porta, il titolo, lo stato in poche parole. */
export interface VoceEntrata {
  /** Dove porta: la Scalata (la run normale), quella del giorno, o il diario. */
  id: Posto | "diario";
  titolo: string;
  testo: string;
  /** Il cartellino accanto al titolo quando c'è una run da riprendere («in corso», «da ritirare»); null se non c'è. */
  segno: string | null;
}

/**
 * Le voci dell'entrata della Scalata `giorno` (oggi, «AAAA-MM-GG»), nell'ordine in cui si mostrano:
 * la Scalata, con lo stato della run (le stesse parole della voce nella scelta della regione), la
 * Scalata del giorno, col compagno del giorno o il tentativo da riprendere, e il diario, con
 * quante pagine ha.
 */
export function vociEntrata(p: Pick<Partita, "vittorie" | "scalata" | "quotaAperta" | "diario" | "collezione" | "scalataDelGiorno">, giorno: string): VoceEntrata[] {
  const v = voceRunNormale(p);
  const pagine = Object.keys(p.diario).length;
  return [
    {
      id: "normale",
      titolo: "La Scalata",
      testo: v.stato !== "nuova" ? v.testo : p.quotaAperta ? `Sono aperte le Quote fino alla ${p.quotaAperta}: scegli la Quota e il compagno, e comincia una run.` : v.testo,
      segno: v.stato === "in-corso" ? "in corso" : v.stato === "finita" ? "da ritirare" : null,
    },
    voceDelGiorno(p, giorno),
    {
      id: "diario",
      titolo: "Il diario",
      testo: pagine
        ? `${pagine === 1 ? "Una pagina" : `${pagine} pagine`}, una per compagno: la Quota più alta, la run più veloce, il colpo più forte, i KO.`
        : "Ancora vuoto: si scrive alla fine di ogni run, col compagno che hai portato.",
      segno: null,
    },
  ];
}

/** Una pagina del diario come la mostra lo schermo: la base, il nome e le righe, voce e valore. */
export interface PaginaVista {
  base: string;
  nome: string;
  righe: Array<{ voce: string; valore: string }>;
}

/**
 * Le pagine del diario nell'ordine dell'album, una per compagno con cui hai finito almeno una run.
 * Quota più alta e run più veloce contano solo le run vinte; colpo e KO tutte (`aggiornaPagina`);
 * in fondo il livello di Maestria della base, che sale anche con le run in cui non era il compagno.
 */
export function pagineDelDiario(p: Pick<Partita, "diario" | "maestria">): PaginaVista[] {
  const ordine = new Map(ID_CARTE.map((id, i) => [id, i]));
  const nessuna = "nessuna run vinta, per ora";
  return Object.keys(p.diario)
    .filter((id) => ordine.has(id))
    .sort((a, b) => ordine.get(a)! - ordine.get(b)!)
    .map((base) => {
      const d = p.diario[base];
      return {
        base,
        nome: carta(base).nome,
        righe: [
          { voce: "Quota più alta", valore: d.quota === null ? nessuna : `Quota ${d.quota}` },
          { voce: "Run più veloce", valore: d.veloce ? `${d.veloce.turni} turni, alla Quota ${d.veloce.quota}` : nessuna },
          { voce: "Colpo più forte", valore: d.colpo ? `${d.colpo} danni` : "nessuno, per ora" },
          { voce: "KO", valore: String(d.ko) },
          { voce: "Maestria", valore: `livello ${livelloMaestria(p.maestria[base] ?? 0)}` },
        ],
      };
    });
}

// ── Le Quote ───────────────────────────────────────────────────────────────────────────────────

/**
 * Le regole in più di una run alla Quota `q`, in frasi. Sono quelle di `QUOTE` del motore, mai
 * riscritte qui: così una taratura arriva a video da sola. La Quota N ha tutte le regole da 1 a N;
 * la Quota 0 ha una frase sola, che dice che non ne ha.
 */
export function regoleInParole(q: number): string[] {
  return q > 0 ? QUOTE.slice(1, q + 1) : [QUOTE[0]];
}

/** Una Quota nella scelta all'inizio della run. */
export interface QuotaDaScegliere {
  numero: number;
  /** Si può scegliere: è al più la più alta che hai aperto (`Partita.quotaAperta`). */
  aperta: boolean;
  /** La regola che aggiunge a quelle prima (`QUOTE[numero]`). */
  regola: string;
}

/** Tutte le Quote, dalla 0 alla `QUOTA_MASSIMA`: aperte quelle fino a `quotaAperta`, le altre col lucchetto. */
export function quoteDaScegliere(p: Pick<Partita, "quotaAperta">): QuotaDaScegliere[] {
  return Array.from({ length: QUOTA_MASSIMA + 1 }, (_, n) => ({ numero: n, aperta: n <= p.quotaAperta, regola: QUOTE[n] }));
}

/**
 * Come si apre la Quota dopo la più alta, in una frase. La Quota da vincere è la più bassa che apre
 * la prossima secondo `quotaApertaDopo`, la regola del motore, invece di un «N+1» scritto qui.
 */
export function comeSiApreLaProssima(p: Pick<Partita, "quotaAperta">): string {
  const a = p.quotaAperta;
  if (a >= QUOTA_MASSIMA) return "Hai aperto tutte le Quote.";
  const q = Array.from({ length: a + 1 }, (_, n) => n).find((n) => quotaApertaDopo(a, n, true) > a) ?? a;
  return `Vinci una run alla Quota ${q} e si apre la ${a + 1}.`;
}

// ── La mappa ───────────────────────────────────────────────────────────────────────────────────

export const NOMI_TAPPA: Record<TipoTappa | "boss", string> = {
  duello: "Duello",
  miniboss: "Miniboss",
  mercante: "Mercante",
  sorpresa: "Sorpresa",
  allenamento: "Allenamento",
  boss: "Boss",
};

/**
 * Cosa c'è in una tappa, in una riga: la legenda della mappa. Le «Monetine» sono quelle della run
 * (nel codice `perle`, come nei salvataggi): fino al 12/12/2026 a video si chiamavano perle.
 */
export const SPIEGA_TAPPA: Record<TipoTappa | "boss", string> = {
  duello: `Un membro di una palestra. Vinci: ${PERLE.duello} Monetine della run e un premio.`,
  miniboss: `Un maestro. Vinci: ${PERLE.miniboss} Monetine della run e un premio migliore.`,
  boss: `Il campione dell'isola. Vinci: ${PERLE.boss} Monetine della run e un ninnolo raro.`,
  mercante: "Compri con le Monetine della run, quello che vuoi.",
  sorpresa: "Un'offerta col suo prezzo, scritto prima. Puoi lasciar stare.",
  allenamento: "Il mazzo migliora senza lottare: una stella o un potenziamento, a scelta. Niente Monetine, ma non rischi la run.",
};

/**
 * Il tipo del mazzo di uno sfidante, per dirlo sulla mappa prima del duello: quello della sua
 * palestra (membri e maestri giocano il tipo della palestra più un secondo e un terzo:
 * `avventura/avversari.ts`). Null per i campioni, che stanno in una regione e giocano due tipi:
 * un simbolo solo sarebbe una mezza verità.
 */
export function tipoDelloSfidante(id: string): Tipo | null {
  const luogo = avversario(id).luogo;
  return PALESTRE.find((p) => p.id === luogo)?.tipo ?? null;
}

export interface TappaVista {
  /** 0 = la prima riga; quante sono le righe dell'isola (`rigaDelBoss`) = il boss. */
  riga: number;
  k: number;
  tipo: TipoTappa | "boss";
  /**
   * Una riga in più: il nome di chi ti aspetta. Il boss sempre; un membro o un maestro solo nelle
   * tappe dove puoi andare adesso, col patto detto accanto se è lui a cambiare il duello.
   */
  nota: string;
  /**
   * Chi ti aspetta, come id dell'avventura (`avventura/avversari.ts`): il boss sempre, un membro o
   * un maestro solo nelle tappe dove puoi andare adesso (`sfidanteDellaTappa`: ogni tappa ha il
   * suo). Null per mercante e sorpresa e per le righe più avanti, dove ancora non si sa. Allo
   * schermo serve per il volto.
   */
  sfidante: string | null;
  /**
   * Il tipo del mazzo di chi ti aspetta (`tipoDelloSfidante`), dove c'è uno sfidante e ha un tipo
   * solo: due duelli sulla stessa riga si distinguono a colpo d'occhio anche da qui.
   */
  tipoMazzo: Tipo | null;
  /** Le Monetine della run che dà il duello se lo vinci (`PERLE`), dove c'è uno sfidante. */
  premio: number | null;
  /**
   * Chiusa per il prezzo di una sorpresa: ci saresti potuto andare, ma prima c'è il duello del
   * patto o dell'azzardo (`prossimeTappe`). Null se non è per quello.
   */
  chiusa: "patto" | "azzardo" | null;
  /** Le tappe della riga dopo a cui porta (il boss per l'ultima riga). */
  verso: number[];
  /** Ci puoi andare adesso. */
  raggiungibile: boolean;
  /** È l'ultima tappa scelta. */
  qui: boolean;
  /** È una riga che hai già passato. */
  passata: boolean;
  /** Ci sei passato: è una tappa della strada fatta nell'isola, se la run la ricorda (`Run.percorso`). */
  fatta: boolean;
}

export interface MappaVista {
  isola: number;
  /** Le righe dal basso in alto: la prima riga per prima, il boss per ultimo. */
  righe: TappaVista[][];
  /** Sei all'inizio dell'isola, prima della prima riga. */
  partenza: boolean;
  /**
   * Da ogni tappa si va a tutte quelle della riga dopo (ogni isola nata dal 12/12/2026): allora
   * `verso` non dice niente, e lo schermo disegna solo le strade aperte e quella fatta.
   */
  tutteCollegate: boolean;
}

/**
 * La mappa dell'isola in cui sei, pronta da disegnare: i tipi delle tappe, dove porta ognuna, dove
 * sei e dove puoi andare (`prossimeTappe`, solo sulla mappa: in un duello o dal mercante non si va
 * da nessuna parte). Le righe prima di dove sei sono «passate» tutte intere; dal 12/12/2026 la run
 * ricorda anche la strada fatta nell'isola (`Run.percorso`), e le sue tappe sono «fatte». Le tappe
 * dove puoi andare dicono chi ti aspetta: ognuna ha il suo sfidante.
 */
export function mappaVista(r: Run): MappaVista {
  const isola = isolaDiAdesso(r);
  const dopo = r.fase.f === "mappa" ? prossimeTappe(r) : null;
  const qui = r.dove.isola === isola ? r.dove : null;
  // La strada fatta in quest'isola, se la run la ricorda fino a dove sei.
  const strada = qui && r.percorso?.length === qui.riga + 1 ? r.percorso : null;
  const boss = rigaDelBoss(r, isola);
  // Con un prezzo da pagare, le tappe davanti che non sono fra le prossime sono chiuse per
  // quello (`tappeChiuse`), e la mappa lo dice.
  const prezzo = dopo && dopo.isola === isola ? prezzoDaPagare(r) : null;
  const chiuse = prezzo ? tappeChiuse(r) : [];
  const vista = (riga: number, k: number, verso: number[]): TappaVista => {
    const tipo = tipoDellaTappa(r, riga, isola, k);
    const raggiungibile = !!dopo && dopo.isola === isola && dopo.riga === riga && dopo.tappe.includes(k);
    const chi = raggiungibile ? sfidanteDellaTappa(r, isola, riga, k) : null;
    const chiusa = prezzo && dopo!.riga === riga && chiuse.includes(k) ? prezzo : null;
    let nota = "";
    let sfidante: string | null = null;
    let premio: number | null = null;
    if (tipo === "boss") {
      sfidante = r.ordini.boss[isola];
      nota = avversario(sfidante).nome;
      premio = PERLE.boss;
    } else if (chi) {
      sfidante = chi.id;
      // Un duello normale che porta a un maestro: è il patto.
      nota = tipo === "duello" && chi.ruolo === "miniboss" ? `col patto: ${avversario(chi.id).nome}` : avversario(chi.id).nome;
      premio = PERLE[chi.ruolo === "membro" ? "duello" : chi.ruolo];
    } else if (chiusa) nota = chiusa === "patto" ? "chiusa: prima il patto" : "chiusa: prima l'azzardo";
    return {
      riga,
      k,
      tipo,
      nota,
      sfidante,
      tipoMazzo: sfidante ? tipoDelloSfidante(sfidante) : null,
      premio,
      chiusa,
      verso,
      raggiungibile,
      qui: !!qui && qui.riga === riga && qui.tappa === k,
      passata: !!qui && riga < qui.riga,
      fatta: !!strada && riga < qui!.riga && strada[riga] === k,
    };
  };
  const righe = r.isole[isola].righe.map((riga, i) => riga.map((t, k) => vista(i, k, i === boss - 1 ? [0] : t.verso)));
  righe.push([vista(boss, 0, [])]);
  return { isola, righe, partenza: !qui || qui.riga === -1, tutteCollegate: tutteRaggiungibili(r.isole[isola]) };
}

// ── Offerte, mercante, sorprese ────────────────────────────────────────────────────────────────

/** Un'offerta (o una merce) in parole, con quello che serve per disegnarla. */
export interface Proposta {
  titolo: string;
  testo: string;
  /** La carta da mostrare: quella che entra, o quella che si potenzia. */
  carta?: string;
  potenziata?: boolean;
  /** Le stelle che la carta avrà se scegli la proposta: l'esercizio della stella le mostra già. */
  stelle?: number;
  ninnolo?: string;
  perle?: number;
}

/** Una frase sulla rarità, per carte e ninnoli. */
function rarita(r: string): string {
  return r === "raro" || r === "rara" ? "rara" : r === "noncomune" ? "non comune" : "comune";
}

export function descriviOfferta(o: Offerta): Proposta {
  switch (o.o) {
    case "carta": {
      const c = carta(o.carta);
      return { titolo: c.nome, testo: `Carta ${rarita(c.rarita)}: entra nel mazzo al posto di una che scegli tu.`, carta: o.carta };
    }
    case "potenziamento":
      return { titolo: `${carta(o.carta).nome}+`, testo: testoPotenziamento(o.carta), carta: o.carta, potenziata: true };
    case "ninnolo": {
      const n = ninnolo(o.ninnolo);
      return { titolo: n.nome, testo: `Ninnolo ${n.rarita === "raro" ? "raro" : "comune"}: ${n.testo}`, ninnolo: o.ninnolo };
    }
    case "perle":
      return { titolo: `${conchiglie(o.perle)} della run`, testo: "Non resta niente da offrire: prendi le Monetine.", perle: o.perle };
  }
}

/**
 * Un esercizio dell'allenamento in parole, come le offerte: la carta che ne guadagna, già con la
 * stella o col «+» che avrà, e cosa cambia. Le stelle si contano sul tetto della Quota della run.
 */
export function descriviEsercizio(r: Pick<Run, "stelle" | "quota" | "ordineQuote">, e: Esercizio): Proposta {
  switch (e.e) {
    case "stella": {
      const linea = forma(e.carta).linea;
      const dopo = (r.stelle[linea] ?? 0) + 1;
      const tetto = regoleDellaQuota(r.quota, r.ordineQuote ?? 1).stelleMassime;
      return {
        titolo: `Una stella a ${carta(e.carta).nome}`,
        testo: `I suoi attacchi fanno ${DANNO_PER_STELLA} danni in più, in tutte le sue forme. Sarà la stella ${dopo} di ${tetto}.`,
        carta: e.carta,
        stelle: dopo,
      };
    }
    case "potenziamento":
      return descriviOfferta({ o: "potenziamento", carta: e.carta });
    case "perle":
      return { titolo: `${conchiglie(e.perle)} della run`, testo: "Non resta niente da allenare: prendi le Monetine.", perle: e.perle };
  }
}

/** Una carta del mazzo come possibile uscita per `entra`: se può uscire, e cosa succede se esce. */
export interface Uscita {
  id: string;
  /** Perché non può uscire (`problemaSostituzione`), o null. */
  problema: string | null;
  /** Quello che perdi facendola uscire, da dire prima: il potenziamento, la base del Sonaglio. */
  avviso: string;
}

/**
 * Le carte del mazzo che possono lasciare il posto a `entra`, nell'ordine del mazzo, con i vincoli
 * del motore (almeno `BASI_MINIME` basi, il compagno resta, nessun doppione) e quello che si perde:
 * una carta potenziata che esce perde il potenziamento, e se era la base del Sonaglio il Sonaglio
 * torna a cercare il compagno (`prendi` in `run.ts`).
 */
export function usciteDelMazzo(r: Pick<Run, "mazzo" | "compagno" | "potenziate" | "baseCercata" | "ninnoli">, entra: string): Uscita[] {
  return r.mazzo.map((id) => {
    const avvisi: string[] = [];
    if (r.potenziate.includes(id)) avvisi.push(`${carta(id).nome}+ perde il potenziamento.`);
    if (id === r.baseCercata && id !== r.compagno && r.ninnoli.includes("sonaglio")) avvisi.push(`Il Sonaglio torna a cercare ${carta(r.compagno).nome}.`);
    return { id, problema: problemaSostituzione(r.mazzo, r.compagno, entra, id), avviso: avvisi.join(" ") };
  });
}

/** La frase della conferma di una sostituzione: chi entra, chi esce, e cosa si perde. */
export function fraseSostituzione(r: Pick<Run, "mazzo" | "compagno" | "potenziate" | "baseCercata" | "ninnoli">, entra: string, esce: string): string {
  const u = usciteDelMazzo(r, entra).find((x) => x.id === esce);
  return `Entra ${carta(entra).nome}, esce ${carta(esce).nome}.${u?.avviso ? ` ${u.avviso}` : ""}`;
}

/** Una merce del banco: l'offerta, il prezzo e perché adesso non si compra (o null). */
export function merceVista(r: Run, m: Merce): Proposta & { prezzo: number; motivo: string | null } {
  const p = descriviOfferta(m.offerta);
  let motivo: string | null = null;
  if (r.perle < m.prezzo) motivo = `Costa ${m.prezzo} Monetine della run: ne hai ${r.perle}.`;
  else if (m.offerta.o === "carta" && !usciteDelMazzo(r, m.offerta.carta).some((u) => !u.problema)) motivo = "Nessuna carta del mazzo può lasciarle il posto.";
  // Al banco la carta non entra «al posto di una che scegli» detto due volte: basta il nome.
  if (m.offerta.o === "carta") p.testo = `Carta ${rarita(carta(m.offerta.carta).rarita)}: entra al posto di una del mazzo.`;
  return { ...p, prezzo: m.prezzo, motivo };
}

/** Una sorpresa a carte scoperte: cosa prendi e cosa paghi, scritti prima (mai un tiro a caso). */
export interface SorpresaVista {
  titolo: string;
  prendi: string;
  paghi: string;
  /** I ninnoli di cui parla, da mostrare. */
  ninnoli: string[];
}

export function sorpresaVista(so: Sorpresa): SorpresaVista {
  switch (so.s) {
    case "patto": {
      const n = ninnolo(so.ninnolo);
      return {
        titolo: "Il patto",
        prendi: `${n.nome}: ${n.testo}`,
        paghi: "Il prossimo duello normale è col miniboss. Se lo vinci, ne prendi il premio.",
        ninnoli: [so.ninnolo],
      };
    }
    case "baratto": {
      const lasci = ninnolo(so.lasci);
      const prendi = ninnolo(so.prendi);
      return { titolo: "Il baratto", prendi: `${prendi.nome}: ${prendi.testo}`, paghi: `${lasci.nome}: ${lasci.testo}`, ninnoli: [so.lasci, so.prendi] };
    }
    case "azzardo":
      return {
        titolo: "L'azzardo",
        prendi: `${conchiglie(so.perle)} della run, subito.`,
        paghi: `Il prossimo sfidante ha un mazzo più forte: fino a ${RINFORZO_PER_ISOLA} carte cambiate con carte forti.`,
        ninnoli: [],
      };
  }
}

// ── Il mazzo, le stelle, il Sonaglio ───────────────────────────────────────────────────────────

/** Il mazzo della run da mostrare: il compagno, poi le altre basi, poi il resto, nell'ordine del mazzo. */
export function mazzoInOrdine(r: Pick<Run, "mazzo" | "compagno">): string[] {
  const peso = (id: string) => (id === r.compagno ? 0 : eBase(id) ? 1 : carta(id).genere === "creatura" ? 2 : 3);
  return [...r.mazzo].sort((a, b) => peso(a) - peso(b));
}

/**
 * I segni della Scalata su una carta: le stelle del veterano e il potenziamento. Valgono per la
 * linea, quindi anche una forma evoluta li porta (le stelle sono della creatura, non della forma).
 * undefined se la carta non ne ha.
 */
export function segniCarta(r: Pick<Run, "stelle" | "potenziate"> & Partial<Pick<Run, "legami">>, id: string): SegniCarta | undefined {
  const linea = Object.hasOwn(CARTE, id) ? id : forma(id).linea;
  const stelle = Math.min(STELLE_MASSIME, r.stelle[linea] ?? 0);
  // Un aiuto portato col Legame ha il + come uno comprato: lo si vede e lo si legge allo stesso modo.
  const potenziata = r.potenziate.includes(linea) || (carta(linea).genere === "aiuto" && (r.legami?.[linea] ?? 0) > 0);
  return stelle || potenziata ? { stelle, potenziata } : undefined;
}

/** Una riga che spiega i segni di una carta: per il dettaglio, sotto la carta in grande. */
export function spiegaSegni(r: Pick<Run, "stelle" | "potenziate"> & Partial<Pick<Run, "legami">>, id: string): string {
  const s = segniCarta(r, id);
  if (!s) return "";
  const parti: string[] = [];
  if (s.potenziata) parti.push(testoPotenziamento(Object.hasOwn(CARTE, id) ? id : forma(id).linea));
  if (s.stelle) parti.push(`Veterana: ${s.stelle} ${s.stelle === 1 ? "stella" : "stelle"}, ${s.stelle * 10} danni in più (dentro il tetto dei bonus).`);
  return parti.join(" ");
}

/** Le basi fra cui il Sonaglio può cercare, o null se il Sonaglio non ce l'hai. */
export function basiDelSonaglio(r: Pick<Run, "mazzo" | "ninnoli" | "baseCercata" | "compagno">): Array<{ id: string; scelta: boolean }> | null {
  if (!r.ninnoli.includes("sonaglio")) return null;
  return mazzoInOrdine(r)
    .filter(eBase)
    .map((id) => ({ id, scelta: id === r.baseCercata }));
}

// ── La fine e l'abbandono ──────────────────────────────────────────────────────────────────────

/**
 * Quello che dà abbandonare la run adesso, in una frase (lo stesso conto di `abbandonaScalata`).
 * Un tentativo della Scalata del giorno non dà Monetine: conta come tentativo, e per il record
 * valgono i duelli già vinti (`abbandonaScalataDelGiorno`).
 */
export function anteprimaAbbandono(r: Run): { conchiglie: number; testo: string } {
  const duello = r.fase.f === "duello" ? " Il duello in corso non conta." : "";
  if (r.giorno !== undefined) return { conchiglie: 0, testo: `Lasci il tentativo ${r.tentativo}: conta lo stesso, e per il record valgono i duelli già vinti.${duello} Non si torna indietro.` };
  const conchiglie = r.fase.f === "fine" ? r.fase.conchiglie : conchiglieDellaRun(r.diario, false);
  return { conchiglie, testo: `Abbandoni la run: prendi ${conchiglie} Monetine per i duelli vinti, niente busta.${duello} Non si torna indietro.` };
}

export interface Riepilogo {
  vinta: boolean;
  titolo: string;
  frasi: string[];
  conchiglie: number;
  busta: SerieBusta | null;
}

/**
 * Il riepilogo di una run finita (o abbandonata): com'è andata, fin dove sei arrivato, i duelli
 * vinti e i boss battuti, le Monetine e la busta. La Quota che si apre, la Maestria e il diario
 * li dice `novitaDellaRiscossa`, accanto.
 */
export function riepilogoRun(r: Run, conchiglie: number, busta: SerieBusta | null, abbandonata: boolean): Riepilogo {
  const vinti = r.diario.filter((d) => d.esito === "vinto");
  const boss = vinti.filter((d) => d.ruolo === "boss").length;
  const vinta = r.fase.f === "fine" && r.fase.vinta;
  const fermato = [...r.diario].reverse().find((d) => d.esito === "perso");
  if (r.giorno !== undefined) {
    // La Scalata del giorno: un'isola, un boss, e il tentativo al posto della run.
    const prima = vinta
      ? `Hai battuto il boss del giorno al tentativo ${r.tentativo}.`
      : abbandonata
        ? `Hai lasciato il tentativo ${r.tentativo}.`
        : `Il tentativo ${r.tentativo} finisce qui.${fermato ? ` Ti ha fermato ${avversario(fermato.sfidante).nome}.` : ""}`;
    const titolo = vinta ? "Scalata del giorno vinta!" : abbandonata ? "Tentativo abbandonato" : "Tentativo finito";
    const turni = turniDellaRun(r.diario);
    const duelli =
      vinti.length === 0
        ? "Nessun duello vinto."
        : vinti.length === 1
          ? `Un duello vinto, in ${turni} turni.`
          : `Duelli vinti: ${vinti.length}, in ${turni} turni.`;
    return { vinta, titolo, frasi: [prima, duelli], conchiglie, busta };
  }
  const isola = `isola ${r.dove.isola + 1} di ${r.isole.length}`;
  const frasi: string[] = [];
  if (vinta) frasi.push("Hai battuto il terzo boss: la Scalata è tua.");
  else if (abbandonata) frasi.push(`Hai lasciato la run all'${isola}.`);
  else frasi.push(`Sei arrivato all'${isola}.${fermato ? ` Ti ha fermato ${avversario(fermato.sfidante).nome}.` : ""}`);
  frasi.push(`Duelli vinti: ${vinti.length}. Boss battuti: ${boss} su ${r.isole.length}.`);
  return { vinta, titolo: vinta ? "Scalata vinta!" : abbandonata ? "Run abbandonata" : "Run finita", frasi, conchiglie, busta };
}

// ── Il riepilogo: la Quota nuova, la Maestria, il diario ───────────────────────────────────────

/** Un premio della Maestria in parole, con la maiuscola: «Cornice d'argento», «Il titolo «…»». */
export function premioInParole(base: string, p: PremioMaestria): string {
  const nome = carta(base).nome;
  switch (p.p) {
    case "cornice":
      return `Cornice ${p.metallo === "bronzo" ? "di bronzo" : p.metallo === "argento" ? "d'argento" : "d'oro"}`;
    case "titolo":
      return `Il titolo «${p.titolo}»`;
    case "dorso":
      return `Il dorso di ${nome}`;
    case "cromatica":
      return `La cromatica di ${nome}`;
  }
}

/** Una base salita di livello di Maestria, pronta per il riepilogo. */
export interface SalitaVista {
  base: string;
  nome: string;
  da: number;
  a: number;
  /** I premi di ogni livello salito, in ordine (`premiDelLivello`), con la cromatica com'è arrivata. */
  premi: string[];
}

/**
 * Una base salita (`Salita` di `daiMaestria`) in parole: i premi di tutti i livelli saliti, anche
 * più d'uno in una run. La cromatica del livello 5 è quella nuova, o le Monetine se c'era già.
 */
export function salitaVista(s: Salita): SalitaVista {
  const premi: string[] = [];
  for (let l = s.da + 1; l <= s.a; l++) {
    for (const p of premiDelLivello(s.base, l)) {
      if (p.p === "cromatica" && s.cromatica === "conchiglie") premi.push(`${CONCHIGLIE_MAESTRIA} Monetine: la cromatica ce l'avevi già`);
      else premi.push(premioInParole(s.base, p));
    }
  }
  return { base: s.base, nome: carta(s.base).nome, da: s.da, a: s.a, premi };
}

/**
 * I record nuovi di una pagina del diario dopo una run: la Quota più alta, la run più veloce, il
 * colpo più forte (i KO sono una somma, non un record). La prima run vinta col compagno è una riga
 * sola, con la sua Quota e i suoi turni. Vuoto se la run non ha battuto niente.
 */
export function recordDelDiario(prima: PaginaDiario | undefined, dopo: PaginaDiario): string[] {
  const righe: string[] = [];
  const primaQuota = prima?.quota ?? null;
  if (dopo.quota !== null && primaQuota === null) righe.push(`La prima run vinta con questo compagno: Quota ${dopo.quota}${dopo.veloce ? `, ${dopo.veloce.turni} turni` : ""}.`);
  else {
    if (dopo.quota !== null && primaQuota !== null && dopo.quota > primaQuota) righe.push(`Quota più alta: ${dopo.quota} (era ${primaQuota}).`);
    if (dopo.veloce && prima?.veloce && dopo.veloce.turni < prima.veloce.turni) righe.push(`Run più veloce: ${dopo.veloce.turni} turni (era ${prima.veloce.turni}).`);
  }
  const primaColpo = prima?.colpo ?? 0;
  if (dopo.colpo > primaColpo) righe.push(`Colpo più forte: ${dopo.colpo} danni${primaColpo ? ` (era ${primaColpo})` : ""}.`);
  return righe;
}

/** Quello che una run ha cambiato oltre ai premi: la Quota che apre, chi sale di Maestria, i record del diario. */
export interface Novita {
  /** La Quota che la run ha aperto, con la regola che aggiunge (`QUOTE`). */
  quota: { numero: number; regola: string } | null;
  saliti: SalitaVista[];
  /** I record nuovi nel diario del compagno, o null se non ce ne sono. */
  diario: { compagno: string; righe: string[] } | null;
  /** Solo la Scalata del giorno (`novitaDelGiorno`): il record, il premio, la Maestria, in frasi. */
  giorno?: string[];
}

/**
 * Le novità di una run riscossa (`riscuotiScalata` o `abbandonaScalata`) rispetto alla partita di
 * prima, che ha ancora la run: la Quota nuova (`quotaNuova`), le basi salite (`saliti`) e i record
 * del diario, confrontando la pagina del compagno prima e dopo.
 */
export function novitaDellaRiscossa(prima: Pick<Partita, "diario" | "scalata">, riscossa: Pick<Riscossa, "partita" | "quotaNuova" | "saliti">): Novita {
  const compagno = prima.scalata?.compagno;
  const dopo = compagno ? riscossa.partita.diario[compagno] : undefined;
  const righe = dopo ? recordDelDiario(prima.diario[compagno!], dopo) : [];
  return {
    quota: riscossa.quotaNuova === null ? null : { numero: riscossa.quotaNuova, regola: QUOTE[riscossa.quotaNuova] },
    saliti: riscossa.saliti.map(salitaVista),
    diario: righe.length ? { compagno: compagno!, righe } : null,
  };
}

/** Quello che serve al riepilogo di una run già riscossa (abbandonata): la run com'era e quello che ha dato. */
export interface DatiRiepilogo {
  run: Run;
  conchiglie: number;
  busta: SerieBusta | null;
  abbandonata: boolean;
  /** Da quale Scalata viene la run: dice dove torna il riepilogo. */
  posto: Posto;
  novita: Novita;
}

/**
 * Abbandona la run del posto `posto` (`abbandonaScalata`: le Monetine dei duelli vinti, niente
 * busta; `abbandonaScalataDelGiorno`: un tentativo che conta, col suo record) e prepara il suo
 * riepilogo, novità comprese. Lo usano la mappa e il duello. Lancia se non c'è una run.
 */
export function abbandonaConRiepilogo(p: Partita, posto: Posto = "normale"): { partita: Partita; riepilogo: DatiRiepilogo } {
  const run = runDelPosto(p, posto);
  if (!run) throw new Error(posto === "giorno" ? "Non c'è una Scalata del giorno da abbandonare." : "Non c'è una Scalata da abbandonare.");
  if (posto === "giorno") {
    const esito = abbandonaScalataDelGiorno(p);
    return { partita: esito.partita, riepilogo: { run, conchiglie: esito.conchiglie, busta: null, abbandonata: true, posto, novita: novitaDelGiorno(p, esito) } };
  }
  const esito = abbandonaScalata(p);
  return { partita: esito.partita, riepilogo: { run, conchiglie: esito.conchiglie, busta: esito.busta, abbandonata: true, posto, novita: novitaDellaRiscossa(p, esito) } };
}

// ── La Maestria nell'album ─────────────────────────────────────────────────────────────────────

/** La Maestria di una base come la mostra l'album: il livello, i premi che ha e quello che manca al prossimo. */
export interface MaestriaVista {
  livello: number;
  punti: number;
  /** La cornice più alta presa (si sostituiscono: si vede quella), null sotto il livello 1. */
  cornice: "bronzo" | "argento" | "oro" | null;
  /** Il titolo del livello 2, null prima. */
  titolo: string | null;
  /** Il dorso del livello 4. */
  dorso: boolean;
  /** I premi che la base ha, in parole: la cornice più alta, il titolo, il dorso, la cromatica. */
  premi: string[];
  /** Quanto del livello di adesso è fatto verso il prossimo, da 0 a 1 (1 al livello più alto). */
  avanzamento: number;
  /** Il livello dopo: la sua soglia, i punti che mancano e i suoi premi; null al livello più alto. */
  prossimo: { livello: number; soglia: number; mancano: number; premi: string[] } | null;
}

/**
 * La Maestria della base `base` con `punti` punti (`Partita.maestria`), per l'album: il livello
 * (`livelloMaestria`), i premi presi fin lì (`premiDelLivello`) e il prossimo livello. La cromatica
 * del livello 5 si scrive con l'alternativa delle Monetine: dai punti non si sa se ce l'avevi già
 * quando è arrivata (lo sa solo il riepilogo di quella run).
 */
export function maestriaDellaBase(base: string, punti: number): MaestriaVista {
  const livello = livelloMaestria(punti);
  const parole = (pr: PremioMaestria) => (pr.p === "cromatica" ? `${premioInParole(base, pr)}, o ${CONCHIGLIE_MAESTRIA} Monetine se l'avevi già` : premioInParole(base, pr));
  let cornice: MaestriaVista["cornice"] = null;
  let titolo: string | null = null;
  const altri: string[] = [];
  for (let l = 1; l <= livello; l++) {
    for (const pr of premiDelLivello(base, l)) {
      if (pr.p === "cornice") cornice = pr.metallo;
      else if (pr.p === "titolo") titolo = pr.titolo;
      else altri.push(parole(pr));
    }
  }
  const premi = [...(cornice ? [premioInParole(base, { p: "cornice", metallo: cornice })] : []), ...(titolo ? [premioInParole(base, { p: "titolo", titolo })] : []), ...altri];
  const prossimo =
    livello < LIVELLO_MASSIMO
      ? { livello: livello + 1, soglia: SOGLIE_MAESTRIA[livello + 1], mancano: SOGLIE_MAESTRIA[livello + 1] - punti, premi: premiDelLivello(base, livello + 1).map(parole) }
      : null;
  const avanzamento = prossimo ? (punti - SOGLIE_MAESTRIA[livello]) / (prossimo.soglia - SOGLIE_MAESTRIA[livello]) : 1;
  return { livello, punti, cornice, titolo, dorso: livello >= 4, premi, avanzamento, prossimo };
}

/** Toglie una busta `serie` da quelle da aprire: per aprirla subito, dopo `riscuotiScalata`. */
export function togliBusta(p: Partita, serie: SerieBusta): Partita {
  const k = p.busteDaAprire.indexOf(serie);
  if (k < 0) return p;
  return { ...p, busteDaAprire: p.busteDaAprire.filter((_, i) => i !== k) };
}

// ── Il duello della run ────────────────────────────────────────────────────────────────────────

/**
 * Come si presenta uno sfidante della Scalata: il ruolo e l'isola, al posto del titolo dell'avventura,
 * e la Quota della run se non è la 0 (alla 0 non ci sono regole in più da ricordare, e il titolo
 * resta quello della fase 5). Nella Scalata del giorno, che ha un'isola sola, al posto dell'isola
 * c'è «Scalata del giorno».
 */
export function titoloSfidante(sf: Sfidante, isola: number, quota = 0, delGiorno = false): string {
  const ruolo = sf.ruolo === "boss" ? "Boss" : sf.ruolo === "miniboss" ? "Miniboss" : "Sfidante";
  return `${ruolo} · ${delGiorno ? "Scalata del giorno" : `isola ${isola + 1}`}${sf.variante ? " · di nuovo" : ""}${quota ? ` · Quota ${quota}` : ""}`;
}

/**
 * L'avversario che lo schermo del duello si aspetta, fatto dallo sfidante della run: lo stesso
 * dell'avventura (ritratto, sigillo per la musica), col mazzo, il livello e il piano della run.
 */
export function avversarioDelloSfidante(sf: Sfidante, isola: number, quota = 0, delGiorno = false): Avversario {
  return { ...avversario(sf.id), nome: sf.nome, titolo: titoloSfidante(sf, isola, quota, delGiorno), livello: sf.livello, piano: sf.piano, mazzo: [...sf.mazzo] };
}

export interface DuelloDellaRun {
  avversario: Avversario;
  sfidante: Sfidante;
  stato: StatoDuello;
  pareggi: number;
  isola: number;
  /** Di quale Scalata è la run: lo schermo del duello salva e chiude lì. */
  posto: Posto;
}

/** Il duello in corso della run del posto `posto`, pronto per lo schermo; null se quella run non è in un duello. */
export function duelloDellaRun(p: Pick<Partita, "scalata"> & Partial<Pick<Partita, "scalataDelGiorno">>, posto: Posto = "normale"): DuelloDellaRun | null {
  const r = runDelPosto(p, posto);
  if (r?.fase.f !== "duello") return null;
  const { sfidante, stato, pareggi } = r.fase;
  return { avversario: avversarioDelloSfidante(sfidante, r.dove.isola, r.quota, r.giorno !== undefined), sfidante, stato: structuredClone(stato), pareggi, isola: r.dove.isola, posto };
}

/** Un salvataggio della run che non è riuscito: lo schermo lo distingue da una mossa rotta. */
export class SalvataggioRotto extends Error {
  constructor(causa: unknown) {
    super(`Il duello della Scalata non si è potuto salvare: ${causa instanceof Error ? causa.message : String(causa)}`);
    this.name = "SalvataggioRotto";
  }
}

/**
 * Il passo di salvataggio dello schermo del duello, dopo ogni azione: lo stato dentro la run
 * (`aggiornaDuello`) e la run dentro la partita, nel suo posto (`salvaNelPosto`). Lancia
 * `SalvataggioRotto` se non c'è un duello in corso o se la run che ne esce non è valida: la
 * partita resta quella di prima.
 */
export function conDuelloSalvato(p: Partita, stato: StatoDuello, posto: Posto = "normale"): Partita {
  try {
    const r = runDelPosto(p, posto);
    if (!r) throw new Error(posto === "giorno" ? "non c'è una Scalata del giorno in corso" : "non c'è una Scalata in corso");
    return salvaNelPosto(p, posto, aggiornaDuello(r, stato));
  } catch (e) {
    throw new SalvataggioRotto(e);
  }
}

export interface EsitoDellaRun {
  partita: Partita;
  esito: "vinto" | "perso" | "pareggio";
  perle: number;
  /** Le stelle che il duello ha dato davvero, per carta: quelle oltre il tetto non si contano. */
  stelle: Array<{ id: string; n: number }>;
  /** La run è finita (persa, o vinta col terzo boss). */
  finita: boolean;
}

/**
 * Chiude il duello della run (`chiudiDuello`) e la salva nella partita: l'esito e le perle li legge
 * dall'ultima riga del diario, che è quella di questo duello; le stelle dalla differenza fra prima
 * e dopo, così una carta già a tre stelle non ne mostra una in più che non ha.
 */
export function chiudiDuelloDellaRun(p: Partita, posto: Posto = "normale"): EsitoDellaRun {
  const prima = runDelPosto(p, posto);
  if (!prima) throw new Error(posto === "giorno" ? "Non c'è una Scalata del giorno in corso." : "Non c'è una Scalata in corso.");
  const r = chiudiDuello(prima);
  const d = r.diario[r.diario.length - 1];
  const stelle = Object.keys(d.stelle)
    .map((id) => ({ id, n: (r.stelle[id] ?? 0) - (prima.stelle[id] ?? 0) }))
    .filter((x) => x.n > 0);
  return { partita: salvaNelPosto(p, posto, r), esito: d.esito, perle: d.perle, stelle, finita: r.fase.f === "fine" };
}

/**
 * Cosa dice lo schermo quando qualcosa si rompe nel duello della Scalata: mai una schermata
 * bianca, e sempre una via d'uscita. Il salvataggio rotto lascia la run all'ultima mossa salvata.
 */
export function messaggioGuasto(e: unknown): string {
  if (e instanceof SalvataggioRotto) return "Questa mossa non si è potuta salvare: la run resta all'ultima mossa salvata. Puoi riprovare, o abbandonare la run e prendere le Monetine dei duelli già vinti.";
  return "Qualcosa si è inceppato nel duello della Scalata. La run è salvata fino all'ultima mossa riuscita: puoi riprovare, o abbandonarla e prendere le Monetine dei duelli già vinti.";
}

/**
 * Una run c'era nel salvataggio e la lettura l'ha scartata (`leggiSalvataggio` toglie una run che
 * non passa `runValida`): va detto, sennò la run sparisce in silenzio.
 */
export function scalataPersaAllaLettura(grezza: unknown, letta: Pick<Partita, "scalata">): boolean {
  const g = grezza && typeof grezza === "object" ? (grezza as { scalata?: unknown }).scalata : null;
  return g !== null && g !== undefined && letta.scalata === null;
}

export const MESSAGGIO_SCALATA_PERSA = "La Scalata che avevi in corso non si è potuta riaprire: il salvataggio era rovinato. Puoi cominciarne un'altra.";
