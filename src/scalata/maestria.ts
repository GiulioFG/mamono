import { carta, CARTE, eBase } from "../carte/carte.ts";
import { PUNTI_MAESTRIA, SOGLIE_MAESTRIA } from "./numeri.ts";

/**
 * La Maestria (brief §8.3): ogni base ha un livello da 0 a 5, che sale con le run della Scalata in
 * cui la porti, anche perse. Qui solo i dati e le regole: i punti di un duello, il livello che
 * fanno, i premi di ogni livello. I punti li raccoglie la run duello per duello
 * (`Run.puntiMaestria` in `run.ts`), la partita li somma quando riscuote la run e dà il premio del
 * livello 5 (`daiMaestria` in `scalata.ts`); come si vedono nell'album lo decide lo schermo (passo C).
 *
 * I premi sono solo estetici, così le misure restano vere: una cornice, un titolo, un dorso, la
 * cromatica. Nessuno cambia un duello.
 */

/** Il livello più alto. */
export const LIVELLO_MASSIMO = SOGLIE_MAESTRIA.length - 1;

/**
 * I punti che un duello della Scalata dà alle basi: col compagno `compagno` e il mazzo `mazzo` di
 * quel momento (le basi che sono uscite prima non prendono niente, quelle entrate sì). Vinto: il
 * compagno `compagnoVinto`, ogni altra base del mazzo `altraBaseVinto`; perso: il compagno
 * `compagnoPerso`; pari: niente. Le leggendarie non sono basi e non hanno Maestria.
 */
export function puntiDelDuello(esito: "vinto" | "perso" | "pareggio", compagno: string, mazzo: readonly string[]): Record<string, number> {
  if (esito === "pareggio") return {};
  if (esito === "perso") return { [compagno]: PUNTI_MAESTRIA.compagnoPerso };
  const punti: Record<string, number> = { [compagno]: PUNTI_MAESTRIA.compagnoVinto };
  for (const id of mazzo) if (id !== compagno && eBase(id)) punti[id] = PUNTI_MAESTRIA.altraBaseVinto;
  return punti;
}

/** Due tabelle di punti sommate, base per base. Una tabella nuova. */
export function sommaPunti(prima: Readonly<Record<string, number>> | undefined, nuovi: Readonly<Record<string, number>>): Record<string, number> {
  const dopo = { ...prima };
  for (const [id, n] of Object.entries(nuovi)) dopo[id] = (dopo[id] ?? 0) + n;
  return dopo;
}

/** Il livello di Maestria di `punti` punti: il più alto di cui raggiungi la soglia (`SOGLIE_MAESTRIA`). */
export function livelloMaestria(punti: number): number {
  let livello = 0;
  for (let l = 1; l <= LIVELLO_MASSIMO; l++) if (punti >= SOGLIE_MAESTRIA[l]) livello = l;
  return livello;
}

/**
 * Un premio della Maestria: solo cose da vedere. Lo schermo e gli asset (passo C) decidono come;
 * qui ci sono i nomi, che come tutti quelli della Scalata sono provvisori.
 */
export type PremioMaestria =
  | { p: "cornice"; metallo: "bronzo" | "argento" | "oro" }
  /** Un titolo da mostrare col tuo nome, legato alla base. */
  | { p: "titolo"; titolo: string }
  /** Il dorso delle carte con la base: `dorso` è l'id dell'immagine, da fare. */
  | { p: "dorso"; dorso: string }
  /** La cromatica della base, o le Conchiglie se ce l'hai già (`CONCHIGLIE_MAESTRIA`). */
  | { p: "cromatica" };

/**
 * I premi che arrivano col livello `livello` di `base` (brief §8.3): 1 la cornice di bronzo, 2 un
 * titolo, 3 la cornice d'argento, 4 un dorso, 5 la cornice d'oro e la cromatica. Ogni livello
 * aggiunge i suoi: le cornici si sostituiscono (si vede la più alta), titolo e dorso restano.
 */
export function premiDelLivello(base: string, livello: number): PremioMaestria[] {
  switch (livello) {
    case 1:
      return [{ p: "cornice", metallo: "bronzo" }];
    case 2:
      return [{ p: "titolo", titolo: `Amico di ${carta(base).nome}` }];
    case 3:
      return [{ p: "cornice", metallo: "argento" }];
    case 4:
      return [{ p: "dorso", dorso: `maestria-${base}` }];
    case 5:
      return [{ p: "cornice", metallo: "oro" }, { p: "cromatica" }];
    default:
      return [];
  }
}

/** Un intero da 0 in su. */
function naturale(n: unknown): n is number {
  return Number.isInteger(n) && (n as number) >= 0;
}

/**
 * Una tabella di punti per base letta da fuori (il salvataggio della partita, o quella di una run),
 * con solo le voci che si leggono: una base che esiste e un intero da 0 in su. Null se non è
 * nemmeno una tabella: chi legge decide se vale vuota o se il salvataggio è rovinato.
 */
export function leggiPunti(x: unknown): Record<string, number> | null {
  if (!x || typeof x !== "object" || Array.isArray(x)) return null;
  const fuori: Record<string, number> = {};
  for (const [id, n] of Object.entries(x)) if (Object.hasOwn(CARTE, id) && eBase(id) && naturale(n)) fuori[id] = n;
  return fuori;
}
