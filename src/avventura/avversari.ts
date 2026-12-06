import type { SerieBusta } from "../carte/buste.ts";
import { componi } from "../carte/mazzi.ts";
import type { Via } from "../carte/modello.ts";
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
 * I mazzi, dal 06/12/2026 (brief delle vie, §11): 20 carte tutte diverse con 7–9 creature, di cui
 * almeno 6 basi (`carte/mazzi.ts`). Con 3 basi per tipo, membri e maestri giocano TRE tipi interi
 * (9 basi e 11 aiuti): il tipo della palestra, un secondo tipo e un terzo. I campioni giocano due
 * tipi e la loro leggendaria (7 creature), Nico due tipi e due leggendarie. Membri e maestri si
 * distinguono per i tipi, per gli aiuti (i rari solo ai maestri) e per il livello.
 *
 * QUESTI MAZZI SONO PROVVISORI: li ho rifatti nel passo A del brief solo perché fossero validi con
 * le regole nuove e tenessero verdi le misure delle palestre (`test/avventura.test.ts`). La
 * taratura vera, con l'intelligenza che sceglie la via, è del passo B.
 *
 * Ogni sfidante ha un PIANO: la via che preferisce quando evolve (`ia.ts` le dà un piccolo
 * vantaggio). Due palestre per via, così le palestre si riconoscono anche dal modo di giocare:
 * Fucina e Torre Aggro, Cava e Serra Control, Porto e Biblioteca Utility. I membri hanno il piano
 * della loro palestra.
 *
 * Le supreme di prima (Fiammagno, Selvarbo, Marosone) erano la firma dei campioni; adesso sono
 * forme che chiunque raggiunge evolvendo la base. La firma di un campione è la sua leggendaria e il
 * suo piano (brief delle vie, §9).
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
  /** La via che preferisce quando evolve (brief delle vie, §11). */
  piano: Via;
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
  piano: Via,
  mazzo: string[],
  buste: SerieBusta[],
  extra: Partial<Avversario> = {},
): Avversario => ({ id, nome, titolo, luogo: luogoId, livello, piano, mazzo, buste, rivincita: buste[0], ...extra });

/**
 * Le basi di un tipo: tre per tipo. Le evolute non sono più carte (sono forme, `carte/forme.ts`),
 * quindi un tipo intero sono tre carte e un mazzo ne vuole almeno due tipi.
 */
const TIPO: Record<Tipo, string[]> = {
  brace: ["favillo", "tizzone", "cenerino"],
  germoglio: ["muschietto", "felcina", "ghiandino"],
  pietra: ["grevo", "basaltino", "ciottolo"],
  tuono: ["scattino", "volticchio", "nembino"],
  marea: ["ondina", "corallina", "medusella"],
  ombra: ["fosco", "nebbiolo", "penombra"],
};

/**
 * Gli aiuti dei membri: 11 dei 14 comuni e non comuni, niente rari. Restano fuori le tre cure
 * (Borraccia, Erbe, Fonte), e non per gusto: con le regole delle vie un membro vince quasi solo
 * quando a chi lo sfida finisce il mazzo (misurato nel passo A: 179 vittorie su 185 così), e ogni
 * cura allunga il duello verso quella fine. Con le cure i membri si battevano il 58% delle volte,
 * sotto la soglia di `test/avventura.test.ts`; senza, il 67%. Scudo e Ancora a un livello 1
 * servono poco: restano perché il mazzo arrivi a 20 senza rari.
 */
const AIUTI_MEMBRO = ["taccuino", "lente", "ancora", "bussola", "fischietto", "rete", "ricordo", "scudo", "amuleto", "fionda", "seme"];
/** Gli otto aiuti di ogni maestro; gli altri tre li sceglie lui, ed è lì che stanno i rari. */
const AIUTI_MAESTRO = ["taccuino", "borraccia", "lente", "ancora", "bussola", "fischietto", "rete", "scudo"];

/**
 * Un mazzo da tre tipi interi (9 basi) più gli aiuti indicati (11): 20 carte, controllate da
 * `componi`, che lancia un errore al caricamento se un mazzo scritto qui non è valido. L'ordine
 * dei tipi conta: è l'ordine delle carte prima di mescolare, quindi a parità di seme cambia il
 * duello. Le dodici terne dei membri sono tutte diverse (prima Olga e Nives avevano le stesse
 * carte); quelle di Olga, Gemma e Nadia sono state scelte nel passo A guardando le misure.
 */
function treTipi(principale: Tipo, secondo: Tipo, terzo: Tipo, aiuti: string[]): string[] {
  return componi([...TIPO[principale], ...TIPO[secondo], ...TIPO[terzo], ...aiuti]);
}

/**
 * Un campione: livello 3, una busta Corona alla prima vittoria. Si sfida con i sigilli della
 * sua regione, e il titolo porta il nome della regione (che è provvisorio e sta in `regioni.ts`).
 * Il mazzo: la sua leggendaria, i due tipi della regione interi (6 basi) e 13 aiuti.
 */
function campione(id: string, nome: string, regioneId: string, piano: Via, leggendaria: string, aiuti: string[]): Avversario {
  const r = regione(regioneId);
  const [t1, t2] = r.tipi;
  const mazzo = componi([leggendaria, ...TIPO[t1], ...TIPO[t2], ...aiuti]);
  return A(id, nome, `Campione · ${r.nome}`, r.id, 3, piano, mazzo, ["corona"], { sigilli: sigilliDelCampione(r) });
}

export const AVVERSARI: Avversario[] = [
  // ── Fucina (brace) ──
  A("rocco", "Rocco", "Membro della Fucina", "fucina", 1, "aggro", treTipi("brace", "germoglio", "ombra", AIUTI_MEMBRO), ["sorgente"]),
  A("lia", "Lia", "Membro della Fucina", "fucina", 1, "aggro", treTipi("brace", "pietra", "tuono", AIUTI_MEMBRO), ["sorgente"]),
  A("brunilde", "Brunilde", "Maestra della Fucina", "fucina", 2, "aggro",
    treTipi("brace", "marea", "pietra", [...AIUTI_MAESTRO, "tamburo", "esca", "vento-nuovo"]),
    ["sorgente", "abisso"], { sigillo: "brace", richiede: ["rocco", "lia"], rivincita: "abisso" }),

  // ── Cava (pietra) ──
  A("dante", "Dante", "Membro della Cava", "cava", 1, "control", treTipi("pietra", "tuono", "marea", AIUTI_MEMBRO), ["sorgente"]),
  A("olga", "Olga", "Membro della Cava", "cava", 1, "control", treTipi("pietra", "ombra", "tuono", AIUTI_MEMBRO), ["sorgente"]),
  A("ardesio", "Ardesio", "Maestro della Cava", "cava", 2, "control",
    treTipi("pietra", "brace", "ombra", [...AIUTI_MAESTRO, "fonte", "ricordo", "sabbia"]),
    ["sorgente", "abisso"], { sigillo: "pietra", richiede: ["dante", "olga"], rivincita: "abisso" }),

  // ── Serra (germoglio) ──
  A("gemma", "Gemma", "Membro della Serra", "serra", 1, "control", treTipi("germoglio", "pietra", "brace", AIUTI_MEMBRO), ["sorgente"]),
  A("ugo", "Ugo", "Membro della Serra", "serra", 1, "control", treTipi("germoglio", "tuono", "pietra", AIUTI_MEMBRO), ["sorgente"]),
  A("silvano", "Silvano", "Maestro della Serra", "serra", 2, "control",
    treTipi("germoglio", "ombra", "marea", [...AIUTI_MAESTRO, "erbe", "fonte", "ricordo"]),
    ["sorgente", "abisso"], { sigillo: "germoglio", richiede: ["gemma", "ugo"], rivincita: "abisso" }),

  // ── Torre dei Venti (tuono) ──
  A("zeno", "Zeno", "Membro della Torre", "torre", 1, "aggro", treTipi("tuono", "ombra", "brace", AIUTI_MEMBRO), ["sorgente"]),
  A("vera", "Vera", "Membro della Torre", "torre", 1, "aggro", treTipi("tuono", "marea", "germoglio", AIUTI_MEMBRO), ["sorgente"]),
  A("folco", "Folco", "Maestro della Torre", "torre", 2, "aggro",
    treTipi("tuono", "germoglio", "brace", [...AIUTI_MAESTRO, "tamburo", "esca", "sabbia"]),
    ["sorgente", "abisso"], { sigillo: "tuono", richiede: ["zeno", "vera"], rivincita: "abisso" }),

  // ── Porto (marea) ──
  A("nadia", "Nadia", "Membro del Porto", "porto", 1, "utility", treTipi("marea", "pietra", "ombra", AIUTI_MEMBRO), ["sorgente"]),
  A("remo", "Remo", "Membro del Porto", "porto", 1, "utility", treTipi("marea", "ombra", "tuono", AIUTI_MEMBRO), ["sorgente"]),
  A("marina", "Marina", "Maestra del Porto", "porto", 2, "utility",
    treTipi("marea", "pietra", "tuono", [...AIUTI_MAESTRO, "fonte", "ricordo", "vento-nuovo"]),
    ["sorgente", "abisso"], { sigillo: "marea", richiede: ["nadia", "remo"], rivincita: "abisso" }),

  // ── Biblioteca (ombra) ──
  A("ettore", "Ettore", "Membro della Biblioteca", "biblioteca", 1, "utility", treTipi("ombra", "brace", "marea", AIUTI_MEMBRO), ["sorgente"]),
  A("nives", "Nives", "Membro della Biblioteca", "biblioteca", 1, "utility", treTipi("ombra", "germoglio", "pietra", AIUTI_MEMBRO), ["sorgente"]),
  A("corvina", "Corvina", "Maestra della Biblioteca", "biblioteca", 2, "utility",
    treTipi("ombra", "tuono", "germoglio", [...AIUTI_MAESTRO, "nebbia", "sabbia", "esca"]),
    ["sorgente", "abisso"], { sigillo: "ombra", richiede: ["ettore", "nives"], rivincita: "abisso" }),

  // ── I campioni: ognuno con la leggendaria di uno dei due tipi della sua regione ──
  campione("gaspare", "Gaspare", "ardenti", "aggro", "fornace",
    ["taccuino", "borraccia", "erbe", "lente", "bussola", "fischietto", "rete", "scudo", "fonte", "tamburo", "esca", "sabbia", "vento-nuovo"]),
  campione("selene", "Selene", "verdi", "control", "tempestra",
    ["taccuino", "borraccia", "erbe", "lente", "ancora", "bussola", "fischietto", "scudo", "seme", "fonte", "ricordo", "sabbia", "nebbia"]),
  campione("aurelio", "Aurelio", "scure", "utility", "vorago",
    ["taccuino", "borraccia", "lente", "amuleto", "bussola", "fischietto", "rete", "scudo", "fonte", "vento-nuovo", "esca", "zaino", "nebbia"]),

  // ── In cima al Faro: due leggendarie ──
  A("nico-faro", "Nico", "In cima al Faro", "faro", 3, "control",
    componi(["tempestra", "vorago", ...TIPO.tuono, ...TIPO.ombra,
      "taccuino", "borraccia", "lente", "bussola", "fischietto", "scudo", "fonte", "tamburo", "vento-nuovo", "esca", "sabbia", "zaino"]),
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
