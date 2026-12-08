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
 * almeno 6 basi (il minimo di `carte/mazzi.ts` è 4). Con 3 basi per tipo, membri e maestri giocano TRE tipi interi
 * (9 basi e 11 aiuti): il tipo della palestra, un secondo tipo e un terzo. I campioni giocano due
 * tipi e la loro leggendaria (7 creature), Nico due tipi e due leggendarie. Membri e maestri si
 * distinguono per i tipi, per gli aiuti (i rari solo ai maestri) e per il livello.
 *
 * Ogni sfidante ha un PIANO: la via che preferisce quando evolve (`ia.ts` dà il 15% in più alle
 * forme di quella via, `BONUS_PIANO`). Due palestre per via, così le palestre si riconoscono anche
 * dal modo di giocare: Fucina e Torre Aggro, Cava e Serra Control, Porto e Biblioteca Utility.
 * I membri e il maestro hanno il piano della loro palestra; Gaspare Aggro, Selene Control, Aurelio
 * Utility, Nico Control.
 *
 * I mazzi del passo B (brief delle vie, §16) sono quelli definitivi: i tipi li decide la palestra
 * (il suo tipo più due), gli aiuti li decide il piano (`AIUTI_MEMBRO`, `AIUTI_MAESTRO`, e quelli
 * scritti per ogni campione). Prima, nel passo A, erano provvisori: tutti con gli stessi aiuti e i
 * membri senza cure. Misurati coi mazzi iniziali (`test/avventura.test.ts`): i membri si battono
 * tre volte su quattro, i maestri e i campioni una volta su due. Che i campioni non siano più duri
 * dei maestri è un limite noto: il livello 3 gioca quasi come il 2 (vedi il brief, §16).
 *
 * Le supreme di prima (Fiammagno, Selvarbo, Marosone) erano la firma dei campioni; dal brief delle
 * vie sono forme che chiunque raggiunge evolvendo la base, e dalla fase 2 del gameplay nuovo Selvarbo
 * e Marosone non ci sono più (le loro linee sono una bestia e uno spirito). La firma di un campione è
 * la sua leggendaria e il suo piano (brief delle vie, §9).
 *
 * I ruoli (brief del gameplay nuovo, §4.2), dall'08/12/2026: ogni tipo ha una bestia, uno spirito e
 * un umanoide, quindi un mazzo fatto di tipi interi ha i tre ruoli in parti uguali (3 ciascuno per
 * membri e maestri, 2 per i campioni e Nico, più le leggendarie). Per questo i mazzi non si sono
 * rifatti: ognuno ha già più delle 4 basi che servono, e la curva (membri, maestri, campioni, Nico)
 * è quella che `test/avventura.test.ts` misura. `test/risveglio.test.ts` controlla basi e ruoli.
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
 * Gli aiuti dei membri, secondo il piano della loro palestra: 11 dei 14 comuni e non comuni, niente
 * rari. Ogni piano lascia fuori i tre aiuti che non gli servono:
 * - Aggro (Fucina, Torre) le tre cure: chi vuole chiudere presto non si ferma a curarsi, e ha la
 *   Rete e la Fionda per colpire di più e prima;
 * - Control (Cava, Serra) Rete, Fionda e Ricordo: tiene le cure, lo Scudo, l'Ancora e l'Amuleto,
 *   e vince durando;
 * - Utility (Porto, Biblioteca) Borraccia, Acqua di fonte e Scudo: cerca, scambia e rimescola, e
 *   delle cure tiene solo le Erbe, contro le condizioni.
 * Nel passo A i membri giocavano tutti senza cure, perché ogni cura allungava il duello fino al
 * mazzo vuoto; col Tramonto dall'8° giro (passo B) i duelli finiscono coi KO anche con le cure, e
 * le palestre Control possono curarsi come il loro piano chiede.
 */
const AIUTI_MEMBRO: Record<Via, string[]> = {
  aggro: ["taccuino", "lente", "ancora", "bussola", "fischietto", "rete", "ricordo", "scudo", "amuleto", "fionda", "seme"],
  control: ["taccuino", "erbe", "borraccia", "lente", "ancora", "bussola", "fischietto", "amuleto", "scudo", "seme", "fonte"],
  utility: ["taccuino", "erbe", "lente", "ancora", "bussola", "fischietto", "rete", "amuleto", "fionda", "ricordo", "seme"],
};

/**
 * Gli aiuti dei maestri: comuni, non comuni e rari, tutti scelti col piano. L'Aggro ha il
 * Tamburo, l'Esca e la Sabbia per vincere la corsa; il Control la Sabbia, lo Zaino e l'Esca per il
 * duello lungo (l'Esca è la chiave contro un muro, anche contro quello di un altro); l'Utility la
 * Nebbia, il Vento nuovo e l'Esca per disturbare, più il Tamburo al posto dell'Amuleto. Misurato
 * il 06/12/2026 mettendo un raro alla volta in un mazzo iniziale: Tamburo ed Esca valgono 6–7
 * punti di vittorie, gli altri quasi niente; senza il Tamburo i due maestri Utility si battevano
 * 6 volte su 10, contro le 5 degli altri maestri.
 */
const AIUTI_MAESTRO: Record<Via, string[]> = {
  aggro: ["taccuino", "borraccia", "lente", "bussola", "fischietto", "rete", "fionda", "seme", "tamburo", "esca", "sabbia"],
  control: ["borraccia", "erbe", "lente", "bussola", "scudo", "ancora", "fonte", "seme", "sabbia", "zaino", "esca"],
  utility: ["taccuino", "erbe", "lente", "bussola", "fischietto", "ricordo", "seme", "nebbia", "tamburo", "vento-nuovo", "esca"],
};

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
  // ── Fucina (brace): Aggro, il fuoco che chiude presto ──
  A("rocco", "Rocco", "Membro della Fucina", "fucina", 1, "aggro", treTipi("brace", "germoglio", "ombra", AIUTI_MEMBRO.aggro), ["sorgente"]),
  A("lia", "Lia", "Membro della Fucina", "fucina", 1, "aggro", treTipi("brace", "pietra", "tuono", AIUTI_MEMBRO.aggro), ["sorgente"]),
  A("brunilde", "Brunilde", "Maestra della Fucina", "fucina", 2, "aggro",
    treTipi("brace", "marea", "pietra", AIUTI_MAESTRO.aggro),
    ["sorgente", "abisso"], { sigillo: "brace", richiede: ["rocco", "lia"], rivincita: "abisso" }),

  // ── Cava (pietra): Control, la roccia che non si sposta ──
  A("dante", "Dante", "Membro della Cava", "cava", 1, "control", treTipi("pietra", "tuono", "marea", AIUTI_MEMBRO.control), ["sorgente"]),
  A("olga", "Olga", "Membro della Cava", "cava", 1, "control", treTipi("pietra", "ombra", "tuono", AIUTI_MEMBRO.control), ["sorgente"]),
  A("ardesio", "Ardesio", "Maestro della Cava", "cava", 2, "control",
    treTipi("pietra", "brace", "ombra", AIUTI_MAESTRO.control),
    ["sorgente", "abisso"], { sigillo: "pietra", richiede: ["dante", "olga"], rivincita: "abisso" }),

  // ── Serra (germoglio): Control, radici che non mollano ──
  A("gemma", "Gemma", "Membro della Serra", "serra", 1, "control", treTipi("germoglio", "pietra", "brace", AIUTI_MEMBRO.control), ["sorgente"]),
  A("ugo", "Ugo", "Membro della Serra", "serra", 1, "control", treTipi("germoglio", "tuono", "pietra", AIUTI_MEMBRO.control), ["sorgente"]),
  A("silvano", "Silvano", "Maestro della Serra", "serra", 2, "control",
    treTipi("germoglio", "ombra", "marea", AIUTI_MAESTRO.control),
    ["sorgente", "abisso"], { sigillo: "germoglio", richiede: ["gemma", "ugo"], rivincita: "abisso" }),

  // ── Torre dei Venti (tuono): Aggro, il fulmine che arriva per primo ──
  A("zeno", "Zeno", "Membro della Torre", "torre", 1, "aggro", treTipi("tuono", "ombra", "brace", AIUTI_MEMBRO.aggro), ["sorgente"]),
  A("vera", "Vera", "Membro della Torre", "torre", 1, "aggro", treTipi("tuono", "marea", "germoglio", AIUTI_MEMBRO.aggro), ["sorgente"]),
  A("folco", "Folco", "Maestro della Torre", "torre", 2, "aggro",
    treTipi("tuono", "germoglio", "brace", AIUTI_MAESTRO.aggro),
    ["sorgente", "abisso"], { sigillo: "tuono", richiede: ["zeno", "vera"], rivincita: "abisso" }),

  // ── Porto (marea): Utility, le correnti che spostano tutto ──
  A("nadia", "Nadia", "Membro del Porto", "porto", 1, "utility", treTipi("marea", "pietra", "ombra", AIUTI_MEMBRO.utility), ["sorgente"]),
  A("remo", "Remo", "Membro del Porto", "porto", 1, "utility", treTipi("marea", "ombra", "tuono", AIUTI_MEMBRO.utility), ["sorgente"]),
  A("marina", "Marina", "Maestra del Porto", "porto", 2, "utility",
    treTipi("marea", "pietra", "tuono", AIUTI_MAESTRO.utility),
    ["sorgente", "abisso"], { sigillo: "marea", richiede: ["nadia", "remo"], rivincita: "abisso" }),

  // ── Biblioteca (ombra): Utility, chi sa dove guardare ──
  A("ettore", "Ettore", "Membro della Biblioteca", "biblioteca", 1, "utility", treTipi("ombra", "brace", "marea", AIUTI_MEMBRO.utility), ["sorgente"]),
  A("nives", "Nives", "Membro della Biblioteca", "biblioteca", 1, "utility", treTipi("ombra", "germoglio", "pietra", AIUTI_MEMBRO.utility), ["sorgente"]),
  A("corvina", "Corvina", "Maestra della Biblioteca", "biblioteca", 2, "utility",
    treTipi("ombra", "tuono", "germoglio", AIUTI_MAESTRO.utility),
    ["sorgente", "abisso"], { sigillo: "ombra", richiede: ["ettore", "nives"], rivincita: "abisso" }),

  // ── I campioni: ognuno con la leggendaria di uno dei due tipi della sua regione e gli aiuti del
  // suo piano, rari compresi. Tutti hanno Tamburo ed Esca, i due rari che pesano davvero: Selene
  // senza (con Amuleto e Zaino) era la più facile dei quattro, battuta 6 volte su 10 ──
  campione("gaspare", "Gaspare", "ardenti", "aggro", "fornace",
    ["taccuino", "borraccia", "lente", "bussola", "fischietto", "rete", "fionda", "seme", "scudo", "tamburo", "esca", "sabbia", "zaino"]),
  campione("selene", "Selene", "verdi", "control", "tempestra",
    ["taccuino", "borraccia", "erbe", "lente", "ancora", "bussola", "fischietto", "scudo", "seme", "fonte", "sabbia", "tamburo", "esca"]),
  campione("aurelio", "Aurelio", "scure", "utility", "vorago",
    ["taccuino", "borraccia", "erbe", "lente", "bussola", "fischietto", "amuleto", "ricordo", "seme", "nebbia", "vento-nuovo", "esca", "tamburo"]),

  // ── In cima al Faro: due leggendarie, e un po' di tutto quello che ha visto per strada ──
  A("nico-faro", "Nico", "In cima al Faro", "faro", 3, "control",
    componi(["tempestra", "vorago", ...TIPO.tuono, ...TIPO.ombra,
      "taccuino", "borraccia", "lente", "bussola", "fischietto", "scudo", "seme", "fonte", "tamburo", "esca", "sabbia", "nebbia"]),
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
