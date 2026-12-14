import { describe, expect, it } from "vitest";
import { leggiSalvataggio, nuovaPartita, scegliMazzoIniziale, type Partita } from "../src/avventura/partita.ts";
import { eBase } from "../src/carte/carte.ts";
import { forma } from "../src/carte/forme.ts";
import { problemiMazzo } from "../src/carte/mazzi.ts";
import { preparaIA } from "../src/duello/ia.ts";
import { pvMassimi, pvRimasti, type StatoDuello, type Voce } from "../src/duello/regole.ts";
import { duelliDellIsola, minibossDellIsola, problemaIsola, type TipoTappa } from "../src/scalata/mappa.ts";
import { aggiungiStelle, modificheDi } from "../src/scalata/modifiche.ts";
import { basiDellAlbum } from "../src/scalata/mazzo.ts";
import { ninnolo } from "../src/scalata/ninnoli.ts";
import { DUELLI_PER_RUN, ISOLE, NINNOLI_DEI_BOSS, PREZZI_MERCANTE, PV_PER_ISOLA, QUOTA_MASSIMA, RIGHE_DELLE_ISOLE, STELLE_MASSIME } from "../src/scalata/numeri.ts";
import { modificheSfidante, ORDINE_QUOTE, QUOTE, quotaApertaDopo, regoleDellaQuota, type RegoleQuota } from "../src/scalata/quote.ts";
import {
  aggiornaDuello,
  chiudiDuello,
  esciDalMercante,
  nuovaRun,
  prezzo,
  prossimeTappe,
  rispondiSorpresa,
  scegliEsercizio,
  runValida,
  scegliOfferta,
  scegliTappa,
  tipoDellaTappa,
  type Fase,
  type Run,
  type Sorpresa,
} from "../src/scalata/run.ts";
import type { Ruolo } from "../src/scalata/sfidanti.ts";
import { iniziaScalata, riscuotiScalata } from "../src/scalata/scalata.ts";
import { ALBUM_INIZIALE, esitoImposto } from "./scalata-aiuto.ts";
import { BRAVO, giocaRun, SEMPLICE } from "./scalata-giocatori.ts";

/**
 * Le Quote della Scalata (brief §8.2, fase 6): le dieci regole una per una, nell'ordine del passo
 * B, che si sommano; che la Quota 0 resta la Scalata della fase 5 con la curva degli sfidanti del
 * passo B (anche giocata davvero, contro un'impronta); come si aprono; e che una run alla Quota 10
 * si gioca fino in fondo. I duelli hanno quasi tutti l'esito imposto (`esitoImposto`), come in
 * `scalata-run.test.ts`.
 */

/** Una run alla Quota `q` dal seme `seme`, col compagno Favillo e l'album dei tre mazzi iniziali. */
const run = (q: number, seme = 1, compagno = "favillo") => nuovaRun(ALBUM_INIZIALE, compagno, seme, q);

/** La fase della run, col tipo giusto (il test fallisce se è un'altra). */
function fase<F extends Fase["f"]>(r: Run, f: F): Extract<Fase, { f: F }> {
  expect(r.fase.f).toBe(f);
  return r.fase as Extract<Fase, { f: F }>;
}

/**
 * Va avanti finché `ferma` dice sì o la run finisce: sulla mappa prende la prima tappa del tipo
 * `o.tappa`, se c'è, se no la prima; i duelli li vince; delle offerte prende la prima che non è una
 * carta; il mercante lo lascia; le sorprese le accetta se `o.sorpresa` dice sì.
 */
function avanza(r0: Run, ferma: (r: Run) => boolean, o: { tappa?: TipoTappa; sorpresa?: (so: Sorpresa) => boolean } = {}): Run {
  let r = r0;
  for (let passi = 0; passi < 200; passi++) {
    if (ferma(r) || r.fase.f === "fine") return r;
    const f = r.fase;
    if (f.f === "mappa") {
      const p = prossimeTappe(r);
      r = scegliTappa(r, p.tappe.find((k) => tipoDellaTappa(r, p.riga, p.isola, k) === o.tappa) ?? p.tappe[0]);
    } else if (f.f === "duello") r = esitoImposto(r, 0);
    else if (f.f === "offerte") {
      const k = f.offerte.findIndex((x) => x.o !== "carta");
      r = scegliOfferta(r, Math.max(k, 0), k >= 0 ? undefined : r.mazzo.find((id) => id !== r.compagno && !eBase(id)));
    } else if (f.f === "mercante") r = esciDalMercante(r);
    else if (f.f === "allenamento") r = scegliEsercizio(r, 0);
    else r = rispondiSorpresa(r, o.sorpresa?.(f.sorpresa) ?? false);
  }
  throw new Error("La run non arriva dove deve.");
}

/** Il primo duello col ruolo `ruolo` (la run è ferma all'inizio di quel duello). */
const alDuelloCol = (r: Run, ruolo: "membro" | "miniboss" | "boss") => avanza(r, (x) => x.fase.f === "duello" && x.fase.sfidante.ruolo === ruolo);

/** Lo stato del duello in corso. */
const duello = (r: Run): StatoDuello => fase(r, "duello").stato;

/**
 * Le regole in fila, coi campi per ruolo aperti («manaSfidanti.miniboss») e il livello come numero
 * (0 = quello di ogni sfidante): per confrontarle una a una.
 */
function inFila(r: RegoleQuota): Record<string, number> {
  const fila: Record<string, number> = {};
  for (const [k, v] of Object.entries(r)) {
    if (v === null || typeof v === "number") fila[k] = v ?? 0;
    else for (const [ruolo, x] of Object.entries(v as Record<Ruolo, number>)) fila[`${k}.${ruolo}`] = x;
  }
  return fila;
}

/**
 * I PV in più del lato dello sfidante sul tavolo, a campo girato (attiva e panchina), e quelli del
 * tuo lato: il campo si gira quando sono pronti tutti e due.
 */
function pvSulTavolo(r: Run): { suoi: number[]; tuoi: number[] } {
  const s = preparaIA(preparaIA(duello(r), 0, 1), 1, 1);
  const pv = (lato: 0 | 1) => [s.giocatori[lato].attiva!, ...s.giocatori[lato].panchina].map((ig) => ig.pvInPiu ?? 0);
  return { suoi: pv(1), tuoi: pv(0) };
}

describe("le regole delle Quote", () => {
  it("la Quota 0 è la Scalata della fase 5, e ogni Quota tiene le regole di prima e ne aggiunge una", () => {
    expect(regoleDellaQuota(0)).toEqual({
      stelleMassime: STELLE_MASSIME,
      manaSfidanti: { membro: 0, miniboss: 0, boss: 0 },
      offerteDopoDuello: 3,
      ninnoliDelBoss: 0,
      rincaro: 1,
      pvSfidanti: { membro: 0, miniboss: 0, boss: 0 },
      ninnoliDelBossFinale: 0,
      minibossPerIsola: 1,
      livelloSfidanti: null,
    });
    // L'ordine del passo A, per le sue run, alla Quota 0 è lo stesso.
    expect(regoleDellaQuota(0, 1)).toEqual(regoleDellaQuota(0));
    // Quello che ogni Quota cambia rispetto a quella prima: una regola sola, quella del §8.2 col
    // passo B (mana e PV per ruolo: il boss non ha mai mana in più, i membri mai PV).
    const cambia: Record<number, string[]> = {
      1: ["stelleMassime"],
      2: ["manaSfidanti.miniboss"],
      3: ["offerteDopoDuello"],
      4: ["ninnoliDelBoss", "ninnoliDelBossFinale"],
      5: ["rincaro"],
      6: ["pvSfidanti.miniboss"],
      7: ["ninnoliDelBossFinale"],
      8: ["pvSfidanti.boss"],
      9: ["manaSfidanti.membro"],
      10: ["minibossPerIsola"],
    };
    // Mai più facile: le regole si sommano. Stelle e offerte possono solo scendere, il resto salire.
    const scendono = ["stelleMassime", "offerteDopoDuello"];
    for (let q = 1; q <= QUOTA_MASSIMA; q++) {
      const prima = inFila(regoleDellaQuota(q - 1));
      const dopo = inFila(regoleDellaQuota(q));
      expect(Object.keys(dopo)).toEqual(Object.keys(prima));
      const diverse = Object.keys(dopo).filter((k) => dopo[k] !== prima[k]);
      expect(diverse, `Quota ${q}`).toEqual(cambia[q]);
      for (const k of diverse) {
        if (scendono.includes(k)) expect(dopo[k], `Quota ${q}, ${k}`).toBeLessThan(prima[k]);
        else expect(dopo[k], `Quota ${q}, ${k}`).toBeGreaterThan(prima[k]);
      }
    }
    expect(QUOTE).toHaveLength(QUOTA_MASSIMA + 1);
    expect(new Set(QUOTE).size).toBe(QUOTE.length);
    for (const q of [-1, QUOTA_MASSIMA + 1, 2.5, Number.NaN]) {
      expect(() => regoleDellaQuota(q), String(q)).toThrow(/Quota/);
      expect(() => run(q), String(q)).toThrow(/Quota/);
    }
  });

  it("nessuna Quota tocca le tue regole fisse: lo stesso mazzo da 20, e il tuo lato del duello senza modifiche", () => {
    const zero = run(0, 5);
    for (let q = 0; q <= QUOTA_MASSIMA; q++) {
      // Al primo duello per la strada dei duelli: un allenamento prima darebbe una stella, che è
      // una modifica tua e non della Quota.
      const r = avanza(run(q, 5), (x) => x.fase.f === "duello", { tappa: "duello" });
      expect(r.mazzo, `Quota ${q}`).toEqual(zero.mazzo);
      expect(problemiMazzo(r.mazzo)).toEqual([]);
      const s = duello(r);
      expect(s.modifiche?.[0], `Quota ${q}`).toEqual({});
      // Le carte premio sono 3 per tutti e due.
      expect(s.giocatori.map((g) => g.premi.length)).toEqual([3, 3]);
    }
  });
});

describe("la Quota 0 è la Scalata della fase 5, con la curva degli sfidanti", () => {
  /**
   * L'impronta di quattro run giocate davvero dai giocatori automatici alla Quota 0 (diario, fine,
   * mazzo, ninnoli, stelle e perle), col livello 3 al limite di nodi dei test: le run 15, 18, 21 e
   * 24 delle misure. Le Quote cambiano la run solo da `regoleDellaQuota`, e alla Quota 0 nessuna
   * regola cambia: run e duelli devono restare questi, voce per voce. Circa mezzo secondo.
   *
   * Presa la prima volta su main (80177cb, la fase 5 finita): una run persa all'ottavo duello e tre
   * vinte, 36 duelli. Rifatta nel passo B della fase 6, che alla Quota 0 dà a miniboss e boss della
   * terza isola i PV di `PV_PER_ISOLA`: le prime due isole di tutte e quattro le run restano duello
   * per duello quelle di main, e dalla terza cambiano; la run 24 adesso perde al primo duello della
   * terza isola, col miniboss (brief §17, passo B). Rifatta nel passo D, che toglie PV a miniboss e
   * boss della prima isola e ne dà di più sulla seconda e sulla terza (`PV_PER_ISOLA`): le quattro
   * run vincono e perdono gli stessi duelli di prima, ma nove duelli con miniboss e boss, sparsi
   * sulle tre isole, finiscono in altri turni (brief §17, passo D). L'hash passa da `d0e21ac4…` a
   * `108bec69…`. Rifatta il 12/12/2026 con la Scalata a tre scelte (brief §19): la mappa è un'altra
   * (tre tappe per riga tutte collegate, una riga in più sulla terza isola) e ogni tappa ha il suo
   * sfidante, quindi le quattro run sono run nuove dal primo duello, non quelle di prima con
   * qualche duello cambiato. Adesso le perdono tutte e quattro, 19 duelli in tutto: la 15 col boss
   * della prima isola, la 18 con l'ultimo boss dopo dieci duelli (passa dalla riga in più della
   * terza isola), la 21 col miniboss della seconda, la 24 al primo duello. Che siano quattro perse
   * non dice niente sulla difficoltà: quella la leggono le misure, su 1200 run (brief §19). L'hash
   * passa da `108bec69…` a `e961cc13…`. Rifatta il 12/12/2026 pomeriggio con l'allenamento (brief
   * §20): nessuna riga ha più tre duelli, quindi la mappa è di nuovo un'altra e le run sono nuove
   * dal primo passo. Le perdono ancora tutte e quattro, 24 duelli in tutto: la 15 (giocatore bravo,
   * che sulla prima isola si allena invece di lottare) col miniboss della prima isola, la 18 con
   * l'ultimo boss dopo dieci duelli, la 21 col boss della seconda isola, la 24 col miniboss della
   * terza. L'hash passa da `e961cc13…` a `3ffbc6ab…`.
   *
   * QUANDO SI AGGIORNA: come l'impronta del duello in `scalata-duello.test.ts`, solo quando cambi DI
   * PROPOSITO la Scalata della Quota 0 o il duello (allora la run cambia per forza), scrivendolo nel
   * brief nello stesso commit. Mai per far tornare verde un lavoro delle Quote, del diario, della
   * Maestria o della Scalata del giorno: alla Quota 0 nessuno di loro deve cambiare una run.
   */
  const IMPRONTA = "f2b803c5ed461f5675ecfd7273aa4b81a95380a71b2910786cfa42cf28b140b0";

  it("le run giocate alla Quota 0 sono sempre le stesse, duello per duello (l'impronta)", async () => {
    const basi = basiDellAlbum(ALBUM_INIZIALE);
    const parti: string[] = [];
    const vinte: boolean[] = [];
    for (const k of [15, 18, 21, 24]) {
      const r = giocaRun(k % 2 ? BRAVO : SEMPLICE, ALBUM_INIZIALE, basi[k % basi.length], 7919 * k + 13);
      const { diario, mazzo, ninnoli, stelle, perle } = r;
      parti.push(JSON.stringify({ diario, fase: r.fase, mazzo, ninnoli, stelle, perle }) + "#");
      vinte.push(fase(r, "fine").vinta);
    }
    expect(vinte).toEqual([false, false, false, false]);
    const byte = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(parti.join("")));
    const hash = [...new Uint8Array(byte)].map((x) => x.toString(16).padStart(2, "0")).join("");
    expect(hash, `le run della Quota 0 non sono più quelle di prima: ${hash} (leggi il commento sopra)`).toBe(IMPRONTA);
  });

  it("senza Quota la run è quella della Quota 0, senza campi nuovi", () => {
    expect(nuovaRun(ALBUM_INIZIALE, "grevo", 77)).toEqual(nuovaRun(ALBUM_INIZIALE, "grevo", 77, 0));
    expect("ninnoliDeiBoss" in run(0)).toBe(false);
    expect(duello(avanza(run(0), (x) => x.fase.f === "duello")).modifiche?.[1]).toEqual({});
  });

  it("alla Quota 0 miniboss e boss hanno i PV della loro isola su ogni creatura, in meno sulla prima e in più dopo, e sul tavolo si vedono", () => {
    expect(PV_PER_ISOLA.miniboss[0]).toBeLessThan(0);
    expect(PV_PER_ISOLA.boss[0]).toBeLessThan(0);
    for (let isola = 0; isola < ISOLE; isola++) {
      for (const ruolo of ["membro", "miniboss", "boss"] as const) {
        const r = avanza(run(0, 2), (x) => x.fase.f === "duello" && x.dove.isola === isola && x.fase.sfidante.ruolo === ruolo, { tappa: "duello" });
        const pv = PV_PER_ISOLA[ruolo][isola];
        const dove = `isola ${isola + 1}, ${ruolo}`;
        expect(fase(r, "duello").sfidante.pv ?? 0, dove).toBe(pv);
        expect(duello(r).modifiche?.[1], dove).toEqual(pv ? { pvBasi: pv, pvEvolute: pv } : {});
        for (const x of pvSulTavolo(r).suoi) expect(x, dove).toBe(pv);
        // Il tuo lato ha le modifiche dei tuoi ninnoli e basta: i PV dell'isola sono solo degli sfidanti.
        expect(duello(r).modifiche?.[0]).toEqual(modificheDi(r));
      }
    }
    // E il duello li gioca davvero: i PV pieni di ogni sua creatura in campo sono quelli stampati più
    // quelli dell'isola, anche quando sono in meno (la prima isola).
    const primo = avanza(run(0, 2), (x) => x.fase.f === "duello" && x.fase.sfidante.ruolo === "miniboss");
    expect(primo.dove.isola).toBe(0);
    const s = preparaIA(preparaIA(duello(primo), 0, 1), 1, 1);
    for (const ig of [s.giocatori[1].attiva!, ...s.giocatori[1].panchina]) {
      expect(pvMassimi(ig), ig.carta).toBe(forma(ig.carta).pv + PV_PER_ISOLA.miniboss[0]);
      expect(pvRimasti(ig), ig.carta).toBe(forma(ig.carta).pv + PV_PER_ISOLA.miniboss[0]);
    }
    // I PV salvati con lo sfidante si controllano (`pvDellIsolaValidi`); uno sfidante di prima del
    // passo B non li ha, uno del passo B ha i 30 della terza isola: si leggono tutti e due.
    const r = avanza(run(0, 2), (x) => x.fase.f === "duello" && x.dove.isola === 2 && x.fase.sfidante.ruolo === "miniboss", { tappa: "duello" });
    const f = fase(r, "duello");
    expect(runValida(r)).toBe(true);
    for (const pv of [-40, -100, 2.5, "30", 0, null]) {
      expect(runValida({ ...r, fase: { ...f, sfidante: { ...f.sfidante, pv } } } as unknown as Run), String(pv)).toBe(false);
    }
    const diPrima = structuredClone(f.sfidante);
    delete diPrima.pv;
    expect(runValida({ ...r, fase: { ...f, sfidante: diPrima } })).toBe(true);
    expect(runValida({ ...r, fase: { ...f, sfidante: { ...f.sfidante, pv: 30 } } })).toBe(true);
    expect(runValida({ ...primo, fase: { ...fase(primo, "duello") } })).toBe(true);
  });

  it("fino alla Quota 9 mappa, mazzo e ordini sono quelli della Quota 0, e fino alla 3 anche il caso che viene dopo", () => {
    for (const seme of [1, 2, 3]) {
      const zero = run(0, seme);
      for (let q = 1; q < QUOTA_MASSIMA; q++) {
        const r = run(q, seme);
        expect([r.mazzo, r.isole, r.ordini], `Quota ${q}`).toEqual([zero.mazzo, zero.isole, zero.ordini]);
        // Dalla 4 i ninnoli dei boss si tirano dopo gli ordini, col caso della run.
        if (q <= 3) expect(r.seme, `Quota ${q}`).toBe(zero.seme);
      }
    }
  });
});

describe("Quota per Quota", () => {
  it("1: i veterani arrivano al massimo a 2 stelle", () => {
    expect(aggiungiStelle({ favillo: 1 }, { favillo: 5, tizzone: 1 }, 2)).toEqual({ favillo: 2, tizzone: 1 });
    expect(aggiungiStelle({ favillo: 1 }, { favillo: 5 })).toEqual({ favillo: STELLE_MASSIME });
    // Un duello vinto con tre KO d'attacco di Favillo: 3 stelle alla Quota 0, 2 dalla 1.
    for (const [q, attese] of [[0, 3], [1, 2], [10, 2]]) {
      const r = avanza(run(q, 4), (x) => x.fase.f === "duello");
      const s = structuredClone(duello(r));
      for (let i = 0; i < 3; i++) s.registro.push({ v: "ko", lato: 1, carta: "muschietto", posto: "attiva", causa: "attacco", da: "favillo", testo: "" } as Voce);
      s.fase = "fine";
      s.vincitore = 0;
      const dopo = chiudiDuello(aggiornaDuello(r, s));
      expect(dopo.stelle.favillo, `Quota ${q}`).toBe(attese);
      expect(runValida(dopo)).toBe(true);
    }
    expect(runValida({ ...run(1), stelle: { favillo: 3 } })).toBe(false);
    expect(runValida({ ...run(1), stelle: { favillo: 2 } })).toBe(true);
    expect(runValida({ ...run(0), stelle: { favillo: 3 } })).toBe(true);
  });

  it("2 e 9: i miniboss partono con 2 mana al primo turno dalla Quota 2, i membri dalla 9, i boss mai", () => {
    const mana = (q: number, ruolo: Ruolo) => duello(alDuelloCol(run(q, 3), ruolo)).modifiche?.[1].manaPrimoTurno ?? 0;
    for (const [q, membro, miniboss] of [[0, 0, 0], [1, 0, 0], [2, 0, 2], [8, 0, 2], [9, 2, 2]]) {
      expect(mana(q, "membro"), `Quota ${q}, membro`).toBe(membro);
      expect(mana(q, "miniboss"), `Quota ${q}, miniboss`).toBe(miniboss);
    }
    // Il boss nemmeno coi suoi ninnoli: fra quelli dei boss l'Alba non c'è (`NINNOLI_DEI_BOSS`).
    for (const q of [0, 4, 9, 10]) expect(mana(q, "boss"), `Quota ${q}, boss`).toBe(0);
    // Il tuo lato mai.
    expect(duello(alDuelloCol(run(10, 3), "miniboss")).modifiche?.[0]).toEqual({});
  });

  it("3: dopo i duelli normali si sceglie fra 2 (una carta e un potenziamento), dopo miniboss e boss ancora fra 3", () => {
    for (const seme of [1, 4, 9]) {
      const dopoIlDuello = (q: number) => fase(esitoImposto(alDuelloCol(run(q, seme), "membro"), 0), "offerte").offerte;
      expect(dopoIlDuello(2)).toHaveLength(3);
      expect(dopoIlDuello(3).map((o) => o.o)).toEqual(["carta", "potenziamento"]);
      expect(fase(esitoImposto(alDuelloCol(run(3, seme), "miniboss"), 0), "offerte").offerte).toHaveLength(3);
      expect(fase(esitoImposto(alDuelloCol(run(3, seme), "boss"), 0), "offerte").offerte).toHaveLength(3);
    }
  });

  it("4 e 7: i boss hanno un ninnolo, il boss finale due dalla Quota 7, decisi dal seme e mai ripetuti", () => {
    for (let seme = 1; seme <= 30; seme++) {
      expect("ninnoliDeiBoss" in run(3, seme)).toBe(false);
      // I ninnoli dei boss si tirano dopo tutto il resto: mazzo, mappa e ordini restano quelli della 3.
      const tre = run(3, seme);
      const quattro = run(4, seme);
      expect([quattro.mazzo, quattro.isole, quattro.ordini]).toEqual([tre.mazzo, tre.isole, tre.ordini]);
      expect(quattro.ninnoliDeiBoss!.map((v) => v.length)).toEqual([1, 1, 1]);
      const sette = run(7, seme).ninnoliDeiBoss!;
      expect(sette.map((v) => v.length)).toEqual([1, 1, 2]);
      expect([...sette.flat()].sort()).toEqual([...NINNOLI_DEI_BOSS].sort());
      // Dalla 7 il boss finale ne ha uno in più, e quelli della 4 restano.
      expect(sette.flat().slice(0, ISOLE)).toEqual(quattro.ninnoliDeiBoss!.flat());
      for (const v of [quattro.ninnoliDeiBoss!, sette]) expect(new Set(v.flat()).size).toBe(v.flat().length);
    }
    // Il boss di ogni isola li porta in duello, membri e miniboss no.
    let r = run(10, 8);
    for (let isola = 0; isola < ISOLE; isola++) {
      r = avanza(r, (x) => x.fase.f === "duello" && x.fase.sfidante.ruolo !== "boss");
      expect(fase(r, "duello").sfidante.ninnoli).toBeUndefined();
      r = alDuelloCol(r, "boss");
      const sf = fase(r, "duello").sfidante;
      expect(sf.ninnoli).toEqual(r.ninnoliDeiBoss![isola]);
      const m = duello(r).modifiche![1];
      expect(m).toEqual(modificheSfidante(sf, regoleDellaQuota(10)));
      // Le modifiche sono quelle della Quota e dell'isola più quelle dei suoi ninnoli.
      const attese = modificheSfidante({ ruolo: sf.ruolo, mazzo: sf.mazzo, pv: sf.pv }, regoleDellaQuota(10));
      for (const id of sf.ninnoli!) ninnolo(id).applica(attese, { compagno: sf.mazzo[0], baseCercata: sf.mazzo[0] });
      expect(m).toEqual(attese);
      r = esitoImposto(r, 0);
      if (r.fase.f === "offerte") r = scegliOfferta(r, 0);
    }
    expect(fase(r, "fine").vinta).toBe(true);
  });

  it("5: il mercante costa la metà in più, arrotondato a 5 perle", () => {
    const merci = [
      { o: "carta", carta: "lente" },
      { o: "carta", carta: "fischietto" },
      { o: "carta", carta: "tamburo" },
      { o: "potenziamento", carta: "favillo" },
      { o: "ninnolo", ninnolo: "alba" },
      { o: "ninnolo", ninnolo: "stendardo" },
    ] as const;
    const pieni = merci.map((m) => prezzo(m));
    expect(pieni).toEqual([
      PREZZI_MERCANTE.carta.comune,
      PREZZI_MERCANTE.carta.noncomune,
      PREZZI_MERCANTE.carta.rara,
      PREZZI_MERCANTE.potenziamento,
      PREZZI_MERCANTE.ninnolo.comune,
      PREZZI_MERCANTE.ninnolo.raro,
    ]);
    for (let q = 0; q <= 4; q++) expect(merci.map((m) => prezzo(m, q))).toEqual(pieni);
    for (let q = 5; q <= QUOTA_MASSIMA; q++) expect(merci.map((m) => prezzo(m, q))).toEqual([30, 45, 70, 45, 60, 105]);
    // Il banco della run usa i prezzi della sua Quota.
    for (const q of [4, 5]) {
      const r = avanza(run(q, 2), (x) => x.fase.f === "mercante", { tappa: "mercante" });
      const banco = fase(r, "mercante").banco;
      expect(banco.length).toBeGreaterThan(0);
      for (const m of banco) expect(m.prezzo).toBe(prezzo(m.offerta, q));
    }
  });

  it("6 e 8: i miniboss hanno 10 PV in più su ogni creatura dalla Quota 6, i boss dalla 8, i membri mai, e sul tavolo si vedono", () => {
    // Sulla prima isola, che di suo ne toglie (`PV_PER_ISOLA`, passo D): quelli della Quota si
    // sommano ai suoi, quindi alla 6 il miniboss ha 10 PV più che alla 5, non 10 PV in più e basta.
    for (const [q, quotaMiniboss, quotaBoss] of [[5, 0, 0], [6, 10, 0], [7, 10, 0], [8, 10, 10], [9, 10, 10]]) {
      const miniboss = quotaMiniboss + PV_PER_ISOLA.miniboss[0];
      const boss = quotaBoss + PV_PER_ISOLA.boss[0];
      const membro = alDuelloCol(run(q, 3), "membro");
      expect(duello(membro).modifiche?.[1].pvBasi ?? 0, `Quota ${q}, membro`).toBe(0);
      const mb = alDuelloCol(run(q, 3), "miniboss");
      expect(mb.dove.isola).toBe(0);
      expect(duello(mb).modifiche?.[1].pvBasi ?? 0, `Quota ${q}, miniboss`).toBe(miniboss);
      expect(duello(mb).modifiche?.[1].pvEvolute ?? 0, `Quota ${q}, miniboss`).toBe(miniboss);
      const { suoi, tuoi } = pvSulTavolo(mb);
      for (const x of suoi) expect(x, `Quota ${q}, miniboss`).toBe(miniboss);
      for (const x of tuoi) expect(x).toBe(0);
      // Il boss ha anche i suoi ninnoli, e due di quelli danno PV: qui si guarda la regola da sola.
      const alBoss = alDuelloCol(run(q, 3), "boss");
      expect(alBoss.dove.isola).toBe(0);
      const sf = fase(alBoss, "duello").sfidante;
      const soloQuota = modificheSfidante({ ruolo: sf.ruolo, mazzo: sf.mazzo, pv: sf.pv }, regoleDellaQuota(q));
      expect([soloQuota.pvBasi ?? 0, soloQuota.pvEvolute ?? 0], `Quota ${q}, boss`).toEqual([boss, boss]);
    }
  });

  it("a nessuna Quota gli sfidanti cambiano livello: i membri all'1, i maestri al 2, i boss al 3", () => {
    // Il livello 3 per tutti della Quota 6 era del passo A: il passo B l'ha tolto (brief §17).
    const livelli = (q: number) => {
      const visti: Record<string, Set<number>> = { membro: new Set(), miniboss: new Set(), boss: new Set() };
      for (let seme = 1; seme <= 12; seme++) {
        avanza(run(q, seme), (x) => (x.fase.f === "duello" && visti[x.fase.sfidante.ruolo].add(x.fase.sfidante.livello), false), { tappa: "duello" });
      }
      return Object.fromEntries(Object.entries(visti).map(([ruolo, v]) => [ruolo, [...v]]));
    };
    for (const q of [0, 6, 9]) expect(livelli(q), `Quota ${q}`).toEqual({ membro: [1], miniboss: [2], boss: [3] });
    // Alla 10 i duelli normali quasi spariscono: i membri possono non esserci.
    expect(livelli(10)).toMatchObject({ miniboss: [2], boss: [3] });
  });

  it("10: un miniboss in più su ogni isola, al posto dei duelli normali: sei miniboss, tutti diversi, e niente patto", () => {
    for (let seme = 1; seme <= 100; seme++) {
      const r = run(10, seme);
      expect(runValida(r)).toBe(true);
      for (const isola of r.isole) {
        expect(minibossDellIsola(isola)).toEqual({ minimo: 2, massimo: 2 });
        expect(problemaIsola(isola, 2)).toBeNull();
        expect(problemaIsola(isola)).not.toBeNull();
      }
      // La prima isola comincia col miniboss: la riga dei duelli è diventata sua.
      expect(r.isole[0].righe[0].every((t) => t.tipo === "miniboss")).toBe(true);
      const conti = r.isole.map(duelliDellIsola);
      expect(conti.reduce((t, c) => t + c.minimo, ISOLE)).toBeGreaterThanOrEqual(DUELLI_PER_RUN.minimo);
      expect(conti.reduce((t, c) => t + c.massimo, ISOLE)).toBeLessThanOrEqual(DUELLI_PER_RUN.massimo);
      // Dal 12/12/2026 la terza isola ha una riga in più, dei duelli (due duelli e un allenamento):
      // resta anche alla Quota 10, dove delle due righe dei duelli solo la prima passa al miniboss.
      expect(r.isole.map((i) => i.righe.length)).toEqual([...RIGHE_DELLE_ISOLE]);
      const righeDi = (tipi: string) => r.isole[2].righe.filter((riga) => riga.map((t) => t.tipo).sort().join() === tipi).length;
      expect([righeDi("miniboss,miniboss,miniboss"), righeDi("allenamento,duello,duello")]).toEqual([2, 1]);
      // L'allenamento c'è su ogni isola anche qui: dove la riga dei duelli non c'è più, nella sosta.
      for (const isola of r.isole) expect(isola.righe.flat().some((t) => t.tipo === "allenamento"), `seme ${seme}`).toBe(true);
    }
    // Una run della Quota 10 non passa per una della 9, né il contrario: la mappa è un'altra.
    expect(runValida({ ...run(10), quota: 9 })).toBe(false);
    expect(runValida({ ...run(9), quota: 10 })).toBe(false);
    // Giocate fino in fondo, accettando tutte le sorprese: il patto non esce mai, perché i sei
    // maestri sono già tutti sulla mappa e il settimo sarebbe una ripetizione (D1).
    let sorprese = 0;
    for (let seme = 1; seme <= 40; seme++) {
      const fine = avanza(run(10, seme), () => false, {
        sorpresa: (so) => {
          sorprese++;
          expect(so.s).not.toBe("patto");
          return true;
        },
      });
      expect(fase(fine, "fine").vinta).toBe(true);
      const miniboss = fine.diario.filter((d) => d.ruolo === "miniboss").map((d) => d.sfidante);
      expect(miniboss).toHaveLength(6);
      expect(new Set(miniboss).size).toBe(6);
      expect(fine.diario.length).toBeGreaterThanOrEqual(DUELLI_PER_RUN.minimo);
      expect(fine.diario.length).toBeLessThanOrEqual(DUELLI_PER_RUN.massimo);
    }
    expect(sorprese).toBeGreaterThan(0);
  });
});

describe("aprire le Quote", () => {
  /** Una partita con la Scalata aperta (un campione battuto) e la Quota `aperta` aperta. */
  const partita = (aperta: number): Partita => ({ ...scegliMazzoIniziale(nuovaPartita(4), "favillo"), vittorie: { selene: 1 }, quotaAperta: aperta });

  it("si sceglie una Quota fino alla più alta aperta", () => {
    expect(nuovaPartita(1).quotaAperta).toBe(0);
    expect(iniziaScalata(partita(0), "favillo").scalata!.quota).toBe(0);
    expect(() => iniziaScalata(partita(0), "favillo", 1)).toThrow(/Quota 1 non è aperta/);
    expect(iniziaScalata(partita(3), "favillo", 3).scalata!.quota).toBe(3);
    expect(iniziaScalata(partita(3), "favillo", 1).scalata!.quota).toBe(1);
    for (const q of [-1, 1.5, 4]) expect(() => iniziaScalata(partita(3), "favillo", q), String(q)).toThrow(/non è aperta/);
  });

  it("vincere alla Quota N apre la N+1, fino a 10; perdere o vincere più in basso non cambia niente", () => {
    expect(quotaApertaDopo(0, 0, true)).toBe(1);
    expect(quotaApertaDopo(4, 4, true)).toBe(5);
    expect(quotaApertaDopo(4, 2, true)).toBe(4);
    expect(quotaApertaDopo(4, 4, false)).toBe(4);
    expect(quotaApertaDopo(QUOTA_MASSIMA, QUOTA_MASSIMA, true)).toBe(QUOTA_MASSIMA);
    const finita = (aperta: number, quota: number, vinta: boolean) => {
      const p = iniziaScalata(partita(aperta), "favillo", quota);
      return riscuotiScalata({ ...p, scalata: { ...p.scalata!, fase: { f: "fine", vinta, conchiglie: 0 } } }).partita.quotaAperta;
    };
    expect(finita(0, 0, true)).toBe(1);
    expect(finita(3, 3, true)).toBe(4);
    expect(finita(3, 1, true)).toBe(3);
    expect(finita(3, 3, false)).toBe(3);
    expect(finita(QUOTA_MASSIMA, QUOTA_MASSIMA, true)).toBe(QUOTA_MASSIMA);
  });

  it("un salvataggio di prima delle Quote ha la Quota 0 aperta; un valore rovinato vale 0, oltre la 10 si ferma a 10", () => {
    const p = partita(0);
    const senza: Partial<Partita> = { ...p };
    delete senza.quotaAperta;
    expect(leggiSalvataggio(senza as Partita).partita.quotaAperta).toBe(0);
    for (const [valore, letto] of [["tante", 0], [-2, 0], [2.5, 0], [null, 0], [4, 4], [15, QUOTA_MASSIMA]] as const) {
      expect(leggiSalvataggio({ ...p, quotaAperta: valore } as unknown as Partita).partita.quotaAperta, String(valore)).toBe(letto);
    }
  });

  it("una run con una Quota che non c'è, o coi ninnoli dei boss sbagliati, non si legge", () => {
    expect(runValida(run(10))).toBe(true);
    expect(runValida({ ...run(0), quota: QUOTA_MASSIMA + 1 })).toBe(false);
    expect(runValida({ ...run(0), quota: 1.5 })).toBe(false);
    const dieci = run(10);
    const rovine: Array<Partial<Run>> = [
      { ninnoliDeiBoss: undefined },
      { ninnoliDeiBoss: [["stendardo"], ["scorza"], ["corteccia"]] },
      { ninnoliDeiBoss: [["stendardo"], ["stendardo"], ["corteccia", "sandali"]] },
      { ninnoliDeiBoss: [["stendardo"], ["scorza"], ["corteccia", "alba"]] },
      { ninnoliDeiBoss: [["stendardo"], ["scorza"], ["corteccia", "non-esiste"]] },
    ];
    for (const rovina of rovine) expect(runValida({ ...dieci, ...rovina }), JSON.stringify(rovina)).toBe(false);
    expect(runValida({ ...run(3), ninnoliDeiBoss: [["stendardo"], ["scorza"], ["corteccia"]] })).toBe(false);
    // Uno sfidante con un ninnolo che non esiste.
    const r = alDuelloCol(run(10, 3), "boss");
    const f = fase(r, "duello");
    expect(runValida({ ...r, fase: { ...f, sfidante: { ...f.sfidante, ninnoli: ["boh"] } } })).toBe(false);
    expect(runValida(r)).toBe(true);
  });
});

describe("le run nate col passo A", () => {
  it("una run nuova dalla Quota 1 porta l'ordine delle Quote, alla Quota 0 no; un ordine che non c'è non si legge", () => {
    expect("ordineQuote" in run(0)).toBe(false);
    for (const q of [1, 5, 10]) expect(run(q).ordineQuote, `Quota ${q}`).toBe(ORDINE_QUOTE);
    expect(runValida({ ...run(0), ordineQuote: ORDINE_QUOTE })).toBe(false);
    for (const ordine of [1, 3, "2", null]) expect(runValida({ ...run(3), ordineQuote: ordine } as unknown as Run), String(ordine)).toBe(false);
  });

  it("una run del passo A, senza ordine, si legge e finisce con le regole con cui è nata", () => {
    // Alla Quota 1 del passo A gli sfidanti partono tutti con 2 mana, e le stelle arrivano a 3.
    const uno: Run = { ...run(0, 3), quota: 1 };
    expect(runValida(uno)).toBe(true);
    expect(runValida({ ...uno, stelle: { favillo: 3 } })).toBe(true);
    expect(duello(alDuelloCol(uno, "membro")).modifiche?.[1]).toEqual({ manaPrimoTurno: 2 });
    // I PV dell'isola valgono anche per loro: sono la curva degli sfidanti, non una regola delle
    // Quote (come i 30 della terza isola del passo B, quelli in meno sulla prima dal passo D).
    const pvBoss = PV_PER_ISOLA.boss[0];
    expect(duello(alDuelloCol(uno, "boss")).modifiche?.[1]).toEqual({ manaPrimoTurno: 2, pvBasi: pvBoss, pvEvolute: pvBoss });
    // Dopo il duello normale si sceglie ancora fra 3: la Quota 2 del passo A non c'è.
    expect(fase(esitoImposto(alDuelloCol(uno, "membro"), 0), "offerte").offerte).toHaveLength(3);
    // Alla Quota 7 del passo A: due miniboss per isola (dalla 4), un ninnolo per boss, tutti al
    // livello 3 (dalla 6), 10 PV (più quelli dell'isola) e 2 mana per tutti. La si costruisce da
    // una run della Quota 10 di adesso, che ha la stessa mappa.
    const dieci = run(10, 5);
    const sette: Run = { ...dieci, quota: 7, ninnoliDeiBoss: dieci.ninnoliDeiBoss!.flat().slice(0, ISOLE).map((id) => [id]) };
    delete sette.ordineQuote;
    expect(runValida(sette)).toBe(true);
    expect(runValida({ ...sette, ordineQuote: ORDINE_QUOTE })).toBe(false);
    const r = alDuelloCol(sette, "miniboss");
    expect(fase(r, "duello").sfidante.livello).toBe(3);
    const pv = 10 + PV_PER_ISOLA.miniboss[0];
    expect(duello(r).modifiche?.[1]).toEqual({ manaPrimoTurno: 2, pvBasi: pv, pvEvolute: pv });
    expect(runValida(r)).toBe(true);
    // Fino in fondo, valida a ogni passo.
    const fine = avanza(r, (x) => (expect(runValida(x)).toBe(true), false));
    expect(fase(fine, "fine").vinta).toBe(true);
    expect(fine.diario.filter((d) => d.ruolo === "miniboss")).toHaveLength(6);
  });
});

describe("i giocatori automatici alle Quote alte", () => {
  it("le run alla Quota 10, giocate davvero, arrivano in fondo e restano valide a ogni passo", () => {
    const basi = basiDellAlbum(ALBUM_INIZIALE);
    let passi = 0;
    for (const [k, g] of [SEMPLICE, BRAVO].entries()) {
      const r = giocaRun(
        g,
        ALBUM_INIZIALE,
        basi[(k * 7) % basi.length],
        31 + k * 7919,
        {
          passo(r) {
            passi++;
            expect(runValida(r), `${g.nome}, fase ${r.fase.f}`).toBe(true);
            expect(runValida(JSON.parse(JSON.stringify(r)))).toBe(true);
          },
        },
        QUOTA_MASSIMA,
      );
      expect(fase(r, "fine").f).toBe("fine");
      expect(r.quota).toBe(QUOTA_MASSIMA);
      expect(r.diario.length).toBeGreaterThan(0);
    }
    expect(passi).toBeGreaterThan(4);
  });
});
