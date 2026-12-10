import { describe, expect, it } from "vitest";
import { nuovaPartita, scegliMazzoIniziale, type Partita } from "../src/avventura/partita.ts";
import { carta } from "../src/carte/carte.ts";
import { livelloMaestria } from "../src/scalata/maestria.ts";
import { compagnoDelGiorno } from "../src/scalata/giorno.ts";
import { CONCHIGLIE_GIORNO, CONCHIGLIE_MAESTRIA, QUOTA_MASSIMA, SOGLIE_MAESTRIA } from "../src/scalata/numeri.ts";
import { QUOTE, quotaApertaDopo } from "../src/scalata/quote.ts";
import { prossimeTappe, scegliTappa, tipoDellaTappa, type Run } from "../src/scalata/run.ts";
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
import {
  abbandonaConRiepilogo,
  anteprimaAbbandono,
  chiudiDuelloDellaRun,
  comeSiApreLaProssima,
  conDuelloSalvato,
  doveSei,
  duelloDellaRun,
  giornoVista,
  maestriaDellaBase,
  novitaDelGiorno,
  novitaDellaRiscossa,
  pagineDelDiario,
  postoDi,
  premioInParole,
  quandoInParole,
  quoteDaScegliere,
  recordDelDiario,
  recordInParole,
  regoleInParole,
  riepilogoRun,
  runDelPosto,
  salitaVista,
  titoloSfidante,
  voceScalata,
  vociEntrata,
} from "../src/schermi/scalata-calcoli.ts";
import { esitoImposto, passo } from "./scalata-aiuto.ts";

/**
 * Lo schermo della fase 6 (passo C): i conti puri di Quote, riepilogo, diario, Maestria e Scalata
 * del giorno (`schermi/scalata-calcoli.ts`). Le frasi delle regole vengono dai dati del motore
 * (`QUOTE`): i test lo controllano confrontandole con quelli, non con un testo scritto qui, così
 * una taratura del passo B non li fa diventare rossi.
 */

const apertaCon = (compagno: string, seme = 4): Partita => ({ ...scegliMazzoIniziale(nuovaPartita(seme), compagno), vittorie: { selene: 1 } });

/** Il giorno delle prove: una data scritta, mai l'orologio. */
const GIORNO = "2026-12-10";

/** Porta la run in fondo con le mosse di sempre: vince i primi `vinti` duelli e perde il dopo. */
function finoAllaFine(r0: Run, vinti = Infinity): Run {
  let r = r0;
  let n = 0;
  while (r.fase.f !== "fine") r = r.fase.f === "duello" ? esitoImposto(r, n++ < vinti ? 0 : 1) : passo(r);
  return r;
}

/** La partita con una run di Favillo alla Quota `quota` finita (`vinti` come in `finoAllaFine`), con colpo e KO scritti a mano. */
function conRunFinita(p0: Partita, quota: number, vinti = Infinity, colpo = 70): Partita {
  const p = iniziaScalata(p0, "favillo", quota);
  return salvaScalata(p, { ...finoAllaFine(p.scalata!, vinti), imprese: { colpo, ko: 2 } });
}

/** La run alla prima tappa da duello della prima riga: in duello, con lo sfidante deciso. */
function inDuello(r: Run): Run {
  const p = prossimeTappe(r);
  const k = p.tappe.find((t) => ["duello", "miniboss", "boss"].includes(tipoDellaTappa(r, p.riga, p.isola, t)))!;
  return scegliTappa(r, k);
}

describe("le Quote a video", () => {
  it("le regole di una Quota sono quelle dei dati, tutte quelle fino a lei", () => {
    expect(regoleInParole(0)).toEqual([QUOTE[0]]);
    for (let q = 1; q <= QUOTA_MASSIMA; q++) {
      const regole = regoleInParole(q);
      expect(regole).toHaveLength(q);
      expect(regole).toEqual(QUOTE.slice(1, q + 1));
      expect(regole[q - 1]).toBe(QUOTE[q]);
    }
  });

  it("la scelta: tutte le Quote, aperte fino alla più alta, ognuna con la sua regola", () => {
    const quote = quoteDaScegliere({ quotaAperta: 3 });
    expect(quote).toHaveLength(QUOTA_MASSIMA + 1);
    expect(quote.filter((q) => q.aperta).map((q) => q.numero)).toEqual([0, 1, 2, 3]);
    quote.forEach((q, n) => {
      expect(q.numero).toBe(n);
      expect(q.regola).toBe(QUOTE[n]);
    });
    expect(quoteDaScegliere({ quotaAperta: 0 }).filter((q) => q.aperta)).toHaveLength(1);
  });

  it("come si apre la prossima: la Quota da vincere è quella che per il motore la apre", () => {
    for (let a = 0; a < QUOTA_MASSIMA; a++) {
      const frase = comeSiApreLaProssima({ quotaAperta: a });
      const q = Number(/alla Quota (\d+)/.exec(frase)![1]);
      expect(frase).toContain(`si apre la ${a + 1}`);
      expect(quotaApertaDopo(a, q, true)).toBeGreaterThan(a);
      if (q > 0) expect(quotaApertaDopo(a, q - 1, true)).toBe(a);
    }
    expect(comeSiApreLaProssima({ quotaAperta: QUOTA_MASSIMA })).toMatch(/tutte/);
  });

  it("la Quota della run si vede nella voce e nel duello, e alla Quota 0 il duello resta com'era", () => {
    const p = { ...apertaCon("favillo"), quotaAperta: 3 };
    const alta = iniziaScalata(p, "favillo", 3);
    expect(alta.scalata!.quota).toBe(3);
    expect(voceScalata(alta).testo).toContain(`${carta("favillo").nome} alla Quota 3:`);
    const d = duelloDellaRun(salvaScalata(alta, inDuello(alta.scalata!)))!;
    expect(d.avversario.titolo).toMatch(/· Quota 3$/);
    expect(d.avversario.titolo).toBe(titoloSfidante(d.sfidante, 0, 3));

    const zero = iniziaScalata(p, "favillo", 0);
    expect(voceScalata(zero).testo).not.toMatch(/Quota/);
    const d0 = duelloDellaRun(salvaScalata(zero, inDuello(zero.scalata!)))!;
    expect(d0.avversario.titolo).not.toMatch(/Quota/);
    expect(d0.avversario.titolo).toBe(titoloSfidante(d0.sfidante, 0));
  });
});

describe("il riepilogo: la Quota che si apre, la Maestria, il diario", () => {
  it("i premi della Maestria in parole, livello per livello, anche più d'uno in una run", () => {
    const nome = carta("favillo").nome;
    expect(premioInParole("favillo", { p: "cornice", metallo: "argento" })).toBe("Cornice d'argento");
    expect(premioInParole("favillo", { p: "titolo", titolo: "Amico di X" })).toBe("Il titolo «Amico di X»");
    expect(salitaVista({ base: "favillo", da: 0, a: 2 })).toEqual({ base: "favillo", nome, da: 0, a: 2, premi: ["Cornice di bronzo", `Il titolo «Amico di ${nome}»`] });
    expect(salitaVista({ base: "favillo", da: 4, a: 5, cromatica: "nuova" }).premi).toEqual(["Cornice d'oro", `La cromatica di ${nome}`]);
    const gia = salitaVista({ base: "favillo", da: 4, a: 5, cromatica: "conchiglie" }).premi;
    expect(gia[1]).toContain(`${CONCHIGLIE_MAESTRIA} Conchiglie`);
    expect(gia.join(" ")).not.toContain("La cromatica di");
  });

  it("i record del diario: la prima run vinta, poi solo quello che migliora", () => {
    expect(recordDelDiario(undefined, { quota: 0, veloce: { turni: 40, quota: 0 }, colpo: 90, ko: 3 })).toEqual([
      "La prima run vinta con questo compagno: Quota 0, 40 turni.",
      "Colpo più forte: 90 danni.",
    ]);
    const prima = { quota: 1, veloce: { turni: 50, quota: 1 }, colpo: 100, ko: 5 };
    expect(recordDelDiario(prima, { quota: 2, veloce: { turni: 45, quota: 2 }, colpo: 100, ko: 9 })).toEqual(["Quota più alta: 2 (era 1).", "Run più veloce: 45 turni (era 50)."]);
    expect(recordDelDiario(prima, { ...prima, colpo: 120, ko: 7 })).toEqual(["Colpo più forte: 120 danni (era 100)."]);
    // Una run persa: i KO crescono, ma non sono un record.
    expect(recordDelDiario(prima, { ...prima, ko: 8 })).toEqual([]);
    expect(recordDelDiario(undefined, { quota: null, veloce: null, colpo: 0, ko: 1 })).toEqual([]);
  });

  it("una run vinta: la Quota nuova con la sua regola, chi sale di Maestria, i record, come nella riscossa", () => {
    const p = conRunFinita({ ...apertaCon("favillo"), quotaAperta: 2 }, 2);
    const esito = riscuotiScalata(p);
    const n = novitaDellaRiscossa(p, esito);
    expect(esito.quotaNuova).toBe(3);
    expect(n.quota).toEqual({ numero: 3, regola: QUOTE[3] });
    expect(n.saliti).toEqual(esito.saliti.map(salitaVista));
    expect(n.saliti.map((s) => s.base)).toContain("favillo");
    const favillo = n.saliti.find((s) => s.base === "favillo")!;
    expect(favillo.a).toBe(livelloMaestria(esito.partita.maestria.favillo));
    expect(n.diario!.compagno).toBe("favillo");
    expect(n.diario!.righe[0]).toMatch(/^La prima run vinta con questo compagno: Quota 2, \d+ turni\.$/);
    expect(n.diario!.righe).toContain("Colpo più forte: 70 danni.");
    // La riscossa è pura: chiamata due volte sulla stessa partita dà le stesse novità (il riepilogo
    // le mostra prima di «Ritira», e «Ritira» riscuote di nuovo).
    expect(novitaDellaRiscossa(p, riscuotiScalata(p))).toEqual(n);
  });

  it("una run vinta a una Quota già superata non apre niente, e una persa nemmeno", () => {
    const giaAperta = conRunFinita({ ...apertaCon("favillo"), quotaAperta: 4 }, 1);
    expect(novitaDellaRiscossa(giaAperta, riscuotiScalata(giaAperta)).quota).toBeNull();
    const persa = conRunFinita({ ...apertaCon("favillo"), quotaAperta: 2 }, 2, 1);
    const n = novitaDellaRiscossa(persa, riscuotiScalata(persa));
    expect(n.quota).toBeNull();
    // Il colpo conta anche da una run persa; la Quota e la run veloce no.
    expect(n.diario!.righe).toEqual(["Colpo più forte: 70 danni."]);
  });

  it("abbandonare prepara il riepilogo con le stesse novità e le stesse Conchiglie di abbandonaScalata", () => {
    let p = iniziaScalata({ ...apertaCon("favillo"), maestria: { favillo: SOGLIE_MAESTRIA[1] - 1 } }, "favillo");
    let r = p.scalata!;
    while (r.fase.f !== "duello") r = passo(r);
    r = esitoImposto(r, 0);
    p = salvaScalata(p, r);
    const esito = abbandonaConRiepilogo(p);
    const diretto = abbandonaScalata(p);
    expect(esito.partita).toEqual(diretto.partita);
    expect(esito.riepilogo.run).toBe(p.scalata);
    expect(esito.riepilogo.abbandonata).toBe(true);
    expect(esito.riepilogo.conchiglie).toBe(diretto.conchiglie);
    expect(esito.riepilogo.busta).toBeNull();
    expect(esito.riepilogo.novita).toEqual(novitaDellaRiscossa(p, diretto));
    // Un duello vinto dà punti al compagno (`PUNTI_MAESTRIA`): da una soglia meno 1 sale al livello 1.
    expect(esito.riepilogo.novita.saliti.find((s) => s.base === "favillo")).toMatchObject({ da: 0, a: 1, premi: ["Cornice di bronzo"] });
    expect(() => abbandonaConRiepilogo({ ...p, scalata: null })).toThrow();
  });
});

describe("l'entrata della Scalata e il diario", () => {
  it("l'entrata ha la Scalata e il diario, con lo stato della run e le pagine", () => {
    const p = apertaCon("favillo");
    const [scalata, , diario] = vociEntrata(p, GIORNO);
    expect(vociEntrata(p, GIORNO).map((v) => v.id)).toEqual(["normale", "giorno", "diario"]);
    expect(scalata).toMatchObject({ id: "normale", titolo: "La Scalata", segno: null });
    expect(scalata.testo).toBe(voceScalata(p).testo);
    expect(vociEntrata({ ...p, quotaAperta: 3 }, GIORNO)[0].testo).toMatch(/^Sono aperte le Quote fino alla 3:/);
    expect(diario).toMatchObject({ id: "diario", segno: null });
    expect(diario.testo).toMatch(/^Ancora vuoto/);
    // Una run in corso: la stessa frase della voce nella scelta della regione, e il cartellino.
    const inCorso = iniziaScalata(p, "favillo", 0);
    expect(vociEntrata(inCorso, GIORNO)[0]).toMatchObject({ testo: voceScalata(inCorso).testo, segno: "in corso" });
    const finita = conRunFinita(p, 0);
    expect(vociEntrata(finita, GIORNO)[0]).toMatchObject({ testo: voceScalata(finita).testo, segno: "da ritirare" });
    const conPagine = riscuotiScalata(finita).partita;
    expect(vociEntrata(conPagine, GIORNO)[2].testo).toMatch(/^Una pagina, una per compagno/);
  });

  it("le pagine del diario stanno nell'ordine dell'album e dicono le run vinte, il colpo, i KO e la Maestria", () => {
    const vuota = { quota: null, veloce: null, colpo: 0, ko: 0 };
    const p = {
      diario: { volticchio: { quota: 3, veloce: { turni: 61, quota: 2 }, colpo: 120, ko: 7 }, favillo: vuota },
      maestria: { volticchio: SOGLIE_MAESTRIA[3] },
    };
    const pagine = pagineDelDiario(p);
    expect(pagine.map((pg) => pg.base)).toEqual(["favillo", "volticchio"]);
    expect(pagine[1]).toEqual({
      base: "volticchio",
      nome: carta("volticchio").nome,
      righe: [
        { voce: "Quota più alta", valore: "Quota 3" },
        { voce: "Run più veloce", valore: "61 turni, alla Quota 2" },
        { voce: "Colpo più forte", valore: "120 danni" },
        { voce: "KO", valore: "7" },
        { voce: "Maestria", valore: "livello 3" },
      ],
    });
    expect(pagine[0].righe.map((r) => r.valore)).toEqual(["nessuna run vinta, per ora", "nessuna run vinta, per ora", "nessuno, per ora", "0", "livello 0"]);
    expect(pagineDelDiario({ diario: {}, maestria: {} })).toEqual([]);
  });

  it("una run riscossa scrive la pagina del suo compagno, che il diario poi mostra", () => {
    const p = riscuotiScalata(conRunFinita({ ...apertaCon("favillo"), quotaAperta: 1 }, 1)).partita;
    const [pg] = pagineDelDiario(p);
    expect(pg.base).toBe("favillo");
    expect(pg.righe[0].valore).toBe("Quota 1");
    expect(pg.righe[2].valore).toBe("70 danni");
    expect(pg.righe[4].valore).toBe(`livello ${livelloMaestria(p.maestria.favillo)}`);
  });
});

describe("la Maestria nell'album", () => {
  const nome = carta("favillo").nome;
  const [, s1, s2, s3, s4, s5] = SOGLIE_MAESTRIA;

  it("a 0 punti: livello 0, nessun premio, e il prossimo è la cornice di bronzo", () => {
    expect(maestriaDellaBase("favillo", 0)).toEqual({
      livello: 0,
      punti: 0,
      cornice: null,
      titolo: null,
      dorso: false,
      premi: [],
      avanzamento: 0,
      prossimo: { livello: 1, soglia: s1, mancano: s1, premi: ["Cornice di bronzo"] },
    });
  });

  it("i premi si sommano: la cornice più alta, il titolo, poi il dorso", () => {
    const m1 = maestriaDellaBase("favillo", s1);
    expect(m1).toMatchObject({ livello: 1, cornice: "bronzo", titolo: null, premi: ["Cornice di bronzo"], avanzamento: 0 });
    expect(m1.prossimo).toEqual({ livello: 2, soglia: s2, mancano: s2 - s1, premi: [`Il titolo «Amico di ${nome}»`] });
    const m3 = maestriaDellaBase("favillo", s3 + 1);
    expect(m3).toMatchObject({ livello: 3, cornice: "argento", titolo: `Amico di ${nome}`, dorso: false });
    expect(m3.premi).toEqual(["Cornice d'argento", `Il titolo «Amico di ${nome}»`]);
    expect(m3.prossimo).toMatchObject({ livello: 4, mancano: s4 - s3 - 1, premi: [`Il dorso di ${nome}`] });
    expect(m3.avanzamento).toBeCloseTo(1 / (s4 - s3));
    const m4 = maestriaDellaBase("favillo", s4);
    expect(m4.dorso).toBe(true);
    expect(m4.premi).toEqual(["Cornice d'argento", `Il titolo «Amico di ${nome}»`, `Il dorso di ${nome}`]);
    expect(m4.prossimo!.premi).toEqual(["Cornice d'oro", `La cromatica di ${nome}, o ${CONCHIGLIE_MAESTRIA} Conchiglie se l'avevi già`]);
  });

  it("al livello 5 la cornice d'oro e la cromatica (o le Conchiglie), e nessun livello dopo", () => {
    const m5 = maestriaDellaBase("favillo", s5 + 40);
    expect(m5).toMatchObject({ livello: 5, cornice: "oro", dorso: true, avanzamento: 1, prossimo: null });
    expect(m5.premi).toEqual(["Cornice d'oro", `Il titolo «Amico di ${nome}»`, `Il dorso di ${nome}`, `La cromatica di ${nome}, o ${CONCHIGLIE_MAESTRIA} Conchiglie se l'avevi già`]);
    expect(maestriaDellaBase("favillo", s5 - 1).livello).toBe(4);
  });
});

describe("la Scalata del giorno a video", () => {
  /** Il tentativo in corso della partita portato in fondo (`vinti` come in `finoAllaFine`) e salvato nel posto del giorno. */
  const giocato = (p: Partita, vinti = Infinity): Partita => salvaScalataDelGiorno(p, finoAllaFine(p.scalataDelGiorno!.run!, vinti));
  /** Un giorno di dicembre 2026 il cui compagno non è nella collezione di `p`: il gioco lo presta. */
  const giornoInPrestito = (p: Partita): string =>
    Array.from({ length: 60 }, (_, k) => new Date(Date.UTC(2026, 11, 1 + k)).toISOString().slice(0, 10)).find((g) => !((p.collezione[compagnoDelGiorno(g)] ?? 0) > 0))!;

  it("i giorni in parole: oggi, ieri (anche a capodanno), una data con l'articolo giusto", () => {
    expect(quandoInParole(GIORNO, GIORNO)).toBe("di oggi");
    expect(quandoInParole("2026-12-09", GIORNO)).toBe("di ieri");
    expect(quandoInParole("2025-12-31", "2026-01-01")).toBe("di ieri");
    expect(quandoInParole("2026-12-07", GIORNO)).toBe("del 7 dicembre");
    expect(quandoInParole("2026-12-01", GIORNO)).toBe("del primo dicembre");
    expect(quandoInParole("2026-12-08", GIORNO)).toBe("dell'8 dicembre");
    expect(quandoInParole("2026-11-11", GIORNO)).toBe("dell'11 novembre");
    expect(quandoInParole("2025-12-30", "2026-01-01")).toBe("del 30 dicembre 2025");
    expect(recordInParole({ vinta: true, vinti: 4, turni: 52 })).toBe("vinta in 52 turni");
    expect(recordInParole({ vinta: false, vinti: 1, turni: 9 })).toBe("1 duello vinto in 9 turni");
  });

  it("la pagina del giorno: il compagno (e il prestito), il premio, la Maestria; dopo una vittoria il record e il premio preso", () => {
    const p = apertaCon("favillo");
    const v = giornoVista(p, GIORNO);
    expect(v.compagno).toBe(compagnoDelGiorno(GIORNO));
    expect(v.nome).toBe(carta(v.compagno).nome);
    expect(v.prestato).toBe(!((p.collezione[v.compagno] ?? 0) > 0));
    expect(v.tentativi).toBe(0);
    expect(v.comincia).toBe("Comincia il tentativo 1");
    expect(v.righe[0]).toMatch(/^Nessun record/);
    expect(v.righe[1]).toBe(`La prima vittoria di oggi vale ${CONCHIGLIE_GIORNO} Conchiglie.`);
    const inPrestito = giornoInPrestito(p);
    expect(giornoVista(p, inPrestito)).toMatchObject({ prestato: true });
    expect(giornoVista(p, inPrestito).righe[2]).toContain("tranne il compagno in prestito");

    const vinta = riscuotiScalataDelGiorno(giocato(iniziaScalataDelGiorno(p, GIORNO))).partita;
    const dopo = giornoVista(vinta, GIORNO);
    expect(dopo.tentativi).toBe(1);
    expect(dopo.comincia).toBe("Comincia il tentativo 2");
    expect(dopo.righe[0]).toBe(`Il record di oggi: ${recordInParole(vinta.scalataDelGiorno!.record!)}.`);
    expect(dopo.righe[1]).toContain("l'hai già preso");
    expect(dopo.righe[2]).toContain("già data il primo tentativo");
  });

  it("l'entrata: il compagno di oggi, poi il tentativo in corso, e quello di un giorno prima da finire", () => {
    const p = apertaCon("favillo");
    const nome = carta(compagnoDelGiorno(GIORNO)).nome;
    const prima = vociEntrata(p, GIORNO)[1];
    expect(prima).toMatchObject({ id: "giorno", titolo: "La Scalata del giorno", segno: null });
    expect(prima.testo).toContain(`Oggi con ${nome}`);
    expect(prima.testo).toContain(`${CONCHIGLIE_GIORNO} Conchiglie`);
    const inCorso = iniziaScalataDelGiorno(p, GIORNO);
    const v = vociEntrata(inCorso, GIORNO)[1];
    expect(v).toMatchObject({ segno: "in corso", testo: `Tentativo 1 in corso con ${nome}: sulla mappa.` });
    // La voce della regione la dice, se non c'è una run normale; e quella normale resta «nuova».
    expect(voceScalata(inCorso)).toMatchObject({ stato: "in-corso" });
    expect(vociEntrata(inCorso, GIORNO)[0].segno).toBeNull();
    // Il giorno dopo il tentativo è ancora lì: si dice di quando è.
    expect(vociEntrata(inCorso, "2026-12-11")[1].testo).toBe("Il tentativo di ieri è ancora aperto: finiscilo, poi tocca alla Scalata di oggi.");
    const finito = giocato(inCorso);
    expect(vociEntrata(finito, GIORNO)[1]).toMatchObject({ segno: "da ritirare", testo: "Tentativo 1 finito: guarda com'è andato." });
    const conRecord = riscuotiScalataDelGiorno(finito).partita;
    expect(vociEntrata(conRecord, GIORNO)[1].testo).toContain(`Tentativi: 1, record: ${recordInParole(conRecord.scalataDelGiorno!.record!)}.`);
    expect(vociEntrata(conRecord, GIORNO)[1].testo).not.toContain("prima vittoria");
  });

  it("i posti: la run del giorno si legge, si salva e si duella nel suo posto, senza toccare quella normale", () => {
    const normale = iniziaScalata(apertaCon("favillo"), "favillo");
    const p0 = iniziaScalataDelGiorno(normale, GIORNO);
    const g = p0.scalataDelGiorno!.run!;
    expect(postoDi(g)).toBe("giorno");
    expect(postoDi(normale.scalata!)).toBe("normale");
    expect(runDelPosto(p0, "giorno")).toBe(g);
    expect(runDelPosto(p0, "normale")).toBe(p0.scalata);
    expect(doveSei(g)).toBe("sulla mappa");
    const p = salvaScalataDelGiorno(p0, inDuello(g));
    expect(duelloDellaRun(p)).toBeNull();
    const d = duelloDellaRun(p, "giorno")!;
    expect(d.posto).toBe("giorno");
    expect(d.avversario.titolo).toBe(titoloSfidante(d.sfidante, 0, 0, true));
    expect(d.avversario.titolo).toContain("Scalata del giorno");
    const s = { ...d.stato, fase: "fine" as const, vincitore: 0 as const, turno: 9 };
    const salvata = conDuelloSalvato(p, s, "giorno");
    expect(salvata.scalata).toBe(p.scalata);
    expect(duelloDellaRun(salvata, "giorno")!.stato).toEqual(s);
    const e = chiudiDuelloDellaRun(salvata, "giorno");
    expect(e.esito).toBe("vinto");
    expect(e.partita.scalata).toBe(p.scalata);
    expect(e.partita.scalataDelGiorno!.run!.diario).toHaveLength(1);
  });

  it("il riepilogo del giorno: vinta col record e il premio; un secondo tentativo perso tiene il record e non dà Maestria", () => {
    const p1 = giocato(iniziaScalataDelGiorno(apertaCon("favillo"), GIORNO));
    const r1 = p1.scalataDelGiorno!.run!;
    const esito1 = riscuotiScalataDelGiorno(p1);
    const rp1 = riepilogoRun(r1, esito1.conchiglie, null, false);
    expect(rp1).toMatchObject({ vinta: true, titolo: "Scalata del giorno vinta!", conchiglie: CONCHIGLIE_GIORNO, busta: null });
    expect(rp1.frasi[0]).toBe("Hai battuto il boss del giorno al tentativo 1.");
    expect(rp1.frasi[1]).toMatch(/^Duelli vinti: \d+, in \d+ turni\.$/);
    expect(rp1.frasi.join(" ")).not.toMatch(/isola|Boss battuti/);
    const n1 = novitaDelGiorno(p1, esito1);
    expect(n1.quota).toBeNull();
    expect(n1.diario).toBeNull();
    expect(n1.saliti).toEqual(esito1.saliti.map(salitaVista));
    expect(n1.giorno).toEqual([`Il record del giorno: ${recordInParole(esito1.partita.scalataDelGiorno!.record!)}.`, `La prima vittoria del giorno: ${CONCHIGLIE_GIORNO} Conchiglie.`]);

    const p2 = giocato(iniziaScalataDelGiorno(esito1.partita, GIORNO), 1);
    const esito2 = riscuotiScalataDelGiorno(p2);
    const rp2 = riepilogoRun(p2.scalataDelGiorno!.run!, esito2.conchiglie, null, false);
    expect(rp2.titolo).toBe("Tentativo finito");
    expect(rp2.frasi[0]).toMatch(/^Il tentativo 2 finisce qui\./);
    expect(rp2.frasi[1]).toMatch(/^Un duello vinto, in \d+ turni\.$/);
    expect(novitaDelGiorno(p2, esito2).giorno).toEqual([
      `Il record del giorno resta: ${recordInParole(esito1.partita.scalataDelGiorno!.record!)}.`,
      "La Maestria la dà solo il primo tentativo del giorno.",
    ]);
  });

  it("lasciare un tentativo: niente Conchiglie, il riepilogo torna alla pagina del giorno, le stesse cose di abbandonaScalataDelGiorno", () => {
    const p0 = iniziaScalataDelGiorno(apertaCon("favillo"), GIORNO);
    const p = salvaScalataDelGiorno(p0, inDuello(p0.scalataDelGiorno!.run!));
    const r = p.scalataDelGiorno!.run!;
    const a = anteprimaAbbandono(r);
    expect(a.conchiglie).toBe(0);
    expect(a.testo).toContain("Lasci il tentativo 1");
    expect(a.testo).toContain("Il duello in corso non conta.");
    const esito = abbandonaConRiepilogo(p, "giorno");
    const diretto = abbandonaScalataDelGiorno(p);
    expect(esito.partita).toEqual(diretto.partita);
    expect(esito.riepilogo).toMatchObject({ run: r, conchiglie: 0, busta: null, abbandonata: true, posto: "giorno" });
    expect(esito.riepilogo.novita).toEqual(novitaDelGiorno(p, diretto));
    expect(riepilogoRun(r, 0, null, true)).toMatchObject({ titolo: "Tentativo abbandonato", frasi: ["Hai lasciato il tentativo 1.", "Nessun duello vinto."] });
    // La run normale non c'entra: abbandonarla qui lancia, e quella del giorno resta.
    expect(() => abbandonaConRiepilogo(p)).toThrow();
    expect(abbandonaConRiepilogo(iniziaScalata(p, "favillo")).riepilogo.posto).toBe("normale");
  });
});
