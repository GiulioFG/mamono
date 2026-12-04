import { describe, expect, it } from "vitest";
import { CREATURE, INIZIALI } from "../src/dati/creature.ts";
import { PIANI_NORMALI, PIANO_BOSS, generaMappa, nodo } from "../src/motore/mappa.ts";
import {
  CARTE_IN_RICOMPENSA,
  SQUADRA_MASSIMA,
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

describe("mappa", () => {
  const semi = [1, 2, 3, 42, 777, 2026];

  it("ha i piani giusti, il boss in cima e riposi prima del boss", () => {
    for (const seme of semi) {
      const m = generaMappa({ seme });
      for (let p = 0; p < PIANI_NORMALI; p++) expect(m.nodi.some((n) => n.piano === p), `piano ${p}`).toBe(true);
      const boss = m.nodi.filter((n) => n.tipo === "boss");
      expect(boss).toHaveLength(1);
      expect(boss[0].piano).toBe(PIANO_BOSS);
      for (const n of m.nodi.filter((n) => n.piano === PIANI_NORMALI - 1)) expect(n.tipo).toBe("riposo");
      for (const n of m.nodi.filter((n) => n.piano === 0)) expect(n.tipo).toBe("scontro");
    }
  });

  it("ogni nodo si raggiunge dal primo piano, e da ogni nodo si arriva al boss", () => {
    for (const seme of semi) {
      const m = generaMappa({ seme });
      const raggiunti = new Set(m.nodi.filter((n) => n.piano === 0).map((n) => n.id));
      for (let p = 0; p < PIANO_BOSS; p++) {
        for (const n of m.nodi.filter((x) => x.piano === p && raggiunti.has(x.id))) n.verso.forEach((v) => raggiunti.add(v));
      }
      expect(raggiunti.size, `seme ${seme}`).toBe(m.nodi.length);
      for (const n of m.nodi) {
        if (n.tipo === "boss") continue;
        expect(n.verso.length, n.id).toBeGreaterThan(0);
        for (const v of n.verso) expect(nodo(m, v).piano).toBe(n.piano + 1);
      }
    }
  });

  it("gli scontri dello stesso piano hanno creature diverse", () => {
    for (const seme of semi) {
      const m = generaMappa({ seme });
      for (let p = 0; p < PIANI_NORMALI; p++) {
        const creature = m.nodi.filter((n) => n.piano === p && n.creatura).map((n) => n.creatura);
        expect(new Set(creature).size).toBe(creature.length);
      }
    }
  });

  it("stesso seme, stessa mappa", () => {
    expect(generaMappa({ seme: 9 })).toEqual(generaMappa({ seme: 9 }));
  });
});

/** Entra nel primo nodo raggiungibile del tipo voluto (o nel primo e basta). */
function vaiA(run: StatoRun, tipo?: "scontro" | "riposo"): StatoRun {
  const scelte = raggiungibili(run);
  const id = scelte.find((i) => !tipo || nodo(run.mappa, i).tipo === tipo) ?? scelte[0];
  return entra(run, id);
}

/** Finisce lo scontro in corso con l'esito voluto, toccando lo stato a mano. */
function chiudiScontro(run: StatoRun, esito: "vittoria" | "catturata" | "sconfitta"): StatoRun {
  if (run.fase.tipo !== "scontro") throw new Error("nessuno scontro");
  const sc = structuredClone(run.fase.scontro);
  sc.esito = esito;
  if (esito === "sconfitta") sc.squadra.forEach((m) => (m.pv = 0));
  return concludiScontro(aggiornaScontro(run, sc));
}

describe("run", () => {
  it("comincia sulla mappa con la creatura scelta e il suo mazzo", () => {
    const run = nuovaRun(1, "favillo");
    expect(run.fase.tipo).toBe("mappa");
    expect(run.squadra.map((m) => m.creatura)).toEqual(["favillo"]);
    expect(run.mazzo).toEqual(expect.arrayContaining(CREATURE.favillo.carte));
    expect(raggiungibili(run).every((id) => nodo(run.mappa, id).piano === 0)).toBe(true);
  });

  it("non si salta un piano e non si entra due volte", () => {
    const run = nuovaRun(1, "favillo");
    const lontano = run.mappa.nodi.find((n) => n.piano === 3)!;
    expect(() => entra(run, lontano.id)).toThrow();
    const dentro = vaiA(run);
    expect(() => entra(dentro, raggiungibili(run)[0])).toThrow();
  });

  it("vittoria → tre carte fra cui scegliere → la carta entra nel mazzo", () => {
    let run = chiudiScontro(vaiA(nuovaRun(2, "ondina")), "vittoria");
    expect(run.fase.tipo).toBe("ricompensa");
    if (run.fase.tipo !== "ricompensa") return;
    expect(new Set(run.fase.carte).size).toBe(CARTE_IN_RICOMPENSA);
    const presa = run.fase.carte[0];
    const prima = run.mazzo.length;
    run = scegliRicompensa(run, presa);
    expect(run.mazzo).toHaveLength(prima + 1);
    expect(run.mazzo.at(-1)).toBe(presa);
    expect(run.fase.tipo).toBe("mappa");
    expect(raggiungibili(run).every((id) => nodo(run.mappa, id).piano === 1)).toBe(true);
  });

  it("si può anche saltare la ricompensa", () => {
    const run = chiudiScontro(vaiA(nuovaRun(2, "ondina")), "vittoria");
    const dopo = scegliRicompensa(run, null);
    expect(dopo.mazzo).toEqual(run.mazzo);
  });

  it("i PV persi in uno scontro restano per il successivo", () => {
    let run = vaiA(nuovaRun(3, "muschietto"));
    if (run.fase.tipo !== "scontro") throw new Error();
    const sc = structuredClone(run.fase.scontro);
    sc.squadra[0].pv = 11;
    sc.esito = "vittoria";
    run = concludiScontro(aggiornaScontro(run, sc));
    expect(run.squadra[0].pv).toBe(11);
  });

  it("cattura → la creatura entra a metà PV con le sue carte", () => {
    const run0 = vaiA(nuovaRun(4, "favillo"));
    if (run0.fase.tipo !== "scontro") throw new Error();
    const presa = run0.fase.scontro.nemico.creatura;
    const run = chiudiScontro(run0, "catturata");
    expect(run.squadra.map((m) => m.creatura)).toEqual(["favillo", presa]);
    expect(run.squadra[1].pv).toBe(Math.ceil(CREATURE[presa].pv / 2));
    expect(run.mazzo).toEqual(expect.arrayContaining(CREATURE[presa].carte));
    expect(run.fase.tipo).toBe("ricompensa");
    if (run.fase.tipo === "ricompensa") expect(run.fase.messaggio).toMatch(CREATURE[presa].nome);
    expect(run.statistiche.catture).toBe(1);
  });

  it("squadra piena: liberarne una toglie anche le sue carte", () => {
    let run = nuovaRun(5, "favillo");
    run.squadra.push({ creatura: "grevo", pv: 44, pvMax: 44 }, { creatura: "fosco", pv: 30, pvMax: 30 });
    run.mazzo.push(...CREATURE.grevo.carte, ...CREATURE.fosco.carte);
    expect(run.squadra).toHaveLength(SQUADRA_MASSIMA);
    run = vaiA(run);
    if (run.fase.tipo !== "scontro") throw new Error();
    const presa = run.fase.scontro.nemico.creatura;
    run = chiudiScontro(run, "catturata");
    expect(run.fase).toMatchObject({ tipo: "squadra-piena", nuova: presa });

    const liberata = decidiSquadraPiena(run, 1); // via Grevo
    expect(liberata.squadra.map((m) => m.creatura)).toEqual(["favillo", "fosco", presa]);
    for (const c of CREATURE.grevo.carte) expect(liberata.mazzo).not.toContain(c);

    const tenuta = decidiSquadraPiena(run, null);
    expect(tenuta.squadra.map((m) => m.creatura)).toEqual(["favillo", "grevo", "fosco"]);
    expect(tenuta.fase.tipo).toBe("ricompensa");
  });

  it("il riposo cura il 30% e rialza chi è KO, senza superare il massimo", () => {
    let run = nuovaRun(6, "grevo");
    run.squadra.push({ creatura: "ondina", pv: 0, pvMax: 34 });
    run.squadra[0].pv = 40;
    run.fase = { tipo: "riposo", nodo: "finto" };
    run = riposa(run);
    expect(run.squadra[0].pv).toBe(44); // 40 + 14, tagliato a 44
    expect(run.squadra[1].pv).toBe(Math.ceil(34 * 0.3));
    expect(run.fase.tipo).toBe("mappa");
  });

  it("sconfitta → run persa", () => {
    const run = chiudiScontro(vaiA(nuovaRun(7, "favillo")), "sconfitta");
    expect(run.fase).toEqual({ tipo: "fine", esito: "persa" });
  });

  it("battere il boss → run vinta", () => {
    let run = nuovaRun(8, "favillo");
    const ultimo = run.mappa.nodi.find((n) => n.piano === PIANI_NORMALI - 1)!;
    run.percorso = [ultimo.id];
    run = entra(run, "boss");
    expect(run.fase.tipo).toBe("scontro");
    run = chiudiScontro(run, "vittoria");
    expect(run.fase).toEqual({ tipo: "fine", esito: "vinta" });
  });

  it("sopravvive a JSON: salvata e ricaricata è identica", () => {
    let run = vaiA(nuovaRun(9, "ondina"));
    run = chiudiScontro(run, "vittoria");
    expect(JSON.parse(JSON.stringify(run))).toEqual(run);
  });

  it("le iniziali fanno tutte una run completa con il giocatore automatico", () => {
    for (const iniziale of INIZIALI) {
      for (const seme of [11, 12, 13]) {
        const fine = giocaRun(seme, iniziale);
        expect(fine.fase.tipo, `${iniziale} / ${seme}`).toBe("fine");
      }
    }
  });
});

/**
 * Un giocatore automatico semplice: cattura quando può, gioca le carte da sinistra, prende sempre
 * la prima ricompensa, libera la più debole. Non deve vincere: deve arrivare a una fine.
 */
function giocaRun(seme: number, iniziale: string): StatoRun {
  let run = nuovaRun(seme, iniziale);
  for (let passi = 0; passi < 5000 && run.fase.tipo !== "fine"; passi++) {
    const f = run.fase;
    switch (f.tipo) {
      case "mappa":
        run = vaiA(run);
        break;
      case "riposo":
        run = riposa(run);
        break;
      case "ricompensa":
        run = scegliRicompensa(run, f.carte[0]);
        break;
      case "squadra-piena":
        run = decidiSquadraPiena(run, 0);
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
