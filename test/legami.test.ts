import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DANNO_LEGAME, LEGAMI_PER_RUN, PV_LEGAME, SOGLIA_LEGAME_AIUTO, SOGLIE_LEGAME, aiutiStretti, contaCopie, legameAppena, legamiStretti, livelloDi, livelloLegame, prossimaSoglia, prossimaSogliaDi, testoCopie, testoLegame } from "../src/avventura/legami.ts";
import { apriBustaPartita, normalizzaPartita, nuovaPartita, scegliMazzoIniziale, type Partita } from "../src/avventura/partita.ts";
import { CARTE, carta } from "../src/carte/carte.ts";
import { modificheDi } from "../src/scalata/modifiche.ts";
import { runValida } from "../src/scalata/run.ts";
import { iniziaScalata, salvaScalata } from "../src/scalata/scalata.ts";
import { BASI_DEL_GIOCO } from "../src/scalata/giorno.ts";
import { notaCopie, notaLegameAlbum, rigaSotto, testoRiepilogo } from "../src/schermi/collezione-calcoli.ts";
import { copiePerLegami } from "../src/schermi/sviluppo-calcoli.ts";
import { esegui, possibili, type Azione } from "../src/duello/regole.ts";
import { AIUTI_LEGAME, AIUTI_POTENZIATI } from "../src/scalata/numeri.ts";
import { potenziabile, testoLegameCarta, testoPotenziamento } from "../src/scalata/modifiche.ts";
import { giaPiu } from "../src/scalata/run.ts";
import { inGioco, tavolo } from "./scalata-aiuto.ts";

const sorgente = (f: string) => readFileSync(new URL(`../src/schermi/${f}`, import.meta.url), "utf8").replace(/\r\n/g, "\n");

/**
 * I Legami (14/12/2026, scelte di Giulio): le copie di una creatura trovate nelle buste stringono
 * il Legame 1 a 8 copie (+10 PV) e il 2 a 20 (anche +10 danni), e nella Scalata se ne portano al
 * più 2 per run.
 */
const creatura = (id: string) => CARTE[id].genere === "creatura";

describe("i numeri dei Legami", () => {
  it("8 copie il primo, 20 il secondo: +10 PV, poi anche +10 danni, al più 2 per run", () => {
    expect(SOGLIE_LEGAME).toEqual([8, 20]);
    expect([PV_LEGAME, DANNO_LEGAME, LEGAMI_PER_RUN]).toEqual([10, 10, 2]);
    expect([0, 7, 8, 19, 20, 99].map(livelloLegame)).toEqual([0, 0, 1, 1, 2, 2]);
    expect([0, 7, 8, 19, 20].map(prossimaSoglia)).toEqual([8, 8, 20, 20, null]);
    expect(testoLegame(1)).toContain("+10 PV");
    expect(testoLegame(2)).toMatch(/\+10 PV e \+10 danni/);
  });

  it("i Legami delle creature e quelli degli aiuti si contano a parte: 8/20 per le une, 15 per gli altri", () => {
    expect(legamiStretti({ favillo: 8, ondina: 25, taccuino: 30, inventata: 40 })).toEqual({ favillo: 1, ondina: 2 });
    expect(aiutiStretti({ taccuino: 15, bussola: 14, favillo: 30, inventata: 40 })).toEqual(["taccuino"]);
    expect(SOGLIA_LEGAME_AIUTO).toBe(15);
    expect([14, 15, 40].map((n) => livelloDi("taccuino", n))).toEqual([0, 1, 1]);
    expect([7, 8, 20].map((n) => livelloDi("favillo", n))).toEqual([0, 1, 2]);
    expect([prossimaSogliaDi("taccuino", 3), prossimaSogliaDi("taccuino", 15), prossimaSogliaDi("favillo", 9)]).toEqual([15, null, 20]);
    expect([legameAppena(15, "taccuino"), legameAppena(20, "taccuino"), legameAppena(8, "taccuino")]).toEqual([1, 0, 0]);
  });
});

describe("le copie nella partita", () => {
  it("il primo mazzo conta le sue copie, creature e aiuti", () => {
    const p = scegliMazzoIniziale(nuovaPartita(3), "favillo");
    expect(Object.keys(p.copie).some((id) => !creatura(id))).toBe(true);
    for (const [id, n] of Object.entries(p.copie)) {
      expect(contaCopie(id), id).toBe(true);
      expect(n).toBeGreaterThanOrEqual(1);
    }
    expect(Object.keys(p.copie).length).toBeGreaterThan(0);
  });

  it("ogni carta uscita da una busta è una copia, doppione o no; il doppione resta Monetine", () => {
    let p: Partita = scegliMazzoIniziale(nuovaPartita(7), "favillo");
    for (let i = 0; i < 40; i++) {
      const prima = structuredClone(p.copie);
      const b = apriBustaPartita(p, "sorgente");
      // Dalle buste escono basi, leggendarie e aiuti: tutte carte che contano le copie.
      expect(b.carte.every(contaCopie)).toBe(true);
      expect(b.copie.every((n) => n > 0)).toBe(true);
      const nuove = b.carte;
      const somma = (c: Record<string, number>) => Object.values(c).reduce((a, n) => a + n, 0);
      expect(somma(b.partita.copie) - somma(prima)).toBe(nuove.length);
      // L'ultima copia di ogni carta della busta è quella che la busta dice.
      b.carte.forEach((id, k) => expect(b.copie[k]).toBeLessThanOrEqual(b.partita.copie[id]));
      // La collezione resta a una copia per carta.
      expect(Object.values(b.partita.collezione).every((n) => n === 1)).toBe(true);
      p = b.partita;
    }
  });

  it("la busta dice quando un Legame si stringe, una volta sola per soglia", () => {
    const base = scegliMazzoIniziale(nuovaPartita(11), "favillo");
    // Tutte le creature a un passo dalla prima soglia: la prima copia che esce stringe il Legame 1.
    const quasi = Object.fromEntries(Object.keys(CARTE).filter(creatura).map((id) => [id, SOGLIE_LEGAME[0] - 1]));
    const b = apriBustaPartita({ ...base, copie: quasi }, "sorgente");
    const uscite = [...new Set(b.carte.filter(creatura))];
    expect(b.legami.map((l) => l.id).sort()).toEqual(uscite.sort());
    expect(b.legami.every((l) => l.livello === 1)).toBe(true);
    // Riaprendo, chi l'ha già stretto non lo stringe di nuovo.
    const b2 = apriBustaPartita(b.partita, "sorgente");
    for (const l of b2.legami) expect(uscite).not.toContain(l.id);
  });

  it("un salvataggio di prima parte dalle copie della sua collezione, doppioni di allora compresi", () => {
    const vecchia = { ...scegliMazzoIniziale(nuovaPartita(5), "favillo") } as Partial<Partita>;
    vecchia.collezione = { favillo: 9, taccuino: 4, ondina: 1 };
    delete vecchia.copie;
    const letta = normalizzaPartita(vecchia as Partita);
    expect(letta.copie).toEqual({ favillo: 9, taccuino: 4, ondina: 1 });
    expect(letta.collezione.favillo).toBe(1);
    // Copie rovinate valgono zero, una forma sbagliata non rompe la lettura. Un aiuto che manca
    // (salvataggi del 14/12 pomeriggio, quando contavano solo le creature) parte dalla collezione.
    expect(normalizzaPartita({ ...letta, copie: { favillo: "tante", ondina: -2, grevo: 3 } } as unknown as Partita).copie).toEqual({ grevo: 3, taccuino: 1 });
  });
});

describe("i Legami nella Scalata", () => {
  const pronta = (copie: Record<string, number>) => ({ ...scegliMazzoIniziale(nuovaPartita(4), "muschietto"), vittorie: { selene: 1 }, copie });

  it("si portano al più 2 Legami stretti, col livello di quando la run comincia", () => {
    const p = iniziaScalata(pronta({ muschietto: 8, favillo: 21, ondina: 3 }), "muschietto", 0, ["muschietto", "favillo"]);
    expect(p.scalata?.legami).toEqual({ muschietto: 1, favillo: 2 });
    expect(runValida(p.scalata)).toBe(true);
    expect(() => iniziaScalata(pronta({ muschietto: 8, favillo: 21, grevo: 9 }), "muschietto", 0, ["muschietto", "favillo", "grevo"])).toThrow(/al massimo 2/);
    expect(() => iniziaScalata(pronta({ muschietto: 8, ondina: 3 }), "muschietto", 0, ["ondina"])).toThrow(/Legami/);
    expect(() => iniziaScalata(pronta({ muschietto: 8 }), "muschietto", 0, ["muschietto", "muschietto"])).toThrow(/Legami/);
    // Senza Legami la run è quella di prima: nessun campo in più.
    expect(iniziaScalata(pronta({}), "muschietto").scalata).not.toHaveProperty("legami");
  });

  it("nel duello: Legame 1 = PV alla linea, Legame 2 = anche danni, sommati a potenziamento e stelle", () => {
    const m = modificheDi({ compagno: "favillo", baseCercata: "favillo", ninnoli: [], potenziate: ["favillo"], stelle: { favillo: 1 }, legami: { favillo: 2, ondina: 1 } });
    expect(m.pvCarta).toEqual({ favillo: 20 + PV_LEGAME, ondina: PV_LEGAME });
    expect(m.dannoCarta).toEqual({ favillo: 10 + DANNO_LEGAME });
  });

  it("una run con Legami rovinati o nella run del giorno non si legge", () => {
    const p = iniziaScalata(pronta({ muschietto: 8 }), "muschietto", 0, ["muschietto"]);
    const run = p.scalata!;
    for (const legami of [{}, { muschietto: 3 }, { taccuino: 2 }, { taccuino: 1, bussola: 1 }, { muschietto: 1, favillo: 1, ondina: 2 }, ["muschietto"]]) {
      expect(runValida({ ...run, legami }), JSON.stringify(legami)).toBe(false);
    }
    expect(() => salvaScalata(p, { ...run, legami: { muschietto: 1 } })).not.toThrow();
    expect(runValida({ ...run, legami: { muschietto: 1, taccuino: 1 } })).toBe(true);
    // Un aiuto col Legame non sta anche fra le potenziate: due + sulla stessa carta non esistono.
    expect(runValida({ ...run, legami: { taccuino: 1 }, potenziate: [...run.potenziate, "taccuino"] })).toBe(false);
  });
});

describe("i Legami a video", () => {
  it("le copie si leggono verso la soglia dopo, e la soglia si riconosce quando la si tocca", () => {
    expect([1, 7, 8, 19, 20, 23].map((n) => testoCopie(n))).toEqual(["1/8 copie", "7/8 copie", "8/20 copie", "19/20 copie", "20 copie", "23 copie"]);
    expect([0, 7, 8, 9, 19, 20, 21].map((n) => legameAppena(n))).toEqual([0, 0, 1, 0, 0, 2, 0]);
  });

  it("sotto la carta girata: Monetine e copie per un doppione, il Legame quando si stringe, niente per una nuova", () => {
    expect(rigaSotto(5, 7, "favillo")).toContain("Già tua · +5");
    expect(rigaSotto(5, 7, "favillo")).toContain("7/8 copie");
    expect(rigaSotto(5, 7, "favillo")).not.toContain("legame");
    expect(rigaSotto(10, 8, "favillo")).toContain("✦ Legame 1!");
    expect(rigaSotto(10, 8, "favillo")).toContain('class="buste-doppione legame"');
    expect(rigaSotto(0, 1, "favillo")).toBe("");
    // Senza copie contate: le Monetine sì, le copie no.
    expect(rigaSotto(10, 0, "favillo")).not.toContain("copie");
    // Una cromatica che arriva proprio all'ottava copia: niente Monetine, ma il Legame sì.
    expect(rigaSotto(0, 8, "favillo")).toContain("✦ Legame 1!");
    expect(rigaSotto(0, 8, "favillo")).not.toContain("Già tua");
  });

  it("la carta grande e l'album dicono le copie e cosa dà il Legame", () => {
    expect(notaCopie(0, "favillo")).toBe("");
    expect(notaCopie(7, "favillo")).toBe(" 7/8 copie verso il prossimo Legame.");
    expect(notaCopie(20, "favillo")).toContain("Legame 2");
    expect(notaCopie(23, "favillo")).toBe(" 23 copie.");
    expect(notaLegameAlbum(0, "favillo")).toBe("");
    expect(notaLegameAlbum(3, "favillo")).toBe(" · 3/8 copie per il Legame 1");
    expect(notaLegameAlbum(12, "favillo")).toBe(` · <b>✦ Legame 1</b> (12/20 copie): ${testoLegame(1)}, nella Scalata`);
  });

  it("il riepilogo della busta nomina ogni Legame stretto", () => {
    const b = { nuove: [false], aspetti: [null], doppioni: [5] };
    expect(testoRiepilogo(b)).not.toContain("Legame");
    expect(testoRiepilogo({ ...b, legami: [{ id: "favillo", livello: 1 }] })).toContain(`✦ Legame 1 con ${CARTE.favillo.nome}`);
  });

  it("gli schermi usano questi pezzi: buste, album, scelta all'inizio della Scalata e mappa della run", () => {
    const buste = sorgente("buste.ts");
    expect(buste).toContain("rigaSotto(doppioni[i], copie[i], carte[i])");
    expect(buste).toContain("notaCopie(copie[i], id)");
    expect(buste).toContain("tutte.legami.push(...r.legami)");
    const album = sorgente("album.ts");
    expect(album).toContain('class="album-legame"');
    expect(album).toContain("notaLegameAlbum(");
    const scalata = sorgente("scalata.ts");
    expect(scalata).toContain("iniziaScalata(q, id, quota, legami)");
    expect(scalata).toContain("${htmlLegamiRun(r)}");
    expect(sorgente("collezione.css")).toContain(".buste-doppione.legame {");
    expect(sorgente("scalata.css")).toContain('.sc-legame[aria-pressed="true"]');
  });

  it("il pannello sviluppatore dà copie per provarli: tre al Legame 2, tre al Legame 1, le altre a un passo", () => {
    const p = copiePerLegami(nuovaPartita(5));
    const livelli = BASI_DEL_GIOCO.map((id) => livelloLegame(p.copie[id]));
    expect(livelli.slice(0, 3)).toEqual([2, 2, 2]);
    expect(livelli.slice(3, 6)).toEqual([1, 1, 1]);
    expect(BASI_DEL_GIOCO.slice(6).every((id) => p.copie[id] === SOGLIE_LEGAME[0] - 1)).toBe(true);
    expect(BASI_DEL_GIOCO.every((id) => p.collezione[id] === 1)).toBe(true);
  });
});

describe("i Legami degli aiuti", () => {
  const pronta = (copie: Record<string, number>) => ({ ...scegliMazzoIniziale(nuovaPartita(4), "muschietto"), vittorie: { selene: 1 }, copie });
  // Gioca il primo aiuto della mano su un bersaglio che il test sceglie fra quelli legali.
  const gioca = (s: ReturnType<typeof tavolo>, scegli: (a: Azione) => boolean = () => true) => {
    const mossa = possibili(s, 0).find((a) => a.a === "aiuto" && scegli(a));
    expect(mossa).toBeDefined();
    return esegui(s, 0, mossa!);
  };

  it("nella Scalata un aiuto col Legame si porta in un posto a parte, oltre ai 2 delle creature", () => {
    const p = iniziaScalata(pronta({ muschietto: 8, favillo: 21, taccuino: 15 }), "muschietto", 0, ["muschietto", "favillo", "taccuino"]);
    expect(p.scalata?.legami).toEqual({ muschietto: 1, favillo: 2, taccuino: 1 });
    expect(runValida(p.scalata)).toBe(true);
    expect(() => iniziaScalata(pronta({ muschietto: 8, taccuino: 15, bussola: 20 }), "muschietto", 0, ["taccuino", "bussola"])).toThrow(/aiuto solo/);
    expect(() => iniziaScalata(pronta({ muschietto: 8, taccuino: 14 }), "muschietto", 0, ["taccuino"])).toThrow(/Legami/);
  });

  it("l'aiuto col Legame parte col suo +: quello del mercante, o per i cinque da 1 mana quello del Legame", () => {
    const equip = { compagno: "favillo", baseCercata: "favillo", ninnoli: [], potenziate: [], stelle: {} };
    expect(modificheDi({ ...equip, legami: { taccuino: 1 } }).aiuti).toEqual({ taccuino: AIUTI_POTENZIATI.taccuino });
    expect(modificheDi({ ...equip, legami: { bussola: 1 } }).aiuti).toEqual({ bussola: { numero: 2 } });
    // Un aiuto non dà PV né danni a nessuno.
    expect(modificheDi({ ...equip, legami: { taccuino: 1 } }).pvCarta).toBeUndefined();
    // I cinque del Legame restano fuori dal mercante (decisione della revisione del passo A).
    expect(Object.keys(AIUTI_LEGAME).sort()).toEqual(["amuleto", "ancora", "bussola", "erbe", "fischietto"]);
    for (const id of Object.keys(AIUTI_LEGAME)) {
      expect(potenziabile(id), id).toBe(false);
      expect(carta(id).costo, id).toBe(1);
      expect(testoPotenziamento(id), id).toContain(`${carta(id).nome}+`);
    }
    expect(testoLegameCarta("taccuino", 1)).toBe(`parte già potenziato: ${testoPotenziamento("taccuino").replace(/\.$/, "")}`);
    expect(testoLegameCarta("taccuino", 1)).not.toMatch(/\.$/);
  });

  it("il mercante non ripotenzia un aiuto che ha già il + dal Legame", () => {
    const r = { potenziate: [] as string[], legami: { taccuino: 1 as const, favillo: 2 as const } };
    expect(giaPiu(r, "taccuino")).toBe(true);
    // Il Legame di una creatura non è un +: la creatura si potenzia ancora (+20 PV sopra il Legame).
    expect(giaPiu(r, "favillo")).toBe(false);
    expect(giaPiu({ potenziate: ["rete"] }, "rete")).toBe(true);
  });

  it("Bussola+ prende anche la prima creatura dall'alto del mazzo", () => {
    const s = tavolo({ mio: inGioco("favillo"), suo: inGioco("muschietto"), manoMia: ["bussola"], modifiche: [{ aiuti: { bussola: { numero: 2 } } }, {}] });
    const creatureNelMazzo = s.giocatori[0].mazzo.filter(creatura).length;
    const dopo = gioca(s);
    expect(dopo.giocatori[0].mano.filter(creatura).length).toBe(2);
    expect(dopo.giocatori[0].mazzo.filter(creatura).length).toBe(creatureNelMazzo - 2);
    const senza = gioca(tavolo({ mio: inGioco("favillo"), suo: inGioco("muschietto"), manoMia: ["bussola"] }));
    expect(senza.giocatori[0].mano.filter(creatura).length).toBe(1);
  });

  it("Erbe amare+ curano 20 PV anche senza condizioni; Fischietto+ cura chi esce", () => {
    const erbe = tavolo({ mio: inGioco("favillo", 50), suo: inGioco("muschietto"), manoMia: ["erbe"], modifiche: [{ aiuti: { erbe: { numero: 20 } } }, {}] });
    expect(gioca(erbe).giocatori[0].attiva!.danni).toBe(30);
    // Senza il + le Erbe con l'attiva solo ferita non si giocano nemmeno.
    expect(possibili(tavolo({ mio: inGioco("favillo", 50), suo: inGioco("muschietto"), manoMia: ["erbe"] }), 0).some((a) => a.a === "aiuto")).toBe(false);
    const fischio = tavolo({ mio: inGioco("favillo", 40), suo: inGioco("muschietto"), panchinaMia: [inGioco("ondina")], manoMia: ["fischietto"], modifiche: [{ aiuti: { fischietto: { numero: 20 } } }, {}] });
    const dopo = gioca(fischio);
    expect(dopo.giocatori[0].attiva!.carta).toBe("ondina");
    expect(dopo.giocatori[0].panchina[0].danni).toBe(20);
  });

  it("Ancora+ e Amuleto+ danno anche 10 danni in meno fino al prossimo turno", () => {
    for (const id of ["ancora", "amuleto"]) {
      const s = tavolo({ mio: inGioco("favillo"), suo: inGioco("muschietto"), manoMia: [id], modifiche: [{ aiuti: { [id]: { numero: 10 } } }, {}] });
      const dopo = gioca(s);
      expect(dopo.giocatori[0].attiva!.scudo, id).toEqual({ quanto: 10, fino: s.turno + 1 });
      const senza = gioca(tavolo({ mio: inGioco("favillo"), suo: inGioco("muschietto"), manoMia: [id] }));
      expect(senza.giocatori[0].attiva!.scudo, id).toBeUndefined();
    }
  });

  it("a video: «Legame» senza numero, copie verso 15, e la frase del + dell'aiuto", () => {
    expect(rigaSotto(5, 7, "taccuino")).toContain("7/15 copie");
    expect(rigaSotto(5, 15, "taccuino")).toContain("✦ Legame!");
    expect(notaLegameAlbum(15, "taccuino")).toContain("parte già potenziato");
    expect(notaLegameAlbum(3, "taccuino")).toBe(" · 3/15 copie per il Legame");
    expect(testoRiepilogo({ nuove: [false], aspetti: [null], doppioni: [5], legami: [{ id: "taccuino", livello: 1 }] })).toContain(`✦ Legame con ${CARTE.taccuino.nome}`);
    const scalata = sorgente("scalata.ts");
    expect(scalata).toContain('gruppo("Il Legame di un aiuto", "aiuto", LEGAMI_AIUTO_PER_RUN');
    const p = copiePerLegami(nuovaPartita(5));
    expect(aiutiStretti(p.copie).length).toBe(2);
  });
});
