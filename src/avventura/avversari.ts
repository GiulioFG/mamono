import type { SerieBusta } from "../carte/buste.ts";
import { componi } from "../carte/mazzi.ts";
import type { Livello } from "../duello/ia.ts";
import type { Tipo } from "../motore/tipi.ts";

/**
 * Chi si sfida nell'avventura, con il mazzo, quanto è bravo e cosa lascia. Dove sta e cosa dice
 * vivono in `avventura/luoghi.ts`: qui solo quello che conta per il duello e per i progressi.
 *
 * Il mondo: l'Arcipelago, sei circoli (uno per tipo) più l'Osservatorio da cui si parte e il Faro
 * in cima, dove si va con tutti e sei i sigilli. In ogni circolo due membri e un maestro: il
 * maestro accetta la sfida solo dopo che hai battuto i suoi due membri, e se lo batti ti dà il
 * sigillo del circolo. Al Faro tre guardiani in fila, e in cima Nico.
 *
 * KO per vincere (dal 06/12/2026, al posto dei premi): 2 coi membri, col duello di prova e col
 * primo Nico; 3 coi maestri; 4 coi guardiani e nella finale.
 *
 * I mazzi sono da 20 carte tutte diverse (`carte/mazzi.ts`): con sei creature per tipo un mazzo
 * di un tipo solo non ci arriva, quindi ogni sfidante ha il suo tipo e un secondo tipo, interi.
 * Membri e maestri si distinguono per il secondo tipo, per gli aiuti (i rari solo ai maestri),
 * per il livello e per i KO da fare.
 *
 * Le supreme delle iniziali (Fiammagno, Selvarbo, Marosone) le giocano solo i tre guardiani del
 * Faro, una copia ciascuno: lì le si vede in campo per la prima volta, e prima del Faro un
 * avversario con una carta da 130 PV avrebbe spostato l'equilibrio dei circoli.
 */

export interface Luogo {
  id: string;
  nome: string;
  /** Il tipo del circolo (l'Osservatorio e il Faro non ne hanno). */
  tipo: Tipo | null;
  descrizione: string;
}

export const LUOGHI: Luogo[] = [
  { id: "osservatorio", nome: "L'Osservatorio", tipo: null, descrizione: "Dove lavora la professoressa Iride. Qui si sceglie il primo mazzo e si sistemano le carte." },
  { id: "fucina", nome: "La Fucina", tipo: "brace", descrizione: "Il circolo della Brace: forge accese giorno e notte." },
  { id: "serra", nome: "La Serra", tipo: "germoglio", descrizione: "Il circolo del Germoglio, fra vasi, rampicanti e aria umida." },
  { id: "cava", nome: "La Cava", tipo: "pietra", descrizione: "Il circolo della Pietra, scavato nel fianco della collina." },
  { id: "torre", nome: "La Torre dei Venti", tipo: "tuono", descrizione: "Il circolo del Tuono, in cima a una torre di rame." },
  { id: "porto", nome: "Il Porto", tipo: "marea", descrizione: "Il circolo della Marea, sui pontili del porto vecchio." },
  { id: "biblioteca", nome: "La Biblioteca", tipo: "ombra", descrizione: "Il circolo dell'Ombra, fra scaffali altissimi e lampade basse." },
  { id: "faro", nome: "Il Faro", tipo: null, descrizione: "Si apre solo a chi porta tutti e sei i sigilli." },
];

export function luogo(id: string): Luogo {
  const l = LUOGHI.find((x) => x.id === id);
  if (!l) throw new Error(`Luogo sconosciuto: ${id}`);
  return l;
}

export interface Avversario {
  id: string;
  nome: string;
  /** Come si presenta: «Membro della Fucina», «Maestra della Serra»… */
  titolo: string;
  luogo: string;
  livello: Livello;
  /** Quanti KO servono, a te e a lui, per vincere. */
  ko: number;
  mazzo: string[];
  /** Le buste della prima vittoria. */
  buste: SerieBusta[];
  /** La busta di ogni vittoria dopo la prima (le rivincite si possono fare quante si vuole). */
  rivincita: SerieBusta;
  sigillo?: Tipo;
  /** Da battere prima (almeno una volta). */
  richiede?: string[];
  /** Quanti sigilli servono per sfidarlo. */
  sigilli?: number;
}

const A = (
  id: string,
  nome: string,
  titolo: string,
  luogoId: string,
  livello: Livello,
  ko: number,
  mazzo: string[],
  buste: SerieBusta[],
  extra: Partial<Avversario> = {},
): Avversario => ({ id, nome, titolo, luogo: luogoId, livello, ko, mazzo, buste, rivincita: buste[0], ...extra });

/**
 * Le creature di un tipo, senza le supreme delle iniziali (quelle le giocano solo i guardiani).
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
/**
 * Gli aiuti di Teo, il duello di prova: quelli dei membri senza l'Acqua di fonte (che rimette in
 * piedi una creatura quasi KO) e con Vento nuovo, che lui usa di rado. Misurato il 06/12/2026 con
 * gli aiuti dei membri: i mazzi iniziali lo battevano il 66% delle volte, troppo poco per una prova.
 */
const AIUTI_TEO = ["taccuino", "borraccia", "erbe", "fischietto", "bussola", "rete", "ricordo", "vento-nuovo"];
/** I cinque aiuti di ogni maestro; gli altri tre li sceglie lui, ed è lì che stanno i rari. */
const AIUTI_MAESTRO = ["taccuino", "borraccia", "fischietto", "bussola", "rete"];

/** Un mazzo da due tipi interi più gli aiuti indicati (8): 20 carte, controllate da `componi`. */
function dueTipi(principale: Tipo, secondo: Tipo, aiuti: string[], ...altre: string[]): string[] {
  return componi([...altre, ...TIPO[principale], ...TIPO[secondo], ...aiuti]);
}

export const AVVERSARI: Avversario[] = [
  // ── Osservatorio ──
  A("teo", "Teo", "Assistente della professoressa", "osservatorio", 1, 2,
    dueTipi("germoglio", "marea", AIUTI_TEO),
    ["sorgente"]),
  A("nico", "Nico", "Il tuo rivale", "osservatorio", 2, 2,
    dueTipi("tuono", "ombra", AIUTI_MEMBRO),
    ["sorgente", "abisso"], { rivincita: "abisso" }),

  // ── Fucina (brace) ──
  A("rocco", "Rocco", "Membro della Fucina", "fucina", 1, 2, dueTipi("brace", "germoglio", AIUTI_MEMBRO), ["sorgente"]),
  A("lia", "Lia", "Membro della Fucina", "fucina", 1, 2, dueTipi("brace", "pietra", AIUTI_MEMBRO), ["sorgente"]),
  A("brunilde", "Brunilde", "Maestra della Fucina", "fucina", 2, 3,
    dueTipi("brace", "marea", [...AIUTI_MAESTRO, "erbe", "esca", "vento-nuovo"]),
    ["sorgente", "abisso"], { sigillo: "brace", richiede: ["rocco", "lia"], rivincita: "abisso" }),

  // ── Serra (germoglio) ──
  A("gemma", "Gemma", "Membro della Serra", "serra", 1, 2, dueTipi("germoglio", "marea", AIUTI_MEMBRO), ["sorgente"]),
  A("ugo", "Ugo", "Membro della Serra", "serra", 1, 2, dueTipi("germoglio", "tuono", AIUTI_MEMBRO), ["sorgente"]),
  A("silvano", "Silvano", "Maestro della Serra", "serra", 2, 3,
    dueTipi("germoglio", "ombra", [...AIUTI_MAESTRO, "erbe", "fonte", "ricordo"]),
    ["sorgente", "abisso"], { sigillo: "germoglio", richiede: ["gemma", "ugo"], rivincita: "abisso" }),

  // ── Cava (pietra) ──
  A("dante", "Dante", "Membro della Cava", "cava", 1, 2, dueTipi("pietra", "tuono", AIUTI_MEMBRO), ["sorgente"]),
  A("olga", "Olga", "Membro della Cava", "cava", 1, 2, dueTipi("pietra", "ombra", AIUTI_MEMBRO), ["sorgente"]),
  A("ardesio", "Ardesio", "Maestro della Cava", "cava", 2, 3,
    dueTipi("pietra", "brace", [...AIUTI_MAESTRO, "fonte", "ricordo", "sabbia"]),
    ["sorgente", "abisso"], { sigillo: "pietra", richiede: ["dante", "olga"], rivincita: "abisso" }),

  // ── Torre dei Venti (tuono) ──
  A("zeno", "Zeno", "Membro della Torre", "torre", 1, 2, dueTipi("tuono", "ombra", AIUTI_MEMBRO), ["sorgente"]),
  A("vera", "Vera", "Membro della Torre", "torre", 1, 2, dueTipi("tuono", "marea", AIUTI_MEMBRO), ["sorgente"]),
  A("folco", "Folco", "Maestro della Torre", "torre", 2, 3,
    dueTipi("tuono", "germoglio", [...AIUTI_MAESTRO, "erbe", "esca", "sabbia"]),
    ["sorgente", "abisso"], { sigillo: "tuono", richiede: ["zeno", "vera"], rivincita: "abisso" }),

  // ── Porto (marea) ──
  A("nadia", "Nadia", "Membro del Porto", "porto", 1, 2, dueTipi("marea", "germoglio", AIUTI_MEMBRO), ["sorgente"]),
  A("remo", "Remo", "Membro del Porto", "porto", 1, 2, dueTipi("marea", "ombra", AIUTI_MEMBRO), ["sorgente"]),
  A("marina", "Marina", "Maestra del Porto", "porto", 2, 3,
    dueTipi("marea", "pietra", [...AIUTI_MAESTRO, "fonte", "ricordo", "vento-nuovo"]),
    ["sorgente", "abisso"], { sigillo: "marea", richiede: ["nadia", "remo"], rivincita: "abisso" }),

  // ── Biblioteca (ombra) ──
  A("ettore", "Ettore", "Membro della Biblioteca", "biblioteca", 1, 2, dueTipi("ombra", "brace", AIUTI_MEMBRO), ["sorgente"]),
  A("nives", "Nives", "Membro della Biblioteca", "biblioteca", 1, 2, dueTipi("ombra", "germoglio", AIUTI_MEMBRO), ["sorgente"]),
  A("corvina", "Corvina", "Maestra della Biblioteca", "biblioteca", 2, 3,
    dueTipi("ombra", "tuono", [...AIUTI_MAESTRO, "erbe", "sabbia", "esca"]),
    ["sorgente", "abisso"], { sigillo: "ombra", richiede: ["ettore", "nives"], rivincita: "abisso" }),

  // ── Faro: ogni guardiano gioca la suprema di una iniziale ──
  A("aurelio", "Aurelio", "Primo guardiano del Faro", "faro", 3, 4,
    componi(["marosone", ...TIPO.marea, ...TIPO.tuono, "taccuino", "borraccia", "fischietto", "bussola", "rete", "vento-nuovo", "esca"]),
    ["corona"], { sigilli: 6 }),
  A("selene", "Selene", "Seconda guardiana del Faro", "faro", 3, 4,
    componi(["selvarbo", ...TIPO.germoglio, ...TIPO.ombra, "taccuino", "borraccia", "erbe", "bussola", "fonte", "sabbia", "ricordo"]),
    ["corona"], { sigilli: 6, richiede: ["aurelio"] }),
  A("gaspare", "Gaspare", "Terzo guardiano del Faro", "faro", 3, 4,
    componi(["fiammagno", ...TIPO.brace, ...TIPO.pietra, "taccuino", "borraccia", "fischietto", "rete", "esca", "sabbia", "vento-nuovo"]),
    ["corona"], { sigilli: 6, richiede: ["selene"] }),
  A("nico-faro", "Nico", "In cima al Faro", "faro", 3, 4,
    componi(["tempestra", "vorago", ...TIPO.tuono, ...TIPO.ombra, "taccuino", "fischietto", "fonte", "vento-nuovo", "esca", "sabbia"]),
    ["corona", "corona"], { sigilli: 6, richiede: ["gaspare"], rivincita: "corona" }),
];

export function avversario(id: string): Avversario {
  const a = AVVERSARI.find((x) => x.id === id);
  if (!a) throw new Error(`Avversario sconosciuto: ${id}`);
  return a;
}

/** I maestri, uno per tipo, nell'ordine del ciclo dei tipi. */
export const MAESTRI = AVVERSARI.filter((a) => a.sigillo);
export const SIGILLI_PER_IL_FARO = 6;
