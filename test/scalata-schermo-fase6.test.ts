import { describe, expect, it } from "vitest";
import { nuovaPartita, scegliMazzoIniziale, type Partita } from "../src/avventura/partita.ts";
import { carta } from "../src/carte/carte.ts";
import { livelloMaestria } from "../src/scalata/maestria.ts";
import { CONCHIGLIE_MAESTRIA, QUOTA_MASSIMA, SOGLIE_MAESTRIA } from "../src/scalata/numeri.ts";
import { QUOTE, quotaApertaDopo } from "../src/scalata/quote.ts";
import { prossimeTappe, scegliTappa, tipoDellaTappa, type Run } from "../src/scalata/run.ts";
import { abbandonaScalata, iniziaScalata, riscuotiScalata, salvaScalata } from "../src/scalata/scalata.ts";
import {
  abbandonaConRiepilogo,
  comeSiApreLaProssima,
  duelloDellaRun,
  maestriaDellaBase,
  novitaDellaRiscossa,
  pagineDelDiario,
  premioInParole,
  quoteDaScegliere,
  recordDelDiario,
  regoleInParole,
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
    const [scalata, diario] = vociEntrata(p);
    expect(scalata).toMatchObject({ id: "normale", titolo: "La Scalata", segno: null });
    expect(scalata.testo).toBe(voceScalata(p).testo);
    expect(vociEntrata({ ...p, quotaAperta: 3 })[0].testo).toMatch(/^Sono aperte le Quote fino alla 3:/);
    expect(diario).toMatchObject({ id: "diario", segno: null });
    expect(diario.testo).toMatch(/^Ancora vuoto/);
    // Una run in corso: la stessa frase della voce nella scelta della regione, e il cartellino.
    const inCorso = iniziaScalata(p, "favillo", 0);
    expect(vociEntrata(inCorso)[0]).toMatchObject({ testo: voceScalata(inCorso).testo, segno: "in corso" });
    const finita = conRunFinita(p, 0);
    expect(vociEntrata(finita)[0]).toMatchObject({ testo: voceScalata(finita).testo, segno: "da ritirare" });
    const conPagine = riscuotiScalata(finita).partita;
    expect(vociEntrata(conPagine)[1].testo).toMatch(/^Una pagina, una per compagno/);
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
