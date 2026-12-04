import { describe, expect, it } from "vitest";
import { nodo } from "../src/motore/mappa.ts";
import { aggiornaScontro, concludiScontro, entra, nuovaRun, raggiungibili, type StatoRun } from "../src/motore/run.ts";
import { fineTurno, giocaCarta } from "../src/motore/scontro.ts";
import { cosaSuccede, type Evento } from "../src/ui/eventi.ts";
import { giocaRun, unPasso } from "./giocatore.ts";

const tipi = (ev: Evento[]) => ev.map((e) => e.tipo);

/** Una run appena entrata nel primo scontro normale. */
function inScontro(seme = 21): StatoRun {
  const run = nuovaRun(seme, "favillo");
  const id = raggiungibili(run).find((n) => nodo(run.mappa, n).tipo === "scontro")!;
  return entra(run, id);
}

describe("cosa succede", () => {
  it("niente prima, niente eventi", () => {
    expect(cosaSuccede(null, nuovaRun(1, "favillo"))).toEqual([]);
  });

  it("entrare in uno scontro è un incontro (non col boss)", () => {
    const run = nuovaRun(21, "favillo");
    const dopo = inScontro(21);
    expect(cosaSuccede(run, dopo)).toContainEqual({ tipo: "incontro", boss: false });
  });

  it("giocare un Colpo: carta e danni dati, col numero giusto", () => {
    const run = inScontro();
    if (run.fase.tipo !== "scontro") throw new Error();
    const sc = run.fase.scontro;
    const i = sc.mano.indexOf("colpo");
    expect(i, "il seme deve dare un Colpo in mano").toBeGreaterThanOrEqual(0);
    const dopo = aggiornaScontro(run, giocaCarta(sc, i));
    const ev = cosaSuccede(run, dopo);
    if (dopo.fase.tipo !== "scontro") throw new Error();
    expect(tipi(ev)).toContain("carta");
    expect(ev).toContainEqual({ tipo: "colpo-dato", danni: sc.nemico.pv - dopo.fase.scontro.nemico.pv });
  });

  it("giocare una Difesa: blocco guadagnato", () => {
    const run = inScontro();
    if (run.fase.tipo !== "scontro") throw new Error();
    const sc = run.fase.scontro;
    const i = sc.mano.indexOf("difesa");
    expect(i, "il seme deve dare una Difesa in mano").toBeGreaterThanOrEqual(0);
    const ev = cosaSuccede(run, aggiornaScontro(run, giocaCarta(sc, i)));
    expect(ev.find((e) => e.tipo === "parato")).toBeTruthy();
  });

  it("fine turno: la selvatica colpisce o si difende, e comincia un turno nuovo", () => {
    const run = inScontro();
    if (run.fase.tipo !== "scontro") throw new Error();
    const ev = cosaSuccede(run, aggiornaScontro(run, fineTurno(run.fase.scontro)));
    expect(tipi(ev)).toContain("turno");
    expect(tipi(ev)).not.toContain("carta");
  });

  it("vincere uno scontro, poi incassare le monete", () => {
    const run = inScontro();
    if (run.fase.tipo !== "scontro") throw new Error();
    const sc = structuredClone(run.fase.scontro);
    sc.nemico.pv = 0;
    sc.esito = "vittoria";
    const vinto = aggiornaScontro(run, sc);
    expect(tipi(cosaSuccede(run, vinto))).toContain("vittoria");
    const dopo = concludiScontro(vinto);
    const ev = cosaSuccede(vinto, dopo);
    expect(ev.find((e) => e.tipo === "monete")).toBeTruthy();
  });

  it("l'evoluzione dice chi è diventato chi", () => {
    let run = nuovaRun(3, "favillo");
    run.squadra[0].esperienza = 3;
    run = entra(run, raggiungibili(run)[0]);
    if (run.fase.tipo !== "scontro") throw new Error();
    const sc = structuredClone(run.fase.scontro);
    sc.esito = "vittoria";
    const vinto = aggiornaScontro(run, sc);
    expect(cosaSuccede(vinto, concludiScontro(vinto))).toContainEqual({ tipo: "evoluzione", da: "favillo", a: "fiammardo" });
  });

  it("in una run intera ogni passo dà eventi ben formati, e la fine si sente", () => {
    let run = nuovaRun(7919, "muschietto");
    const visti = new Set<string>();
    for (let k = 0; k < 30000 && run.fase.tipo !== "fine"; k++) {
      const dopo = unPasso(run);
      for (const e of cosaSuccede(run, dopo)) {
        visti.add(e.tipo);
        if ("danni" in e) expect(e.danni).toBeGreaterThan(0);
        if ("quanto" in e) expect(e.quanto).toBeGreaterThan(0);
      }
      run = dopo;
    }
    expect(run.fase.tipo).toBe("fine");
    for (const t of ["incontro", "carta", "turno", "colpo-dato", "colpo-subito", "vittoria", "monete"]) expect(visti, t).toContain(t);
    expect(visti.has("run-vinta") || visti.has("run-persa")).toBe(true);
    // Lo stesso seme finisce come il giocatore automatico: gli eventi non toccano lo stato.
    expect(run).toEqual(giocaRun(7919, "muschietto"));
  });
});
