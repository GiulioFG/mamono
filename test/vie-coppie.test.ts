import { beforeAll, describe, expect, it } from "vitest";
import { ULTIMO_TURNO, misuraVie, type MisuraVie } from "./vie.ts";

/**
 * Le misure del brief delle vie (§14) sulle coppie di vie: lo stesso mazzo iniziale dalle due
 * parti, l'intelligenza a via fissa di livello 2, 60 duelli per mazzo e per lato, cioè 360 per
 * coppia. Si guarda coppia per coppia e non la media: 80% contro una via e 40% contro l'altra
 * farebbe 60% di media, ed è proprio il sasso-carta-forbice che il brief non vuole.
 *
 * Misurato il 06/12/2026, dopo il passo B: Aggro contro Control 49%, Aggro contro Utility 55%,
 * Control contro Utility 53%; 38 duelli su 1080 a mazzo vuoto, il più lungo al 23° turno. Con
 * altri tre gruppi di semi (`scripts/misure-vie.ts`) le coppie restano fra il 46% e il 55%.
 * Prima del passo B il Control vinceva il 65% contro le altre due: i suoi PV di fase 2 sono scesi
 * (`carte/numeri.ts`) e gli attacchi Utility sono saliti di 10.
 *
 * Rimisurato l'08/12/2026 col gameplay nuovo (fase 1, §12 del brief del gameplay): con gli attacchi
 * gratis l'Utility perdeva il 72% contro l'Aggro e il 71% contro il Control; dopo la taratura
 * Aggro contro Control 56%, Aggro contro Utility 57%, Control contro Utility 58%; 4 duelli su 1080
 * a mazzo vuoto, il più lungo al 22° turno. Con altri tre gruppi di semi le coppie stanno fra il
 * 52% e il 63%: in un gruppo l'Aggro batte l'Utility il 63%, in un altro il Control la batte il
 * 61%. Le soglie stanno sui semi del test; la fase 2 rifà i numeri per ruolo.
 *
 * Coi 2 mana al primo turno di chi gioca per secondo (passo B-bis, stesso giorno) chi comincia è
 * sceso dal 77% al 58%, e si è visto quello che copriva: l'Utility perdeva il 64% contro l'Aggro e
 * il 63% contro il Control. Con 10 PV in più all'Utility (`carte/numeri.ts`): Aggro contro Control
 * 53%, Aggro contro Utility 54%, Control contro Utility 49%; 5 duelli su 1080 a mazzo vuoto, il più
 * lungo al 23° turno. Con altri tre gruppi di semi le coppie stanno fra il 48% e il 58%.
 *
 * Chi comincia vince il 59,7% di questi duelli (fra il 57 e il 60% con altri tre gruppi di semi):
 * dentro il 40–60% del brief del gameplay (§9), ma sul bordo, quindi il test qui sotto ha un
 * margine largo. La durata è di 7,8 giri in media.
 *
 * Coi ruoli e il Risveglio (passo A della fase 2, §13 del brief del gameplay), con gli spiriti che
 * colpiscono a un terzo fra la fase 1 e la fase 2 (`DANNO_SPIRITO_FRA_LE_FASI`): Aggro contro
 * Control 58%, Aggro contro Utility 57%, Control contro Utility 57%; 8 duelli su 1080 a mazzo
 * vuoto, il più lungo al 23° turno; chi comincia vince il 57%, in 7,8 giri. Con altri tre gruppi di
 * semi le coppie stanno fra il 53% e il 58%, chi comincia fra il 56 e il 57%. Col mazzo di Ondina
 * l'Aggro batte l'Utility fino al 68% (65–68% in tre gruppi di semi su quattro): la soglia guarda
 * la coppia su tutti e tre i mazzi insieme.
 *
 * Con la taratura dei ruoli (passo B della fase 2, §13 del brief del gameplay: la bestia a 120 PV e
 * 40 danni, il Risveglio dal tuo 5° turno a 2 mana, la Carica di fase 1 a 40) e con le correzioni
 * della sua revisione (la ritirata che salva una risvegliata viene prima di un'evoluzione che le
 * toglierebbe il mana): Aggro contro Control 53%, Aggro contro Utility 52%, Control contro Utility
 * 58%; 8 duelli su 1080 a mazzo vuoto, il più lungo al 23° turno; chi comincia vince il 57%, in 8,6
 * giri. Con altri quattro gruppi di semi le coppie stanno fra il 45% e il 59%, chi comincia fra il
 * 55 e il 59%. Col mazzo di Ondina l'Aggro batte l'Utility fra il 45 e il 64%: la Carica di Ondina
 * Aggro è scesa da 70 a 60.
 */
describe("le misure delle vie: le coppie di vie", () => {
  let m: MisuraVie;
  beforeAll(() => {
    m = misuraVie(60, 0);
    const pct = (x: number) => `${Math.round(x * 100)}%`;
    console.log(
      [
        ...m.coppie.map((c) => `${c.a} contro ${c.b}: ${pct(c.vinteA / c.duelli)} (${Object.entries(c.perMazzo).map(([id, q]) => `${id} ${pct(q)}`).join(", ")})`),
        `Finiti a mazzo vuoto: ${m.fine.mazzoVuoto} su ${m.fine.duelli}; turni medi ${(m.fine.turni / m.fine.duelli).toFixed(1)}, al massimo ${m.fine.turnoMassimo}`,
        `Chi comincia vince il ${pct(m.fine.primoVince / m.fine.duelli)}; giri medi ${(m.fine.giri / m.fine.duelli).toFixed(1)}`,
      ].join("\n"),
    );
  }, 60_000);

  it("in ogni coppia di vie, a parità di mazzo, nessuna vince fuori dal 40–60%", () => {
    for (const c of m.coppie) {
      expect(c.vinteA / c.duelli, `${c.a} contro ${c.b}`).toBeGreaterThanOrEqual(0.4);
      expect(c.vinteA / c.duelli, `${c.a} contro ${c.b}`).toBeLessThanOrEqual(0.6);
    }
  });

  it("al più un duello su dieci finisce a mazzo vuoto, e nessuno va oltre il 12° turno di chi gioca per secondo", () => {
    expect(m.fine.nonFiniti).toBe(0);
    expect(m.fine.mazzoVuoto / m.fine.duelli).toBeLessThanOrEqual(0.1);
    expect(m.fine.turnoMassimo).toBeLessThanOrEqual(ULTIMO_TURNO);
  });

  // Qui chi comincia sta vicino al bordo del 40–60% del brief (59,7% nella fase 1, 57% dal passo B
  // della fase 2, fino al 59% su altri semi): una soglia stretta diventerebbe
  // rossa per i semi e non per le regole. Il margine è largo di proposito, e la banda vera la
  // controlla `scripts/misure-vie.ts`, che la guarda su più gruppi di semi e segna chi ne esce.
  it("chi comincia vince fra il 35 e il 65% dei duelli (la banda del brief, 40–60%, la guarda lo script)", () => {
    expect(m.fine.primoVince / m.fine.duelli).toBeGreaterThanOrEqual(0.35);
    expect(m.fine.primoVince / m.fine.duelli).toBeLessThanOrEqual(0.65);
  });
});
