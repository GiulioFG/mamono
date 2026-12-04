import { describe, expect, it } from "vitest";
import { nodo } from "../src/motore/mappa.ts";
import { nuovoProfilo } from "../src/motore/profilo.ts";
import { aggiornaScontro, entra, nuovaRun, raggiungibili } from "../src/motore/run.ts";
import { fineTurno } from "../src/motore/scontro.ts";
import { ID_CONSIGLI, prossimoConsiglio } from "../src/ui/guida.ts";
import { unPasso } from "./giocatore.ts";

const guida = (visti: string[] = [], spenta = false) => ({ visti, spenta });

describe("i consigli della prima run", () => {
  it("sulla prima mappa: la mappa; nel primo turno: l'energia; poi la mossa della selvatica", () => {
    const run = nuovaRun(21, "favillo");
    expect(prossimoConsiglio(run, guida())?.id).toBe("mappa");
    const sc = entra(run, raggiungibili(run).find((id) => nodo(run.mappa, id).tipo === "scontro")!);
    expect(prossimoConsiglio(sc, guida(["mappa"]))?.id).toBe("energia");
    if (sc.fase.tipo !== "scontro") throw new Error();
    const turno2 = aggiornaScontro(sc, fineTurno(sc.fase.scontro));
    expect(prossimoConsiglio(turno2, guida(["mappa", "energia"]))?.id).toMatch(/intenzione|tipi/);
  });

  it("uno visto non torna, e spenti non ne compare nessuno", () => {
    const run = nuovaRun(21, "favillo");
    expect(prossimoConsiglio(run, guida(["mappa"]))).toBeNull();
    expect(prossimoConsiglio(run, guida([], true))).toBeNull();
  });

  it("in una run giocata, segnando quelli mostrati, compaiono quasi tutti e mai due volte", () => {
    let run = nuovaRun(7919, "muschietto");
    const visti: string[] = [];
    for (let k = 0; k < 30000 && run.fase.tipo !== "fine"; k++) {
      const c = prossimoConsiglio(run, guida(visti));
      if (c) {
        expect(visti).not.toContain(c.id);
        visti.push(c.id);
      }
      run = unPasso(run);
    }
    for (const id of ["mappa", "energia", "intenzione", "ricompensa"]) expect(visti).toContain(id);
    for (const id of visti) expect(ID_CONSIGLI).toContain(id);
  });

  it("il profilo nuovo parte con i consigli accesi", () => {
    expect(nuovoProfilo().guida).toEqual(guida());
  });
});
