import { forma } from "../src/carte/forme.ts";
import { MAZZI_INIZIALI } from "../src/carte/mazzi.ts";
import type { Via } from "../src/carte/modello.ts";
import { mossaIA, preparaIA, turnoIA, type Livello } from "../src/duello/ia.ts";
import { chiTocca, esegui, giroDi, nuovoDuello, type Lato, type StatoDuello } from "../src/duello/regole.ts";

/**
 * Le misure del brief delle vie (§14), fatte giocare l'intelligenza contro sé stessa. Stanno qui e
 * non in un file di test perché le usano due test (`vie-mazzi.test.ts`, `vie-coppie.test.ts`, in
 * due file così vitest li fa girare in parallelo: insieme durerebbero quasi un minuto) e lo script
 * `scripts/misure-vie.ts`, che le ripete con altri semi e più duelli.
 *
 * I semi sono fissi: a parità di codice escono sempre gli stessi numeri. `semeIn` sposta tutti i
 * semi di una misura, ed è così che lo script controlla che un risultato non dipenda dai semi.
 */

export const VIE: Via[] = ["aggro", "control", "utility"];

/**
 * Il 12° turno di chi gioca per secondo, contando i turni dei due insieme (brief §14). Più in là
 * non si arriva: 20 carte meno 5 in mano, 3 premi e la carta in più di chi gioca per secondo gli
 * lasciano 11 pescate, e al 12° turno suo il mazzo è vuoto. Un duello più lungo vorrebbe dire che
 * qualcosa rimette carte nel mazzo.
 */
export const ULTIMO_TURNO = 24;

/**
 * Un duello fra due avversari automatici di livello 2, come `duelloIA` in `duello.test.ts` ma con
 * un piano per parte e, con `fisse`, l'intelligenza a via fissa (evolve solo nella via del piano).
 */
export function duelloConPiani(
  seme: number,
  mazzi: [string[], string[]],
  piani: [Via | undefined, Via | undefined] = [undefined, undefined],
  fisse: [boolean, boolean] = [false, false],
  livelli: [Livello, Livello] = [2, 2],
): StatoDuello {
  let s = nuovoDuello({ seme, mazzi, nomi: ["A", "B"] });
  s = preparaIA(s, 0, livelli[0]);
  s = preparaIA(s, 1, livelli[1]);
  for (let passi = 0; passi < 400 && s.fase !== "fine"; passi++) {
    const l = chiTocca(s);
    s = s.fase === "turno" ? turnoIA(s, l, livelli[l], piani[l], fisse[l]) : esegui(s, l, mossaIA(s, l, livelli[l], piani[l], fisse[l]));
  }
  return s;
}

/** Il motivo della fine che si scrive quando a qualcuno manca la carta da pescare (`regole.ts`). */
export function finitoAMazzoVuoto(s: StatoDuello): boolean {
  return /pescare/.test(s.motivo ?? "");
}

/**
 * Come sono finiti i duelli di una misura: le ultime due righe del §14 si contano su tutti, e dagli
 * stessi duelli il brief del gameplay nuovo (§9) conta quante volte vince chi comincia e quanti giri
 * dura un duello. Niente duelli in più per queste due: si contano su quelli che la misura gioca già.
 */
export interface Fine {
  duelli: number;
  mazzoVuoto: number;
  turni: number;
  /** La somma dei giri (un tuo turno più uno dell'avversario): divisa per `duelli` è la durata media. */
  giri: number;
  turnoMassimo: number;
  nonFiniti: number;
  /** I duelli vinti da chi ha cominciato. I pareggi non sono di nessuno. */
  primoVince: number;
}

/** Una `Fine` vuota. Esportata, con `conta`, per lo script delle misure: le palestre le contano lì. */
export function nuovaFine(): Fine {
  return { duelli: 0, mazzoVuoto: 0, turni: 0, giri: 0, turnoMassimo: 0, nonFiniti: 0, primoVince: 0 };
}

export function conta(f: Fine, s: StatoDuello): void {
  f.duelli++;
  if (s.fase !== "fine") f.nonFiniti++;
  if (finitoAMazzoVuoto(s)) f.mazzoVuoto++;
  f.turni += s.turno;
  f.giri += giroDi(s.turno);
  f.turnoMassimo = Math.max(f.turnoMassimo, s.turno);
  if (s.vincitore === s.primo) f.primoVince++;
}

/**
 * Le vie scelte da `lato` in un duello. Conta solo le evoluzioni da una base (alla fase 1, o col
 * salto alla fase 2): passare dalla fase 1 alla 2 della stessa via non è una scelta, è la strada già
 * presa. Si guarda la forma di partenza e non il prezzo, perché col Peso il prezzo cambia.
 */
function contaScelte(s: StatoDuello, lato: Lato, scelte: Record<Via, number>): void {
  for (const v of s.registro) {
    if (v.v !== "evolve" || v.lato !== lato || forma(v.da).fase !== 0) continue;
    const via = forma(v.carta).via;
    if (via) scelte[via]++;
  }
}

export interface Coppia<T> {
  a: T;
  b: T;
  /** Duelli vinti da `a` e duelli giocati, metà con `a` come primo giocatore e metà come secondo. */
  vinteA: number;
  duelli: number;
}

export interface MisuraMazzi {
  coppie: Coppia<string>[];
  scelte: Record<Via, number>;
  fine: Fine;
}

/**
 * Ogni coppia di mazzi iniziali, con l'intelligenza libera di livello 2 dalle due parti: `n`
 * duelli con un mazzo come primo giocatore e `n` con l'altro. Le due metà si sommano perché chi
 * comincia lo decide la moneta, e il §14 chiede quanto un mazzo batte l'altro, non quanto lo batte
 * dal posto di sinistra. Dagli stessi duelli si contano le vie scelte.
 */
export function misuraMazzi(n: number, semeIn: number): MisuraMazzi {
  const scelte: Record<Via, number> = { aggro: 0, control: 0, utility: 0 };
  const fine = nuovaFine();
  const coppie: Coppia<string>[] = [];
  for (let i = 0; i < MAZZI_INIZIALI.length; i++) {
    for (let j = i + 1; j < MAZZI_INIZIALI.length; j++) {
      const c: Coppia<string> = { a: MAZZI_INIZIALI[i].id, b: MAZZI_INIZIALI[j].id, vinteA: 0, duelli: 0 };
      for (const [x, y] of [[i, j], [j, i]]) {
        for (let k = 1; k <= n; k++) {
          const s = duelloConPiani(k * 13 + x * 3 + y + semeIn, [MAZZI_INIZIALI[x].carte, MAZZI_INIZIALI[y].carte]);
          if (s.vincitore === (x === i ? 0 : 1)) c.vinteA++;
          c.duelli++;
          conta(fine, s);
          contaScelte(s, 0, scelte);
          contaScelte(s, 1, scelte);
        }
      }
      coppie.push(c);
    }
  }
  return { coppie, scelte, fine };
}

export interface MisuraVie {
  coppie: Array<Coppia<Via> & { perMazzo: Record<string, number> }>;
  fine: Fine;
}

/**
 * Ogni coppia di vie: lo stesso mazzo iniziale dalle due parti, l'intelligenza a via fissa, `n`
 * duelli per mazzo con la prima via come primo giocatore e `n` come secondo. Si sommano i tre mazzi
 * perché la misura è delle vie e non dei tipi: con un mazzo solo la via che sfrutta meglio le sue
 * debolezze (l'Aggro di Ondina, per esempio) peserebbe più della via stessa. `perMazzo` resta per
 * chi vuole guardarci dentro.
 */
export function misuraVie(n: number, semeIn: number): MisuraVie {
  const fine = nuovaFine();
  const coppie: MisuraVie["coppie"] = [];
  for (let a = 0; a < VIE.length; a++) {
    for (let b = a + 1; b < VIE.length; b++) {
      const c = { a: VIE[a], b: VIE[b], vinteA: 0, duelli: 0, perMazzo: {} as Record<string, number> };
      MAZZI_INIZIALI.forEach((m, im) => {
        let vinte = 0;
        for (let k = 1; k <= n; k++) {
          for (const lato of [0, 1] as Lato[]) {
            const piani: [Via, Via] = lato === 0 ? [VIE[a], VIE[b]] : [VIE[b], VIE[a]];
            const s = duelloConPiani(k * 31 + im * 7 + a * 3 + b + semeIn, [m.carte, m.carte], piani, [true, true]);
            if (s.vincitore === lato) vinte++;
            conta(fine, s);
          }
        }
        c.vinteA += vinte;
        c.duelli += 2 * n;
        c.perMazzo[m.id] = vinte / (2 * n);
      });
      coppie.push(c);
    }
  }
  return { coppie, fine };
}
