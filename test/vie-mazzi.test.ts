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
 *
 * Rimisurato l'08/12/2026 col gameplay nuovo (fase 1: attacchi gratis, panchina coperta, la
 * taratura minima del §12 del brief del gameplay): Favillo contro Muschietto 44%, Favillo contro
 * Ondina 46%, Muschietto contro Ondina 46%; vie scelte Aggro 40%, Control 30%, Utility 31%; nessun
 * duello a mazzo vuoto, il più lungo al 21° turno. Con altri tre gruppi di semi le coppie stanno
 * fra il 39% e il 47%.
 *
 * Rimisurato lo stesso giorno coi 2 mana al primo turno di chi gioca per secondo, le carte dei
 * rimescolamenti dopo la preparazione e l'Utility con 10 PV in più (passo B-bis, §12 del brief del
 * gameplay): Favillo contro Muschietto 43%, Favillo contro Ondina 44%, Muschietto contro Ondina
 * 45%; vie scelte Aggro 35%, Control 30%, Utility 35%; 2 duelli su 1200 a mazzo vuoto, il più lungo
 * al 22° turno. Con altri tre gruppi di semi le coppie stanno fra il 37% e il 47%.
 *
 * Dagli stessi duelli si contano chi comincia e la durata (brief del gameplay, §9). Chi comincia
 * vinceva il 66%; coi 2 mana di chi gioca per secondo vince il 46% (fra il 48 e il 50% con altri
 * tre gruppi di semi), e il test controlla il 40–60% del brief. La durata è di 5 giri in media; la
 * soglia di 6–10 arriva con la fase 2.
 *
 * Rimisurato coi ruoli e il Risveglio (passo A della fase 2, §13 del brief del gameplay), mazzi
 * com'erano: Favillo contro Muschietto 50%, Favillo contro Ondina 53%, Muschietto contro Ondina
 * 55%; vie scelte Aggro 35%, Control 33%, Utility 32%; nessun duello a mazzo vuoto, il più lungo al
 * 22° turno; chi comincia vince il 46%. La durata sale a 5,4 giri, ancora sotto i 6–10: la soglia
 * arriva con la taratura dei ruoli. Con altri quattro gruppi di semi le coppie stanno fra il 48% e
 * il 56%, chi comincia fra il 45 e il 48%, la durata fra 5,3 e 5,4 giri.
 *
 * Rimisurato con la taratura dei ruoli (passo B della fase 2, §13 del brief del gameplay: la bestia
 * a 120 PV e 40 danni, il Risveglio dal tuo 5° turno a 2 mana, la Carica di fase 1 a 40) e con le
 * correzioni della sua revisione (la ritirata che salva una risvegliata viene prima di
 * un'evoluzione che le toglierebbe il mana): Favillo contro Muschietto 51%, Favillo contro Ondina
 * 50%, Muschietto contro Ondina 56%; vie scelte Aggro 30%, Control 34%, Utility 37%; nessun duello
 * a mazzo vuoto, il più lungo al 21° turno; chi comincia vince il 47%. La durata sale a 6,1 giri
 * (prima degli eventi: vedi sotto). Con altri quattro gruppi di semi le coppie
 * stanno fra il 47% e il 58%, chi comincia fra il 47 e il 51%, la durata fra 6,2 e 6,3 giri: dentro
 * i 6–10 del brief, ma vicina al bordo, quindi anche qui il test ha un margine largo e la banda vera
 * la guarda lo script, che segna chi ne esce.
 *
 * Rimisurato con gli eventi del §5 (fase 3, passo A, con le correzioni della sua revisione: le
 * Stelle cadenti senza la carta), ogni duello col suo, cioè come si gioca: Favillo contro Muschietto
 * 49%, Favillo contro Ondina 51%, Muschietto contro Ondina 59%; vie scelte Aggro 28%, Control 35%,
 * Utility 37%; 2 duelli su 1200 a mazzo vuoto, il più lungo al 22° turno; chi comincia vince il
 * 47%. La durata scende a 5,98 giri, sotto i 6–10: la Burrasca e l'Arsura accorciano i loro duelli
 * di mezzo giro, e l'utente l'08/12 ha deciso di lasciarla così e di provarla giocando (brief,
 * §14). Con gli altri quattro gruppi di semi le coppie stanno fra il 47% e il 56%, chi comincia fra
 * il 44 e il 50%, la durata fra 6,0 e 6,2 giri.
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
        `Chi comincia vince il ${pct(m.fine.primoVince / m.fine.duelli)}; giri medi ${(m.fine.giri / m.fine.duelli).toFixed(1)}`,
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

  it("chi comincia vince fra il 40 e il 60% dei duelli", () => {
    expect(m.fine.primoVince / m.fine.duelli).toBeGreaterThanOrEqual(0.4);
    expect(m.fine.primoVince / m.fine.duelli).toBeLessThanOrEqual(0.6);
  });

  // La durata (brief del gameplay, §9) sta sui semi del test a 5,98 giri con gli eventi del seme
  // accesi (6,1 prima degli eventi): sotto i 6 del brief, e 8 centesimi sopra la soglia di 5,9.
  // Burrasca e Arsura accorciano i loro duelli di mezzo giro, e l'utente l'08/12 ha deciso di
  // lasciare la durata così e di provarla giocando (brief, §14): la soglia non si tocca. Il margine
  // è stretto, quindi un ritocco qualunque può farla diventare rossa per i semi e non per le regole:
  // prima di cambiare qualcosa si guarda lo script sui cinque gruppi (oggi 5,98–6,2 giri). La soglia
  // tiene fuori i 5,4 giri di prima della taratura e le varianti scartate perché non allungavano
  // abbastanza (su questi semi, prima degli eventi, la bestia a 120 PV e 50 danni faceva 5,77 giri,
  // la bestia com'era 5,60). Sopra, 3 decimi.
  it("un duello dura in media fra 5,9 e 10,3 giri (la banda del brief, 6–10, la guarda lo script)", () => {
    expect(m.fine.giri / m.fine.duelli).toBeGreaterThanOrEqual(5.9);
    expect(m.fine.giri / m.fine.duelli).toBeLessThanOrEqual(10.3);
  });
});
