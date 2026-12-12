import { describe, expect, it } from "vitest";
import { leggiSalvataggio, nuovaPartita, scegliMazzoIniziale, type Partita } from "../src/avventura/partita.ts";
import { eBase } from "../src/carte/carte.ts";
import {
  BASI_DEL_GIOCO,
  compagnoDelGiorno,
  giornoValido,
  leggiGiorno,
  recordDellaRun,
  recordMigliore,
  semeDelGiorno,
  type RecordGiorno,
} from "../src/scalata/giorno.ts";
import { duelliDellIsola, problemaIsola } from "../src/scalata/mappa.ts";
import { CONCHIGLIE_GIORNO, DUELLI_DEL_GIORNO } from "../src/scalata/numeri.ts";
import { aggiornaDuello, chiudiDuello, nuovaRun, nuovaRunDelGiorno, runValida, type Run } from "../src/scalata/run.ts";
import {
  abbandonaScalataDelGiorno,
  iniziaScalata,
  iniziaScalataDelGiorno,
  riscuotiScalataDelGiorno,
  salvaScalata,
  salvaScalataDelGiorno,
  scalataDiOggi,
} from "../src/scalata/scalata.ts";
import { ALBUM_INIZIALE, alDuelloDavanti, esitoImposto, giocaDuello, passo } from "./scalata-aiuto.ts";

/**
 * La Scalata del giorno (brief §8.4, fase 6 passo A): il giorno e il suo compagno, la run di
 * un'isola uguale per tutto il giorno coi duelli che cambiano a ogni tentativo, il prestito, la
 * Maestria del primo tentativo, il record e il premio della prima vittoria, e i salvataggi.
 */

const GIORNO = "2026-12-10";
/** Il giorno `k` giorni dopo il primo dicembre 2026: una data scritta, mai l'orologio. */
const giorno = (k: number): string => new Date(Date.UTC(2026, 11, 1 + k)).toISOString().slice(0, 10);

/** Una partita con la Scalata aperta. */
const partita = (): Partita => ({ ...scegliMazzoIniziale(nuovaPartita(4), "favillo"), vittorie: { selene: 1 } });
const collezione = (p: Partita): string[] => Object.keys(p.collezione).filter((id) => p.collezione[id] > 0);

/** Porta la run in fondo con le mosse di sempre: vince i primi `vinti` duelli e perde il dopo. */
function finoAllaFine(r0: Run, vinti = Infinity): Run {
  let r = r0;
  let n = 0;
  while (r.fase.f !== "fine") r = r.fase.f === "duello" ? esitoImposto(r, n++ < vinti ? 0 : 1) : passo(r);
  return r;
}

/** Gioca così il tentativo in corso della partita, e lo salva nel posto del giorno. */
const giocaTentativo = (p: Partita, vinti = Infinity): Partita => salvaScalataDelGiorno(p, finoAllaFine(p.scalataDelGiorno!.run!, vinti));

/** La run senza i campi che cambiano da un tentativo all'altro: il caso dei duelli e il tentativo. */
function senzaTentativo(r: Run): Omit<Run, "dadoDuelli" | "tentativo" | "fase"> {
  const { dadoDuelli: _d, tentativo: _t, fase: _f, ...resto } = r;
  return resto;
}

describe("il giorno e il suo compagno", () => {
  it("un giorno si scrive AAAA-MM-GG, come lo scrive `oggi`", () => {
    expect(giornoValido(GIORNO)).toBe(true);
    for (const no of ["10/12/2026", "2026-12-1", "", "oggi", 20261210, null, undefined]) expect(giornoValido(no)).toBe(false);
  });

  it("il seme del giorno dipende dal giorno e dalla cosa, ed è sempre lo stesso", () => {
    expect(semeDelGiorno(GIORNO, "run")).toBe(semeDelGiorno(GIORNO, "run"));
    expect(semeDelGiorno(GIORNO, "run")).not.toBe(semeDelGiorno(GIORNO, "mazzo"));
    expect(semeDelGiorno(GIORNO, "run")).not.toBe(semeDelGiorno(giorno(10), "run"));
    for (let k = 0; k < 50; k++) {
      const s = semeDelGiorno(giorno(k), "run");
      expect(Number.isInteger(s) && s >= 0 && s < 2 ** 31).toBe(true);
    }
  });

  it("il compagno del giorno è una base del gioco, la stessa tutto il giorno, e in un anno escono tutte", () => {
    expect(BASI_DEL_GIOCO.length).toBeGreaterThan(6);
    expect(BASI_DEL_GIOCO.every(eBase)).toBe(true);
    expect(compagnoDelGiorno(GIORNO)).toBe(compagnoDelGiorno(GIORNO));
    const visti = new Set(Array.from({ length: 365 }, (_, k) => compagnoDelGiorno(giorno(k))));
    expect([...visti].every((id) => BASI_DEL_GIOCO.includes(id))).toBe(true);
    expect(visti.size).toBe(BASI_DEL_GIOCO.length);
  });
});

describe("la run del giorno", () => {
  const coll = collezione(partita());

  it("un'isola sola, la prima, fra 2 e 4 duelli col boss, alla Quota 0, e si salva", () => {
    // Erano 3–4 fino alla mattina del 12/12/2026: adesso nella riga dei duelli c'è un allenamento,
    // e il duello normale è una scelta. Miniboss e boss restano obbligati.
    expect(DUELLI_DEL_GIORNO).toEqual({ minimo: 2, massimo: 4 });
    for (let k = 0; k < 60; k++) {
      const r = nuovaRunDelGiorno(coll, giorno(k), 1, 7);
      expect(r.isole).toHaveLength(1);
      expect(problemaIsola(r.isole[0])).toBeNull();
      // La prima isola comincia dalla riga dei duelli: due duelli normali e un allenamento.
      expect(r.isole[0].righe[0].map((t) => t.tipo).sort()).toEqual(["allenamento", "duello", "duello"]);
      const d = duelliDellIsola(r.isole[0]);
      expect([d.minimo + 1, d.massimo + 1]).toEqual([DUELLI_DEL_GIORNO.minimo, DUELLI_DEL_GIORNO.massimo]);
      expect(r.ordini.boss).toHaveLength(1);
      expect(r.quota).toBe(0);
      expect(r.compagno).toBe(compagnoDelGiorno(giorno(k)));
      expect(r.giorno).toBe(giorno(k));
      expect(runValida(r)).toBe(true);
    }
  });

  it("dalla data vengono compagno, mappa, sfidanti e mazzo: due tentativi dello stesso giorno sono la stessa run", () => {
    const a = nuovaRunDelGiorno(coll, GIORNO, 1, 11);
    const b = nuovaRunDelGiorno(coll, GIORNO, 2, 99_999);
    expect(senzaTentativo(b)).toEqual(senzaTentativo(a));
    expect(b.dadoDuelli).not.toEqual(a.dadoDuelli);
    // Un altro giorno è un'altra run.
    const altro = nuovaRunDelGiorno(coll, giorno(40), 1, 11);
    expect(altro.isole).not.toEqual(a.isole);
  });

  it("i mescolamenti dei duelli no: lo stesso sfidante, mescolato in un altro modo a ogni tentativo", () => {
    const primo = (semeDuelli: number) => alDuelloDavanti(nuovaRunDelGiorno(coll, GIORNO, 1, semeDuelli));
    const a = primo(11);
    const b = primo(99_999);
    if (a.fase.f !== "duello" || b.fase.f !== "duello") throw new Error("Il primo passo non porta al duello.");
    expect(b.fase.sfidante).toEqual(a.fase.sfidante);
    expect(b.fase.stato.seme).not.toBe(a.fase.stato.seme);
    expect(b.fase.stato.giocatori[0].mano).not.toEqual(a.fase.stato.giocatori[0].mano);
    // Lo stesso caso dei duelli dà lo stesso duello.
    expect(primo(11)).toEqual(a);
  });

  it("anche le ricompense vengono dalla data: con le stesse scelte, gli stessi duelli e le stesse offerte", () => {
    const a = finoAllaFine(nuovaRunDelGiorno(coll, GIORNO, 1, 11));
    const b = finoAllaFine(nuovaRunDelGiorno(coll, GIORNO, 2, 99_999));
    expect(b.mazzo).toEqual(a.mazzo);
    expect(b.ninnoli).toEqual(a.ninnoli);
    expect(b.potenziate).toEqual(a.potenziate);
    expect(b.perle).toBe(a.perle);
    expect(b.diario.map((d) => d.sfidante)).toEqual(a.diario.map((d) => d.sfidante));
  });

  it("battuto il boss dell'isola la run è vinta, e non dà Monetine", () => {
    const r = finoAllaFine(nuovaRunDelGiorno(coll, GIORNO, 1, 11));
    expect(r.fase).toEqual({ f: "fine", vinta: true, conchiglie: 0 });
    expect(r.diario.length).toBeGreaterThanOrEqual(DUELLI_DEL_GIORNO.minimo);
    expect(r.diario.length).toBeLessThanOrEqual(DUELLI_DEL_GIORNO.massimo);
    expect(r.diario[r.diario.length - 1].ruolo).toBe("boss");
    expect(r.diario.every((d) => d.isola === 0)).toBe(true);
    const persa = finoAllaFine(nuovaRunDelGiorno(coll, GIORNO, 1, 11), 1);
    expect(persa.fase).toEqual({ f: "fine", vinta: false, conchiglie: 0 });
  });

  it("si gioca davvero: tre o quattro duelli veri, dall'inizio alla fine", () => {
    let r = nuovaRunDelGiorno(coll, GIORNO, 1, 11);
    for (let passi = 0; passi < 100 && r.fase.f !== "fine"; passi++) {
      if (r.fase.f !== "duello") r = passo(r);
      else {
        const s = giocaDuello(r.fase.stato, r.fase.sfidante, 2);
        expect(s.fase).toBe("fine");
        r = chiudiDuello(aggiornaDuello(r, s));
      }
    }
    expect(r.fase.f).toBe("fine");
    expect(runValida(r)).toBe(true);
    expect(r.diario.length).toBeGreaterThan(0);
  });

  it("il compagno che non hai te lo presta il gioco; quello che hai, no", () => {
    const prestato = Array.from({ length: 60 }, (_, k) => giorno(k)).find((g) => !coll.includes(compagnoDelGiorno(g)))!;
    expect(prestato).toBeDefined();
    const r = nuovaRunDelGiorno(coll, prestato, 1, 11);
    expect(r.prestato).toBe(true);
    expect(r.album).toContain(r.compagno);
    expect(r.mazzo).toContain(r.compagno);
    expect(runValida(r)).toBe(true);
    const mio = nuovaRunDelGiorno([...coll, r.compagno], prestato, 1, 11);
    expect(mio.prestato).toBeUndefined();
    expect("prestato" in mio).toBe(false);
  });

  it("la Maestria conta solo il primo tentativo, e mai per il compagno in prestito", () => {
    const g = Array.from({ length: 60 }, (_, k) => giorno(k)).find((x) => !coll.includes(compagnoDelGiorno(x)))!;
    const mio = [...coll, compagnoDelGiorno(g)];
    const primo = finoAllaFine(nuovaRunDelGiorno(mio, g, 1, 11));
    expect(primo.puntiMaestria?.[primo.compagno]).toBeGreaterThan(0);
    const secondo = finoAllaFine(nuovaRunDelGiorno(mio, g, 2, 11));
    expect(secondo.puntiMaestria).toBeUndefined();
    const inPrestito = finoAllaFine(nuovaRunDelGiorno(coll, g, 1, 11));
    expect(inPrestito.puntiMaestria?.[inPrestito.compagno]).toBeUndefined();
    // Le altre basi del mazzo sono tue, e i loro punti li prendono.
    const altre = Object.keys(inPrestito.puntiMaestria ?? {});
    expect(altre.length).toBeGreaterThan(0);
    expect(altre.every((id) => id !== inPrestito.compagno && inPrestito.mazzo.includes(id))).toBe(true);
  });

  it("una run del giorno scritta male non passa, e i campi del giorno non stanno in una run normale", () => {
    const r = nuovaRunDelGiorno(coll, GIORNO, 1, 11);
    const normale = nuovaRun(ALBUM_INIZIALE, "favillo", 3);
    expect(runValida(normale)).toBe(true);
    expect(runValida({ ...r, giorno: "ieri" })).toBe(false);
    expect(runValida({ ...r, quota: 1 })).toBe(false);
    expect(runValida({ ...r, tentativo: 0 })).toBe(false);
    expect(runValida({ ...r, tentativo: 1.5 })).toBe(false);
    expect(runValida({ ...r, prestato: false as unknown as true })).toBe(false);
    expect(runValida({ ...r, dadoDuelli: undefined })).toBe(false);
    expect(runValida({ ...r, dadoDuelli: { seme: "7" as unknown as number } })).toBe(false);
    expect(runValida({ ...r, dove: { isola: 1, riga: -1, tappa: 0 } })).toBe(false);
    // Tre isole con la data, o un'isola sola senza: tutte e due non vanno.
    expect(runValida({ ...normale, giorno: GIORNO, tentativo: 1, dadoDuelli: { seme: 1 } })).toBe(false);
    expect(runValida({ ...r, giorno: undefined, tentativo: undefined, dadoDuelli: undefined })).toBe(false);
    expect(runValida({ ...normale, tentativo: 1 })).toBe(false);
    expect(runValida({ ...normale, dadoDuelli: { seme: 1 } })).toBe(false);
    expect(() => nuovaRunDelGiorno(coll, "10 dicembre", 1, 11)).toThrow(/non è un giorno/);
  });
});

describe("il record", () => {
  const rec = (vinta: boolean, vinti: number, turni: number): RecordGiorno => ({ vinta, vinti, turni });

  it("prima chi vince, poi più duelli vinti, poi meno turni; a pari tutto resta quello di prima", () => {
    expect(recordMigliore(rec(false, 0, 10), null)).toBe(true);
    expect(recordMigliore(rec(true, 3, 90), rec(false, 3, 20))).toBe(true);
    expect(recordMigliore(rec(false, 3, 20), rec(true, 3, 90))).toBe(false);
    expect(recordMigliore(rec(false, 2, 90), rec(false, 1, 20))).toBe(true);
    expect(recordMigliore(rec(true, 4, 50), rec(true, 3, 40))).toBe(true);
    expect(recordMigliore(rec(true, 3, 30), rec(true, 3, 40))).toBe(true);
    expect(recordMigliore(rec(true, 3, 40), rec(true, 3, 40))).toBe(false);
  });

  it("il record di una run: vinta, duelli vinti, turni di tutti i duelli", () => {
    const coll = collezione(partita());
    const r = finoAllaFine(nuovaRunDelGiorno(coll, GIORNO, 1, 11), 1);
    expect(recordDellaRun(r)).toEqual({ vinta: false, vinti: 1, turni: r.diario.reduce((t, d) => t + d.turni, 0) });
  });
});

describe("la Scalata del giorno nella partita", () => {
  it("si apre con la Scalata, vuole un giorno scritto bene e una run del giorno per volta", () => {
    expect(() => iniziaScalataDelGiorno(scegliMazzoIniziale(nuovaPartita(4), "favillo"), GIORNO)).toThrow(/primo campione/);
    expect(() => iniziaScalataDelGiorno(partita(), "oggi")).toThrow(/non è un giorno/);
    const p = iniziaScalataDelGiorno(partita(), GIORNO);
    expect(p.scalataDelGiorno).toMatchObject({ giorno: GIORNO, tentativi: 1, record: null, premiata: false });
    expect(p.scalataDelGiorno!.run!.tentativo).toBe(1);
    expect(() => iniziaScalataDelGiorno(p, GIORNO)).toThrow(/già in corso/);
    const finita = giocaTentativo(p);
    expect(() => iniziaScalataDelGiorno(finita, GIORNO)).toThrow(/riscuotila/);
  });

  it("convive con una Scalata normale in corso: due posti, due run", () => {
    const p = iniziaScalataDelGiorno(iniziaScalata(partita(), "favillo"), GIORNO);
    expect(p.scalata).not.toBeNull();
    expect(p.scalata!.giorno).toBeUndefined();
    expect(p.scalataDelGiorno!.run).not.toBeNull();
    const finita = riscuotiScalataDelGiorno(giocaTentativo(p)).partita;
    expect(finita.scalata).toEqual(p.scalata);
    // Le due run non si salvano una al posto dell'altra.
    expect(() => salvaScalata(p, p.scalataDelGiorno!.run!)).toThrow(/non si può salvare/);
    expect(() => salvaScalataDelGiorno(p, p.scalata!)).toThrow(/non si può salvare/);
  });

  it("la run di un tentativo di prima non prende il posto di quella nuova, né salvando né rileggendo", () => {
    const p1 = iniziaScalataDelGiorno(partita(), GIORNO);
    const vecchia = finoAllaFine(p1.scalataDelGiorno!.run!);
    const p2 = iniziaScalataDelGiorno(riscuotiScalataDelGiorno(salvaScalataDelGiorno(p1, vecchia)).partita, GIORNO);
    // Una copia del primo tentativo, finita, darebbe di nuovo la sua Maestria.
    expect(vecchia.puntiMaestria).toBeDefined();
    expect(() => salvaScalataDelGiorno(p2, vecchia)).toThrow(/non si può salvare/);
    const letta = leggiSalvataggio({ ...p2, scalataDelGiorno: { ...p2.scalataDelGiorno!, run: vecchia } }).partita;
    expect(letta.scalataDelGiorno).toMatchObject({ giorno: GIORNO, tentativi: 2, run: null });
  });

  it("ogni tentativo ha duelli suoi: il dado della partita va avanti", () => {
    const p1 = iniziaScalataDelGiorno(partita(), GIORNO);
    const p2 = iniziaScalataDelGiorno(riscuotiScalataDelGiorno(giocaTentativo(p1)).partita, GIORNO);
    const [a, b] = [p1.scalataDelGiorno!.run!, p2.scalataDelGiorno!.run!];
    expect(b.tentativo).toBe(2);
    expect(p2.scalataDelGiorno!.tentativi).toBe(2);
    expect(senzaTentativo(b)).toEqual(senzaTentativo(a));
    expect(b.dadoDuelli).not.toEqual(a.dadoDuelli);
  });

  it("la prima vittoria del giorno dà il premio piccolo, una volta; il record resta il migliore", () => {
    const p0 = partita();
    const persa = riscuotiScalataDelGiorno(giocaTentativo(iniziaScalataDelGiorno(p0, GIORNO), 1));
    expect(persa.conchiglie).toBe(0);
    expect(persa.record).toBe(true);
    expect(persa.partita.conchiglie).toBe(p0.conchiglie);
    expect(persa.partita.scalataDelGiorno).toMatchObject({ tentativi: 1, premiata: false, run: null });
    expect(persa.partita.scalataDelGiorno!.record).toMatchObject({ vinta: false, vinti: 1 });

    const vinta = riscuotiScalataDelGiorno(giocaTentativo(iniziaScalataDelGiorno(persa.partita, GIORNO)));
    expect(CONCHIGLIE_GIORNO).toBe(50);
    expect(vinta.conchiglie).toBe(CONCHIGLIE_GIORNO);
    expect(vinta.record).toBe(true);
    expect(vinta.partita.conchiglie).toBe(p0.conchiglie + CONCHIGLIE_GIORNO);
    expect(vinta.partita.scalataDelGiorno).toMatchObject({ tentativi: 2, premiata: true, run: null });
    expect(vinta.partita.scalataDelGiorno!.record!.vinta).toBe(true);

    const ancora = riscuotiScalataDelGiorno(giocaTentativo(iniziaScalataDelGiorno(vinta.partita, GIORNO)));
    expect(ancora.conchiglie).toBe(0);
    expect(ancora.partita.conchiglie).toBe(vinta.partita.conchiglie);
    const dopo = riscuotiScalataDelGiorno(giocaTentativo(iniziaScalataDelGiorno(ancora.partita, GIORNO), 0));
    expect(dopo.record).toBe(false);
    expect(dopo.partita.scalataDelGiorno!.record).toEqual(ancora.partita.scalataDelGiorno!.record);
    expect(dopo.partita.scalataDelGiorno!.tentativi).toBe(4);
  });

  it("si riscuote una volta sola, e la Maestria solo col primo tentativo", () => {
    const p = iniziaScalataDelGiorno(partita(), GIORNO);
    const prima = riscuotiScalataDelGiorno(giocaTentativo(p));
    expect(() => riscuotiScalataDelGiorno(prima.partita)).toThrow(/Non c'è una Scalata del giorno finita/);
    expect(() => riscuotiScalataDelGiorno(p)).toThrow(/Non c'è una Scalata del giorno finita/);
    const r = giocaTentativo(p).scalataDelGiorno!.run!;
    expect(Object.keys(r.puntiMaestria ?? {}).length).toBeGreaterThan(0);
    for (const [id, n] of Object.entries(r.puntiMaestria ?? {})) expect(prima.partita.maestria[id]).toBe(n);
    const seconda = riscuotiScalataDelGiorno(giocaTentativo(iniziaScalataDelGiorno(prima.partita, GIORNO)));
    expect(seconda.partita.maestria).toEqual(prima.partita.maestria);
    expect(seconda.saliti).toEqual([]);
  });

  it("non scrive nel diario della Scalata, e non apre Quote", () => {
    const p = riscuotiScalataDelGiorno(giocaTentativo(iniziaScalataDelGiorno(partita(), GIORNO))).partita;
    expect(p.diario).toEqual({});
    expect(p.quotaAperta).toBe(0);
  });

  it("un giorno nuovo riparte da zero; la run di ieri resta di ieri", () => {
    const ieri = giorno(8);
    const p = riscuotiScalataDelGiorno(giocaTentativo(iniziaScalataDelGiorno(partita(), ieri))).partita;
    expect(p.scalataDelGiorno).toMatchObject({ giorno: ieri, tentativi: 1, premiata: true });
    expect(scalataDiOggi(p, GIORNO)).toMatchObject({ tentativi: 0, record: null, premiata: false, compagno: compagnoDelGiorno(GIORNO) });
    expect(scalataDiOggi(p, ieri)).toMatchObject({ tentativi: 1, premiata: true });
    const oggi = iniziaScalataDelGiorno(p, GIORNO);
    expect(oggi.scalataDelGiorno).toMatchObject({ giorno: GIORNO, tentativi: 1, record: null, premiata: false });
    // Una run cominciata ieri si finisce e si riscuote per ieri, anche se oggi è un altro giorno.
    const inCorso = iniziaScalataDelGiorno(partita(), ieri);
    expect(() => iniziaScalataDelGiorno(inCorso, GIORNO)).toThrow(/già in corso/);
    const riscossa = riscuotiScalataDelGiorno(giocaTentativo(inCorso)).partita;
    expect(riscossa.scalataDelGiorno!.giorno).toBe(ieri);
  });

  it("la vista del giorno dice il compagno e se è in prestito", () => {
    const p = partita();
    const g = Array.from({ length: 60 }, (_, k) => giorno(k)).find((x) => !collezione(p).includes(compagnoDelGiorno(x)))!;
    expect(scalataDiOggi(p, g)).toEqual({ compagno: compagnoDelGiorno(g), prestato: true, tentativi: 0, record: null, premiata: false });
    p.collezione[compagnoDelGiorno(g)] = 1;
    expect(scalataDiOggi(p, g).prestato).toBe(false);
  });

  it("abbandonare chiude il tentativo come perso, coi duelli già vinti nel record", () => {
    expect(() => abbandonaScalataDelGiorno(partita())).toThrow(/da abbandonare/);
    let p = iniziaScalataDelGiorno(partita(), GIORNO);
    let r = p.scalataDelGiorno!.run!;
    while (r.fase.f !== "duello") r = passo(r);
    r = esitoImposto(r, 0);
    while (r.fase.f !== "duello") r = passo(r);
    p = salvaScalataDelGiorno(p, r);
    const via = abbandonaScalataDelGiorno(p);
    expect(via.conchiglie).toBe(0);
    expect(via.partita.scalataDelGiorno).toMatchObject({ tentativi: 1, premiata: false, run: null });
    expect(via.partita.scalataDelGiorno!.record).toMatchObject({ vinta: false, vinti: 1 });
    // Una run già finita si riscuote com'è.
    const finita = giocaTentativo(iniziaScalataDelGiorno(via.partita, GIORNO));
    expect(abbandonaScalataDelGiorno(finita).conchiglie).toBe(CONCHIGLIE_GIORNO);
  });
});

describe("i salvataggi", () => {
  it("un salvataggio di prima, senza la Scalata del giorno, si legge come prima", () => {
    const vecchio = partita() as Partial<Partita>;
    delete vecchio.scalataDelGiorno;
    const { partita: letta } = leggiSalvataggio(vecchio as Partita);
    expect(letta.scalataDelGiorno).toBeNull();
  });

  it("la Scalata del giorno torna com'era, run in corso compresa", () => {
    let p = iniziaScalataDelGiorno(partita(), GIORNO);
    p = salvaScalataDelGiorno(p, passo(p.scalataDelGiorno!.run!));
    const letta = leggiSalvataggio(JSON.parse(JSON.stringify(p))).partita;
    expect(letta.scalataDelGiorno).toEqual(p.scalataDelGiorno);
    const riscossa = riscuotiScalataDelGiorno(giocaTentativo(p)).partita;
    expect(leggiSalvataggio(JSON.parse(JSON.stringify(riscossa))).partita.scalataDelGiorno).toEqual(riscossa.scalataDelGiorno);
  });

  it("una Scalata del giorno rovinata si perde; una run rovinata o di un altro giorno, solo lei", () => {
    const p = iniziaScalataDelGiorno(partita(), GIORNO);
    const g = p.scalataDelGiorno!;
    const legge = (x: unknown) => leggiSalvataggio({ ...p, scalataDelGiorno: x } as Partita).partita.scalataDelGiorno;
    for (const rotta of [{ ...g, giorno: "ieri" }, { ...g, tentativi: -1 }, { ...g, premiata: "no" }, { ...g, record: { vinta: true } }, "tante", 3]) {
      expect(legge(rotta)).toBeNull();
    }
    expect(leggiGiorno({ ...g, record: undefined })).toBeNull();
    expect(legge({ ...g, run: { ...g.run!, giorno: giorno(3) } })).toEqual({ ...g, run: null });
    expect(legge({ ...g, run: { ...g.run!, mazzo: [] } })).toEqual({ ...g, run: null });
    // Una run del giorno nel posto della Scalata normale non si legge.
    expect(leggiSalvataggio({ ...p, scalata: g.run } as Partita).partita.scalata).toBeNull();
  });
});
