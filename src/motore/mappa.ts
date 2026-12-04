import { ATTI } from "../dati/creature.ts";
import { ID_EVENTI } from "../dati/eventi.ts";
import { casuale, intero, mescola, type ConSeme } from "./casuale.ts";

/**
 * La mappa di un atto: piani dal basso (0) verso l'alto, a bivi, con il boss in cima. Ogni atto
 * ha la sua mappa, generata quando ci si entra.
 *
 * Ogni nodo dice già COSA c'è (quale creatura, un'élite, un evento, il mercante o un riposo):
 * scegliere la strada è una decisione vera.
 *
 * Forma (dal basso):
 *   piano 0           3 scontri
 *   piani 1-5         2-4 nodi a caso fra scontro, élite (dal piano 2), evento, mercante, riposo
 *   piano 3           almeno un mercante per atto: se il caso non l'ha messo prima, è qui
 *   piano 6           solo riposi: si arriva al boss sempre dopo aver tirato il fiato
 *   piano 7           il boss dell'atto
 */
export const PIANI_NORMALI = 7;
export const PIANO_BOSS = PIANI_NORMALI;
const PIANO_MERCANTE_SICURO = 3;
/** Probabilità di ogni tipo di nodo sui piani 1-5 (il resto sono scontri). */
const PROBABILITA = { elite: 0.12, evento: 0.17, mercante: 0.07, riposo: 0.12 };
/** Due nodi di piani vicini si collegano se le loro posizioni orizzontali distano al massimo così. */
const DISTANZA_COLLEGAMENTO = 0.34;

export type TipoNodo = "scontro" | "elite" | "evento" | "mercante" | "riposo" | "boss";

export interface Nodo {
  id: string;
  piano: number;
  /** Posizione orizzontale da 0 a 1, per disegnarlo e per decidere i collegamenti. */
  x: number;
  tipo: TipoNodo;
  /** La creatura di scontro, élite o boss; null per gli altri. */
  creatura: string | null;
  /** L'evento dei nodi «evento»; null per gli altri. */
  evento: string | null;
  /** Id dei nodi del piano sopra raggiungibili da qui. */
  verso: string[];
}

export interface Mappa {
  nodi: Nodo[];
}

export function generaMappa(s: ConSeme, atto = 0): Mappa {
  const { abitanti, boss: idBoss } = ATTI[atto];
  const piani: Nodo[][] = [];
  let mercanti = 0;

  for (let p = 0; p < PIANI_NORMALI; p++) {
    const quanti = p === 0 ? 3 : 2 + intero(s, 3);
    // Creature diverse dentro lo stesso piano: un bivio fra due creature uguali non è un bivio.
    const creature = mescola(s, [...abitanti]);
    const eventi = mescola(s, [...ID_EVENTI]);
    const piano: Nodo[] = [];
    for (let i = 0; i < quanti; i++) {
      let tipo = tipoACaso(s, p);
      if (p === PIANO_MERCANTE_SICURO && i === 0 && mercanti === 0) tipo = "mercante";
      if (tipo === "mercante") mercanti++;
      const conCreatura = tipo === "scontro" || tipo === "elite";
      piano.push({
        id: `p${p}-${i}`,
        piano: p,
        x: (i + 0.5) / quanti,
        tipo,
        creatura: conCreatura ? creature[i % creature.length] : null,
        evento: tipo === "evento" ? eventi[i % eventi.length] : null,
        verso: [],
      });
    }
    piani.push(piano);
  }

  const boss: Nodo = { id: "boss", piano: PIANO_BOSS, x: 0.5, tipo: "boss", creatura: idBoss, evento: null, verso: [] };

  for (let p = 0; p < PIANI_NORMALI - 1; p++) collega(piani[p], piani[p + 1]);
  for (const n of piani[PIANI_NORMALI - 1]) n.verso.push(boss.id);

  return { nodi: [...piani.flat(), boss] };
}

export function nodo(m: Mappa, id: string): Nodo {
  const n = m.nodi.find((x) => x.id === id);
  if (!n) throw new Error(`Nodo sconosciuto: ${id}`);
  return n;
}

/** Il tipo di un nodo del piano `p`: il primo è tutto scontri, l'ultimo prima del boss tutto riposi. */
function tipoACaso(s: ConSeme, p: number): TipoNodo {
  if (p === 0) return "scontro";
  if (p === PIANI_NORMALI - 1) return "riposo";
  let dado = casuale(s);
  for (const [tipo, probabilita] of Object.entries(PROBABILITA) as Array<[TipoNodo, number]>) {
    if (tipo === "elite" && p < 2) continue;
    if (dado < probabilita) return tipo;
    dado -= probabilita;
  }
  return "scontro";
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
