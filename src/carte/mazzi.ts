import type { Tipo } from "../motore/tipi.ts";
import { CARTE, carta, eBase, energiaDi } from "./carte.ts";

/**
 * Le regole del mazzo e i mazzi già fatti (quelli fra cui si sceglie all'inizio).
 *
 * 40 carte e non 60: il duello si gioca anche sul telefono in pausa pranzo, e con 40 carte una
 * partita dura un quarto d'ora. I premi da prendere dipendono dall'avversario (vedi
 * `avventura/avversari.ts`).
 */
export const CARTE_PER_MAZZO = 40;
/** Copie massime della stessa carta. Le energie non hanno limite. */
export const COPIE_MASSIME = 3;

/** Le carte di un mazzo come conteggi, nell'ordine dell'album. */
export function conteggi(carte: string[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const id of carte) m.set(id, (m.get(id) ?? 0) + 1);
  return m;
}

/**
 * Cosa non va in un mazzo (vuoto = si può giocare). Con `collezione` controlla anche di avere
 * davvero le copie usate. Le energie di base no: sono illimitate (il terminale dei mazzi le dà a
 * chi le chiede), perché dover collezionare anche quelle era attrito e basta.
 */
export function problemiMazzo(carte: string[], collezione?: Record<string, number>): string[] {
  const problemi: string[] = [];
  if (carte.length !== CARTE_PER_MAZZO) problemi.push(`Il mazzo deve avere ${CARTE_PER_MAZZO} carte (ora ${carte.length}).`);
  if (!carte.some(eBase)) problemi.push("Serve almeno una creatura Base.");
  for (const [id, n] of conteggi(carte)) {
    const c = CARTE[id];
    if (!c) {
      problemi.push(`Carta sconosciuta: ${id}.`);
      continue;
    }
    if (c.genere !== "energia" && n > COPIE_MASSIME) problemi.push(`${c.nome}: al massimo ${COPIE_MASSIME} copie (ora ${n}).`);
    if (collezione && c.genere !== "energia" && n > (collezione[id] ?? 0)) problemi.push(`${c.nome}: ne hai ${collezione[id] ?? 0}, il mazzo ne usa ${n}.`);
  }
  return problemi;
}

/**
 * Un mazzo scritto come conteggi; le energie riempiono fino a 40, divise fra i tipi indicati (i
 * primi prendono il resto). Lancia un errore se il conto non torna: un mazzo sbagliato nei dati è
 * un errore da vedere subito, non a metà partita.
 */
export function componi(carte: Array<[string, number]>, tipi: Tipo[]): string[] {
  const elenco: string[] = [];
  for (const [id, n] of carte) {
    carta(id);
    for (let i = 0; i < n; i++) elenco.push(id);
  }
  const energie = CARTE_PER_MAZZO - elenco.length;
  if (energie < 0) throw new Error(`Mazzo con ${elenco.length} carte senza energie: troppe.`);
  tipi.forEach((t, i) => {
    const quante = Math.floor(energie / tipi.length) + (i < energie % tipi.length ? 1 : 0);
    for (let k = 0; k < quante; k++) elenco.push(energiaDi(t));
  });
  const problemi = problemiMazzo(elenco);
  if (problemi.length) throw new Error(`Mazzo non valido: ${problemi.join(" ")}`);
  return elenco;
}

export interface MazzoIniziale {
  id: string;
  nome: string;
  tipi: [Tipo, Tipo];
  /** La creatura che lo rappresenta (sulla scatola). */
  copertina: string;
  descrizione: string;
  carte: string[];
}

const AIUTI_INIZIALI: Array<[string, number]> = [
  ["borraccia", 2],
  ["taccuino", 2],
  ["erbe", 1],
  ["bussola", 1],
];

/**
 * I tre mazzi fra cui si sceglie. Le coppie di tipi sono vicine nel ciclo (brace+germoglio,
 * pietra+tuono, marea+ombra): così ognuno ha UN vantaggio su un altro e uno svantaggio sul terzo,
 * come carta-forbice-sasso. Con coppie opposte un mazzo batteva l'altro su entrambi i tipi.
 */
export const MAZZI_INIZIALI: MazzoIniziale[] = [
  {
    id: "fiamma-foglia",
    nome: "Fiamma e Foglia",
    tipi: ["brace", "germoglio"],
    copertina: "favillo",
    descrizione: "Colpi che crescono con la fortuna e creature che si curano da sole.",
    carte: componi(
      [
        ["favillo", 3], ["fiammardo", 1], ["tizzone", 2], ["tizzonante", 1],
        ["muschietto", 3], ["muschione", 1], ["felcina", 2], ["frondosa", 1],
        ...AIUTI_INIZIALI,
      ],
      ["brace", "germoglio"],
    ),
  },
  {
    id: "roccia-fulmine",
    nome: "Roccia e Fulmine",
    tipi: ["pietra", "tuono"],
    copertina: "grevo",
    descrizione: "Muri di pietra che reggono i colpi e scariche che paralizzano.",
    carte: componi(
      [
        ["grevo", 3], ["grevone", 1], ["basaltino", 2], ["basaltone", 1],
        ["scattino", 3], ["saettone", 1], ["volticchio", 2], ["anellampo", 1],
        ...AIUTI_INIZIALI,
      ],
      ["pietra", "tuono"],
    ),
  },
  {
    id: "onda-ombra",
    nome: "Onda e Ombra",
    tipi: ["marea", "ombra"],
    copertina: "ondina",
    descrizione: "Più energie hai, più forte colpisci; e dall'ombra, agguati e confusione.",
    carte: componi(
      [
        ["ondina", 3], ["ondalta", 1], ["corallina", 2], ["scogliera", 1],
        ["fosco", 3], ["foscuro", 1], ["nebbiolo", 2], ["caligine", 1],
        ...AIUTI_INIZIALI,
      ],
      ["marea", "ombra"],
    ),
  },
];

export function mazzoIniziale(id: string): MazzoIniziale {
  const m = MAZZI_INIZIALI.find((x) => x.id === id);
  if (!m) throw new Error(`Mazzo iniziale sconosciuto: ${id}`);
  return m;
}
