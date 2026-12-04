import { describe, expect, it } from "vitest";
import { INIZIALI } from "../src/dati/creature.ts";
import { nodo } from "../src/motore/mappa.ts";
import {
  aggiornaScontro,
  concludiScontro,
  decidiSquadraPiena,
  entra,
  nuovaRun,
  raggiungibili,
  riposa,
  scegliRicompensa,
  type StatoRun,
} from "../src/motore/run.ts";
import { fineTurno, giocaCarta, puoGiocare } from "../src/motore/scontro.ts";

/**
 * Guardia sull'equilibrio: un giocatore automatico SENZA strategia (gioca le carte da sinistra,
 * prende la prima ricompensa, va a riposare sotto il 50% dei PV, cattura quando può) gioca 300 run
 * per ogni creatura iniziale.
 *
 * Una persona gioca molto meglio di lui, quindi la sua percentuale di vittorie è un PAVIMENTO, non
 * la difficoltà vera. La guardia scatta se un cambio ai dati sposta tutto troppo:
 *   - se lui vince più del 70%, il gioco è banale per chiunque;
 *   - se vince meno del 5%, probabilmente qualcosa è rotto (o troppo duro anche giocando bene).
 *
 * Al 04/12/2026: favillo ~18%, muschietto ~42%, ondina ~60%. Favillo è indietro perché il boss è
 * di ombra, che batte la brace: va catturato un compagno per affrontarlo. È voluto.
 */
const RUN = 300;
const MINIMO = 0.05;
const MASSIMO = 0.7;

function giocaRun(seme: number, iniziale: string): StatoRun {
  let run = nuovaRun(seme, iniziale);
  for (let passi = 0; passi < 20000 && run.fase.tipo !== "fine"; passi++) {
    const f = run.fase;
    switch (f.tipo) {
      case "mappa": {
        const pv = run.squadra.reduce((t, m) => t + m.pv, 0) / run.squadra.reduce((t, m) => t + m.pvMax, 0);
        const voglia = pv < 0.5 ? "riposo" : "scontro";
        const scelte = raggiungibili(run);
        run = entra(run, scelte.find((id) => nodo(run.mappa, id).tipo === voglia) ?? scelte[0]);
        break;
      }
      case "riposo":
        run = riposa(run);
        break;
      case "ricompensa":
        run = scegliRicompensa(run, f.carte[0]);
        break;
      case "squadra-piena":
        run = decidiSquadraPiena(run, null);
        break;
      case "scontro": {
        let sc = f.scontro;
        if (sc.esito !== "in-corso") {
          run = concludiScontro(run);
          break;
        }
        const cattura = sc.mano.findIndex((id, i) => id === "cattura" && puoGiocare(sc, i).ok);
        const i = cattura >= 0 ? cattura : sc.mano.findIndex((_, j) => puoGiocare(sc, j).ok);
        sc = i >= 0 ? giocaCarta(sc, i) : fineTurno(sc);
        run = aggiornaScontro(run, sc);
        break;
      }
    }
  }
  return run;
}

describe("equilibrio", () => {
  for (const iniziale of INIZIALI) {
    it(`${iniziale}: il giocatore automatico vince fra il ${MINIMO * 100}% e il ${MASSIMO * 100}%`, () => {
      let vinte = 0;
      for (let k = 1; k <= RUN; k++) {
        const fine = giocaRun(k * 7919, iniziale);
        expect(fine.fase.tipo).toBe("fine");
        if (fine.fase.tipo === "fine" && fine.fase.esito === "vinta") vinte++;
      }
      const quota = vinte / RUN;
      expect(quota).toBeGreaterThanOrEqual(MINIMO);
      expect(quota).toBeLessThanOrEqual(MASSIMO);
    });
  }
});
