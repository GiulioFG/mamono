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
 * Premi: 2 il primo duello di prova, 3 coi membri, 4 coi maestri, 5 coi guardiani, 6 la finale.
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
  premi: number;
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
  premi: number,
  mazzo: string[],
  buste: SerieBusta[],
  extra: Partial<Avversario> = {},
): Avversario => ({ id, nome, titolo, luogo: luogoId, livello, premi, mazzo, buste, rivincita: buste[0], ...extra });

const AIUTI_BASE: Array<[string, number]> = [
  ["borraccia", 2],
  ["taccuino", 2],
  ["erbe", 1],
];

export const AVVERSARI: Avversario[] = [
  // ── Osservatorio ──
  A("teo", "Teo", "Assistente della professoressa", "osservatorio", 1, 2,
    componi([["muschietto", 3], ["felcina", 3], ["ondina", 3], ["corallina", 3], ["borraccia", 2], ["taccuino", 2]], ["germoglio", "marea"]),
    ["sorgente"]),
  A("nico", "Nico", "Il tuo rivale", "osservatorio", 2, 3,
    componi([["scattino", 3], ["volticchio", 2], ["anellampo", 1], ["fosco", 3], ["nebbiolo", 2], ["caligine", 1], ["taccuino", 2], ["borraccia", 2], ["bussola", 1]], ["tuono", "ombra"]),
    ["sorgente", "abisso"], { rivincita: "abisso" }),

  // ── Fucina (brace) ──
  A("rocco", "Rocco", "Membro della Fucina", "fucina", 1, 3,
    componi([["favillo", 3], ["tizzone", 3], ["cenerino", 3], ["fiammardo", 2], ["tizzonante", 2], ["ceneraccio", 1], ...AIUTI_BASE], ["brace"]),
    ["sorgente"]),
  A("lia", "Lia", "Membro della Fucina", "fucina", 1, 3,
    componi([["favillo", 3], ["cenerino", 3], ["ceneraccio", 2], ["grevo", 3], ["ciottolo", 2], ["macigno", 1], ["taccuino", 2], ["bussola", 2], ["borraccia", 1]], ["brace", "pietra"]),
    ["sorgente"]),
  A("brunilde", "Brunilde", "Maestra della Fucina", "fucina", 2, 4,
    componi([["favillo", 3], ["fiammardo", 3], ["tizzone", 3], ["tizzonante", 2], ["cenerino", 2], ["ceneraccio", 2], ["taccuino", 2], ["borraccia", 2], ["fischietto", 2], ["bussola", 1]], ["brace"]),
    ["sorgente", "abisso"], { sigillo: "brace", richiede: ["rocco", "lia"], rivincita: "abisso" }),

  // ── Serra (germoglio) ──
  A("gemma", "Gemma", "Membro della Serra", "serra", 1, 3,
    componi([["muschietto", 3], ["muschione", 1], ["felcina", 3], ["frondosa", 2], ["ghiandino", 3], ["borraccia", 3], ["erbe", 2], ["taccuino", 2]], ["germoglio"]),
    ["sorgente"]),
  A("ugo", "Ugo", "Membro della Serra", "serra", 1, 3,
    componi([["ghiandino", 3], ["quercione", 1], ["felcina", 3], ["scattino", 3], ["saettone", 1], ["volticchio", 2], ["taccuino", 2], ["borraccia", 2], ["fischietto", 1]], ["germoglio", "tuono"]),
    ["sorgente"]),
  A("silvano", "Silvano", "Maestro della Serra", "serra", 2, 4,
    componi([["muschietto", 3], ["muschione", 2], ["felcina", 3], ["frondosa", 2], ["ghiandino", 2], ["quercione", 2], ["borraccia", 2], ["taccuino", 2], ["bussola", 2], ["fonte", 1]], ["germoglio"]),
    ["sorgente", "abisso"], { sigillo: "germoglio", richiede: ["gemma", "ugo"], rivincita: "abisso" }),

  // ── Cava (pietra) ──
  A("dante", "Dante", "Membro della Cava", "cava", 1, 3,
    componi([["grevo", 3], ["grevone", 1], ["basaltino", 3], ["basaltone", 1], ["ciottolo", 3], ["macigno", 1], ...AIUTI_BASE], ["pietra"]),
    ["sorgente"]),
  A("olga", "Olga", "Membro della Cava", "cava", 1, 3,
    componi([["ciottolo", 3], ["macigno", 2], ["basaltino", 3], ["tizzone", 3], ["tizzonante", 1], ["bussola", 2], ["taccuino", 2], ["borraccia", 2]], ["pietra", "brace"]),
    ["sorgente"]),
  A("ardesio", "Ardesio", "Maestro della Cava", "cava", 2, 4,
    componi([["grevo", 3], ["grevone", 2], ["basaltino", 3], ["basaltone", 2], ["ciottolo", 2], ["macigno", 2], ["fischietto", 2], ["taccuino", 2], ["borraccia", 2], ["rete", 1]], ["pietra"]),
    ["sorgente", "abisso"], { sigillo: "pietra", richiede: ["dante", "olga"], rivincita: "abisso" }),

  // ── Torre dei Venti (tuono) ──
  A("zeno", "Zeno", "Membro della Torre", "torre", 1, 3,
    componi([["scattino", 3], ["saettone", 1], ["volticchio", 3], ["anellampo", 1], ["nembino", 3], ["taccuino", 3], ["erbe", 2], ["borraccia", 1]], ["tuono"]),
    ["sorgente"]),
  A("vera", "Vera", "Membro della Torre", "torre", 1, 3,
    componi([["scattino", 3], ["volticchio", 2], ["nembino", 2], ["nembone", 1], ["ondina", 3], ["medusella", 2], ["taccuino", 2], ["borraccia", 2], ["bussola", 1]], ["tuono", "marea"]),
    ["sorgente"]),
  A("folco", "Folco", "Maestro della Torre", "torre", 2, 4,
    componi([["scattino", 3], ["saettone", 2], ["volticchio", 3], ["anellampo", 2], ["nembino", 2], ["nembone", 2], ["fischietto", 2], ["taccuino", 2], ["erbe", 1], ["esca", 1], ["bussola", 1]], ["tuono"]),
    ["sorgente", "abisso"], { sigillo: "tuono", richiede: ["zeno", "vera"], rivincita: "abisso" }),

  // ── Porto (marea) ──
  A("nadia", "Nadia", "Membro del Porto", "porto", 1, 3,
    componi([["ondina", 3], ["ondalta", 1], ["corallina", 3], ["scogliera", 1], ["medusella", 3], ["borraccia", 2], ["taccuino", 2], ["erbe", 2]], ["marea"]),
    ["sorgente"]),
  A("remo", "Remo", "Membro del Porto", "porto", 1, 3,
    componi([["medusella", 3], ["medusalta", 1], ["corallina", 3], ["fosco", 3], ["foscuro", 1], ["nebbiolo", 2], ["taccuino", 2], ["borraccia", 2], ["ricordo", 1]], ["marea", "ombra"]),
    ["sorgente"]),
  A("marina", "Marina", "Maestra del Porto", "porto", 2, 4,
    componi([["ondina", 3], ["ondalta", 2], ["corallina", 3], ["scogliera", 2], ["medusella", 2], ["medusalta", 2], ["borraccia", 2], ["taccuino", 2], ["fischietto", 1], ["rete", 1], ["fonte", 1]], ["marea"]),
    ["sorgente", "abisso"], { sigillo: "marea", richiede: ["nadia", "remo"], rivincita: "abisso" }),

  // ── Biblioteca (ombra) ──
  A("ettore", "Ettore", "Membro della Biblioteca", "biblioteca", 1, 3,
    componi([["fosco", 3], ["foscuro", 1], ["nebbiolo", 3], ["caligine", 1], ["penombra", 3], ["taccuino", 2], ["borraccia", 2], ["erbe", 2]], ["ombra"]),
    ["sorgente"]),
  A("nives", "Nives", "Membro della Biblioteca", "biblioteca", 1, 3,
    componi([["nebbiolo", 3], ["caligine", 2], ["penombra", 3], ["tenebrone", 1], ["felcina", 3], ["frondosa", 1], ["taccuino", 2], ["borraccia", 1], ["sabbia", 1], ["bussola", 1]], ["ombra", "germoglio"]),
    ["sorgente"]),
  A("corvina", "Corvina", "Maestra della Biblioteca", "biblioteca", 2, 4,
    componi([["fosco", 3], ["foscuro", 2], ["nebbiolo", 3], ["caligine", 2], ["penombra", 2], ["tenebrone", 2], ["fischietto", 2], ["taccuino", 2], ["sabbia", 1], ["ricordo", 1], ["erbe", 1]], ["ombra"]),
    ["sorgente", "abisso"], { sigillo: "ombra", richiede: ["ettore", "nives"], rivincita: "abisso" }),

  // ── Faro ──
  A("aurelio", "Aurelio", "Primo guardiano del Faro", "faro", 3, 5,
    componi([["ondina", 3], ["ondalta", 2], ["marosone", 1], ["medusella", 2], ["medusalta", 2], ["scattino", 3], ["saettone", 2], ["nembino", 2], ["taccuino", 2], ["vento-nuovo", 1], ["borraccia", 2], ["fischietto", 2], ["esca", 1]], ["marea", "tuono"]),
    ["corona"], { sigilli: 6 }),
  A("selene", "Selene", "Seconda guardiana del Faro", "faro", 3, 5,
    componi([["fosco", 3], ["foscuro", 2], ["penombra", 2], ["tenebrone", 2], ["muschietto", 3], ["muschione", 2], ["selvarbo", 1], ["ghiandino", 2], ["taccuino", 2], ["fonte", 1], ["sabbia", 2], ["bussola", 2], ["ricordo", 1]], ["ombra", "germoglio"]),
    ["corona"], { sigilli: 6, richiede: ["aurelio"] }),
  A("gaspare", "Gaspare", "Terzo guardiano del Faro", "faro", 3, 5,
    componi([["favillo", 3], ["fiammardo", 2], ["fiammagno", 1], ["cenerino", 2], ["ceneraccio", 2], ["grevo", 3], ["grevone", 2], ["ciottolo", 2], ["taccuino", 2], ["borraccia", 2], ["fischietto", 2], ["rete", 1], ["esca", 1]], ["brace", "pietra"]),
    ["corona"], { sigilli: 6, richiede: ["selene"] }),
  A("nico-faro", "Nico", "In cima al Faro", "faro", 3, 6,
    componi([["tempestra", 2], ["vorago", 1], ["scattino", 3], ["saettone", 2], ["volticchio", 2], ["anellampo", 1], ["fosco", 3], ["foscuro", 2], ["taccuino", 2], ["vento-nuovo", 1], ["esca", 1], ["fischietto", 2], ["borraccia", 1], ["fonte", 1]], ["tuono", "ombra"]),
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
