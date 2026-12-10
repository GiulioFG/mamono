import { describe, expect, it } from "vitest";
import { leggiSalvataggio, nuovaPartita, scegliMazzoIniziale, type Partita } from "../src/avventura/partita.ts";
import { eBase } from "../src/carte/carte.ts";
import { problemiMazzo } from "../src/carte/mazzi.ts";
import { preparaIA } from "../src/duello/ia.ts";
import type { StatoDuello, Voce } from "../src/duello/regole.ts";
import { duelliDellIsola, minibossDellIsola, problemaIsola, type TipoTappa } from "../src/scalata/mappa.ts";
import { aggiungiStelle } from "../src/scalata/modifiche.ts";
import { basiDellAlbum } from "../src/scalata/mazzo.ts";
import { ninnolo } from "../src/scalata/ninnoli.ts";
import { DUELLI_PER_RUN, ISOLE, NINNOLI_DEI_BOSS, PREZZI_MERCANTE, QUOTA_MASSIMA, STELLE_MASSIME } from "../src/scalata/numeri.ts";
import { modificheSfidante, QUOTE, quotaApertaDopo, regoleDellaQuota, type RegoleQuota } from "../src/scalata/quote.ts";
import {
  aggiornaDuello,
  chiudiDuello,
  esciDalMercante,
  nuovaRun,
  prezzo,
  prossimeTappe,
  rispondiSorpresa,
  runValida,
  scegliOfferta,
  scegliTappa,
  tipoDellaTappa,
  type Fase,
  type Run,
  type Sorpresa,
} from "../src/scalata/run.ts";
import { iniziaScalata, riscuotiScalata } from "../src/scalata/scalata.ts";
import { ALBUM_INIZIALE, esitoImposto } from "./scalata-aiuto.ts";
import { BRAVO, giocaRun, SEMPLICE } from "./scalata-giocatori.ts";

/**
 * Le Quote della Scalata (brief §8.2, fase 6 passo A): le dieci regole una per una, che si sommano,
 * che la Quota 0 resta la Scalata della fase 5 (anche giocata davvero, contro un'impronta presa su
 * main), come si aprono, e che una run alla Quota 10 si gioca fino in fondo. I duelli hanno quasi
 * tutti l'esito imposto (`esitoImposto`), come in `scalata-run.test.ts`.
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
    else r = rispondiSorpresa(r, o.sorpresa?.(f.sorpresa) ?? false);
  }
  throw new Error("La run non arriva dove deve.");
}

/** Il primo duello col ruolo `ruolo` (la run è ferma all'inizio di quel duello). */
const alDuelloCol = (r: Run, ruolo: "membro" | "miniboss" | "boss") => avanza(r, (x) => x.fase.f === "duello" && x.fase.sfidante.ruolo === ruolo);

/** Lo stato del duello in corso. */
const duello = (r: Run): StatoDuello => fase(r, "duello").stato;

describe("le regole delle Quote", () => {
  it("la Quota 0 è la Scalata della fase 5, e ogni Quota tiene le regole di prima e ne aggiunge una", () => {
    expect(regoleDellaQuota(0)).toEqual({
      manaSfidanti: 0,
      offerteDopoDuello: 3,
      pvSfidanti: 0,
      minibossPerIsola: 1,
      rincaro: 1,
      livelloSfidanti: null,
      ninnoliDelBoss: 0,
      ninnoliDelBossFinale: 0,
      stelleMassime: STELLE_MASSIME,
    });
    // Quello che ogni Quota cambia rispetto a quella prima: una regola sola, quella del brief.
    const cambia: Record<number, Array<keyof RegoleQuota>> = {
      1: ["manaSfidanti"],
      2: ["offerteDopoDuello"],
      3: ["pvSfidanti"],
      4: ["minibossPerIsola"],
      5: ["rincaro"],
      6: ["livelloSfidanti"],
      7: ["ninnoliDelBoss", "ninnoliDelBossFinale"],
      8: ["pvSfidanti"],
      9: ["stelleMassime"],
      10: ["ninnoliDelBossFinale"],
    };
    for (let q = 1; q <= QUOTA_MASSIMA; q++) {
      const prima = regoleDellaQuota(q - 1);
      const dopo = regoleDellaQuota(q);
      const diverse = (Object.keys(dopo) as Array<keyof RegoleQuota>).filter((k) => dopo[k] !== prima[k]);
      expect(diverse, `Quota ${q}`).toEqual(cambia[q]);
      // Mai più facile: le regole si sommano.
      expect(dopo.manaSfidanti).toBeGreaterThanOrEqual(prima.manaSfidanti);
      expect(dopo.offerteDopoDuello).toBeLessThanOrEqual(prima.offerteDopoDuello);
      expect(dopo.pvSfidanti).toBeGreaterThanOrEqual(prima.pvSfidanti);
      expect(dopo.minibossPerIsola).toBeGreaterThanOrEqual(prima.minibossPerIsola);
      expect(dopo.rincaro).toBeGreaterThanOrEqual(prima.rincaro);
      expect(dopo.livelloSfidanti ?? 0).toBeGreaterThanOrEqual(prima.livelloSfidanti ?? 0);
      expect(dopo.ninnoliDelBossFinale).toBeGreaterThanOrEqual(prima.ninnoliDelBossFinale);
      expect(dopo.stelleMassime).toBeLessThanOrEqual(prima.stelleMassime);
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
      const r = avanza(run(q, 5), (x) => x.fase.f === "duello");
      expect(r.mazzo, `Quota ${q}`).toEqual(zero.mazzo);
      expect(problemiMazzo(r.mazzo)).toEqual([]);
      const s = duello(r);
      expect(s.modifiche?.[0], `Quota ${q}`).toEqual({});
      // Le carte premio sono 3 per tutti e due.
      expect(s.giocatori.map((g) => g.premi.length)).toEqual([3, 3]);
    }
  });
});

describe("la Quota 0 è la Scalata della fase 5", () => {
  /**
   * L'impronta di quattro run giocate davvero dai giocatori automatici alla Quota 0 (diario, fine,
   * mazzo, ninnoli, stelle e perle), presa su main (80177cb, la fase 5 finita) con lo stesso codice
   * dei giocatori: le run 15, 18, 21 e 24 delle misure, una persa all'ottavo duello e tre vinte, 36
   * duelli in tutto, col livello 3 al limite di nodi dei test. Le Quote cambiano la run solo da
   * `regoleDellaQuota`, e alla Quota 0 nessuna regola cambia: run e duelli devono restare quelli di
   * prima, voce per voce. Circa mezzo secondo.
   *
   * QUANDO SI AGGIORNA: come l'impronta del duello in `scalata-duello.test.ts`, solo quando cambi DI
   * PROPOSITO la Scalata della Quota 0 o il duello (allora la run cambia per forza), scrivendolo nel
   * brief nello stesso commit. Mai per far tornare verde un lavoro delle Quote, del diario, della
   * Maestria o della Scalata del giorno: alla Quota 0 nessuno di loro deve cambiare una run.
   */
  const IMPRONTA = "ddf853309aba57f89eb798dee64c92d15d2daaf60c293cf34e6456f1790b8e16";

  it("le run giocate alla Quota 0 sono quelle di main, duello per duello (l'impronta)", async () => {
    const basi = basiDellAlbum(ALBUM_INIZIALE);
    const parti: string[] = [];
    const vinte: boolean[] = [];
    for (const k of [15, 18, 21, 24]) {
      const r = giocaRun(k % 2 ? BRAVO : SEMPLICE, ALBUM_INIZIALE, basi[k % basi.length], 7919 * k + 13);
      const { diario, mazzo, ninnoli, stelle, perle } = r;
      parti.push(JSON.stringify({ diario, fase: r.fase, mazzo, ninnoli, stelle, perle }) + "#");
      vinte.push(fase(r, "fine").vinta);
    }
    expect(vinte).toEqual([false, true, true, true]);
    const byte = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(parti.join("")));
    const hash = [...new Uint8Array(byte)].map((x) => x.toString(16).padStart(2, "0")).join("");
    expect(hash, `le run della Quota 0 non sono più quelle di main: ${hash} (leggi il commento sopra)`).toBe(IMPRONTA);
  });

  it("senza Quota la run è quella della Quota 0, senza campi nuovi", () => {
    expect(nuovaRun(ALBUM_INIZIALE, "grevo", 77)).toEqual(nuovaRun(ALBUM_INIZIALE, "grevo", 77, 0));
    expect("ninnoliDeiBoss" in run(0)).toBe(false);
    expect(duello(avanza(run(0), (x) => x.fase.f === "duello")).modifiche?.[1]).toEqual({});
  });

  it("le Quote fino alla 3 non cambiano la mappa né gli sfidanti: stesso seme, stessa strada", () => {
    for (const seme of [1, 2, 3]) {
      const zero = run(0, seme);
      for (const q of [1, 2, 3]) {
        const r = run(q, seme);
        expect(r.isole).toEqual(zero.isole);
        expect(r.ordini).toEqual(zero.ordini);
        expect(r.seme).toBe(zero.seme);
      }
    }
  });
});

describe("Quota per Quota", () => {
  it("1: gli sfidanti partono con 2 mana al primo turno", () => {
    expect(duello(avanza(run(0), (x) => x.fase.f === "duello")).modifiche?.[1]).toEqual({});
    for (const q of [1, 2]) expect(duello(avanza(run(q), (x) => x.fase.f === "duello")).modifiche?.[1]).toEqual({ manaPrimoTurno: 2 });
  });

  it("2: dopo i duelli normali si sceglie fra 2 (una carta e un potenziamento), dopo miniboss e boss ancora fra 3", () => {
    for (const seme of [1, 4, 9]) {
      const dopoIlDuello = (q: number) => fase(esitoImposto(alDuelloCol(run(q, seme), "membro"), 0), "offerte").offerte;
      expect(dopoIlDuello(1)).toHaveLength(3);
      expect(dopoIlDuello(2).map((o) => o.o)).toEqual(["carta", "potenziamento"]);
      expect(fase(esitoImposto(alDuelloCol(run(2, seme), "miniboss"), 0), "offerte").offerte).toHaveLength(3);
      expect(fase(esitoImposto(alDuelloCol(run(2, seme), "boss"), 0), "offerte").offerte).toHaveLength(3);
    }
  });

  it("3 e 8: ogni creatura degli sfidanti ha 10 PV in più, poi 20, in tutte le forme, e sul tavolo si vedono", () => {
    // Il primo duello: un membro fino alla Quota 3, un miniboss dalla 4, mai un boss coi suoi ninnoli.
    for (const [q, pv] of [[2, 0], [3, 10], [7, 10], [8, 20], [10, 20]]) {
      const r = avanza(run(q, 3), (x) => x.fase.f === "duello");
      const m = duello(r).modifiche![1];
      expect(m.pvBasi ?? 0, `Quota ${q}`).toBe(pv);
      expect(m.pvEvolute ?? 0, `Quota ${q}`).toBe(pv);
      // Il campo si gira quando sono pronti tutti e due: allora attiva e panchina hanno i PV scritti.
      const s = preparaIA(preparaIA(duello(r), 0, 1), 1, 1);
      for (const ig of [s.giocatori[1].attiva!, ...s.giocatori[1].panchina]) expect(ig.pvInPiu ?? 0, `Quota ${q}`).toBe(pv);
      for (const ig of [s.giocatori[0].attiva!, ...s.giocatori[0].panchina]) expect(ig.pvInPiu ?? 0).toBe(0);
    }
  });

  it("4: un miniboss in più su ogni isola, al posto dei duelli normali: sei miniboss, tutti diversi, e niente patto", () => {
    for (let seme = 1; seme <= 100; seme++) {
      const r = run(4, seme);
      expect(runValida(r)).toBe(true);
      for (const isola of r.isole) {
        expect(minibossDellIsola(isola)).toEqual({ minimo: 2, massimo: 2 });
        expect(problemaIsola(isola, 2)).toBeNull();
        expect(problemaIsola(isola)).not.toBeNull();
      }
      // La prima isola comincia col miniboss: la riga dei duelli è diventata sua.
      expect(r.isole[0].righe[0].every((t) => t.tipo === "miniboss")).toBe(true);
      const conti = r.isole.map(duelliDellIsola);
      expect(conti.reduce((t, c) => t + c.minimo, ISOLE)).toBeGreaterThanOrEqual(Math.max(DUELLI_PER_RUN.minimo, 9));
      expect(conti.reduce((t, c) => t + c.massimo, ISOLE)).toBeLessThanOrEqual(DUELLI_PER_RUN.massimo);
    }
    // Una run della Quota 4 non passa per una della 3: la mappa ha i miniboss della 4.
    expect(runValida({ ...run(4), quota: 3 })).toBe(false);
    expect(runValida({ ...run(3), quota: 4 })).toBe(false);
    // Giocate fino in fondo, accettando tutte le sorprese: il patto non esce mai, perché i sei
    // maestri sono già tutti sulla mappa e il settimo sarebbe una ripetizione (D1).
    let sorprese = 0;
    for (let seme = 1; seme <= 40; seme++) {
      const fine = avanza(run(4, seme), () => false, {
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
      expect(fine.diario.length).toBeGreaterThanOrEqual(9);
      expect(fine.diario.length).toBeLessThanOrEqual(DUELLI_PER_RUN.massimo);
    }
    expect(sorprese).toBeGreaterThan(0);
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

  it("6: tutti gli sfidanti giocano al livello 3", () => {
    // Dalla Quota 4 i membri vengono solo dalle tappe fuori posto: si prendono i duelli dove si può.
    const livelli = (q: number) => {
      const visti: Record<string, Set<number>> = { membro: new Set(), miniboss: new Set(), boss: new Set() };
      for (let seme = 1; seme <= 12; seme++) {
        avanza(run(q, seme), (x) => (x.fase.f === "duello" && visti[x.fase.sfidante.ruolo].add(x.fase.sfidante.livello), false), { tappa: "duello" });
      }
      return Object.fromEntries(Object.entries(visti).map(([ruolo, v]) => [ruolo, [...v]]));
    };
    expect(livelli(5)).toEqual({ membro: [1], miniboss: [2], boss: [3] });
    expect(livelli(6)).toEqual({ membro: [3], miniboss: [3], boss: [3] });
  });

  it("7 e 10: i boss hanno un ninnolo, il boss finale due dalla Quota 10, decisi dal seme e mai ripetuti", () => {
    for (let seme = 1; seme <= 30; seme++) {
      expect("ninnoliDeiBoss" in run(6, seme)).toBe(false);
      // I ninnoli dei boss si tirano dopo tutto il resto: mazzo, mappa e ordini restano quelli della 6.
      const sei = run(6, seme);
      const sette = run(7, seme);
      expect([sette.mazzo, sette.isole, sette.ordini]).toEqual([sei.mazzo, sei.isole, sei.ordini]);
      expect(sette.ninnoliDeiBoss!.map((v) => v.length)).toEqual([1, 1, 1]);
      const dieci = run(10, seme).ninnoliDeiBoss!;
      expect(dieci.map((v) => v.length)).toEqual([1, 1, 2]);
      expect([...dieci.flat()].sort()).toEqual([...NINNOLI_DEI_BOSS].sort());
      for (const v of [sette.ninnoliDeiBoss!, dieci]) expect(new Set(v.flat()).size).toBe(v.flat().length);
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
      // Le modifiche sono quelle della Quota più quelle dei suoi ninnoli.
      const attese = modificheSfidante({ mazzo: sf.mazzo }, regoleDellaQuota(10));
      for (const id of sf.ninnoli!) ninnolo(id).applica(attese, { compagno: sf.mazzo[0], baseCercata: sf.mazzo[0] });
      expect(m).toEqual(attese);
      r = esitoImposto(r, 0);
      if (r.fase.f === "offerte") r = scegliOfferta(r, 0);
    }
    expect(fase(r, "fine").vinta).toBe(true);
  });

  it("9: i veterani arrivano al massimo a 2 stelle", () => {
    expect(aggiungiStelle({ favillo: 1 }, { favillo: 5, tizzone: 1 }, 2)).toEqual({ favillo: 2, tizzone: 1 });
    expect(aggiungiStelle({ favillo: 1 }, { favillo: 5 })).toEqual({ favillo: STELLE_MASSIME });
    // Un duello vinto con tre KO d'attacco di Favillo: 3 stelle alla Quota 8, 2 alla 9.
    for (const [q, attese] of [[8, 3], [9, 2]]) {
      const r = avanza(run(q, 4), (x) => x.fase.f === "duello");
      const s = structuredClone(duello(r));
      for (let i = 0; i < 3; i++) s.registro.push({ v: "ko", lato: 1, carta: "muschietto", posto: "attiva", causa: "attacco", da: "favillo", testo: "" } as Voce);
      s.fase = "fine";
      s.vincitore = 0;
      const dopo = chiudiDuello(aggiornaDuello(r, s));
      expect(dopo.stelle.favillo, `Quota ${q}`).toBe(attese);
      expect(runValida(dopo)).toBe(true);
    }
    expect(runValida({ ...run(9), stelle: { favillo: 3 } })).toBe(false);
    expect(runValida({ ...run(9), stelle: { favillo: 2 } })).toBe(true);
    expect(runValida({ ...run(8), stelle: { favillo: 3 } })).toBe(true);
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
    expect(runValida({ ...run(6), ninnoliDeiBoss: [["stendardo"], ["scorza"], ["corteccia"]] })).toBe(false);
    // Uno sfidante con un ninnolo che non esiste.
    const r = alDuelloCol(run(10, 3), "boss");
    const f = fase(r, "duello");
    expect(runValida({ ...r, fase: { ...f, sfidante: { ...f.sfidante, ninnoli: ["boh"] } } })).toBe(false);
    expect(runValida(r)).toBe(true);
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
