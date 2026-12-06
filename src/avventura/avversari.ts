import type { SerieBusta } from "../carte/buste.ts";
import { componi } from "../carte/mazzi.ts";
import type { Livello } from "../duello/ia.ts";
import { TIPI, type Tipo } from "../motore/tipi.ts";
import { REGIONI, regione, sigilliDelCampione, type Regione } from "./regioni.ts";

/**
 * Chi si sfida nell'avventura, con il mazzo, quanto è bravo e cosa lascia: tutto quello che conta
 * per il duello e per i progressi. Le regioni (nomi, palestre, campioni) sono in `regioni.ts`.
 *
 * L'arcipelago, dal 06/12/2026: tre regioni da due palestre (una per tipo) più un campione, e il
 * Faro, dove si va con tutti e sei i sigilli. In ogni palestra due membri e un maestro: il maestro
 * accetta la sfida solo dopo che hai battuto i suoi due membri, e se lo batti ti dà il sigillo
 * della palestra. Il campione di una regione si sfida con i due sigilli della regione; in cima al
 * Faro c'è Nico. Prima c'erano anche Teo (il duello di prova) e un primo Nico all'Osservatorio, da
 * dove partiva il tutorial: se ne sono andati con lui.
 *
 * Si vince allo stesso modo con tutti: tre carte premio a testa (`PREMI` in `duello/regole.ts`), una
 * per ogni creatura avversaria KO. Fino al 06/12/2026 i KO da fare cambiavano con l'avversario (2 coi
 * membri, 3 coi maestri, 4 coi campioni e con Nico): ora la difficoltà sta nei mazzi e nel livello.
 *
 * I mazzi sono da 20 carte tutte diverse (`carte/mazzi.ts`): con sei creature per tipo un mazzo
 * di un tipo solo non ci arriva, quindi ogni sfidante ha il suo tipo e un secondo tipo, interi.
 * Membri e maestri si distinguono per il secondo tipo, per gli aiuti (i rari solo ai maestri) e
 * per il livello.
 *
 * Le supreme delle iniziali (Fiammagno, Selvarbo, Marosone) le giocano solo i tre campioni, una
 * copia ciascuno: lì le si vede in campo per la prima volta, e prima un avversario con una carta da
 * 130 PV avrebbe spostato l'equilibrio delle palestre. I mazzi dei campioni sono quelli dei
 * guardiani del Faro di prima, invariati: ognuno è andato nella regione della sua suprema.
 */

export interface Palestra {
  id: string;
  nome: string;
  tipo: Tipo;
  descrizione: string;
}

export const PALESTRE: Palestra[] = [
  { id: "fucina", nome: "La Fucina", tipo: "brace", descrizione: "La palestra della Brace: forge accese giorno e notte." },
  { id: "cava", nome: "La Cava", tipo: "pietra", descrizione: "La palestra della Pietra, scavata nel fianco della collina." },
  { id: "serra", nome: "La Serra", tipo: "germoglio", descrizione: "La palestra del Germoglio, fra vasi, rampicanti e aria umida." },
  { id: "torre", nome: "La Torre dei Venti", tipo: "tuono", descrizione: "La palestra del Tuono, in cima a una torre di rame." },
  { id: "porto", nome: "Il Porto", tipo: "marea", descrizione: "La palestra della Marea, sui pontili del porto vecchio." },
  { id: "biblioteca", nome: "La Biblioteca", tipo: "ombra", descrizione: "La palestra dell'Ombra, fra scaffali altissimi e lampade basse." },
];

export function palestra(id: string): Palestra {
  const l = PALESTRE.find((x) => x.id === id);
  if (!l) throw new Error(`Palestra sconosciuta: ${id}`);
  return l;
}

export interface Avversario {
  id: string;
  nome: string;
  /** Come si presenta: «Membro della Fucina», «Maestra della Serra», «Campione · Isole Ardenti»… */
  titolo: string;
  /** Dove sta: la palestra (fucina…), o la regione per i campioni (ardenti…); Nico sta nel «faro». */
  luogo: string;
  livello: Livello;
  mazzo: string[];
  /** Le buste della prima vittoria. */
  buste: SerieBusta[];
  /** La busta di ogni vittoria dopo la prima (le rivincite si possono fare quante si vuole). */
  rivincita: SerieBusta;
  sigillo?: Tipo;
  /** Da battere prima (almeno una volta). */
  richiede?: string[];
  /** I sigilli da avere per sfidarlo (i campioni quelli della regione, Nico tutti). */
  sigilli?: Tipo[];
}

const A = (
  id: string,
  nome: string,
  titolo: string,
  luogoId: string,
  livello: Livello,
  mazzo: string[],
  buste: SerieBusta[],
  extra: Partial<Avversario> = {},
): Avversario => ({ id, nome, titolo, luogo: luogoId, livello, mazzo, buste, rivincita: buste[0], ...extra });

/**
 * Le creature di un tipo, senza le supreme delle iniziali (quelle le giocano solo i campioni).
 * Sei per tipo, tre delle quali Base: due tipi interi fanno 12 creature e 6 Base.
 */
const TIPO: Record<Tipo, string[]> = {
  brace: ["favillo", "fiammardo", "tizzone", "tizzonante", "cenerino", "ceneraccio"],
  germoglio: ["muschietto", "muschione", "felcina", "frondosa", "ghiandino", "quercione"],
  pietra: ["grevo", "grevone", "basaltino", "basaltone", "ciottolo", "macigno"],
  tuono: ["scattino", "saettone", "volticchio", "anellampo", "nembino", "nembone"],
  marea: ["ondina", "ondalta", "corallina", "scogliera", "medusella", "medusalta"],
  ombra: ["fosco", "foscuro", "nebbiolo", "caligine", "penombra", "tenebrone"],
};

/** Gli aiuti dei membri: tutti i comuni e tutti i non comuni, niente rari. */
const AIUTI_MEMBRO = ["taccuino", "borraccia", "erbe", "fischietto", "bussola", "rete", "ricordo", "fonte"];
/** I cinque aiuti di ogni maestro; gli altri tre li sceglie lui, ed è lì che stanno i rari. */
const AIUTI_MAESTRO = ["taccuino", "borraccia", "fischietto", "bussola", "rete"];

/** Un mazzo da due tipi interi più gli aiuti indicati (8): 20 carte, controllate da `componi`. */
function dueTipi(principale: Tipo, secondo: Tipo, aiuti: string[], ...altre: string[]): string[] {
  return componi([...altre, ...TIPO[principale], ...TIPO[secondo], ...aiuti]);
}

/**
 * Un campione: livello 3, una busta Corona alla prima vittoria. Si sfida con i sigilli della
 * sua regione, e il titolo porta il nome della regione (che è provvisorio e sta in `regioni.ts`).
 */
function campione(id: string, nome: string, regioneId: string, mazzo: string[]): Avversario {
  const r = regione(regioneId);
  return A(id, nome, `Campione · ${r.nome}`, r.id, 3, mazzo, ["corona"], { sigilli: sigilliDelCampione(r) });
}

export const AVVERSARI: Avversario[] = [
  // ── Fucina (brace) ──
  A("rocco", "Rocco", "Membro della Fucina", "fucina", 1, dueTipi("brace", "germoglio", AIUTI_MEMBRO), ["sorgente"]),
  A("lia", "Lia", "Membro della Fucina", "fucina", 1, dueTipi("brace", "pietra", AIUTI_MEMBRO), ["sorgente"]),
  A("brunilde", "Brunilde", "Maestra della Fucina", "fucina", 2,
    dueTipi("brace", "marea", [...AIUTI_MAESTRO, "erbe", "esca", "vento-nuovo"]),
    ["sorgente", "abisso"], { sigillo: "brace", richiede: ["rocco", "lia"], rivincita: "abisso" }),

  // ── Cava (pietra) ──
  A("dante", "Dante", "Membro della Cava", "cava", 1, dueTipi("pietra", "tuono", AIUTI_MEMBRO), ["sorgente"]),
  A("olga", "Olga", "Membro della Cava", "cava", 1, dueTipi("pietra", "ombra", AIUTI_MEMBRO), ["sorgente"]),
  A("ardesio", "Ardesio", "Maestro della Cava", "cava", 2,
    dueTipi("pietra", "brace", [...AIUTI_MAESTRO, "fonte", "ricordo", "sabbia"]),
    ["sorgente", "abisso"], { sigillo: "pietra", richiede: ["dante", "olga"], rivincita: "abisso" }),

  // ── Serra (germoglio) ──
  A("gemma", "Gemma", "Membro della Serra", "serra", 1, dueTipi("germoglio", "marea", AIUTI_MEMBRO), ["sorgente"]),
  A("ugo", "Ugo", "Membro della Serra", "serra", 1, dueTipi("germoglio", "tuono", AIUTI_MEMBRO), ["sorgente"]),
  A("silvano", "Silvano", "Maestro della Serra", "serra", 2,
    dueTipi("germoglio", "ombra", [...AIUTI_MAESTRO, "erbe", "fonte", "ricordo"]),
    ["sorgente", "abisso"], { sigillo: "germoglio", richiede: ["gemma", "ugo"], rivincita: "abisso" }),

  // ── Torre dei Venti (tuono) ──
  A("zeno", "Zeno", "Membro della Torre", "torre", 1, dueTipi("tuono", "ombra", AIUTI_MEMBRO), ["sorgente"]),
  A("vera", "Vera", "Membro della Torre", "torre", 1, dueTipi("tuono", "marea", AIUTI_MEMBRO), ["sorgente"]),
  A("folco", "Folco", "Maestro della Torre", "torre", 2,
    dueTipi("tuono", "germoglio", [...AIUTI_MAESTRO, "erbe", "esca", "sabbia"]),
    ["sorgente", "abisso"], { sigillo: "tuono", richiede: ["zeno", "vera"], rivincita: "abisso" }),

  // ── Porto (marea) ──
  A("nadia", "Nadia", "Membro del Porto", "porto", 1, dueTipi("marea", "germoglio", AIUTI_MEMBRO), ["sorgente"]),
  A("remo", "Remo", "Membro del Porto", "porto", 1, dueTipi("marea", "ombra", AIUTI_MEMBRO), ["sorgente"]),
  A("marina", "Marina", "Maestra del Porto", "porto", 2,
    dueTipi("marea", "pietra", [...AIUTI_MAESTRO, "fonte", "ricordo", "vento-nuovo"]),
    ["sorgente", "abisso"], { sigillo: "marea", richiede: ["nadia", "remo"], rivincita: "abisso" }),

  // ── Biblioteca (ombra) ──
  A("ettore", "Ettore", "Membro della Biblioteca", "biblioteca", 1, dueTipi("ombra", "brace", AIUTI_MEMBRO), ["sorgente"]),
  A("nives", "Nives", "Membro della Biblioteca", "biblioteca", 1, dueTipi("ombra", "germoglio", AIUTI_MEMBRO), ["sorgente"]),
  A("corvina", "Corvina", "Maestra della Biblioteca", "biblioteca", 2,
    dueTipi("ombra", "tuono", [...AIUTI_MAESTRO, "erbe", "sabbia", "esca"]),
    ["sorgente", "abisso"], { sigillo: "ombra", richiede: ["ettore", "nives"], rivincita: "abisso" }),

  // ── I campioni: ognuno gioca la suprema di una iniziale, nella regione dei suoi tipi ──
  campione("gaspare", "Gaspare", "ardenti",
    componi(["fiammagno", ...TIPO.brace, ...TIPO.pietra, "taccuino", "borraccia", "fischietto", "rete", "esca", "sabbia", "vento-nuovo"])),
  campione("selene", "Selene", "verdi",
    componi(["selvarbo", ...TIPO.germoglio, ...TIPO.ombra, "taccuino", "borraccia", "erbe", "bussola", "fonte", "sabbia", "ricordo"])),
  campione("aurelio", "Aurelio", "scure",
    componi(["marosone", ...TIPO.marea, ...TIPO.tuono, "taccuino", "borraccia", "fischietto", "bussola", "rete", "vento-nuovo", "esca"])),

  // ── In cima al Faro ──
  A("nico-faro", "Nico", "In cima al Faro", "faro", 3,
    componi(["tempestra", "vorago", ...TIPO.tuono, ...TIPO.ombra, "taccuino", "fischietto", "fonte", "vento-nuovo", "esca", "sabbia"]),
    ["corona", "corona"], { sigilli: [...TIPI], rivincita: "corona" }),
];

export function avversario(id: string): Avversario {
  const a = AVVERSARI.find((x) => x.id === id);
  if (!a) throw new Error(`Avversario sconosciuto: ${id}`);
  return a;
}

/** I maestri, uno per tipo, nell'ordine delle regioni. */
export const MAESTRI = AVVERSARI.filter((a) => a.sigillo);
export const SIGILLI_PER_IL_FARO = 6;
/** L'ultimo duello: batterlo la prima volta fa partire i titoli di coda. */
export const FINALE = "nico-faro";

/**
 * Un duello che conta: maestri, campioni e Nico. Sono più duri, quindi danno qualche Conchiglia
 * in più (`economia.ts`, `sfide.ts`) e hanno la musica del maestro.
 */
export function importante(a: Avversario): boolean {
  return !!a.sigillo || a.livello === 3;
}

/** Gli sfidanti di una palestra, nell'ordine in cui si affrontano (membri, poi il maestro). */
export function sfidantiDi(palestraId: string): Avversario[] {
  return AVVERSARI.filter((a) => a.luogo === palestraId);
}

/** Tutti quelli che si sfidano in una regione: le sue palestre e poi il campione. */
export function sfidantiDellaRegione(r: Regione): Avversario[] {
  return [...r.palestre.flatMap(sfidantiDi), avversario(r.campione)];
}

/** Le tre regioni con le palestre (cioè senza il Faro): quelle del giro dell'arcipelago. */
export const REGIONI_CON_PALESTRE = REGIONI.filter((r) => r.palestre.length);
