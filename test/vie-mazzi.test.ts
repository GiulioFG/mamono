import { beforeAll, describe, expect, it } from "vitest";
import { ULTIMO_TURNO, VIE, misuraMazzi, type MisuraMazzi } from "./vie.ts";

/**
 * Le misure del brief delle vie (§14) sui tre mazzi iniziali, con l'intelligenza libera di livello
 * 2: 200 duelli per ordine, cioè 400 per coppia. I semi non sono quelli del test dei mazzi iniziali
 * in `duello.test.ts` (che tiene le sue soglie larghe, dal 15% all'85%): così le due misure sono
 * due campioni diversi degli stessi mazzi.
 *
 * Misurato il 06/12/2026, dopo il passo B: Favillo contro Muschietto 40%, Favillo contro Ondina
 * 41%, Muschietto contro Ondina 48%; l'intelligenza libera evolve in Aggro il 26% delle volte, in
 * Control il 40%, in Utility il 34%; 19 duelli su 1200 a mazzo vuoto, il più lungo al 23° turno.
 * Con altri tre gruppi di semi (`scripts/misure-vie.ts`) le coppie restano fra il 38% e il 62%:
 * la più vicina al bordo è Favillo contro Ondina, perché Ondina ha il tipo giusto contro il fuoco.
 */
describe("le misure delle vie: i mazzi iniziali fra loro", () => {
  let m: MisuraMazzi;
  beforeAll(() => {
    m = misuraMazzi(200, 100_000);
    const pct = (x: number) => `${Math.round(x * 100)}%`;
    const tot = VIE.reduce((n, v) => n + m.scelte[v], 0);
    console.log(
      [
        ...m.coppie.map((c) => `${c.a} contro ${c.b}: ${pct(c.vinteA / c.duelli)}`),
        `Vie scelte: ${VIE.map((v) => `${v} ${pct(m.scelte[v] / tot)}`).join(", ")}`,
        `Finiti a mazzo vuoto: ${m.fine.mazzoVuoto} su ${m.fine.duelli}; turni medi ${(m.fine.turni / m.fine.duelli).toFixed(1)}, al massimo ${m.fine.turnoMassimo}`,
      ].join("\n"),
    );
  }, 60_000);

  it("nessun mazzo iniziale ne batte un altro meno del 35% o più del 65% delle volte", () => {
    for (const c of m.coppie) {
      expect(c.vinteA / c.duelli, `${c.a} contro ${c.b}`).toBeGreaterThanOrEqual(0.35);
      expect(c.vinteA / c.duelli, `${c.a} contro ${c.b}`).toBeLessThanOrEqual(0.65);
    }
  });

  it("l'intelligenza libera sceglie ogni via almeno una volta su cinque", () => {
    const tot = VIE.reduce((n, v) => n + m.scelte[v], 0);
    for (const v of VIE) expect(m.scelte[v] / tot, v).toBeGreaterThanOrEqual(0.2);
  });

  it("al più un duello su dieci finisce a mazzo vuoto, e nessuno va oltre il 12° turno di chi gioca per secondo", () => {
    expect(m.fine.nonFiniti).toBe(0);
    expect(m.fine.mazzoVuoto / m.fine.duelli).toBeLessThanOrEqual(0.1);
    expect(m.fine.turnoMassimo).toBeLessThanOrEqual(ULTIMO_TURNO);
  });
});
