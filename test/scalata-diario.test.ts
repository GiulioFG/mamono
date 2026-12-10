import { describe, expect, it } from "vitest";
import { leggiSalvataggio, nuovaPartita, scegliMazzoIniziale, type Partita } from "../src/avventura/partita.ts";
import { evoluzioniDi } from "../src/carte/forme.ts";
import type { Voce } from "../src/duello/regole.ts";
import { aggiornaPagina, impreseDelDuello, leggiDiario, paginaVuota, sommaImprese, turniDellaRun, type Imprese, type PaginaDiario } from "../src/scalata/diario.ts";
import { eBase } from "../src/carte/carte.ts";
import { basiDellAlbum } from "../src/scalata/mazzo.ts";
import { stelleDelDuello } from "../src/scalata/modifiche.ts";
import {
  aggiornaDuello,
  chiudiDuello,
  esciDalMercante,
  nuovaRun,
  prossimeTappe,
  rispondiSorpresa,
  runValida,
  scegliOfferta,
  scegliTappa,
  type Duellato,
  type Run,
} from "../src/scalata/run.ts";
import { abbandonaScalata, iniziaScalata, riscuotiScalata } from "../src/scalata/scalata.ts";
import { ALBUM_INIZIALE, esitoImposto } from "./scalata-aiuto.ts";
import { BRAVO, giocaRun, SEMPLICE } from "./scalata-giocatori.ts";

/**
 * Il diario della Scalata (brief §8.4, fase 6 passo A): colpo e KO del compagno letti dal registro,
 * la run che li raccoglie, la pagina di ogni compagno dopo una run vinta, persa o abbandonata, e i
 * salvataggi di prima.
 */

/** Una voce del registro, col testo vuoto: ai conti del diario il testo non serve. */
const voce = (v: Record<string, unknown>): Voce => ({ testo: "", ...v }) as unknown as Voce;

/** La run dal seme `seme`, ferma all'inizio del primo duello (la prima riga della prima isola). */
const alPrimoDuello = (seme = 1): Run => {
  const r = nuovaRun(ALBUM_INIZIALE, "favillo", seme);
  return scegliTappa(r, prossimeTappe(r).tappe[0]);
};

/** Chiude il duello in corso con `vincitore` e queste voci in coda al registro. */
function chiudiCon(r: Run, vincitore: 0 | 1 | "pareggio", voci: Voce[]): Run {
  if (r.fase.f !== "duello") throw new Error(`La run è in fase ${r.fase.f}.`);
  const s = structuredClone(r.fase.stato);
  s.registro.push(...voci);
  s.fase = "fine";
  s.vincitore = vincitore;
  return chiudiDuello(aggiornaDuello(r, s));
}

/**
 * Una mossa fuori dai duelli, sempre la stessa: la prima tappa, la prima offerta che non è una
 * carta (o una carta al posto di un aiuto), via dal mercante, la sorpresa lasciata stare.
 */
function passo(r: Run): Run {
  switch (r.fase.f) {
    case "mappa":
      return scegliTappa(r, prossimeTappe(r).tappe[0]);
    case "offerte": {
      const k = r.fase.offerte.findIndex((o) => o.o !== "carta");
      return scegliOfferta(r, Math.max(k, 0), k >= 0 ? undefined : r.mazzo.find((id) => id !== r.compagno && !eBase(id)));
    }
    case "mercante":
      return esciDalMercante(r);
    case "sorpresa":
      return rispondiSorpresa(r, false);
    default:
      throw new Error(`La run è in fase ${r.fase.f}.`);
  }
}

/** Un colpo del compagno all'attiva avversaria, da `quanto` danni. */
const colpo = (quanto: number, carta = "favillo") => [
  voce({ v: "attacco", lato: 0, carta, attacco: "x" }),
  voce({ v: "danno", lato: 1, posto: "attiva", quanto, effetto: null }),
];

/** Un KO fatto da `da` con un attacco. */
const ko = (da = "favillo", causa = "attacco", lato: 0 | 1 = 1) => voce({ v: "ko", lato, carta: "muschietto", posto: "attiva", causa, da });

describe("colpo e KO dal registro", () => {
  const evoluta = evoluzioniDi("favillo")[0];

  it("il colpo è il danno all'attiva avversaria subito dopo un attacco del compagno, in qualunque forma", () => {
    const registro = [
      ...colpo(40),
      // Un'altra carta: non è il compagno.
      ...colpo(200, "muschietto"),
      // La forma evoluta, col Richiamo in mezzo: conta.
      voce({ v: "attacco", lato: 0, carta: evoluta, attacco: "x" }),
      voce({ v: "scambio", lato: 1, panchina: 0 }),
      voce({ v: "danno", lato: 1, posto: "attiva", quanto: 90, effetto: "debolezza" }),
      // Un colpo da 0 non scrive il danno: il danno dopo (il contraccolpo, su di te) non è il colpo.
      voce({ v: "attacco", lato: 0, carta: "favillo", attacco: "x" }),
      voce({ v: "danno", lato: 0, posto: "attiva", quanto: 120, effetto: null }),
      // La panchina non è il colpo.
      voce({ v: "attacco", lato: 0, carta: "favillo", attacco: "x" }),
      voce({ v: "danno", lato: 1, posto: 2, quanto: 150, effetto: null }),
      // Gli attacchi dello sfidante non contano.
      voce({ v: "attacco", lato: 1, carta: "favillo", attacco: "x" }),
      voce({ v: "danno", lato: 0, posto: "attiva", quanto: 300, effetto: null }),
    ];
    expect(impreseDelDuello(registro, "favillo")).toEqual({ colpo: 90, ko: 0 });
    expect(impreseDelDuello(registro, "muschietto")).toEqual({ colpo: 200, ko: 0 });
    expect(impreseDelDuello([], "favillo")).toEqual({ colpo: 0, ko: 0 });
  });

  it("i KO sono quelli fatti con un attacco, come le stelle dei veterani", () => {
    const registro = [ko(), ko(evoluta), ko("favillo", "fionda"), ko("favillo", "fine-turno"), ko("favillo", "contraccolpo"), ko("muschietto"), ko("favillo", "attacco", 0)];
    expect(impreseDelDuello(registro, "favillo").ko).toBe(2);
    expect(impreseDelDuello(registro, "favillo").ko).toBe(stelleDelDuello(registro, 0).favillo);
  });

  it("le imprese si sommano duello dopo duello: il colpo più forte, i KO in tutto", () => {
    expect(sommaImprese(undefined, { colpo: 50, ko: 1 })).toEqual({ colpo: 50, ko: 1 });
    expect(sommaImprese({ colpo: 50, ko: 1 }, { colpo: 30, ko: 2 })).toEqual({ colpo: 50, ko: 3 });
    expect(sommaImprese({ colpo: 50, ko: 1 }, { colpo: 80, ko: 0 })).toEqual({ colpo: 80, ko: 1 });
  });

  it("la run le raccoglie da ogni duello che chiude, vinto, pari o perso, e il suo diario resta quello della fase 5", () => {
    let r = alPrimoDuello();
    expect(r.imprese).toBeUndefined();
    r = chiudiCon(r, "pareggio", [...colpo(70), ko()]);
    expect(r.imprese).toEqual({ colpo: 70, ko: 1 });
    expect(r.fase.f).toBe("duello");
    r = chiudiCon(r, 0, [...colpo(50), ko(), ko()]);
    expect(r.imprese).toEqual({ colpo: 70, ko: 3 });
    // Fino al prossimo duello, che si perde.
    while (r.fase.f !== "duello") r = passo(r);
    r = chiudiCon(r, 1, [...colpo(130), ko("muschietto")]);
    expect(r.fase.f).toBe("fine");
    expect(r.imprese).toEqual({ colpo: 130, ko: 3 });
    // Le righe del diario della run hanno i campi di prima, e nessuno in più.
    const campi: Array<keyof Duellato> = ["isola", "sfidante", "ruolo", "esito", "turni", "perle", "stelle"];
    for (const d of r.diario) expect(Object.keys(d)).toEqual(campi);
  });

  it("in una run giocata davvero le imprese sono quelle dei registri di tutti i suoi duelli", () => {
    const basi = basiDellAlbum(ALBUM_INIZIALE);
    for (const [k, g] of [SEMPLICE, BRAVO].entries()) {
      const registri: Voce[][] = [];
      const r = giocaRun(g, ALBUM_INIZIALE, basi[k * 3], 2027 + k, { duello: (_r, s) => registri.push(s.registro) });
      const attese = registri.reduce<Imprese>((t, reg) => sommaImprese(t, impreseDelDuello(reg, r.compagno)), { colpo: 0, ko: 0 });
      expect(r.imprese).toEqual(attese);
      expect(registri).toHaveLength(r.diario.length);
    }
  });
});

describe("la pagina del compagno", () => {
  const corsa = (quota: number, turni: number[], imprese: Imprese = { colpo: 60, ko: 2 }): Pick<Run, "quota" | "diario" | "imprese"> => ({
    quota,
    imprese,
    diario: turni.map((t) => ({ isola: 0, sfidante: "rino", ruolo: "membro", esito: "vinto", turni: t, perle: 0, stelle: {} })),
  });

  it("una run vinta dà la Quota più alta e la run più veloce in turni; colpo e KO contano sempre", () => {
    expect(turniDellaRun(corsa(0, [10, 12, 9]).diario)).toBe(31);
    let p: PaginaDiario = aggiornaPagina(undefined, corsa(2, [10, 12, 9]), true);
    expect(p).toEqual({ quota: 2, veloce: { turni: 31, quota: 2 }, colpo: 60, ko: 2 });
    // Una run persa: Quota e run veloce restano, colpo e KO crescono.
    p = aggiornaPagina(p, corsa(5, [3], { colpo: 140, ko: 1 }), false);
    expect(p).toEqual({ quota: 2, veloce: { turni: 31, quota: 2 }, colpo: 140, ko: 3 });
    // Vinta più in basso ma più veloce: la Quota resta, la run veloce cambia.
    p = aggiornaPagina(p, corsa(1, [8, 8, 8], { colpo: 20, ko: 0 }), true);
    expect(p).toEqual({ quota: 2, veloce: { turni: 24, quota: 1 }, colpo: 140, ko: 3 });
    // A pari turni resta quella di prima; la Quota sale.
    p = aggiornaPagina(p, corsa(3, [12, 12], { colpo: 0, ko: 0 }), true);
    expect(p).toEqual({ quota: 3, veloce: { turni: 24, quota: 1 }, colpo: 140, ko: 3 });
    // Una run della fase 5, senza imprese, persa: la pagina resta vuota.
    expect(aggiornaPagina(undefined, { ...corsa(0, [5]), imprese: undefined }, false)).toEqual(paginaVuota());
  });

  it("la partita la aggiorna quando riscuote la run, vinta, persa o abbandonata; le altre pagine restano", () => {
    const p0: Partita = { ...scegliMazzoIniziale(nuovaPartita(4), "favillo"), vittorie: { selene: 1 } };
    const altra: PaginaDiario = { quota: 1, veloce: { turni: 50, quota: 1 }, colpo: 70, ko: 9 };
    const p = { ...iniziaScalata(p0, "favillo"), diario: { muschietto: altra } };
    const r = p.scalata!;
    const persa: Run = { ...r, imprese: { colpo: 110, ko: 4 }, fase: { f: "fine", vinta: false, conchiglie: 0 } };
    const dopo = riscuotiScalata({ ...p, scalata: persa }).partita;
    expect(dopo.diario.muschietto).toEqual(altra);
    expect(dopo.diario.favillo).toEqual({ quota: null, veloce: null, colpo: 110, ko: 4 });
    // Vinta: anche la Quota e la run veloce.
    const boss: Duellato = { isola: 2, sfidante: "selene", ruolo: "boss", esito: "vinto", turni: 14, perle: 40, stelle: {} };
    const vinta: Run = { ...persa, diario: [boss], fase: { f: "fine", vinta: true, conchiglie: 0 } };
    const dopoVinta = riscuotiScalata({ ...dopo, scalata: vinta }).partita;
    expect(dopoVinta.diario.favillo).toEqual({ quota: 0, veloce: { turni: 14, quota: 0 }, colpo: 110, ko: 8 });
    // Abbandonata a metà di un duello: contano le imprese dei duelli già chiusi.
    const aMeta = scegliTappa(r, prossimeTappe(r).tappe[0]);
    expect(aMeta.fase.f).toBe("duello");
    const via = abbandonaScalata({ ...dopoVinta, scalata: { ...aMeta, imprese: { colpo: 300, ko: 1 } } }).partita;
    expect(via.diario.favillo).toEqual({ quota: 0, veloce: { turni: 14, quota: 0 }, colpo: 300, ko: 9 });
    expect(via.diario.muschietto).toEqual(altra);
  });
});

describe("il diario nei salvataggi", () => {
  it("un salvataggio di prima ha il diario vuoto; le pagine rovinate si perdono, le altre restano", () => {
    const p = nuovaPartita(2);
    expect(p.diario).toEqual({});
    const senza: Partial<Partita> = { ...p };
    delete senza.diario;
    expect(leggiSalvataggio(senza as Partita).partita.diario).toEqual({});
    const buona: PaginaDiario = { quota: 3, veloce: { turni: 70, quota: 2 }, colpo: 90, ko: 12 };
    const diario = {
      favillo: buona,
      muschietto: paginaVuota(),
      // Non è una base, o non è una carta.
      tamburo: buona,
      boh: buona,
      toString: buona,
      // Rovinate.
      tizzone: { ...buona, colpo: -1 },
      grevo: { ...buona, quota: 11 },
      ondina: { ...buona, veloce: { turni: "tanti", quota: 0 } },
      felcina: null,
    };
    const lette = { favillo: buona, muschietto: paginaVuota() };
    expect(leggiDiario(diario)).toEqual(lette);
    expect(leggiSalvataggio({ ...p, diario } as unknown as Partita).partita.diario).toEqual(lette);
    for (const x of [null, [], "diario", 3]) expect(leggiDiario(x)).toEqual({});
  });

  it("una run salvata nella fase 5, senza imprese, resta valida e si gioca come prima", () => {
    // A metà run, dopo due duelli: si toglie quello che la fase 5 non aveva e si va avanti uguale.
    let r = chiudiCon(alPrimoDuello(5), 0, colpo(60));
    while (r.diario.length < 2 || r.fase.f !== "mappa") r = r.fase.f === "duello" ? chiudiCon(r, 0, colpo(40)) : passo(r);
    const fase5: Partial<Run> = structuredClone(r);
    delete fase5.imprese;
    expect(runValida(fase5)).toBe(true);
    expect(runValida(JSON.parse(JSON.stringify(fase5)))).toBe(true);
    const avanti = (x0: Run) => {
      let x = x0;
      while (x.fase.f !== "duello") x = passo(x);
      return esitoImposto(x, 0);
    };
    const conImprese = avanti(r);
    const senza = avanti(fase5 as Run);
    expect({ ...senza, imprese: undefined }).toEqual({ ...conImprese, imprese: undefined });
    expect(senza.imprese).toEqual({ colpo: 0, ko: 0 });
    expect(conImprese.imprese).toEqual({ colpo: 60, ko: 0 });
  });

  it("una run con le imprese rovinate non si legge", () => {
    const run = nuovaRun(ALBUM_INIZIALE, "favillo", 1);
    for (const imprese of [{ colpo: -1, ko: 0 }, { colpo: 10 }, null, "tante", { colpo: 1.5, ko: 0 }]) {
      expect(runValida({ ...run, imprese } as unknown as Run), JSON.stringify(imprese)).toBe(false);
    }
    expect(runValida({ ...run, imprese: { colpo: 0, ko: 0 } })).toBe(true);
  });
});
