import { beforeAll, describe, expect, it } from "vitest";
import { RUOLI, misuraRuoli, type MisuraRuoli } from "./vie.ts";

/**
 * La misura dei ruoli del brief del gameplay nuovo (§9): mazzi di un ruolo solo, con le sei basi
 * di quel ruolo (una per tipo, quindi gli stessi tipi dalle due parti) e i 14 aiuti dei mazzi
 * iniziali, livello 2 contro 2, 200 duelli per ordine. Qui una coppia sola, l'umanoide contro la
 * bestia: è quella che prima della taratura stava più lontana dalla banda, e quella che le leve
 * della bestia (§4.1) spostano di più. Le tre coppie su più gruppi di semi le gioca
 * `scripts/misure-vie.ts ruoli`; tutte e tre insieme qui durerebbero quanto il resto dei test.
 *
 * Misurato l'08/12/2026, prima del passo B della fase 2: l'umanoide vinceva il 37% contro la
 * bestia (35–39% su cinque gruppi di semi), il 40% contro lo spirito; lo spirito il 47% contro la
 * bestia. Dopo il passo B (§13 del brief: la bestia a 120 PV e 40 danni, il Risveglio dal tuo 5°
 * turno a 2 mana, la Carica di fase 1 a 40): l'umanoide vince il 47% contro la bestia (47–55% su
 * cinque gruppi di semi), il 47–51% contro lo spirito; lo spirito il 48–55% contro la bestia.
 */
describe("la misura dei ruoli: l'umanoide contro la bestia", () => {
  let m: MisuraRuoli;
  beforeAll(() => {
    m = misuraRuoli(200, 0, [[RUOLI[0], RUOLI[2]]]);
    const c = m.coppie[0];
    console.log(`${c.a} contro ${c.b}: ${Math.round((c.vinteA / c.duelli) * 100)}%; giri medi ${(c.fine.giri / c.fine.duelli).toFixed(1)}`);
  }, 60_000);

  // Il 40–60% del brief (§9) lo guarda lo script su più gruppi di semi: qui la coppia stava al 47%,
  // ma su altri semi arrivava al 55%, e una soglia stretta diventerebbe rossa per i semi e non per le
  // regole. Due punti di margine per parte; il 37% di prima della taratura resta fuori. Con gli
  // eventi del seme (fase 3, passo A, Stelle senza la carta) qui sta al 45%, e sui cinque gruppi di
  // semi dello script fra il 45 e il 56% (misurato l'08/12).
  it("nessuno dei due vince meno del 38% o più del 62% dei duelli (la banda del brief, 40–60%, la guarda lo script)", () => {
    const c = m.coppie[0];
    expect(c.vinteA / c.duelli).toBeGreaterThanOrEqual(0.38);
    expect(c.vinteA / c.duelli).toBeLessThanOrEqual(0.62);
    expect(c.fine.nonFiniti).toBe(0);
  });
});
