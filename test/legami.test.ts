import { describe, expect, it } from "vitest";
import { DANNO_LEGAME, LEGAMI_PER_RUN, PV_LEGAME, SOGLIE_LEGAME, legamiStretti, livelloLegame, prossimaSoglia, testoLegame } from "../src/avventura/legami.ts";
import { apriBustaPartita, normalizzaPartita, nuovaPartita, scegliMazzoIniziale, type Partita } from "../src/avventura/partita.ts";
import { CARTE } from "../src/carte/carte.ts";
import { modificheDi } from "../src/scalata/modifiche.ts";
import { runValida } from "../src/scalata/run.ts";
import { iniziaScalata, salvaScalata } from "../src/scalata/scalata.ts";

/**
 * I Legami (14/12/2026, scelte di Giulio): le copie di una creatura trovate nelle buste stringono
 * il Legame 1 a 8 copie (+10 PV) e il 2 a 20 (anche +10 danni), e nella Scalata se ne portano al
 * più 2 per run.
 */
const creatura = (id: string) => CARTE[id].genere === "creatura";

describe("i numeri dei Legami", () => {
  it("8 copie il primo, 20 il secondo: +10 PV, poi anche +10 danni, al più 2 per run", () => {
    expect(SOGLIE_LEGAME).toEqual([8, 20]);
    expect([PV_LEGAME, DANNO_LEGAME, LEGAMI_PER_RUN]).toEqual([10, 10, 2]);
    expect([0, 7, 8, 19, 20, 99].map(livelloLegame)).toEqual([0, 0, 1, 1, 2, 2]);
    expect([0, 7, 8, 19, 20].map(prossimaSoglia)).toEqual([8, 8, 20, 20, null]);
    expect(testoLegame(1)).toContain("+10 PV");
    expect(testoLegame(2)).toMatch(/\+10 PV e \+10 danni/);
  });

  it("si stringono solo con le creature: un aiuto non ha PV né attacchi", () => {
    expect(legamiStretti({ favillo: 8, ondina: 25, taccuino: 30, inventata: 40 })).toEqual({ favillo: 1, ondina: 2 });
  });
});

describe("le copie nella partita", () => {
  it("il primo mazzo conta una copia per creatura, gli aiuti niente", () => {
    const p = scegliMazzoIniziale(nuovaPartita(3), "favillo");
    for (const [id, n] of Object.entries(p.copie)) {
      expect(creatura(id), id).toBe(true);
      expect(n).toBeGreaterThanOrEqual(1);
    }
    expect(Object.keys(p.copie).length).toBeGreaterThan(0);
  });

  it("ogni creatura uscita da una busta è una copia, doppione o no; il doppione resta Monetine", () => {
    let p: Partita = scegliMazzoIniziale(nuovaPartita(7), "favillo");
    for (let i = 0; i < 40; i++) {
      const prima = structuredClone(p.copie);
      const b = apriBustaPartita(p, "sorgente");
      b.carte.forEach((id, k) => {
        if (!creatura(id)) expect(b.copie[k]).toBe(0);
      });
      const nuove = b.carte.filter(creatura);
      const somma = (c: Record<string, number>) => Object.values(c).reduce((a, n) => a + n, 0);
      expect(somma(b.partita.copie) - somma(prima)).toBe(nuove.length);
      // L'ultima copia di ogni carta della busta è quella che la busta dice.
      b.carte.forEach((id, k) => creatura(id) && expect(b.copie[k]).toBeLessThanOrEqual(b.partita.copie[id]));
      // La collezione resta a una copia per carta.
      expect(Object.values(b.partita.collezione).every((n) => n === 1)).toBe(true);
      p = b.partita;
    }
  });

  it("la busta dice quando un Legame si stringe, una volta sola per soglia", () => {
    const base = scegliMazzoIniziale(nuovaPartita(11), "favillo");
    // Tutte le creature a un passo dalla prima soglia: la prima copia che esce stringe il Legame 1.
    const quasi = Object.fromEntries(Object.keys(CARTE).filter(creatura).map((id) => [id, SOGLIE_LEGAME[0] - 1]));
    const b = apriBustaPartita({ ...base, copie: quasi }, "sorgente");
    const uscite = [...new Set(b.carte.filter(creatura))];
    expect(b.legami.map((l) => l.id).sort()).toEqual(uscite.sort());
    expect(b.legami.every((l) => l.livello === 1)).toBe(true);
    // Riaprendo, chi l'ha già stretto non lo stringe di nuovo.
    const b2 = apriBustaPartita(b.partita, "sorgente");
    for (const l of b2.legami) expect(uscite).not.toContain(l.id);
  });

  it("un salvataggio di prima parte dalle copie della sua collezione, doppioni di allora compresi", () => {
    const vecchia = { ...scegliMazzoIniziale(nuovaPartita(5), "favillo") } as Partial<Partita>;
    vecchia.collezione = { favillo: 9, taccuino: 4, ondina: 1 };
    delete vecchia.copie;
    const letta = normalizzaPartita(vecchia as Partita);
    expect(letta.copie).toEqual({ favillo: 9, ondina: 1 });
    expect(letta.collezione.favillo).toBe(1);
    // Copie rovinate valgono zero, una forma sbagliata non rompe la lettura.
    expect(normalizzaPartita({ ...letta, copie: { favillo: "tante", ondina: -2, grevo: 3 } } as unknown as Partita).copie).toEqual({ grevo: 3 });
  });
});

describe("i Legami nella Scalata", () => {
  const pronta = (copie: Record<string, number>) => ({ ...scegliMazzoIniziale(nuovaPartita(4), "muschietto"), vittorie: { selene: 1 }, copie });

  it("si portano al più 2 Legami stretti, col livello di quando la run comincia", () => {
    const p = iniziaScalata(pronta({ muschietto: 8, favillo: 21, ondina: 3 }), "muschietto", 0, ["muschietto", "favillo"]);
    expect(p.scalata?.legami).toEqual({ muschietto: 1, favillo: 2 });
    expect(runValida(p.scalata)).toBe(true);
    expect(() => iniziaScalata(pronta({ muschietto: 8, favillo: 21, grevo: 9 }), "muschietto", 0, ["muschietto", "favillo", "grevo"])).toThrow(/al massimo 2/);
    expect(() => iniziaScalata(pronta({ muschietto: 8, ondina: 3 }), "muschietto", 0, ["ondina"])).toThrow(/Legami/);
    expect(() => iniziaScalata(pronta({ muschietto: 8 }), "muschietto", 0, ["muschietto", "muschietto"])).toThrow(/Legami/);
    // Senza Legami la run è quella di prima: nessun campo in più.
    expect(iniziaScalata(pronta({}), "muschietto").scalata).not.toHaveProperty("legami");
  });

  it("nel duello: Legame 1 = PV alla linea, Legame 2 = anche danni, sommati a potenziamento e stelle", () => {
    const m = modificheDi({ compagno: "favillo", baseCercata: "favillo", ninnoli: [], potenziate: ["favillo"], stelle: { favillo: 1 }, legami: { favillo: 2, ondina: 1 } });
    expect(m.pvCarta).toEqual({ favillo: 20 + PV_LEGAME, ondina: PV_LEGAME });
    expect(m.dannoCarta).toEqual({ favillo: 10 + DANNO_LEGAME });
  });

  it("una run con Legami rovinati o nella run del giorno non si legge", () => {
    const p = iniziaScalata(pronta({ muschietto: 8 }), "muschietto", 0, ["muschietto"]);
    const run = p.scalata!;
    for (const legami of [{}, { muschietto: 3 }, { taccuino: 1 }, { muschietto: 1, favillo: 1, ondina: 2 }, ["muschietto"]]) {
      expect(runValida({ ...run, legami }), JSON.stringify(legami)).toBe(false);
    }
    expect(() => salvaScalata(p, { ...run, legami: { muschietto: 1 } })).not.toThrow();
  });
});
