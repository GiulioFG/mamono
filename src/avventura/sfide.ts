import { NOMI_VIA, VIE_IN_ORDINE } from "../carte/forme.ts";
import type { Via } from "../carte/modello.ts";
import type { StatoDuello } from "../duello/regole.ts";
import { intero, mescola, type ConSeme } from "../motore/casuale.ts";
import { AVVERSARI, avversario, importante } from "./avversari.ts";
import type { Premio } from "./economia.ts";
import { battuto, dai, vieDelDuello, type Partita } from "./partita.ts";

/**
 * Le SFIDE DEL GIORNO: tre rivincite con una regola in più («vinci entro 8 dei tuoi turni»,
 * «senza perdere creature»…), che cambiano a mezzanotte. Si accettano dalla bacheca (la voce
 * «Sfide del giorno» di ogni regione), si giocano come un duello qualunque (premi normali compresi) e, se la regola è
 * rispettata, danno in più il premio della sfida. Ognuna si vince una volta sola al giorno.
 *
 * Perché solo sfidanti GIÀ BATTUTI: una sfida si accetta da qualunque posto, e se potesse essere
 * il maestro di una palestra si prenderebbe il sigillo dalla bacheca saltando la storia. E perché
 * gli sfidanti si FISSANO la prima volta che le sfide del giorno si guardano (`fissaGiorno`):
 * calcolati ogni volta, battere qualcuno di nuovo a metà giornata cambierebbe le sfide sotto il
 * naso di chi le stava facendo, e una già vinta potrebbe tornare da vincere.
 *
 * Le regole e i premi dipendono SOLO dalla data: due partite lo stesso giorno hanno le stesse
 * regole (si possono confrontare), cambiano solo gli sfidanti, che devono essere tuoi.
 *
 * Puro come il resto dell'avventura: la data arriva da fuori (`oggi()` la legge dall'orologio).
 */

export const SFIDE_AL_GIORNO = 3;

export type Regola =
  | { r: "vinci" }
  /** Contano i TUOI turni, non quelli di tutti e due (vedi `tuoiTurni`). */
  | { r: "turni"; max: number }
  /** Nessuna tua creatura va KO. */
  | { r: "senza-perdite" }
  /** Nessuna tua creatura arriva alla fase 2: né per gradi né col salto. Le fasi 1 sì. */
  | { r: "fase-1" }
  /**
   * Evolvi solo nella via `via`, e almeno una volta: un duello senza evoluzioni non conta, se no
   * la regola sarebbe un «vinci» e basta per chi gioca con le basi. La via la sceglie il seme del
   * giorno (una variante per via in `REGOLE`), quindi è la stessa per tutti.
   */
  | { r: "una-via"; via: Via }
  | { r: "senza-aiuti" }
  /**
   * La regola di prima del 07/12/2026: nessuna tua creatura si evolve. Le vie l'hanno sostituita
   * (`fase-1`, `una-via`) e non esce più. Non arriva nemmeno da un duello aperto prima
   * dell'aggiornamento: le sfide non si salvano (si ricalcolano dalla data) e quella accettata vive
   * solo in memoria, che l'aggiornamento svuota ricaricando la pagina. Il ramo resta per prudenza,
   * e si valuta come prima.
   */
  | { r: "senza-evoluzioni" };

export interface Sfida {
  /** `giorno/posto`: unico nel giorno, è quello che finisce in `p.sfide.vinte`. */
  id: string;
  giorno: string;
  avversario: string;
  regola: Regola;
  premio: Premio;
}

/**
 * Le regole possibili e quanto valgono. Misurato il 05/12/2026 con l'avversario automatico più
 * bravo e i mazzi iniziali contro i primi dodici sfidanti (165 vittorie): vince in 8 dei suoi
 * turni la metà delle volte (6 un quarto delle volte, 12 tre quarti), senza perdere creature 6
 * volte su 10. Senza aiuti lo fa 1 volta su 10, ma solo perché l'avversario automatico gioca ogni
 * aiuto che ha: una persona sceglie di non farlo. I premi seguono la fatica.
 *
 * Rimisurato il 06/12/2026 con le carte premio (3 a testa con tutti, prima 2 KO coi membri e 3 coi
 * maestri), stesso avversario automatico, 540 duelli sui primi dodici sfidanti: delle 379 vittorie
 * il 62% arriva entro 8 turni (prima 87%), il 23% entro 6 (53%), il 99% entro 10 (97%), e il 25%
 * senza perdere creature (41%). I premi in Conchiglie non sono cambiati.
 *
 * Le regole sulle vie (07/12/2026, fase 2 del brief delle vie) prendono il posto di «senza
 * evoluzioni». Misurate allo stesso modo (livello 3 coi mazzi iniziali contro i primi dodici
 * sfidanti, 540 duelli, due gruppi di semi): delle vittorie solo il 5% arriva senza nessuna fase 2,
 * e l'1–4% evolve in una via sola. Ma l'avversario automatico non punta alla regola, e una persona
 * sì; quindi si è misurato anche chi ci punta:
 * - «solo nella via X»: l'IA a via fissa vince il 60–66% dei duelli, come quella libera (62–65%),
 *   e quasi sempre con almeno un'evoluzione. Per chi la cerca costa poco più di vincere: 40.
 * - «niente fase 2»: un giocatore che al posto della fase 2 sceglie la mossa migliore fra tutte le
 *   altre, fasi 1 comprese, vince il 29–32% dei duelli, circa la metà di chi gioca libero (62–67%).
 *   È la regola che costa di più a chi la rispetta apposta, come «entro 8 turni»: 70. (Chi non
 *   evolve mai vince il 3–4%.) Rimisurato nella revisione con questo giocatore più bravo: la prima
 *   misura, al posto della fase 2, rinunciava anche alle fasi 1, ma le vittorie sono le stesse
 *   (30–32% prima, 29–32% ora): giocare più fasi 1 (4,7 a duello invece di 4,4) non le alza.
 * Negli stessi duelli le regole di prima delle vie sono più dure di quando furono pagate: entro 8
 * turni il 22–23% delle vittorie, entro 10 l'81–84%, senza perdite il 16–17%. I loro premi non sono
 * stati toccati (vedi il brief, §16).
 */
const REGOLE: Array<{ regola: Regola; conchiglie: number }> = [
  { regola: { r: "vinci" }, conchiglie: 30 },
  { regola: { r: "turni", max: 10 }, conchiglie: 50 },
  { regola: { r: "turni", max: 8 }, conchiglie: 70 },
  { regola: { r: "senza-perdite" }, conchiglie: 60 },
  { regola: { r: "fase-1" }, conchiglie: 70 },
  ...VIE_IN_ORDINE.map((via) => ({ regola: { r: "una-via", via } as Regola, conchiglie: 40 })),
  { regola: { r: "senza-aiuti" }, conchiglie: 50 },
];
/** In più per uno sfidante che conta (un maestro, un campione, Nico): sono duelli più duri. */
const EXTRA_IMPORTANTE = 20;
/** L'ultima sfida del giorno dà anche una busta: è il motivo per farle tutte e tre. */
const BUSTA_DELL_ULTIMA = "sorgente" as const;

/** La data di oggi sull'orologio di chi gioca (non in UTC: le sfide cambiano a mezzanotte SUA). */
export function oggi(adesso = new Date()): string {
  const due = (n: number) => String(n).padStart(2, "0");
  return `${adesso.getFullYear()}-${due(adesso.getMonth() + 1)}-${due(adesso.getDate())}`;
}

/** Un seme dalla data: stessa data, stesse sfide (FNV-1a, basta che sia stabile). */
function semeDelGiorno(giorno: string): ConSeme {
  let h = 0x811c9dc5;
  for (const c of giorno) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193);
  return { seme: h | 0 };
}

/** Chi può comparire nelle sfide: gli sfidanti già battuti, nell'ordine in cui si incontrano. */
export function candidati(p: Partita): string[] {
  return AVVERSARI.filter((a) => battuto(p, a.id)).map((a) => a.id);
}

/** Tre sfidanti per il giorno: diversi finché ce ne sono abbastanza, poi si ripetono. */
function scegliAvversari(p: Partita, giorno: string): string[] {
  const tutti = candidati(p);
  if (!tutti.length) return [];
  // Un seme diverso da quello delle regole: aggiungere uno sfidante non deve cambiare le regole.
  const s = semeDelGiorno(`${giorno}#sfidanti`);
  const mescolati = mescola(s, [...tutti]);
  return Array.from({ length: SFIDE_AL_GIORNO }, (_, i) => mescolati[i % mescolati.length]);
}

/**
 * Prepara la partita alle sfide di `giorno`: se il giorno è cambiato riparte da zero (niente
 * vinte) e fissa gli sfidanti; se è lo stesso giorno non cambia niente, tranne quando ieri non
 * avevi ancora battuto nessuno e adesso sì. Restituisce la stessa partita se non c'è niente da fare.
 */
export function fissaGiorno(p: Partita, giorno: string): Partita {
  if (p.sfide.giorno === giorno && p.sfide.avversari.length) return p;
  const avversari = scegliAvversari(p, giorno);
  if (p.sfide.giorno === giorno && !avversari.length) return p;
  const q = structuredClone(p);
  q.sfide = p.sfide.giorno === giorno ? { ...p.sfide, avversari } : { giorno, avversari, vinte: [] };
  return q;
}

/**
 * Le sfide di `giorno`. Con gli sfidanti fissati da `fissaGiorno` se è lo stesso giorno,
 * altrimenti calcolati adesso (così la funzione risponde anche senza aver salvato niente).
 * Vuoto se non hai ancora battuto nessuno.
 */
export function sfideDelGiorno(p: Partita, giorno: string): Sfida[] {
  // Un id che non esiste più (salvataggio vecchio non ancora ripulito) non deve far cadere la
  // schermata: si ricalcola come se il giorno non fosse fissato.
  const fissati = p.sfide.giorno === giorno ? p.sfide.avversari : [];
  const validi = fissati.length && fissati.every((id) => AVVERSARI.some((a) => a.id === id));
  const avversari = validi ? fissati : scegliAvversari(p, giorno);
  if (!avversari.length) return [];
  const s = semeDelGiorno(giorno);
  // Tre regole DIVERSE: una scelta per tipo di regola, poi a caso fra le sue varianti.
  const tipi = mescola(s, [...new Set(REGOLE.map((x) => x.regola.r))]).slice(0, SFIDE_AL_GIORNO);
  return tipi.map((r, i) => {
    const varianti = REGOLE.filter((x) => x.regola.r === r);
    const scelta = varianti[intero(s, varianti.length)];
    const a = avversario(avversari[i]);
    const extra = importante(a) ? EXTRA_IMPORTANTE : 0;
    const premio: Premio = { conchiglie: scelta.conchiglie + extra };
    if (i === SFIDE_AL_GIORNO - 1) premio.buste = [BUSTA_DELL_ULTIMA];
    return { id: `${giorno}/${i}`, giorno, avversario: a.id, regola: structuredClone(scelta.regola), premio };
  });
}

export function vinta(p: Partita, sfida: Sfida): boolean {
  return p.sfide.giorno === sfida.giorno && p.sfide.vinte.includes(sfida.id);
}

/** La regola in una frase, da leggere prima di accettare. */
export function testoRegola(r: Regola): string {
  switch (r.r) {
    case "vinci":
      return "Vinci il duello.";
    case "turni":
      return `Vinci entro ${r.max} dei tuoi turni.`;
    case "senza-perdite":
      return "Vinci senza che nessuna tua creatura vada KO.";
    case "fase-1":
      return "Vinci senza portare nessuna creatura alla fase 2.";
    case "una-via":
      return `Vinci evolvendo solo nella via ${NOMI_VIA[r.via]}, almeno una volta.`;
    case "senza-aiuti":
      return "Vinci senza giocare carte aiuto.";
    case "senza-evoluzioni":
      return "Vinci senza far evolvere nessuna creatura.";
    default:
      // Una regola che il gioco non conosce (non dovrebbe succedere): vale come «vinci», e lo dice.
      return "Vinci il duello.";
  }
}

/** Quanti turni ha giocato il lato 0 fino alla fine (il turno 1 è di chi comincia). */
export function tuoiTurni(s: Pick<StatoDuello, "turno" | "primo">): number {
  return s.primo === 0 ? Math.ceil(s.turno / 2) : Math.floor(s.turno / 2);
}

/**
 * Com'è andata la sfida, dallo stato del duello FINITO. `perche` è una frase per
 * il riquadro dell'esito, sia che sia riuscita sia che no.
 */
export function valutaSfida(sfida: Sfida, finale: StatoDuello): { riuscita: boolean; perche: string } {
  if (finale.vincitore !== 0) return { riuscita: false, perche: "Per la sfida bisognava vincere." };
  const r = sfida.regola;
  switch (r.r) {
    case "vinci":
      return { riuscita: true, perche: "Hai vinto." };
    case "turni": {
      const n = tuoiTurni(finale);
      return n <= r.max
        ? { riuscita: true, perche: `Hai vinto in ${n} ${n === 1 ? "turno" : "turni"} (al massimo ${r.max}).` }
        : { riuscita: false, perche: `Hai vinto, ma in ${n} turni: ne erano concessi ${r.max}.` };
    }
    case "senza-perdite": {
      const ko = finale.registro.filter((v) => v.v === "ko" && v.lato === 0).length;
      return ko === 0
        ? { riuscita: true, perche: "Nessuna tua creatura è andata KO." }
        : { riuscita: false, perche: `Hai vinto, ma ${ko === 1 ? "una tua creatura è andata KO" : `${ko} tue creature sono andate KO`}.` };
    }
    case "fase-1": {
      const n = vieDelDuello(finale.registro, 0).fasi2;
      // Si contano le VOLTE, non le creature: dopo una Regressione la stessa creatura può tornare
      // alla fase 2, e sarebbero due «creature».
      return n === 0
        ? { riuscita: true, perche: "Nessuna tua creatura è arrivata alla fase 2." }
        : { riuscita: false, perche: `Hai vinto, ma sei arrivato ${n === 1 ? "" : `${n} volte `}alla fase 2.` };
    }
    case "una-via": {
      const vie = vieDelDuello(finale.registro, 0);
      const ev = vie.evoluzioni;
      const altre = VIE_IN_ORDINE.filter((v) => v !== r.via && ev[v] > 0);
      const nome = NOMI_VIA[r.via];
      const quali = altre.map((v) => NOMI_VIA[v]).join(" e nella via ");
      // «Anche» solo se la via giusta c'è stata: se no hai evoluto altrove INVECE che lì.
      if (altre.length && ev[r.via]) return { riuscita: false, perche: `Hai vinto, ma hai evoluto anche nella via ${quali}.` };
      if (altre.length) return { riuscita: false, perche: `Hai vinto, ma hai evoluto nella via ${quali} invece che nella ${nome}.` };
      // Il Risveglio non ha una via (brief del gameplay nuovo, §4.4): non conta né contro né a
      // favore. Se è stata la sola crescita, «senza evolvere» suonerebbe falso a chi ha appena
      // risvegliato una creatura: la frase dice perché non basta.
      if (!ev[r.via] && vie.risvegli) return { riuscita: false, perche: `Hai vinto, ma il Risveglio non ha una via: serviva almeno un'evoluzione nella via ${nome}.` };
      if (!ev[r.via]) return { riuscita: false, perche: `Hai vinto, ma senza evolvere: serviva almeno un'evoluzione nella via ${nome}.` };
      return { riuscita: true, perche: `Hai evoluto solo nella via ${nome}.` };
    }
    case "senza-aiuti": {
      const aiuti = finale.registro.filter((v) => v.v === "aiuto" && v.lato === 0).length;
      return aiuti === 0
        ? { riuscita: true, perche: "Nessuna carta aiuto giocata." }
        : { riuscita: false, perche: `Hai vinto, ma hai giocato ${aiuti === 1 ? "un aiuto" : `${aiuti} aiuti`}.` };
    }
    case "senza-evoluzioni": {
      const n = finale.registro.filter((v) => v.v === "evolve" && v.lato === 0).length;
      return n === 0
        ? { riuscita: true, perche: "Nessuna tua creatura si è evoluta." }
        : { riuscita: false, perche: `Hai vinto, ma ${n === 1 ? "una tua creatura si è evoluta" : `${n} tue creature si sono evolute`}.` };
    }
    default:
      // Come in `testoRegola`: una regola sconosciuta vale «vinci», così il premio non si perde.
      return { riuscita: true, perche: "Hai vinto." };
  }
}

/**
 * Segna una sfida riuscita e dà il premio. Una volta sola: se è già vinta, o se le sfide salvate
 * sono di un altro giorno (accettata ieri, finita dopo mezzanotte con le sfide di oggi già
 * aperte altrove), `premio` è null e la partita resta com'è.
 */
export function vinciSfida(p0: Partita, sfida: Sfida): { partita: Partita; premio: Premio | null } {
  if (p0.sfide.giorno !== sfida.giorno || p0.sfide.vinte.includes(sfida.id)) return { partita: p0, premio: null };
  const p = dai(p0, sfida.premio);
  p.sfide.vinte.push(sfida.id);
  p.contatori.sfideVinte++;
  return { partita: p, premio: sfida.premio };
}
