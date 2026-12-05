/// <reference types="vite/client" />
import { describe, expect, it } from "vitest";
import sorgenteRun from "../src/motore/run.ts?raw";
import sorgenteScontro from "../src/motore/scontro.ts?raw";
import { CARTE } from "../src/dati/carte.ts";
import { ATTI, CREATURE, INIZIALI } from "../src/dati/creature.ts";
import { EVENTI } from "../src/dati/eventi.ts";
import { ID_NINNOLI } from "../src/dati/ninnoli.ts";
import { PIANI_NORMALI, PIANO_BOSS, generaMappa, nodo } from "../src/motore/mappa.ts";
import {
  CARTE_IN_RICOMPENSA,
  PREZZI,
  SQUADRA_MASSIMA,
  VITTORIE_PER_EVOLVERE,
  aggiornaScontro,
  compraCarta,
  compraNinnolo,
  concludiScontro,
  decidiSquadraPiena,
  dimenticaCarta,
  entra,
  esciDalMercante,
  lasciaEvento,
  mancanoAllEvoluzione,
  nuovaRun,
  opzionePossibile,
  prossimoAtto,
  raggiungibili,
  riposa,
  scegliOpzione,
  scegliRicompensa,
  type StatoRun,
} from "../src/motore/run.ts";
import { giocaRun } from "./giocatore.ts";

const semi = [1, 2, 3, 42, 777, 2026];

describe("mappa", () => {
  it("ha i piani giusti, il boss dell'atto in cima e riposi prima del boss", () => {
    for (const seme of semi) {
      for (let atto = 0; atto < ATTI.length; atto++) {
        const m = generaMappa({ seme }, atto);
        for (let p = 0; p < PIANI_NORMALI; p++) expect(m.nodi.some((n) => n.piano === p), `piano ${p}`).toBe(true);
        const boss = m.nodi.filter((n) => n.tipo === "boss");
        expect(boss).toHaveLength(1);
        expect(boss[0].piano).toBe(PIANO_BOSS);
        expect(boss[0].creatura).toBe(ATTI[atto].boss);
        for (const n of m.nodi.filter((n) => n.piano === PIANI_NORMALI - 1)) expect(n.tipo).toBe("riposo");
        for (const n of m.nodi.filter((n) => n.piano === 0)) expect(n.tipo).toBe("scontro");
      }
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

  it("le creature dello stesso piano sono diverse e vengono dagli abitanti dell'atto", () => {
    for (const seme of semi) {
      for (let atto = 0; atto < ATTI.length; atto++) {
        const m = generaMappa({ seme }, atto);
        for (let p = 0; p < PIANI_NORMALI; p++) {
          const creature = m.nodi.filter((n) => n.piano === p && n.creatura).map((n) => n.creatura!);
          expect(new Set(creature).size).toBe(creature.length);
          for (const c of creature) expect(ATTI[atto].abitanti).toContain(c);
        }
      }
    }
  });

  it("ogni atto ha almeno un mercante; élite solo dal terzo piano; ogni evento esiste", () => {
    for (let seme = 1; seme <= 60; seme++) {
      const m = generaMappa({ seme });
      expect(m.nodi.some((n) => n.tipo === "mercante"), `seme ${seme}`).toBe(true);
      for (const n of m.nodi.filter((x) => x.tipo === "elite")) expect(n.piano).toBeGreaterThanOrEqual(2);
      for (const n of m.nodi.filter((x) => x.tipo === "evento")) expect(EVENTI[n.evento!]).toBeDefined();
    }
  });

  it("stesso seme, stessa mappa", () => {
    expect(generaMappa({ seme: 9 })).toEqual(generaMappa({ seme: 9 }));
  });
});

/** Entra nel primo nodo raggiungibile del tipo voluto (o nel primo e basta). */
function vaiA(run: StatoRun, tipo?: string): StatoRun {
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

/** Una run messa a mano davanti a un nodo del tipo voluto, sulla mappa dell'atto `atto`. */
function davantiA(seme: number, tipo: string, atto = 0): StatoRun {
  const run = nuovaRun(seme, "favillo");
  run.atto = atto;
  run.mappa = generaMappa({ seme }, atto);
  const n = run.mappa.nodi.find((x) => x.tipo === tipo && x.piano > 0);
  if (!n) throw new Error(`nessun nodo ${tipo} col seme ${seme}`);
  const prima = run.mappa.nodi.find((x) => x.verso.includes(n.id))!;
  run.percorso = [prima.id];
  return entra(run, n.id);
}

/** Il primo seme la cui mappa ha un nodo del tipo voluto oltre il primo piano. */
function semeCon(tipo: string): number {
  for (let s = 1; ; s++) if (generaMappa({ seme: s }).nodi.some((n) => n.tipo === tipo && n.piano > 0)) return s;
}

describe("run", () => {
  it("comincia sulla mappa del primo atto con la creatura scelta, il suo mazzo e zero monete", () => {
    const run = nuovaRun(1, "favillo");
    expect(run.fase.tipo).toBe("mappa");
    expect(run.atto).toBe(0);
    expect(run.monete).toBe(0);
    expect(run.ninnoli).toEqual([]);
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

  it("vittoria → monete, esperienza, tre carte fra cui scegliere → la carta entra nel mazzo", () => {
    let run = chiudiScontro(vaiA(nuovaRun(2, "ondina")), "vittoria");
    expect(run.fase.tipo).toBe("ricompensa");
    if (run.fase.tipo !== "ricompensa") return;
    expect(run.monete).toBeGreaterThanOrEqual(10);
    expect(run.monete).toBeLessThanOrEqual(16);
    expect(run.fase.messaggi.join(" ")).toMatch(`+${run.monete} monete`);
    expect(run.squadra[0].esperienza).toBe(1);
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

  it("cattura → la creatura entra a metà PV con le sue carte, senza esperienza", () => {
    const run0 = vaiA(nuovaRun(4, "favillo"));
    if (run0.fase.tipo !== "scontro") throw new Error();
    const presa = run0.fase.scontro.nemico.creatura;
    const run = chiudiScontro(run0, "catturata");
    expect(run.squadra.map((m) => m.creatura)).toEqual(["favillo", presa]);
    expect(run.squadra[1].pv).toBe(Math.ceil(CREATURE[presa].pv / 2));
    expect(run.squadra[1].esperienza).toBe(0);
    expect(run.squadra[0].esperienza).toBe(1);
    expect(run.mazzo).toEqual(expect.arrayContaining(CREATURE[presa].carte));
    expect(run.fase.tipo).toBe("ricompensa");
    if (run.fase.tipo === "ricompensa") expect(run.fase.messaggi[0]).toMatch(CREATURE[presa].nome);
    expect(run.statistiche.catture).toBe(1);
  });

  it("squadra piena: liberarne una toglie anche le sue carte", () => {
    let run = nuovaRun(5, "favillo");
    run.squadra.push({ creatura: "grevo", pv: 44, pvMax: 44, esperienza: 0 }, { creatura: "fosco", pv: 30, pvMax: 30, esperienza: 0 });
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

  it("il riposo cura il 30% (50% con la Coperta) e rialza chi è KO, senza superare il massimo", () => {
    let run = nuovaRun(6, "grevo");
    run.squadra.push({ creatura: "ondina", pv: 0, pvMax: 34, esperienza: 0 });
    run.squadra[0].pv = 40;
    run.fase = { tipo: "riposo", nodo: "finto" };
    const coperta = riposa({ ...structuredClone(run), ninnoli: ["coperta"] });
    run = riposa(run);
    expect(run.squadra[0].pv).toBe(44); // 40 + 14, tagliato a 44
    expect(run.squadra[1].pv).toBe(Math.ceil(34 * 0.3));
    expect(coperta.squadra[1].pv).toBe(17);
    expect(run.fase.tipo).toBe("mappa");
  });

  it("sconfitta → run persa", () => {
    const run = chiudiScontro(vaiA(nuovaRun(7, "favillo")), "sconfitta");
    expect(run.fase).toEqual({ tipo: "fine", esito: "persa" });
  });

  it("sopravvive a JSON: salvata e ricaricata è identica", () => {
    let run = vaiA(nuovaRun(9, "ondina"));
    run = chiudiScontro(run, "vittoria");
    expect(JSON.parse(JSON.stringify(run))).toEqual(run);
  });
});

describe("atti e boss", () => {
  /** La run messa davanti al boss dell'atto `atto`. */
  function alBoss(atto: number): StatoRun {
    const run = nuovaRun(8, "favillo");
    run.atto = atto;
    run.mappa = generaMappa({ seme: 8 }, atto);
    run.percorso = [run.mappa.nodi.find((n) => n.piano === PIANI_NORMALI - 1)!.id];
    return entra(run, "boss");
  }

  it("battere il boss del primo atto: PV pieni, tre ninnoli da boss fra cui scegliere, poi il secondo atto", () => {
    let run = alBoss(0);
    if (run.fase.tipo !== "scontro") throw new Error();
    const sc = structuredClone(run.fase.scontro);
    sc.squadra[0].pv = 3;
    sc.esito = "vittoria";
    run = concludiScontro(aggiornaScontro(run, sc));
    expect(run.fase.tipo).toBe("fine-atto");
    if (run.fase.tipo !== "fine-atto") return;
    expect(run.squadra[0].pv).toBe(run.squadra[0].pvMax);
    expect(run.fase.ninnoli).toHaveLength(3);
    const scelto = run.fase.ninnoli[1];
    run = prossimoAtto(run, scelto);
    expect(run.atto).toBe(1);
    expect(run.ninnoli).toContain(scelto);
    expect(run.percorso).toEqual([]);
    expect(run.fase.tipo).toBe("mappa");
    expect(nodo(run.mappa, "boss").creatura).toBe(ATTI[1].boss);
  });

  it("battere il boss del terzo atto → run vinta", () => {
    const run = chiudiScontro(alBoss(2), "vittoria");
    expect(run.fase).toEqual({ tipo: "fine", esito: "vinta" });
  });

  it("Seme antico: +12 PV massimi a tutta la squadra appena lo prendi", () => {
    let run = chiudiScontro(alBoss(0), "vittoria");
    if (run.fase.tipo !== "fine-atto") throw new Error();
    run.fase.ninnoli = ["seme-antico"];
    const prima = run.squadra[0].pvMax;
    run = prossimoAtto(run, "seme-antico");
    expect(run.squadra[0].pvMax).toBe(prima + 12);
    expect(run.squadra[0].pv).toBe(prima + 12);
  });
});

describe("evoluzione", () => {
  it(`dopo ${VITTORIE_PER_EVOLVERE} vittorie la creatura evolve: più PV e le sue carte diventano «+»`, () => {
    let run = nuovaRun(10, "favillo");
    run.squadra[0].esperienza = VITTORIE_PER_EVOLVERE - 1;
    run.squadra[0].pv = 20;
    expect(mancanoAllEvoluzione(run, run.squadra[0])).toBe(1);
    run = chiudiScontro(vaiA(run), "vittoria");
    const m = run.squadra[0];
    expect(m.creatura).toBe("fiammardo");
    expect(m.pvMax).toBe(CREATURE.fiammardo.pv);
    // I PV salgono della stessa differenza dei massimi.
    expect(m.pv).toBe(20 + CREATURE.fiammardo.pv - CREATURE.favillo.pv);
    for (const c of CREATURE.favillo.carte) {
      expect(run.mazzo).not.toContain(c);
      expect(run.mazzo).toContain(`${c}+`);
    }
    expect(run.statistiche.evoluzioni).toBe(1);
    // Favillo è un'iniziale: da Fiammardo evolve ancora, con altrettante vittorie da capo.
    expect(m.esperienza).toBe(0);
    expect(mancanoAllEvoluzione(run, m)).toBe(VITTORIE_PER_EVOLVERE);
    if (run.fase.tipo === "ricompensa") expect(run.fase.messaggi.join(" ")).toMatch("Fiammardo");
  });

  it("la suprema: altre vittorie dopo l'evoluta, più PV, le carte restano «+» e non diventano «++»", () => {
    let run = nuovaRun(10, "favillo");
    run.squadra[0] = { creatura: "fiammardo", pv: 30, pvMax: CREATURE.fiammardo.pv, esperienza: VITTORIE_PER_EVOLVERE - 1 };
    run.mazzo = run.mazzo.map((c) => (CREATURE.favillo.carte.includes(c) ? `${c}+` : c));
    const mazzoPrima = [...run.mazzo].sort();
    run = chiudiScontro(vaiA(run), "vittoria");
    const m = run.squadra[0];
    expect(m.creatura).toBe("fiammagno");
    expect(m.pvMax).toBe(CREATURE.fiammagno.pv);
    expect(m.pv).toBe(30 + CREATURE.fiammagno.pv - CREATURE.fiammardo.pv);
    expect([...run.mazzo].sort()).toEqual(mazzoPrima);
    expect(run.mazzo.some((c) => c.endsWith("++"))).toBe(false);
    expect(mancanoAllEvoluzione(run, m)).toBeNull();
    if (run.fase.tipo === "ricompensa") expect(run.fase.messaggi.join(" ")).toMatch("Fiammagno");
  });

  it("chi non è un'iniziale evolve una volta sola", () => {
    let run = nuovaRun(10, "favillo");
    run.squadra.push({ creatura: "grevo", pv: 44, pvMax: 44, esperienza: VITTORIE_PER_EVOLVERE - 1 });
    run = chiudiScontro(vaiA(run), "vittoria");
    expect(run.squadra[1].creatura).toBe("grevone");
    expect(mancanoAllEvoluzione(run, run.squadra[1])).toBeNull();
  });

  it("chi è KO alla fine dello scontro non guadagna esperienza", () => {
    let run = nuovaRun(10, "favillo");
    run.squadra.push({ creatura: "grevo", pv: 44, pvMax: 44, esperienza: 0 });
    run = vaiA(run);
    if (run.fase.tipo !== "scontro") throw new Error();
    const sc = structuredClone(run.fase.scontro);
    sc.squadra[0].pv = 0;
    sc.esito = "vittoria";
    run = concludiScontro(aggiornaScontro(run, sc));
    expect(run.squadra.map((m) => m.esperienza)).toEqual([0, 1]);
  });

  it("con la Campanella basta una vittoria in meno, e chi era già alla soglia evolve appena la prendi", () => {
    const run = nuovaRun(10, "ondina");
    run.squadra[0].esperienza = VITTORIE_PER_EVOLVERE - 1;
    const dalMercante = davantiA(semeCon("mercante"), "mercante");
    dalMercante.squadra = run.squadra;
    dalMercante.monete = 999;
    if (dalMercante.fase.tipo !== "mercante") throw new Error();
    dalMercante.fase.ninnoli = [{ id: "campanella", prezzo: 120, venduta: false }];
    const dopo = compraNinnolo(dalMercante, 0);
    expect(dopo.squadra[0].creatura).toBe("ondalta");
  });
});

describe("élite", () => {
  it("un'élite è più forte di una selvatica normale e lascia un ninnolo e più monete", () => {
    let run = davantiA(semeCon("elite"), "elite");
    if (run.fase.tipo !== "scontro") throw new Error();
    const n = nodo(run.mappa, run.fase.nodo);
    expect(run.fase.scontro.nemico.pvMax).toBeGreaterThan(CREATURE[n.creatura!].pv);
    run = chiudiScontro(run, "vittoria");
    expect(run.ninnoli).toHaveLength(1);
    expect(run.monete).toBeGreaterThanOrEqual(28);
  });
});

describe("eventi", () => {
  /** La run dentro l'evento `id`, con le monete volute. */
  function nellEvento(id: string, monete = 0): StatoRun {
    const run = davantiA(semeCon("evento"), "evento");
    if (run.fase.tipo !== "evento") throw new Error();
    run.fase.evento = id;
    run.monete = monete;
    return run;
  }

  it("una scelta che costa monete è spenta finché non le hai, e poi le toglie", () => {
    const povero = nellEvento("pozzo", 10);
    expect(opzionePossibile(povero, 0)).toBe(false);
    expect(() => scegliOpzione(povero, 0)).toThrow();
    const ricco = scegliOpzione(nellEvento("pozzo", 100), 0);
    expect(ricco.monete).toBe(40);
    expect(ricco.ninnoli).toHaveLength(1);
  });

  it("dopo la scelta si legge l'esito e si torna sulla mappa", () => {
    let run = scegliOpzione(nellEvento("carretto"), 0);
    expect(run.fase.tipo === "evento" && run.fase.esito).toMatch("35 monete");
    expect(run.monete).toBe(35);
    expect(opzionePossibile(run, 0)).toBe(false); // non si sceglie due volte
    run = lasciaEvento(run);
    expect(run.fase.tipo).toBe("mappa");
  });

  it("una ferita non manda mai KO", () => {
    const run = nellEvento("altare");
    run.squadra[0].pv = 2;
    const dopo = scegliOpzione(run, 1); // ferita del 15% + potenzia
    expect(dopo.squadra[0].pv).toBe(1);
    expect(dopo.mazzo.filter((id) => id.endsWith("+"))).toHaveLength(1);
  });

  it("ogni opzione di ogni evento si può scegliere senza errori", () => {
    for (const ev of Object.values(EVENTI)) {
      ev.opzioni.forEach((_, i) => {
        const dopo = scegliOpzione(nellEvento(ev.id, 999), i);
        expect(dopo.fase.tipo === "evento" && dopo.fase.esito, `${ev.id}/${i}`).toBeTruthy();
        for (const id of dopo.mazzo) expect(CARTE[id], `${ev.id}/${i}: ${id}`).toBeDefined();
      });
    }
  });
});

describe("mercante", () => {
  function dalMercante(monete: number): StatoRun {
    const run = davantiA(semeCon("mercante"), "mercante");
    run.monete = monete;
    return run;
  }

  it("offre tre carte e due ninnoli; comprare scala le monete e consegna", () => {
    let run = dalMercante(500);
    if (run.fase.tipo !== "mercante") throw new Error();
    expect(run.fase.carte).toHaveLength(3);
    expect(run.fase.ninnoli).toHaveLength(2);
    const carta = run.fase.carte[0];
    run = compraCarta(run, 0);
    expect(run.monete).toBe(500 - carta.prezzo);
    expect(run.mazzo.at(-1)).toBe(carta.id);
    expect(() => compraCarta(run, 0)).toThrow(); // già venduta
    if (run.fase.tipo !== "mercante") throw new Error();
    const ninnolo = run.fase.ninnoli[0];
    run = compraNinnolo(run, 0);
    expect(run.ninnoli).toEqual([ninnolo.id]);
    expect(run.monete).toBe(500 - carta.prezzo - ninnolo.prezzo);
  });

  it("senza monete non si compra", () => {
    const run = dalMercante(0);
    expect(() => compraCarta(run, 0)).toThrow();
    expect(() => compraNinnolo(run, 0)).toThrow();
  });

  it("si può dimenticare una carta, una volta sola per mercante", () => {
    let run = dalMercante(200);
    const colpi = run.mazzo.filter((id) => id === "colpo").length;
    run = dimenticaCarta(run, "colpo");
    expect(run.mazzo.filter((id) => id === "colpo")).toHaveLength(colpi - 1);
    expect(run.monete).toBe(200 - PREZZI.dimentica);
    expect(() => dimenticaCarta(run, "colpo")).toThrow();
    run = esciDalMercante(run);
    expect(run.fase.tipo).toBe("mappa");
  });
});

describe("dati collegati al motore", () => {
  it("ogni ninnolo è usato dal motore (sennò sarebbe un oggetto che non fa niente)", () => {
    const motore = sorgenteRun + sorgenteScontro;
    for (const id of ID_NINNOLI) expect(motore, id).toContain(`"${id}"`);
  });
});

describe("partite intere", () => {
  it("le iniziali arrivano tutte a una fine con il giocatore automatico, anche oltre il primo atto", () => {
    let oltre = 0;
    for (const iniziale of INIZIALI) {
      for (const seme of [11, 12, 13, 14, 15]) {
        const fine = giocaRun(seme, iniziale);
        expect(fine.fase.tipo, `${iniziale} / ${seme}`).toBe("fine");
        if (fine.atto > 0) oltre++;
        expect(JSON.parse(JSON.stringify(fine))).toEqual(fine);
      }
    }
    expect(oltre).toBeGreaterThan(0);
  });
});
