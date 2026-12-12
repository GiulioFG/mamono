import type { Tipo } from "../motore/tipi.ts";
import { CARTE, eBase, nomeCarta } from "./carte.ts";
import { BASI_MINIME, CARTE_PER_MAZZO, COPIE_MASSIME } from "./numeri.ts";

/**
 * Le regole del mazzo e i mazzi già fatti (quelli fra cui si sceglie all'inizio).
 *
 * Dal 06/12/2026 (brief delle vie, §1): 20 carte, UNA copia di ciascuna, fra basi, leggendarie e
 * aiuti. Le forme evolute non sono carte e non ci vanno: una base si evolve in partita. Con 41
 * carte in tutto un mazzo è circa metà della collezione. Tre di queste carte sono i premi (`PREMI`
 * in `carte/numeri.ts`): se ne pescano 17, e il mazzo fa da orologio. Le leggendarie non hanno
 * limiti: un mazzo può averle tutte e tre, ma non contano come basi.
 */
export { BASI_MINIME, CARTE_PER_MAZZO, COPIE_MASSIME };

/** Le carte di un mazzo come conteggi, nell'ordine dell'album. */
export function conteggi(carte: string[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const id of carte) m.set(id, (m.get(id) ?? 0) + 1);
  return m;
}

/**
 * Cosa non va in un mazzo (vuoto = si può giocare). Con `collezione` controlla anche di avere
 * davvero le carte usate.
 */
export function problemiMazzo(carte: string[], collezione?: Record<string, number>): string[] {
  const problemi: string[] = [];
  if (carte.length !== CARTE_PER_MAZZO) problemi.push(`Il mazzo deve avere ${CARTE_PER_MAZZO} carte (ora ${carte.length}).`);
  const basi = carte.filter(eBase).length;
  if (basi < BASI_MINIME) problemi.push(`Servono almeno ${BASI_MINIME} creature base (ora ${basi}).`);
  for (const [id, n] of conteggi(carte)) {
    const c = CARTE[id];
    if (!c) {
      // Anche le evolute di prima: adesso sono forme, che si prendono in partita.
      problemi.push(`Carta sconosciuta: ${id}.`);
      continue;
    }
    if (n > COPIE_MASSIME) problemi.push(`${c.nome}: una copia sola per carta (ora ${n}).`);
    if (collezione && !((collezione[id] ?? 0) > 0)) problemi.push(`${c.nome}: non ce l'hai.`);
  }
  return problemi;
}

/**
 * Un mazzo scritto nei dati, controllato subito: se non rispetta le regole lancia un errore. Un
 * mazzo sbagliato nei dati è un errore da vedere al caricamento, non a metà partita.
 */
export function componi(carte: string[]): string[] {
  const problemi = problemiMazzo(carte);
  if (problemi.length) throw new Error(`Mazzo non valido: ${problemi.join(" ")}`);
  return [...carte];
}

export interface MazzoIniziale {
  id: string;
  nome: string;
  tipi: [Tipo, Tipo];
  /** La creatura che lo rappresenta (sulla scatola): la creatura iniziale. */
  copertina: string;
  descrizione: string;
  carte: string[];
}

/**
 * Gli aiuti dei mazzi iniziali: tutti i comuni e tutti i non comuni, 14 (brief delle vie, §11). I
 * rari si trovano nelle buste. Esportati per la Scalata, che li dà al mazzo del compagno.
 */
export const AIUTI_INIZIALI = [
  "taccuino", "erbe", "borraccia", "lente", "ancora",
  "bussola", "fischietto", "rete", "amuleto", "fionda", "ricordo", "scudo", "seme", "fonte",
];

/**
 * I tre mazzi fra cui si sceglie: le tre basi del tipo della creatura iniziale e le tre di un
 * secondo tipo (6 basi), più i 14 aiuti. Insieme coprono tutte le 18 basi, una volta sola.
 *
 * I secondi tipi sono scelti perché ogni coppia di mazzi abbia un vantaggio di tipo per parte
 * (brief delle vie, §11): Favillo ha la brace sul germoglio di Muschietto, che ha l'ombra sulla
 * sua brace; Muschietto ha il germoglio sulla pietra di Ondina, che ha la marea sulla sua ombra;
 * Ondina ha la pietra sul tuono di Favillo, che ha il tuono sulla sua marea. Prima (brace e pietra
 * contro germoglio e tuono) Favillo batteva Muschietto 3 volte su 4.
 *
 * Con i ruoli (brief del gameplay nuovo, §4.2) i mazzi non sono cambiati: ogni tipo ha una bestia,
 * uno spirito e un umanoide, quindi due tipi interi danno due creature per ruolo: gli umanoidi
 * scendono con 1 mana e crescono evolvendo, le bestie costano 3 e sono subito grandi (si risvegliano
 * con 4), così il mazzo ha già una curva dentro.
 */
/**
 * Il nome di un mazzo iniziale: «Mazzo di» e il nome di chi sta in copertina, cioè l'umano (due
 * evoluzioni) del primo tipo del mazzo: Cinerio, Viren, Neris. Deciso da Giulio il 12/12/2026:
 * prima il nome era quello di una volta dell'id del mazzo («Favillo», «Muschietto», «Ondina»), che
 * nel gioco non compare più da nessuna parte, e due copertine su tre mostravano una bestia e uno
 * spirito. Il nome viene da `asset/nomi.txt` come quello delle carte: cambiato lì, cambia anche qui.
 * Gli `id` dei mazzi restano quelli di prima, perché stanno nei salvataggi (`iniziale-<id>`).
 */
function nomeMazzo(copertina: string): string {
  return `Mazzo di ${nomeCarta(copertina)}`;
}

/**
 * I nomi che i mazzi iniziali hanno avuto: un salvataggio che ne porta uno lo ha preso dal gioco,
 * non l'ha scritto chi gioca, quindi alla lettura prende il nome di oggi (`nomeDiOggi`).
 */
const NOMI_DI_PRIMA: Record<string, string> = {
  "Mazzo di Favillo": "favillo",
  "Mazzo di Muschietto": "muschietto",
  "Mazzo di Ondina": "ondina",
};

export const MAZZI_INIZIALI: MazzoIniziale[] = [
  {
    id: "favillo",
    nome: nomeMazzo("favillo"),
    tipi: ["brace", "tuono"],
    copertina: "favillo",
    descrizione: "Fuoco che brucia anche la panchina e scariche che arrivano prima degli altri.",
    carte: componi(["favillo", "tizzone", "cenerino", "scattino", "volticchio", "nembino", ...AIUTI_INIZIALI]),
  },
  {
    id: "muschietto",
    nome: nomeMazzo("felcina"),
    tipi: ["germoglio", "ombra"],
    copertina: "felcina",
    descrizione: "Radici che non mollano e ombre che colpiscono quando meno te lo aspetti.",
    carte: componi(["muschietto", "felcina", "ghiandino", "fosco", "nebbiolo", "penombra", ...AIUTI_INIZIALI]),
  },
  {
    id: "ondina",
    nome: nomeMazzo("medusella"),
    tipi: ["marea", "pietra"],
    copertina: "medusella",
    descrizione: "Onde che tornano indietro e pietre che reggono qualunque colpo.",
    carte: componi(["ondina", "corallina", "medusella", "grevo", "basaltino", "ciottolo", ...AIUTI_INIZIALI]),
  },
];

/** I tre elementi base: il primo tipo di ogni mazzo iniziale (brace, germoglio, marea). */
export const TIPI_BASE: readonly Tipo[] = MAZZI_INIZIALI.map((m) => m.tipi[0]);

/** Il nome di un mazzo salvato: se è un nome che il gioco dava una volta, quello di oggi. */
export function nomeDiOggi(nome: string): string {
  const id = NOMI_DI_PRIMA[nome];
  return id ? mazzoIniziale(id).nome : nome;
}

export function mazzoIniziale(id: string): MazzoIniziale {
  const m = MAZZI_INIZIALI.find((x) => x.id === id);
  if (!m) throw new Error(`Mazzo iniziale sconosciuto: ${id}`);
  return m;
}
