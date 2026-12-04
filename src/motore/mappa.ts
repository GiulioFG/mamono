import { BOSS, SELVATICHE } from "../dati/creature.ts";
import { casuale, intero, mescola, type ConSeme } from "./casuale.ts";

/**
 * La mappa di un atto: piani dal basso (0) verso l'alto, a bivi, con il boss in cima.
 *
 * Ogni nodo dice già COSA c'è (quale creatura, o un riposo): scegliere la strada è una decisione
 * vera — verso la creatura che vuoi catturare, o verso il riposo perché la squadra è a pezzi.
 *
 * Forma (dal basso):
 *   piano 0           3 scontri
 *   piani 1-5         2-4 nodi, ognuno scontro o (22%) riposo
 *   piano 6           solo riposi: si arriva al boss sempre dopo aver tirato il fiato
 *   piano 7           il boss
 */
export const PIANI_NORMALI = 7;
export const PIANO_BOSS = PIANI_NORMALI;
const PROBABILITA_RIPOSO = 0.22;
/** Due nodi di piani vicini si collegano se le loro posizioni orizzontali distano al massimo così. */
const DISTANZA_COLLEGAMENTO = 0.34;

export type TipoNodo = "scontro" | "riposo" | "boss";

export interface Nodo {
  id: string;
  piano: number;
  /** Posizione orizzontale da 0 a 1, per disegnarlo e per decidere i collegamenti. */
  x: number;
  tipo: TipoNodo;
  /** La creatura dello scontro (o del boss); null per i riposi. */
  creatura: string | null;
  /** Id dei nodi del piano sopra raggiungibili da qui. */
  verso: string[];
}

export interface Mappa {
  nodi: Nodo[];
}

export function generaMappa(s: ConSeme): Mappa {
  const piani: Nodo[][] = [];

  for (let p = 0; p < PIANI_NORMALI; p++) {
    const quanti = p === 0 ? 3 : 2 + intero(s, 3);
    // Creature diverse dentro lo stesso piano: un bivio fra due creature uguali non è un bivio.
    const creature = mescola(s, [...SELVATICHE]);
    const piano: Nodo[] = [];
    for (let i = 0; i < quanti; i++) {
      const riposo = p === PIANI_NORMALI - 1 || (p > 0 && casuale(s) < PROBABILITA_RIPOSO);
      piano.push({
        id: `p${p}-${i}`,
        piano: p,
        x: (i + 0.5) / quanti,
        tipo: riposo ? "riposo" : "scontro",
        creatura: riposo ? null : creature[i % creature.length],
        verso: [],
      });
    }
    piani.push(piano);
  }

  const boss: Nodo = {
    id: "boss",
    piano: PIANO_BOSS,
    x: 0.5,
    tipo: "boss",
    creatura: BOSS[intero(s, BOSS.length)],
    verso: [],
  };

  for (let p = 0; p < PIANI_NORMALI - 1; p++) collega(piani[p], piani[p + 1]);
  for (const n of piani[PIANI_NORMALI - 1]) n.verso.push(boss.id);

  return { nodi: [...piani.flat(), boss] };
}

export function nodo(m: Mappa, id: string): Nodo {
  const n = m.nodi.find((x) => x.id === id);
  if (!n) throw new Error(`Nodo sconosciuto: ${id}`);
  return n;
}

/**
 * Ogni nodo sotto va verso i nodi sopra abbastanza vicini (almeno il più vicino); poi ogni nodo
 * sopra rimasto senza ingresso riceve un collegamento dal nodo sotto più vicino. Così nessun nodo è
 * irraggiungibile e nessuno è un vicolo cieco.
 */
function collega(sotto: Nodo[], sopra: Nodo[]): void {
  const vicino = (n: Nodo, elenco: Nodo[]) =>
    elenco.reduce((migliore, x) => (Math.abs(x.x - n.x) < Math.abs(migliore.x - n.x) ? x : migliore));

  for (const a of sotto) {
    const vicini = sopra.filter((b) => Math.abs(b.x - a.x) <= DISTANZA_COLLEGAMENTO);
    a.verso = (vicini.length ? vicini : [vicino(a, sopra)]).map((b) => b.id);
  }
  for (const b of sopra) {
    if (!sotto.some((a) => a.verso.includes(b.id))) vicino(b, sotto).verso.push(b.id);
  }
}
