import { describe, expect, it } from "vitest";
import { ALBERO } from "../src/dati/albero.ts";
import { INIZIALI } from "../src/dati/creature.ts";
import type { Bonus } from "../src/motore/run.ts";
import { giocaRun } from "./giocatore.ts";

/**
 * Guardia sull'equilibrio: il giocatore automatico SENZA strategia di `giocatore.ts` gioca RUN
 * partite per ogni creatura iniziale, dall'inizio alla vetta (tre atti).
 *
 * Una persona gioca molto meglio di lui, quindi la sua percentuale di vittorie è un PAVIMENTO, non
 * la difficoltà vera. La guardia scatta se un cambio ai dati sposta tutto troppo:
 *   - se vince più del MASSIMO, il gioco è banale per chiunque;
 *   - se vince meno del MINIMO, probabilmente qualcosa è rotto (o troppo duro anche giocando bene);
 *   - se non supera mai il primo atto, il secondo e il terzo non li vede nessuno.
 *
 * I numeri misurati sono nel README («Equilibrio»).
 */
const RUN = 200;
const MINIMO = 0.03;
const MASSIMO = 0.6;
/** Quota minima di run che arrivano almeno al secondo atto. */
const OLTRE_IL_PRIMO = 0.2;
/** Con tutti i bonus dell'albero (misurato: 53-64%). */
const RUN_ALBERO = 100;
const MASSIMO_ALBERO = 0.8;

describe("equilibrio", () => {
  for (const iniziale of INIZIALI) {
    it(`${iniziale}: il giocatore automatico vince fra il ${MINIMO * 100}% e il ${MASSIMO * 100}%`, () => {
      let vinte = 0;
      let oltre = 0;
      for (let k = 1; k <= RUN; k++) {
        const fine = giocaRun(k * 7919, iniziale);
        expect(fine.fase.tipo).toBe("fine");
        if (fine.fase.tipo === "fine" && fine.fase.esito === "vinta") vinte++;
        if (fine.atto > 0) oltre++;
      }
      expect(vinte / RUN).toBeGreaterThanOrEqual(MINIMO);
      expect(vinte / RUN).toBeLessThanOrEqual(MASSIMO);
      expect(oltre / RUN).toBeGreaterThanOrEqual(OLTRE_IL_PRIMO);
    });
  }

  // Con l'albero intero il gioco deve diventare più facile, ma non vinto in partenza: se il bot senza
  // strategia vincesse quasi sempre, una persona non avrebbe più niente da giocare.
  const tutto: Bonus = Object.fromEntries(ALBERO.map((n) => [n.id, n.costi.length]));
  for (const iniziale of INIZIALI) {
    it(`${iniziale} con l'albero intero: vince di più, ma non oltre il ${MASSIMO_ALBERO * 100}%`, () => {
      let senza = 0;
      let con = 0;
      for (let k = 1; k <= RUN_ALBERO; k++) {
        const a = giocaRun(k * 7919, iniziale);
        const b = giocaRun(k * 7919, iniziale, 30000, tutto);
        if (a.fase.tipo === "fine" && a.fase.esito === "vinta") senza++;
        if (b.fase.tipo === "fine" && b.fase.esito === "vinta") con++;
      }
      expect(con).toBeGreaterThan(senza);
      expect(con / RUN_ALBERO).toBeLessThanOrEqual(MASSIMO_ALBERO);
    });
  }
});
