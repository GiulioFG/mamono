import { describe, expect, it } from "vitest";
import { DI_BASE } from "../src/dati/creature.ts";
import { abbandonaSfida, iniziaSfida, nuovoProfilo, recordSfide, registraRun, ripara, serieSfide, type Profilo } from "../src/motore/profilo.ts";
import {
  PUNTI,
  dataLeggibile,
  esitoDellaRun,
  giornoPrima,
  inizialeDelGiorno,
  nuovaSfida,
  oggi,
  punteggio,
  semeDelGiorno,
  testoCondivisione,
  vociPunteggio,
  type EsitoSfida,
} from "../src/motore/sfida.ts";
import { unPasso } from "./giocatore.ts";
import type { StatoRun } from "../src/motore/run.ts";

/** Gioca una run fino in fondo col giocatore automatico. */
function finoInFondo(run: StatoRun): StatoRun {
  for (let k = 0; k < 30000 && run.fase.tipo !== "fine"; k++) run = unPasso(run);
  return run;
}

describe("le date", () => {
  it("oggi è nell'ora locale, e il giorno prima passa mesi e anni", () => {
    expect(oggi(new Date(2026, 11, 4, 23, 59))).toBe("2026-12-04");
    expect(giornoPrima("2026-12-04")).toBe("2026-12-03");
    expect(giornoPrima("2026-03-01")).toBe("2026-02-28");
    expect(giornoPrima("2024-03-01")).toBe("2024-02-29");
    expect(giornoPrima("2027-01-01")).toBe("2026-12-31");
    expect(dataLeggibile("2026-12-04")).toBe("4 dic 2026");
  });
});

describe("la sfida del giorno", () => {
  it("stessa data, stessa partita; un altro giorno, un'altra", () => {
    expect(nuovaSfida("2026-12-04")).toEqual(nuovaSfida("2026-12-04"));
    expect(semeDelGiorno("2026-12-04")).not.toBe(semeDelGiorno("2026-12-05"));
    expect(nuovaSfida("2026-12-04").sfida).toBe("2026-12-04");
  });

  it("la creatura del giorno è una di base, e in un mese ne girano parecchie", () => {
    const viste = new Set<string>();
    let d = "2026-12-31";
    for (let i = 0; i < 31; i++, d = giornoPrima(d)) {
      const id = inizialeDelGiorno(d);
      expect(DI_BASE).toContain(id);
      viste.add(id);
    }
    expect(viste.size).toBeGreaterThanOrEqual(10);
  });

  it("niente bonus dell'albero nella sfida", () => {
    const run = nuovaSfida("2026-12-04");
    expect(run.bonus).toEqual({});
    expect(run.monete).toBe(0);
  });

  it("giocando due volte la stessa sfida allo stesso modo si fa lo stesso punteggio", () => {
    const a = finoInFondo(nuovaSfida("2026-12-04"));
    const b = finoInFondo(nuovaSfida("2026-12-04"));
    expect(punteggio(a)).toBe(punteggio(b));
    expect(punteggio(a)).toBeGreaterThan(0);
  });
});

describe("il punteggio", () => {
  it("ogni voce vale quanto dice; in vetta il premio e i PV rimasti", () => {
    const run = nuovaSfida("2026-12-04");
    run.statistiche = { vittorie: 12, elite: 2, boss: 3, catture: 4, evoluzioni: 2 };
    run.fase = { tipo: "fine", esito: "vinta" };
    run.squadra[0].pv = 17;
    const atteso = 7 * PUNTI.scontro + 2 * PUNTI.elite + 3 * PUNTI.boss + 4 * PUNTI.cattura + 2 * PUNTI.evoluzione + PUNTI.vetta + 17;
    expect(punteggio(run)).toBe(atteso);
    run.fase = { tipo: "fine", esito: "persa" };
    expect(vociPunteggio(run).some((v) => v.testo === "Vetta raggiunta")).toBe(false);
  });
});

describe("le sfide nel profilo", () => {
  it("un tentativo al giorno; finita, si registra col punteggio", () => {
    const { profilo, run } = iniziaSfida(nuovoProfilo(), "2026-12-04");
    expect(profilo.sfide["2026-12-04"].esito).toBe("in-corso");
    expect(() => iniziaSfida(profilo, "2026-12-04")).toThrow();
    const fine = finoInFondo(run);
    const dopo = registraRun(profilo, fine);
    expect(dopo.sfide["2026-12-04"].punti).toBe(punteggio(fine));
    expect(dopo.sfide["2026-12-04"].iniziale).toBe(inizialeDelGiorno("2026-12-04"));
    expect(["vinta", "persa"]).toContain(dopo.sfide["2026-12-04"].esito);
    // La sfida porta anche i frammenti, come ogni run.
    expect(dopo.frammenti).toBeGreaterThan(0);
  });

  it("abbandonata vale zero, e solo se era in corso", () => {
    const { profilo } = iniziaSfida(nuovoProfilo(), "2026-12-04");
    const via = abbandonaSfida(profilo, "2026-12-04");
    expect(via.sfide["2026-12-04"]).toMatchObject({ esito: "abbandonata", punti: 0 });
    expect(abbandonaSfida(via, "2026-12-04")).toBe(via);
  });

  it("la serie conta i giorni di fila; oggi non ancora giocato non la rompe", () => {
    const fatta = (punti: number, esito: EsitoSfida["esito"] = "persa"): EsitoSfida => ({
      esito, punti, iniziale: "grevo", atto: 1, piano: 3, vittorie: 2, catture: 0, evoluzioni: 0,
    });
    const p: Profilo = { ...nuovoProfilo(), sfide: { "2026-12-01": fatta(50), "2026-12-02": fatta(90, "vinta"), "2026-12-03": fatta(70) } };
    expect(serieSfide(p, "2026-12-04")).toBe(3);
    expect(serieSfide({ ...p, sfide: { ...p.sfide, "2026-12-04": fatta(10) } }, "2026-12-04")).toBe(4);
    expect(serieSfide(p, "2026-12-05")).toBe(0); // saltato il 4
    expect(serieSfide({ ...p, sfide: { ...p.sfide, "2026-12-02": fatta(0, "abbandonata") } }, "2026-12-04")).toBe(1);
    expect(recordSfide(p)).toBe(90);
  });

  it("il profilo salvato le rilegge; un file manomesso perde le voci storte", () => {
    const { profilo, run } = iniziaSfida(nuovoProfilo(), "2026-12-04");
    const p = registraRun(profilo, finoInFondo(run));
    expect(ripara(JSON.parse(JSON.stringify(p)))).toEqual(p);
    const storto = ripara({
      ...nuovoProfilo(),
      sfide: { ieri: { esito: "vinta" }, "2026-12-01": { ...esitoDellaRun(nuovaSfida("2026-12-01")), esito: "boh" }, "2026-12-02": { ...esitoDellaRun(nuovaSfida("2026-12-02")), iniziale: "vorago" } },
    })!;
    expect(storto.sfide).toEqual({});
    // Un profilo della fase 4 non ha le sfide: si apre lo stesso.
    const vecchio = JSON.parse(JSON.stringify(nuovoProfilo()));
    delete vecchio.sfide;
    expect(ripara(vecchio)!.sfide).toEqual({});
  });
});

describe("il testo da condividere", () => {
  it("dice data, creatura, dove, numeri e serie, senza la strada", () => {
    const e: EsitoSfida = { esito: "persa", punti: 342, iniziale: "grevo", atto: 2, piano: 5, vittorie: 9, catture: 3, evoluzioni: 1 };
    const t = testoCondivisione("2026-12-04", e, 3);
    expect(t).toContain("4 dic 2026");
    expect(t).toContain("Grevo");
    expect(t).toContain("nelle grotte, piano 5");
    expect(t).toContain("342 punti");
    expect(t).toContain("3 giorni di fila");
    expect(testoCondivisione("2026-12-04", { ...e, esito: "vinta" }, 1)).toContain("in vetta");
    expect(testoCondivisione("2026-12-04", e, 1)).not.toContain("di fila");
  });
});
