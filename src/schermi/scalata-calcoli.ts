import { avversario, type Avversario } from "../avventura/avversari.ts";
import type { Partita } from "../avventura/partita.ts";
import type { SerieBusta } from "../carte/buste.ts";
import { carta, CARTE, eBase, ID_CARTE } from "../carte/carte.ts";
import { forma } from "../carte/forme.ts";
import type { StatoDuello } from "../duello/regole.ts";
import type { PaginaDiario } from "../scalata/diario.ts";
import { LIVELLO_MASSIMO, livelloMaestria, premiDelLivello, type PremioMaestria } from "../scalata/maestria.ts";
import type { TipoTappa } from "../scalata/mappa.ts";
import { problemaSostituzione } from "../scalata/mazzo.ts";
import { testoPotenziamento } from "../scalata/modifiche.ts";
import { ninnolo } from "../scalata/ninnoli.ts";
import { CONCHIGLIE_MAESTRIA, ISOLE, PERLE, QUOTA_MASSIMA, RIGHE_PER_ISOLA, RINFORZO_PER_ISOLA, SOGLIE_MAESTRIA, STELLE_MASSIME } from "../scalata/numeri.ts";
import { QUOTE, quotaApertaDopo } from "../scalata/quote.ts";
import { aggiornaDuello, chiudiDuello, conchiglieDellaRun, prossimeTappe, tipoDellaTappa, type Merce, type Offerta, type Run, type Sorpresa } from "../scalata/run.ts";
import { abbandonaScalata, salvaScalata, scalataAperta, type Riscossa, type Salita } from "../scalata/scalata.ts";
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
  return r.fase.f === "mappa" ? Math.min(prossimeTappe(r).isola, ISOLE - 1) : r.dove.isola;
}

/** Dove sei in una run, in poche parole: «isola 2 di 3, sulla mappa». */
export function doveSei(r: Run): string {
  const cosa: Record<Run["fase"]["f"], string> = {
    mappa: "sulla mappa",
    duello: r.fase.f === "duello" ? `in duello con ${r.fase.sfidante.nome}` : "",
    offerte: "un premio da scegliere",
    mercante: "dal mercante",
    sorpresa: "davanti a una sorpresa",
    fine: "finita",
  };
  return `isola ${isolaDiAdesso(r) + 1} di ${ISOLE}, ${cosa[r.fase.f]}`;
}

/**
 * La voce della Scalata nella scelta della regione. Una run, in corso o finita, si riprende da lì
 * anche se la Scalata fosse chiusa: non succede (le vittorie non si perdono), ma una run salvata
 * non deve restare irraggiungibile dietro un lucchetto.
 */
export function voceScalata(p: Pick<Partita, "vittorie" | "scalata">): VoceScalata {
  const r = p.scalata;
  if (r?.fase.f === "fine") return { stato: "finita", testo: r.fase.vinta ? "Run vinta: ritira i premi." : "Run finita: ritira le Conchiglie." };
  if (r) return { stato: "in-corso", testo: `Run in corso con ${carta(r.compagno).nome}${r.quota ? ` alla Quota ${r.quota}` : ""}: ${doveSei(r)}. Riprendila da qui.` };
  const aperta = scalataAperta(p);
  return aperta.si ? { stato: "nuova", testo: "Scegli un compagno e comincia una run." } : { stato: "chiusa", testo: aperta.perche };
}

// ── L'entrata della Scalata e il diario ────────────────────────────────────────────────────────

/** Una voce dell'entrata della Scalata: dove porta, il titolo, lo stato in poche parole. */
export interface VoceEntrata {
  /** Dove porta: la Scalata (la run normale) o il diario. */
  id: "normale" | "diario";
  titolo: string;
  testo: string;
  /** Il cartellino accanto al titolo quando c'è una run da riprendere («in corso», «da ritirare»); null se non c'è. */
  segno: string | null;
}

/**
 * Le voci dell'entrata della Scalata, nell'ordine in cui si mostrano: la Scalata, con lo stato
 * della run (le stesse parole della voce nella scelta della regione, `voceScalata`), e il diario,
 * con quante pagine ha.
 */
export function vociEntrata(p: Pick<Partita, "vittorie" | "scalata" | "quotaAperta" | "diario">): VoceEntrata[] {
  const v = voceScalata(p);
  const pagine = Object.keys(p.diario).length;
  return [
    {
      id: "normale",
      titolo: "La Scalata",
      testo: v.stato !== "nuova" ? v.testo : p.quotaAperta ? `Sono aperte le Quote fino alla ${p.quotaAperta}: scegli la Quota e il compagno, e comincia una run.` : v.testo,
      segno: v.stato === "in-corso" ? "in corso" : v.stato === "finita" ? "da ritirare" : null,
    },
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
  boss: "Boss",
};

/** Cosa c'è in una tappa, in una riga: la legenda della mappa. */
export const SPIEGA_TAPPA: Record<TipoTappa | "boss", string> = {
  duello: `Un membro di una palestra. Vinci: ${PERLE.duello} perle e un premio.`,
  miniboss: `Un maestro. Vinci: ${PERLE.miniboss} perle e un premio migliore.`,
  boss: `Il campione dell'isola. Vinci: ${PERLE.boss} perle e un ninnolo raro.`,
  mercante: "Compri con le perle, quello che vuoi.",
  sorpresa: "Un'offerta col suo prezzo, scritto prima. Puoi lasciar stare.",
};

export interface TappaVista {
  /** 0 = la prima riga, `RIGHE_PER_ISOLA` = il boss. */
  riga: number;
  k: number;
  tipo: TipoTappa | "boss";
  /** Una riga in più: il nome del boss, o il patto che cambia il duello. */
  nota: string;
  /** Le tappe della riga dopo a cui porta (il boss per l'ultima riga). */
  verso: number[];
  /** Ci puoi andare adesso. */
  raggiungibile: boolean;
  /** È l'ultima tappa scelta. */
  qui: boolean;
  /** È una riga che hai già passato. */
  passata: boolean;
}

export interface MappaVista {
  isola: number;
  /** Le righe dal basso in alto: la prima riga per prima, il boss per ultimo. */
  righe: TappaVista[][];
  /** Sei all'inizio dell'isola, prima della prima riga. */
  partenza: boolean;
}

/**
 * La mappa dell'isola in cui sei, pronta da disegnare: i tipi delle tappe, dove porta ognuna, dove
 * sei e dove puoi andare (`prossimeTappe`, solo sulla mappa: in un duello o dal mercante non si va
 * da nessuna parte). Il percorso fatto la run non lo ricorda: si sa solo l'ultima tappa, quindi le
 * righe prima di quella sono «passate» tutte intere.
 */
export function mappaVista(r: Run): MappaVista {
  const isola = isolaDiAdesso(r);
  const dopo = r.fase.f === "mappa" ? prossimeTappe(r) : null;
  const qui = r.dove.isola === isola ? r.dove : null;
  const vista = (riga: number, k: number, verso: number[]): TappaVista => {
    const tipo = tipoDellaTappa(r, riga, isola, k);
    const raggiungibile = !!dopo && dopo.isola === isola && dopo.riga === riga && dopo.tappe.includes(k);
    let nota = "";
    if (tipo === "boss") nota = avversario(r.ordini.boss[isola]).nome;
    else if (tipo === "duello" && r.patto && raggiungibile) nota = "col patto: il miniboss";
    return {
      riga,
      k,
      tipo,
      nota,
      verso,
      raggiungibile,
      qui: !!qui && qui.riga === riga && qui.tappa === k,
      passata: !!qui && riga < qui.riga,
    };
  };
  const righe = r.isole[isola].righe.map((riga, i) => riga.map((t, k) => vista(i, k, i === RIGHE_PER_ISOLA - 1 ? [0] : t.verso)));
  righe.push([vista(RIGHE_PER_ISOLA, 0, [])]);
  return { isola, righe, partenza: !qui || qui.riga === -1 };
}

// ── Offerte, mercante, sorprese ────────────────────────────────────────────────────────────────

/** Un'offerta (o una merce) in parole, con quello che serve per disegnarla. */
export interface Proposta {
  titolo: string;
  testo: string;
  /** La carta da mostrare: quella che entra, o quella che si potenzia. */
  carta?: string;
  potenziata?: boolean;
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
      return { titolo: `${o.perle} perle`, testo: "Non resta niente da offrire: prendi le perle.", perle: o.perle };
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
  if (r.perle < m.prezzo) motivo = `Costa ${m.prezzo} perle: ne hai ${r.perle}.`;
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
        prendi: `${so.perle} perle, subito.`,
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
export function segniCarta(r: Pick<Run, "stelle" | "potenziate">, id: string): SegniCarta | undefined {
  const linea = Object.hasOwn(CARTE, id) ? id : forma(id).linea;
  const stelle = Math.min(STELLE_MASSIME, r.stelle[linea] ?? 0);
  const potenziata = r.potenziate.includes(linea);
  return stelle || potenziata ? { stelle, potenziata } : undefined;
}

/** Una riga che spiega i segni di una carta: per il dettaglio, sotto la carta in grande. */
export function spiegaSegni(r: Pick<Run, "stelle" | "potenziate">, id: string): string {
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

/** Quello che dà abbandonare la run adesso, in una frase (lo stesso conto di `abbandonaScalata`). */
export function anteprimaAbbandono(r: Run): { conchiglie: number; testo: string } {
  const conchiglie = r.fase.f === "fine" ? r.fase.conchiglie : conchiglieDellaRun(r.diario, false);
  const duello = r.fase.f === "duello" ? " Il duello in corso non conta." : "";
  return { conchiglie, testo: `Abbandoni la run: prendi ${conchiglie} Conchiglie per i duelli vinti, niente busta.${duello} Non si torna indietro.` };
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
 * vinti e i boss battuti, le Conchiglie e la busta. La Quota che si apre, la Maestria e il diario
 * li dice `novitaDellaRiscossa`, accanto.
 */
export function riepilogoRun(r: Run, conchiglie: number, busta: SerieBusta | null, abbandonata: boolean): Riepilogo {
  const vinti = r.diario.filter((d) => d.esito === "vinto");
  const boss = vinti.filter((d) => d.ruolo === "boss").length;
  const vinta = r.fase.f === "fine" && r.fase.vinta;
  const isola = `isola ${r.dove.isola + 1} di ${ISOLE}`;
  const frasi: string[] = [];
  if (vinta) frasi.push("Hai battuto il terzo boss: la Scalata è tua.");
  else if (abbandonata) frasi.push(`Hai lasciato la run all'${isola}.`);
  else {
    const fermato = [...r.diario].reverse().find((d) => d.esito === "perso");
    frasi.push(`Sei arrivato all'${isola}.${fermato ? ` Ti ha fermato ${avversario(fermato.sfidante).nome}.` : ""}`);
  }
  frasi.push(`Duelli vinti: ${vinti.length}. Boss battuti: ${boss} su ${ISOLE}.`);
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
 * più d'uno in una run. La cromatica del livello 5 è quella nuova, o le Conchiglie se c'era già.
 */
export function salitaVista(s: Salita): SalitaVista {
  const premi: string[] = [];
  for (let l = s.da + 1; l <= s.a; l++) {
    for (const p of premiDelLivello(s.base, l)) {
      if (p.p === "cromatica" && s.cromatica === "conchiglie") premi.push(`${CONCHIGLIE_MAESTRIA} Conchiglie: la cromatica ce l'avevi già`);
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
  novita: Novita;
}

/**
 * Abbandona la run della partita (`abbandonaScalata`: le Conchiglie dei duelli vinti, niente busta)
 * e prepara il suo riepilogo, novità comprese. Lo usano la mappa e il duello. Lancia come
 * `abbandonaScalata` se non c'è una run.
 */
export function abbandonaConRiepilogo(p: Partita): { partita: Partita; riepilogo: DatiRiepilogo } {
  const run = p.scalata;
  if (!run) throw new Error("Non c'è una Scalata da abbandonare.");
  const esito = abbandonaScalata(p);
  return { partita: esito.partita, riepilogo: { run, conchiglie: esito.conchiglie, busta: esito.busta, abbandonata: true, novita: novitaDellaRiscossa(p, esito) } };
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
 * del livello 5 si scrive con l'alternativa delle Conchiglie: dai punti non si sa se ce l'avevi già
 * quando è arrivata (lo sa solo il riepilogo di quella run).
 */
export function maestriaDellaBase(base: string, punti: number): MaestriaVista {
  const livello = livelloMaestria(punti);
  const parole = (pr: PremioMaestria) => (pr.p === "cromatica" ? `${premioInParole(base, pr)}, o ${CONCHIGLIE_MAESTRIA} Conchiglie se l'avevi già` : premioInParole(base, pr));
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
 * resta quello della fase 5).
 */
export function titoloSfidante(sf: Sfidante, isola: number, quota = 0): string {
  const ruolo = sf.ruolo === "boss" ? "Boss" : sf.ruolo === "miniboss" ? "Miniboss" : "Sfidante";
  return `${ruolo} · isola ${isola + 1}${sf.variante ? " · di nuovo" : ""}${quota ? ` · Quota ${quota}` : ""}`;
}

/**
 * L'avversario che lo schermo del duello si aspetta, fatto dallo sfidante della run: lo stesso
 * dell'avventura (ritratto, sigillo per la musica), col mazzo, il livello e il piano della run.
 */
export function avversarioDelloSfidante(sf: Sfidante, isola: number, quota = 0): Avversario {
  return { ...avversario(sf.id), nome: sf.nome, titolo: titoloSfidante(sf, isola, quota), livello: sf.livello, piano: sf.piano, mazzo: [...sf.mazzo] };
}

export interface DuelloDellaRun {
  avversario: Avversario;
  sfidante: Sfidante;
  stato: StatoDuello;
  pareggi: number;
  isola: number;
}

/** Il duello in corso della run della partita, pronto per lo schermo; null se la run non è in un duello. */
export function duelloDellaRun(p: Pick<Partita, "scalata">): DuelloDellaRun | null {
  const r = p.scalata;
  if (r?.fase.f !== "duello") return null;
  const { sfidante, stato, pareggi } = r.fase;
  return { avversario: avversarioDelloSfidante(sfidante, r.dove.isola, r.quota), sfidante, stato: structuredClone(stato), pareggi, isola: r.dove.isola };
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
 * (`aggiornaDuello`) e la run dentro la partita (`salvaScalata`). Lancia `SalvataggioRotto` se non
 * c'è un duello in corso o se la run che ne esce non è valida: la partita resta quella di prima.
 */
export function conDuelloSalvato(p: Partita, stato: StatoDuello): Partita {
  try {
    if (!p.scalata) throw new Error("non c'è una Scalata in corso");
    return salvaScalata(p, aggiornaDuello(p.scalata, stato));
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
export function chiudiDuelloDellaRun(p: Partita): EsitoDellaRun {
  const prima = p.scalata;
  if (!prima) throw new Error("Non c'è una Scalata in corso.");
  const r = chiudiDuello(prima);
  const d = r.diario[r.diario.length - 1];
  const stelle = Object.keys(d.stelle)
    .map((id) => ({ id, n: (r.stelle[id] ?? 0) - (prima.stelle[id] ?? 0) }))
    .filter((x) => x.n > 0);
  return { partita: salvaScalata(p, r), esito: d.esito, perle: d.perle, stelle, finita: r.fase.f === "fine" };
}

/**
 * Cosa dice lo schermo quando qualcosa si rompe nel duello della Scalata: mai una schermata
 * bianca, e sempre una via d'uscita. Il salvataggio rotto lascia la run all'ultima mossa salvata.
 */
export function messaggioGuasto(e: unknown): string {
  if (e instanceof SalvataggioRotto) return "Questa mossa non si è potuta salvare: la run resta all'ultima mossa salvata. Puoi riprovare, o abbandonare la run e prendere le Conchiglie dei duelli già vinti.";
  return "Qualcosa si è inceppato nel duello della Scalata. La run è salvata fino all'ultima mossa riuscita: puoi riprovare, o abbandonarla e prendere le Conchiglie dei duelli già vinti.";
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
