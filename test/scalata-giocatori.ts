import { carta, eBase } from "../src/carte/carte.ts";
import { forma } from "../src/carte/forme.ts";
import type { StatoDuello } from "../src/duello/regole.ts";
import { problemaSostituzione } from "../src/scalata/mazzo.ts";
import { regoleDellaQuota } from "../src/scalata/quote.ts";
import {
  aggiornaDuello,
  chiudiDuello,
  compra,
  esciDalMercante,
  nuovaRun,
  prossimeTappe,
  rispondiSorpresa,
  scegliEsercizio,
  scegliOfferta,
  scegliTappa,
  tipoDellaTappa,
  type Esercizio,
  type Merce,
  type Offerta,
  type Run,
  type Sorpresa,
} from "../src/scalata/run.ts";
import { DA_TOGLIERE } from "../src/scalata/sfidanti.ts";
import { giocaDuello } from "./scalata-aiuto.ts";

/**
 * Chi gioca una run della Scalata al posto della persona, per le misure del §9
 * (`scripts/misure-scalata.ts`) e per il test che una run giocata così arrivi in fondo
 * (`scalata-run.test.ts`). I duelli li gioca sempre l'IA del livello 2, come vuole il §9; i due
 * giocatori cambiano solo come scelgono fra un duello e l'altro. Sta qui e non nello script per la
 * stessa ragione di `vie.ts`: lo usano tutti e due, e il test non deve importare uno script che
 * misura appena lo si carica.
 */
export interface Giocatore {
  nome: string;
  /** Dove va sulla mappa: una delle `tappe` raggiungibili (indici di `prossimeTappe`). */
  tappa(r: Run, tappe: number[]): number;
  /** Quale offerta prende dopo una vittoria (un indice). */
  offerta(r: Run, offerte: Offerta[]): number;
  /** Cosa compra dal mercante: un indice del banco, o -1 per andarsene. */
  merce(r: Run, banco: Merce[]): number;
  accetta(r: Run, so: Sorpresa): boolean;
  /** Quale esercizio fa all'allenamento (un indice): la tappa del 12/12/2026. */
  esercizio(r: Run, esercizi: Esercizio[]): number;
  /** Quale carta del mazzo lascia il posto a `entra`: sempre una che si può sostituire. */
  esce(r: Run, entra: string): string;
}

/** Il prezzo della cosa più economica del mercante: una carta comune (`PREZZI_MERCANTE`). */
const PERLE_PER_COMPRARE = 20;

/**
 * Le perle per la cosa più economica alla Quota della run: dalla 5 il mercante costa la metà in
 * più (`prezzo` in `run.ts`, arrotondato a 5), e una carta comune 30. Alla Quota 0 è 20 come prima.
 */
function perlePerComprare(r: Run): number {
  return Math.ceil((PERLE_PER_COMPRARE * regoleDellaQuota(r.quota).rincaro) / 5) * 5;
}

/** Un ninnolo per tipo serve solo se nel mazzo c'è una creatura di quel tipo; gli altri sempre. */
function serve(r: Run, ninnolo: string): boolean {
  if (!ninnolo.startsWith("tipo-")) return true;
  return creatureDelTipo(r, ninnolo.slice("tipo-".length)) > 0;
}

function creatureDelTipo(r: Run, tipo: string): number {
  return r.mazzo.filter((id) => carta(id).genere === "creatura" && forma(id).tipo === tipo).length;
}

/**
 * La carta del mazzo che lascia il posto a `entra`, per tutti e due i giocatori: una base prende il
 * posto di una base che non è il compagno, prima quelle di un tipo diverso dal suo; un aiuto o una
 * leggendaria il posto del primo aiuto che il mazzo ha fra quelli che il rinforzo toglie agli
 * sfidanti (`DA_TOGLIERE`, dal più inutile al più utile per l'IA del livello 2). Se la regola
 * darebbe un mazzo che non va (sotto le 4 basi), la prima carta che si può togliere.
 */
function cartaCheEsce(r: Run, entra: string): string {
  const tipo = forma(r.compagno).tipo;
  const basi = r.mazzo.filter((id) => eBase(id) && id !== r.compagno).sort((a, b) => Number(forma(a).tipo === tipo) - Number(forma(b).tipo === tipo));
  const candidate = eBase(entra) ? [...basi, ...r.mazzo] : [...DA_TOGLIERE, ...r.mazzo];
  return candidate.find((id) => r.mazzo.includes(id) && problemaSostituzione(r.mazzo, r.compagno, entra, id) === null)!;
}

/**
 * Il giocatore automatico delle soglie del §9: scelte «semplici», cioè una regola fissa e
 * leggibile per ogni scelta, senza conti.
 * - La strada: va dal mercante se lo vede e ha le perle per la cosa più economica; se no prende la
 *   prima tappa da sinistra. Il miniboss è su ogni strada, quindi non lo sceglie né lo evita. Dal
 *   12/12/2026 le tappe sono sempre tre e ogni tappa di duello ha il suo sfidante
 *   (`sfidanteDellaTappa`): lui non guarda chi c'è, e la prima tappa di duello è il prossimo della
 *   fila, cioè quello che avrebbe incontrato prima. Nella riga di sosta, senza perle, entra dove
 *   capita per primo: mercante, sorpresa, duello o allenamento. Dal pomeriggio del 12/12/2026 in
 *   ogni riga dei duelli c'è un allenamento, mescolato: la «prima da sinistra» lo prende una
 *   volta su tre, quindi il semplice si allena ogni tanto e lotta il resto delle volte, senza
 *   una regola in più.
 * - L'allenamento: il primo esercizio, che è la stella al compagno finché ne può prendere.
 * - Le offerte: un ninnolo che serve (uno per tipo solo se nel mazzo c'è quel tipo), se no un
 *   potenziamento, se no la carta; fra due dello stesso genere il primo.
 * - Il mercante: compra con la stessa preferenza finché le perle bastano.
 * - Le sorprese: le accetta tutte.
 * - Una carta nuova entra al posto dell'aiuto più debole, o di una base se è una base
 *   (`cartaCheEsce`). Il Sonaglio cerca il compagno: la base cercata non la cambia mai.
 */
export const SEMPLICE: Giocatore = {
  nome: "semplice",
  tappa(r, tappe) {
    const p = prossimeTappe(r);
    const mercante = tappe.find((k) => tipoDellaTappa(r, p.riga, p.isola, k) === "mercante");
    return mercante !== undefined && r.perle >= perlePerComprare(r) ? mercante : tappe[0];
  },
  offerta(r, offerte) {
    const rango = (o: Offerta) => (o.o === "ninnolo" ? (serve(r, o.ninnolo) ? 0 : 3) : o.o === "potenziamento" ? 1 : o.o === "carta" ? 2 : 4);
    return offerte.reduce((k, o, i) => (rango(o) < rango(offerte[k]) ? i : k), 0);
  },
  merce(r, banco) {
    // Un ninnolo che non serve non si compra: dalle offerte si prende solo se non c'è altro.
    const rango = (o: Merce["offerta"]) => (o.o === "ninnolo" ? (serve(r, o.ninnolo) ? 0 : Infinity) : o.o === "potenziamento" ? 1 : 2);
    return banco.reduce((k, m, i) => (m.prezzo <= r.perle && rango(m.offerta) < Infinity && (k < 0 || rango(m.offerta) < rango(banco[k].offerta)) ? i : k), -1);
  },
  accetta: () => true,
  esercizio: () => 0,
  esce: cartaCheEsce,
};

/**
 * Quanto vale una cosa per il giocatore che sceglie bene, in punti: una tabella fissa, non un conto
 * sul duello. Sopra tutto i ninnoli che valgono per tutte le creature in ogni duello; il compagno
 * prima delle altre carte, perché non esce mai dal mazzo; delle carte, Tamburo ed Esca, i due rari
 * che valgono 6–7 punti di vittorie (misura del 06/12 in `avventura/avversari.ts`). Un ninnolo per
 * tipo vale 2 punti per creatura di quel tipo nel mazzo.
 */
export function valore(r: Run, o: Offerta | Merce["offerta"]): number {
  if (o.o === "perle") return 1;
  if (o.o === "ninnolo") {
    if (o.ninnolo.startsWith("tipo-")) return 2 * creatureDelTipo(r, o.ninnolo.slice("tipo-".length));
    const fissi: Record<string, number> = { stendardo: 12, scorza: 11, corteccia: 9, alba: 8, "cuore-compagno": 8, "artiglio-compagno": 8, sonaglio: 4, sandali: 3 };
    return fissi[o.ninnolo] ?? 5;
  }
  if (o.o === "potenziamento") return o.carta === r.compagno ? 7 : eBase(o.carta) || ["tamburo", "esca", "zaino"].includes(o.carta) ? 5 : 3;
  if (r.mazzo.includes(o.carta)) return 0;
  if (["tamburo", "esca"].includes(o.carta)) return 10;
  if (["zaino", "sabbia", "nebbia", "vento-nuovo"].includes(o.carta)) return 6;
  return carta(o.carta).genere === "creatura" && !eBase(o.carta) ? 6 : 1;
}

/**
 * Il giocatore che sceglie bene: gli stessi duelli al livello 2, ma le scelte pesate (`valore`).
 * - La strada: il mercante se ha le perle per qualcosa, poi la sorpresa, poi il duello: un duello in
 *   meno è un rischio in meno, ma anche un'offerta in meno. Preferire il duello alla sorpresa dà lo
 *   stesso (brief §16, passo B): fra un duello e l'altro le due regole si equivalgono.
 *   L'allenamento lo sceglie al posto del duello solo sulla prima isola, dove il mazzo è ancora
 *   quello modesto e un duello normale è il più rischioso della run; dalla seconda lotta, perché
 *   un duello vinto dà di più (perle, offerta, stelle dei KO).
 * - L'allenamento: l'esercizio che vale di più (la stella al compagno 8, a un'altra creatura 4, un
 *   potenziamento quanto nelle offerte).
 * - Le offerte e il mercante: la cosa che vale di più (dal mercante, finché le perle bastano, solo
 *   quello che vale almeno 3: niente carte comuni che non servono).
 * - Le sorprese: il patto se il ninnolo vale almeno 8, il baratto se quello che prendi vale più di
 *   quello che lasci, l'azzardo mai (40 perle non valgono un duello più duro). Il baratto lo
 *   accettava sempre, perché cedeva un comune per un raro; dalla revisione del passo B (M1) si
 *   cede un ninnolo qualunque, anche un raro che vale più di quello che arriva.
 * - Le carte nuove escono come per il semplice.
 */
export const BRAVO: Giocatore = {
  nome: "che sceglie bene",
  tappa(r, tappe) {
    const p = prossimeTappe(r);
    const tipo = (k: number) => tipoDellaTappa(r, p.riga, p.isola, k);
    const allenamento = p.isola === 0 ? 1.5 : 2.5;
    const ordine = (k: number) => (tipo(k) === "mercante" ? (r.perle >= perlePerComprare(r) ? 0 : 3) : tipo(k) === "sorpresa" ? 1 : tipo(k) === "allenamento" ? allenamento : 2);
    return tappe.reduce((m, k) => (ordine(k) < ordine(m) ? k : m), tappe[0]);
  },
  offerta(r, offerte) {
    return offerte.reduce((k, o, i) => (valore(r, o) > valore(r, offerte[k]) ? i : k), 0);
  },
  merce(r, banco) {
    return banco.reduce((k, m, i) => (m.prezzo <= r.perle && valore(r, m.offerta) >= 3 && (k < 0 || valore(r, m.offerta) > valore(r, banco[k].offerta)) ? i : k), -1);
  },
  accetta(r, so) {
    if (so.s === "patto") return valore(r, { o: "ninnolo", ninnolo: so.ninnolo }) >= 8;
    return so.s === "baratto" && valore(r, { o: "ninnolo", ninnolo: so.prendi }) > valore(r, { o: "ninnolo", ninnolo: so.lasci });
  },
  esercizio(r, esercizi) {
    const vale = (e: Esercizio) => (e.e === "stella" ? (e.carta === r.compagno ? 8 : 4) : e.e === "potenziamento" ? valore(r, { o: "potenziamento", carta: e.carta }) : 1);
    return esercizi.reduce((k, e, i) => (vale(e) > vale(esercizi[k]) ? i : k), 0);
  },
  esce: cartaCheEsce,
};

/** Chi vuole vedere la run mentre si gioca: ogni duello finito (pareggi compresi) e ogni passo. */
export interface Osservatore {
  /** Un duello finito, prima che la run lo chiuda: `r` è la run in quel duello, `ms` quanto è durato. */
  duello?(r: Run, s: StatoDuello, ms: number): void;
  /** La run dopo ogni mossa, prima della mossa dopo: per controllare che resti valida. */
  passo?(r: Run): void;
}

/**
 * Una run intera, dalla scelta del compagno alla fine, giocata da `g` alla Quota `quota`; i duelli
 * li gioca l'IA del livello 2 contro lo sfidante al suo livello e col suo piano, come
 * nell'avventura, a ogni Quota. Lancia se un duello non finisce in 400 azioni o la run in 500
 * mosse: sarebbe un errore del gioco, e una misura che lo nasconde misura un'altra cosa.
 */
export function giocaRun(g: Giocatore, album: readonly string[], compagno: string, seme: number, o: Osservatore = {}, quota = 0): Run {
  let r = nuovaRun(album, compagno, seme, quota);
  for (let passi = 0; passi < 500 && r.fase.f !== "fine"; passi++) {
    o.passo?.(r);
    const f = r.fase;
    if (f.f === "mappa") r = scegliTappa(r, g.tappa(r, prossimeTappe(r).tappe));
    else if (f.f === "duello") {
      const t0 = performance.now();
      const s = giocaDuello(f.stato, f.sfidante, 2);
      if (s.fase !== "fine") throw new Error(`Un duello della run ${seme} non finisce: ${f.sfidante.id}.`);
      o.duello?.(r, s, performance.now() - t0);
      r = chiudiDuello(aggiornaDuello(r, s));
    } else if (f.f === "offerte") {
      const k = g.offerta(r, f.offerte);
      const scelta = f.offerte[k];
      r = scegliOfferta(r, k, scelta.o === "carta" ? g.esce(r, scelta.carta) : undefined);
    } else if (f.f === "mercante") {
      const k = g.merce(r, f.banco);
      const merce = f.banco[k]?.offerta;
      r = k < 0 ? esciDalMercante(r) : compra(r, k, merce.o === "carta" ? g.esce(r, merce.carta) : undefined);
    } else if (f.f === "allenamento") r = scegliEsercizio(r, g.esercizio(r, f.esercizi));
    else r = rispondiSorpresa(r, g.accetta(r, f.sorpresa));
  }
  o.passo?.(r);
  if (r.fase.f !== "fine") throw new Error(`La run ${seme} non finisce.`);
  return r;
}
