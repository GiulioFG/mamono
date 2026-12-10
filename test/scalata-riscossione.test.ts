import { describe, expect, it } from "vitest";
import { nuovaPartita, scegliMazzoIniziale, type Partita } from "../src/avventura/partita.ts";
import { chiaveAspetto } from "../src/carte/aspetti.ts";
import { livelloMaestria, sommaPunti } from "../src/scalata/maestria.ts";
import { CONCHIGLIE_GIORNO, QUOTA_MASSIMA, SOGLIE_MAESTRIA } from "../src/scalata/numeri.ts";
import type { Run } from "../src/scalata/run.ts";
import {
  abbandonaScalata,
  abbandonaScalataDelGiorno,
  iniziaScalata,
  iniziaScalataDelGiorno,
  riscuotiScalata,
  riscuotiScalataDelGiorno,
  salvaScalata,
  salvaScalataDelGiorno,
} from "../src/scalata/scalata.ts";
import { esitoImposto, passo } from "./scalata-aiuto.ts";

/**
 * La riscossione (fase 6 passo A): una run finita, vinta, persa o abbandonata, aggiorna Quota
 * aperta, diario e Maestria una volta sola, e dice al riepilogo cosa ha dato (la Quota nuova, le
 * basi salite). Lo stesso per la Scalata del giorno, che sta nel suo posto e non tocca l'altra.
 */

const GIORNO = "2026-12-10";

/** Una partita con la Scalata aperta e la Quota `aperta` già aperta. */
const partita = (aperta = 0): Partita => ({ ...scegliMazzoIniziale(nuovaPartita(4), "favillo"), vittorie: { selene: 1 }, quotaAperta: aperta });

/** Porta la run in fondo con le mosse di sempre: vince i primi `vinti` duelli e perde il dopo. */
function finoAllaFine(r0: Run, vinti = Infinity): Run {
  let r = r0;
  let n = 0;
  while (r.fase.f !== "fine") r = r.fase.f === "duello" ? esitoImposto(r, n++ < vinti ? 0 : 1) : passo(r);
  return r;
}

/** Va avanti fino al prossimo duello, con le mosse di sempre. */
function alProssimoDuello(r0: Run): Run {
  let r = r0;
  while (r.fase.f !== "duello") r = passo(r);
  return r;
}

/**
 * La partita `p0` con una run di Favillo alla Quota `quota` giocata fino in fondo (`vinti` come in
 * `finoAllaFine`), con colpo e KO del compagno scritti a mano: gli esiti imposti non ne fanno.
 */
function conRunFinita(p0: Partita, quota: number, vinti = Infinity): Partita {
  const p = iniziaScalata(p0, "favillo", quota);
  return salvaScalata(p, { ...finoAllaFine(p.scalata!, vinti), imprese: { colpo: 70, ko: 2 } });
}

describe("la riscossione di una run", () => {
  it("vinta, apre la Quota dopo, aggiorna diario e Maestria, e lo dice al riepilogo", () => {
    const p = conRunFinita(partita(2), 2);
    const punti = p.scalata!.puntiMaestria!;
    const esito = riscuotiScalata(p);
    expect(esito.quotaNuova).toBe(3);
    expect(esito.partita.quotaAperta).toBe(3);
    expect(esito.partita.diario.favillo).toMatchObject({ quota: 2, colpo: 70, ko: 2 });
    expect(esito.partita.maestria).toEqual(punti);
    const attesi = Object.entries(punti)
      .filter(([, n]) => livelloMaestria(n) > 0)
      .map(([base, n]) => ({ base, da: 0, a: livelloMaestria(n) }));
    expect(attesi.length).toBeGreaterThan(0);
    expect(esito.saliti).toEqual(attesi);
  });

  it("una volta sola: dopo, la run non c'è più, e riscuotere o abbandonare di nuovo lancia", () => {
    const p = conRunFinita(partita(2), 2);
    const esito = riscuotiScalata(p);
    expect(esito.partita.scalata).toBeNull();
    expect(() => riscuotiScalata(esito.partita)).toThrow(/Non c'è una Scalata finita/);
    expect(() => abbandonaScalata(esito.partita)).toThrow(/da abbandonare/);
    // La partita di prima non cambia: riscuoterla di nuovo dà la stessa riscossa, non il doppio.
    const prima = structuredClone(p);
    expect(riscuotiScalata(p)).toEqual(esito);
    expect(p).toEqual(prima);
  });

  it("persa, o vinta sotto la Quota aperta, non apre niente: niente Quota nuova", () => {
    const persa = riscuotiScalata(conRunFinita(partita(2), 2, 1));
    expect(persa.quotaNuova).toBeNull();
    expect(persa.partita.quotaAperta).toBe(2);
    expect(persa.partita.diario.favillo).toMatchObject({ quota: null, veloce: null, colpo: 70, ko: 2 });
    const bassa = riscuotiScalata(conRunFinita(partita(2), 0));
    expect(bassa.quotaNuova).toBeNull();
    expect(bassa.partita.quotaAperta).toBe(2);
    expect(bassa.partita.diario.favillo.quota).toBe(0);
    const inCima = riscuotiScalata(conRunFinita(partita(QUOTA_MASSIMA), QUOTA_MASSIMA));
    expect(inCima.quotaNuova).toBeNull();
    expect(inCima.partita.quotaAperta).toBe(QUOTA_MASSIMA);
    expect(inCima.partita.diario.favillo.quota).toBe(QUOTA_MASSIMA);
  });

  it("abbandonata: una volta, coi punti e il diario dei duelli chiusi, e nessuna Quota", () => {
    let p = iniziaScalata(partita(1), "favillo", 1);
    const r = alProssimoDuello(esitoImposto(alProssimoDuello(p.scalata!), 0));
    p = salvaScalata(p, { ...r, imprese: { colpo: 40, ko: 1 } });
    const via = abbandonaScalata(p);
    expect(via.quotaNuova).toBeNull();
    expect(via.partita.quotaAperta).toBe(1);
    expect(via.partita.diario.favillo).toMatchObject({ quota: null, colpo: 40, ko: 1 });
    expect(via.partita.maestria).toEqual(r.puntiMaestria);
    expect(via.saliti).toEqual([]);
    expect(() => abbandonaScalata(via.partita)).toThrow(/da abbandonare/);
    expect(() => riscuotiScalata(via.partita)).toThrow(/Non c'è una Scalata finita/);
  });

  it("la cromatica del livello 5 arriva una volta: la run dopo non la ridà e non dà Conchiglie", () => {
    const p0 = { ...partita(), maestria: { favillo: SOGLIE_MAESTRIA[5] - 1 } };
    const prima = riscuotiScalata(conRunFinita(p0, 0));
    expect(prima.saliti.find((s) => s.base === "favillo")).toEqual({ base: "favillo", da: 4, a: 5, cromatica: "nuova" });
    expect(prima.partita.aspetti[chiaveAspetto({ carta: "favillo", cromatico: true })]).toBe(1);
    const seconda = riscuotiScalata(conRunFinita(prima.partita, 0));
    expect(seconda.saliti.find((s) => s.base === "favillo")).toBeUndefined();
    expect(seconda.partita.conchiglie).toBe(prima.partita.conchiglie + seconda.conchiglie);
    expect(seconda.partita.aspetti).toEqual(prima.partita.aspetti);
  });
});

describe("la riscossione della Scalata del giorno", () => {
  it("una volta sola, senza toccare la run normale; la Maestria delle due run si somma una volta ciascuna", () => {
    let p = iniziaScalataDelGiorno(iniziaScalata(partita(), "favillo"), GIORNO);
    p = salvaScalataDelGiorno(p, finoAllaFine(p.scalataDelGiorno!.run!));
    p = salvaScalata(p, finoAllaFine(p.scalata!));
    const intatta = structuredClone(p);
    const delGiorno = riscuotiScalataDelGiorno(p);
    expect(p).toEqual(intatta);
    expect(delGiorno.conchiglie).toBe(CONCHIGLIE_GIORNO);
    expect(delGiorno.partita.scalata).toEqual(p.scalata);
    expect(() => riscuotiScalataDelGiorno(delGiorno.partita)).toThrow(/Non c'è una Scalata del giorno finita/);
    expect(() => abbandonaScalataDelGiorno(delGiorno.partita)).toThrow(/da abbandonare/);

    const tutto = riscuotiScalata(delGiorno.partita);
    expect(tutto.partita.scalataDelGiorno).toEqual(delGiorno.partita.scalataDelGiorno);
    expect(tutto.partita.maestria).toEqual(sommaPunti(p.scalata!.puntiMaestria, p.scalataDelGiorno!.run!.puntiMaestria ?? {}));
    expect(tutto.partita.conchiglie).toBe(p.conchiglie + delGiorno.conchiglie + tutto.conchiglie);
    // La Quota la apre solo la run normale.
    expect(tutto.quotaNuova).toBe(1);
  });

  it("abbandonata, una volta: il tentativo conta, il premio no", () => {
    let p = iniziaScalataDelGiorno(partita(), GIORNO);
    p = salvaScalataDelGiorno(p, alProssimoDuello(p.scalataDelGiorno!.run!));
    const via = abbandonaScalataDelGiorno(p);
    expect(via.conchiglie).toBe(0);
    expect(via.partita.scalataDelGiorno).toMatchObject({ tentativi: 1, premiata: false, run: null, record: { vinta: false, vinti: 0 } });
    expect(() => abbandonaScalataDelGiorno(via.partita)).toThrow(/da abbandonare/);
    expect(() => riscuotiScalataDelGiorno(via.partita)).toThrow(/Non c'è una Scalata del giorno finita/);
  });
});
