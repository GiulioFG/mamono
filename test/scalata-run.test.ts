import { describe, expect, it } from "vitest";
import { MAESTRI, avversario } from "../src/avventura/avversari.ts";
import { normalizzaPartita, nuovaPartita, partitaValida, scegliMazzoIniziale, type Partita } from "../src/avventura/partita.ts";
import { ID_AIUTI, carta, eBase } from "../src/carte/carte.ts";
import { forma } from "../src/carte/forme.ts";
import { AIUTI_INIZIALI, BASI_MINIME, CARTE_PER_MAZZO, problemiMazzo } from "../src/carte/mazzi.ts";
import type { StatoDuello } from "../src/duello/regole.ts";
import { duelliDellIsola, eDuello, generaMappa, problemaIsola, type Isola, type TipoTappa } from "../src/scalata/mappa.ts";
import { basiDellAlbum, mazzoDelCompagno, problemaSostituzione } from "../src/scalata/mazzo.ts";
import { NINNOLI, ninnolo } from "../src/scalata/ninnoli.ts";
import {
  CONCHIGLIE_SCALATA,
  DUELLI_PER_RUN,
  ISOLE,
  PERLE,
  PERLE_AZZARDO,
  PERLE_RIPIEGO,
  PREZZI_MERCANTE,
  RIGHE_PER_ISOLA,
  RINFORZO_PER_ISOLA,
} from "../src/scalata/numeri.ts";
import {
  aggiornaDuello,
  chiudiDuello,
  compra,
  conchiglieDellaRun,
  esciDalMercante,
  nuovaRun,
  prossimeTappe,
  rispondiSorpresa,
  runValida,
  scegliOfferta,
  scegliTappa,
  tipoDellaTappa,
  type Fase,
  type Run,
} from "../src/scalata/run.ts";
import { iniziaScalata, riscuotiScalata, salvaScalata, scalataAperta } from "../src/scalata/scalata.ts";
import { BOSS, MEMBRI, mazzoDiverso, rinforza, sfidante } from "../src/scalata/sfidanti.ts";
import { ALBUM_INIZIALE, esitoImposto, giocaDuello } from "./scalata-aiuto.ts";

/**
 * Il motore della Scalata senza schermo (brief §8.1, fase 5 passo A): lo sblocco, il mazzo del
 * compagno e le sue regole, la mappa, gli sfidanti e come crescono, le offerte, il mercante, le
 * sorprese, la fine, il pareggio e il salvataggio col duello in corso. Quasi tutti i duelli qui
 * hanno l'esito imposto (`esitoImposto`): quelli giocati davvero sono pochi, perché costano.
 */

/** Una run dal seme `seme` col compagno Favillo e l'album dei tre mazzi iniziali. */
const run = (seme = 1, compagno = "favillo") => nuovaRun(ALBUM_INIZIALE, compagno, seme);

/** La fase della run, col tipo giusto (il test fallisce se è un'altra). */
function fase<F extends Fase["f"]>(r: Run, f: F): Extract<Fase, { f: F }> {
  expect(r.fase.f).toBe(f);
  return r.fase as Extract<Fase, { f: F }>;
}

/** Il tipo della prossima tappa `k`. */
const tipo = (r: Run, k: number) => {
  const p = prossimeTappe(r);
  return tipoDellaTappa(r, p.riga, p.isola, k);
};

/** Dalla tappa `k` della riga `riga` si arriva, nella stessa isola, a una del tipo voluto? */
function portaA(isola: Isola, riga: number, k: number, voluto: string): boolean {
  const t = isola.righe[riga][k];
  return t.tipo === voluto || (riga + 1 < isola.righe.length && t.verso.some((j) => portaA(isola, riga + 1, j, voluto)));
}

/**
 * Va avanti fino alla prossima tappa del tipo voluto: sceglie fra le prossime una che lo è, se no
 * una da cui ci si arriva, se no la prima; i duelli li vince, delle offerte prende la prima che non
 * è una carta, il mercante e le sorprese li lascia stare. Si ferma appena scelta la tappa voluta, o
 * a run finita: chi chiama guarda la fase. Con «fine», che non è una tappa, gioca la run intera.
 */
function finoA(r0: Run, voluto: TipoTappa | "boss" | "fine"): Run {
  let r = r0;
  for (let passi = 0; passi < 100; passi++) {
    switch (r.fase.f) {
      case "mappa": {
        const p = prossimeTappe(r);
        const k =
          p.tappe.find((x) => tipo(r, x) === voluto) ??
          p.tappe.find((x) => p.riga < RIGHE_PER_ISOLA && portaA(r.isole[p.isola], p.riga, x, voluto)) ??
          p.tappe[0];
        const scelta = tipo(r, k);
        r = scegliTappa(r, k);
        if (scelta === voluto) return r;
        break;
      }
      case "duello":
        r = esitoImposto(r, 0);
        break;
      case "offerte": {
        const k = r.fase.offerte.findIndex((o) => o.o !== "carta");
        r = scegliOfferta(r, k >= 0 ? k : 0, k >= 0 ? undefined : r.mazzo.find((id) => id !== r.compagno && !eBase(id)));
        break;
      }
      case "mercante":
        r = esciDalMercante(r);
        break;
      case "sorpresa":
        r = rispondiSorpresa(r, false);
        break;
      case "fine":
        return r;
    }
  }
  throw new Error("La run non arriva alla tappa voluta.");
}

/** Tutti i percorsi di un'isola, come elenchi di tipi di tappa. */
function percorsi(isola: Isola): TipoTappa[][] {
  const da = (r: number, k: number): TipoTappa[][] => {
    const t = isola.righe[r][k];
    if (r === isola.righe.length - 1) return [[t.tipo]];
    return t.verso.flatMap((j) => da(r + 1, j).map((resto) => [t.tipo, ...resto]));
  };
  return isola.righe[0].flatMap((_, k) => da(0, k));
}

describe("lo sblocco", () => {
  const p = scegliMazzoIniziale(nuovaPartita(1), "favillo");

  it("chiusa finché non batti un campione, con la frase per il lucchetto", () => {
    const chiusa = scalataAperta(p);
    expect(chiusa.si).toBe(false);
    if (!chiusa.si) for (const nome of ["Gaspare", "Selene", "Aurelio"]) expect(chiusa.perche).toContain(nome);
    // Un maestro o un membro non bastano.
    expect(scalataAperta({ vittorie: { [MAESTRI[0].id]: 3, [MEMBRI[0]]: 1 } }).si).toBe(false);
    expect(() => iniziaScalata(p, "favillo")).toThrow(/campione/);
  });

  it("aperta dopo un campione qualunque, Nico compreso", () => {
    for (const id of BOSS) expect(scalataAperta({ vittorie: { [id]: 1 } }).si, id).toBe(true);
  });
});

describe("il mazzo del compagno", () => {
  it("il compagno, 5 basi dell'album con almeno una del suo tipo, i 14 aiuti dei mazzi iniziali", () => {
    for (let seme = 1; seme <= 30; seme++) {
      for (const compagno of ["favillo", "felcina", "corallina"]) {
        const m = mazzoDelCompagno(ALBUM_INIZIALE, compagno, { seme });
        expect(m).toHaveLength(CARTE_PER_MAZZO);
        expect(problemiMazzo(m)).toEqual([]);
        expect(m).toContain(compagno);
        const basi = m.filter(eBase);
        expect(basi).toHaveLength(6);
        expect(basi.filter((id) => id !== compagno && forma(id).tipo === forma(compagno).tipo).length).toBeGreaterThanOrEqual(1);
        expect(m.filter((id) => !eBase(id)).sort()).toEqual([...AIUTI_INIZIALI].sort());
      }
    }
  });

  it("le basi vengono dall'album e cambiano col seme; senza basi del suo tipo ne prende altre", () => {
    const album = [...AIUTI_INIZIALI, "favillo", "scattino", "volticchio", "nembino", "grevo", "ondina", "fosco"];
    const m = mazzoDelCompagno(album, "favillo", { seme: 3 });
    expect(m.filter(eBase)).toHaveLength(6);
    expect(m.filter(eBase).every((id) => album.includes(id))).toBe(true);
    const diversi = new Set(Array.from({ length: 10 }, (_, s) => mazzoDelCompagno(ALBUM_INIZIALE, "favillo", { seme: s + 1 }).join()));
    expect(diversi.size).toBeGreaterThan(1);
    expect(mazzoDelCompagno(ALBUM_INIZIALE, "favillo", { seme: 5 })).toEqual(mazzoDelCompagno(ALBUM_INIZIALE, "favillo", { seme: 5 }));
    // Il compagno dev'essere nell'album, e l'album deve avere almeno 6 basi.
    expect(() => mazzoDelCompagno(album, "felcina", { seme: 1 })).toThrow(/album/);
    expect(() => mazzoDelCompagno(album.slice(0, -2), "favillo", { seme: 1 })).toThrow(/6 basi/);
    expect(basiDellAlbum(ALBUM_INIZIALE)).toHaveLength(18);
  });
});

describe("le regole del mazzo della run", () => {
  const r = run();
  const aiuto = r.mazzo.find((id) => !eBase(id))!;
  const base = r.mazzo.find((id) => eBase(id) && id !== r.compagno)!;
  const aiutiFuori = ID_AIUTI.filter((id) => !r.mazzo.includes(id));

  it("il compagno non si sostituisce, niente doppioni, mai sotto le 4 basi", () => {
    expect(problemaSostituzione(r.mazzo, r.compagno, aiutiFuori[0], r.compagno)).toMatch(/compagno/);
    expect(problemaSostituzione(r.mazzo, r.compagno, base, aiuto)).toMatch(/già nel mazzo/);
    expect(problemaSostituzione(r.mazzo, r.compagno, aiutiFuori[0], aiuto)).toBeNull();
    // Un mazzo con 4 basi soltanto: una base non può più lasciare il posto a un aiuto, a un'altra base sì.
    const basi = r.mazzo.filter((id) => eBase(id) && id !== r.compagno);
    const corto = r.mazzo.map((id) => (id === basi[0] ? aiutiFuori[0] : id === basi[1] ? aiutiFuori[1] : id));
    expect(corto.filter(eBase)).toHaveLength(BASI_MINIME);
    expect(problemaSostituzione(corto, r.compagno, aiutiFuori[2], basi[2])).toMatch(/basi/);
    const altraBase = basiDellAlbum(ALBUM_INIZIALE).find((id) => !corto.includes(id))!;
    expect(problemaSostituzione(corto, r.compagno, altraBase, basi[2])).toBeNull();
  });

  it("una carta nuova prende il posto di un'altra, il mazzo resta di 20, e il potenziamento della carta che esce si perde", () => {
    const x = esitoImposto(finoA(run(4), "duello"), 0);
    x.potenziate = [aiuto];
    const offerte = fase(x, "offerte").offerte;
    const k = offerte.findIndex((o) => o.o === "carta");
    expect(k).toBeGreaterThanOrEqual(0);
    const o = offerte[k] as { o: "carta"; carta: string };
    expect(() => scegliOfferta(x, k)).toThrow(/quale/);
    expect(() => scegliOfferta(x, k, x.compagno)).toThrow(/compagno/);
    const dopo = scegliOfferta(x, k, aiuto);
    expect(dopo.mazzo).toHaveLength(CARTE_PER_MAZZO);
    expect(problemiMazzo(dopo.mazzo)).toEqual([]);
    expect(dopo.mazzo).toContain(o.carta);
    expect(dopo.mazzo).not.toContain(aiuto);
    expect(dopo.potenziate).toEqual([]);
  });
});

describe("la mappa", () => {
  it("ogni percorso di ogni run fa fra 8 e 10 duelli, boss compresi, su 400 semi", () => {
    const totali = new Set<number>();
    for (let seme = 1; seme <= 400; seme++) {
      const isole = generaMappa({ seme: seme * 7919 });
      expect(isole).toHaveLength(ISOLE);
      let minimo = ISOLE;
      let massimo = ISOLE;
      for (const isola of isole) {
        expect(isola.righe).toHaveLength(RIGHE_PER_ISOLA);
        expect(problemaIsola(isola)).toBeNull();
        // I conti di duelliDellIsola sono quelli dei percorsi veri.
        const duelli = percorsi(isola).map((p) => p.filter(eDuello).length);
        expect(Math.min(...duelli)).toBe(duelliDellIsola(isola).minimo);
        expect(Math.max(...duelli)).toBe(duelliDellIsola(isola).massimo);
        minimo += Math.min(...duelli);
        massimo += Math.max(...duelli);
        // Ogni tappa dopo la prima riga si raggiunge.
        for (let r = 1; r < RIGHE_PER_ISOLA; r++) isola.righe[r].forEach((_, k) => expect(isola.righe[r - 1].some((t) => t.verso.includes(k))).toBe(true));
      }
      expect(minimo).toBeGreaterThanOrEqual(DUELLI_PER_RUN.minimo);
      expect(massimo).toBeLessThanOrEqual(DUELLI_PER_RUN.massimo);
      totali.add(minimo).add(massimo);
      // La prima riga della prima isola è di soli duelli normali: la run comincia con un duello.
      expect(isole[0].righe[0].every((t) => t.tipo === "duello")).toBe(true);
    }
    // Le run non fanno tutte lo stesso numero di duelli.
    expect(totali.size).toBeGreaterThan(1);
  });

  it("si va solo avanti, lungo i collegamenti, e dopo la terza riga c'è il boss", () => {
    expect(() => scegliTappa(run(2), 9)).toThrow();
    const r = finoA(run(2), "boss");
    expect(r.dove).toMatchObject({ isola: 0, riga: RIGHE_PER_ISOLA });
    expect(fase(r, "duello").sfidante.ruolo).toBe("boss");
    expect(() => scegliTappa(r, 0)).toThrow();
  });
});

describe("gli sfidanti", () => {
  it("boss e miniboss si rimescolano a ogni run e non si ripetono nella stessa run", () => {
    const primi = new Set<string>();
    for (let seme = 1; seme <= 40; seme++) {
      const r = run(seme);
      expect(new Set(r.ordini.boss).size).toBe(ISOLE);
      for (const id of r.ordini.boss) expect(BOSS).toContain(id);
      expect([...r.ordini.miniboss].sort()).toEqual(MAESTRI.map((a) => a.id).sort());
      expect([...r.ordini.membri].sort()).toEqual([...MEMBRI].sort());
      primi.add(`${r.ordini.boss[0]}-${r.ordini.miniboss[0]}`);
    }
    expect(primi.size).toBeGreaterThan(5);
    // In una run vinta i tre boss sono diversi, e anche i miniboss.
    const fine = finoA(run(6), "fine");
    expect(fase(fine, "fine").vinta).toBe(true);
    const boss = fine.diario.filter((d) => d.ruolo === "boss").map((d) => d.sfidante);
    const mini = fine.diario.filter((d) => d.ruolo === "miniboss").map((d) => d.sfidante);
    expect(new Set(boss).size).toBe(ISOLE);
    expect(new Set(mini).size).toBe(mini.length);
    expect(fine.diario.filter((d) => d.ruolo === "membro").every((d) => MEMBRI.includes(d.sfidante))).toBe(true);
  });

  it("sulla prima isola giocano come nell'avventura, poi a ogni isola hanno mazzi più forti; i boss al livello 3", () => {
    for (const id of [...MEMBRI, ...MAESTRI.map((a) => a.id), ...BOSS]) {
      const a = avversario(id);
      const ruolo = BOSS.includes(id) ? "boss" : a.sigillo ? "miniboss" : "membro";
      const [i0, i1, i2] = [0, 1, 2].map((isola) => sfidante(id, ruolo, isola));
      expect(i0.mazzo, id).toEqual(a.mazzo);
      expect(i0.rinforzo).toBe(0);
      expect(i0.livello).toBe(ruolo === "boss" ? 3 : ruolo === "miniboss" ? 2 : 1);
      for (const s of [i1, i2]) {
        expect(problemiMazzo(s.mazzo), id).toEqual([]);
        expect(s.mazzo.filter(eBase), id).toEqual(a.mazzo.filter(eBase));
        expect(s.livello).toBe(i0.livello);
        expect(s.piano).toBe(a.piano);
      }
      expect(i1.rinforzo).toBeLessThanOrEqual(RINFORZO_PER_ISOLA);
      expect(i2.rinforzo).toBeGreaterThanOrEqual(i1.rinforzo);
      expect(i2.rinforzo).toBeLessThanOrEqual(2 * RINFORZO_PER_ISOLA);
      if (ruolo === "membro") {
        // I membri hanno mazzi semplici: il rinforzo è sempre pieno.
        expect(i1.rinforzo, id).toBe(RINFORZO_PER_ISOLA);
        expect(i2.rinforzo, id).toBe(2 * RINFORZO_PER_ISOLA);
      }
      // Deterministico: lo stesso sfidante sulla stessa isola ha lo stesso mazzo.
      expect(sfidante(id, ruolo, 2).mazzo).toEqual(i2.mazzo);
    }
    expect(rinforza(avversario(MEMBRI[0]).mazzo, 0).mazzo).toEqual(avversario(MEMBRI[0]).mazzo);
  });

  it("oltre il sesto, un maestro torna con un mazzo diverso: le basi del suo tipo restano, le altre cambiano", () => {
    for (const m of MAESTRI) {
      const diverso = mazzoDiverso(m.mazzo, m.sigillo!, { seme: 5 });
      expect(problemiMazzo(diverso), m.id).toEqual([]);
      const delSigillo = (mazzo: string[]) => mazzo.filter((id) => eBase(id) && forma(id).tipo === m.sigillo);
      expect(delSigillo(diverso)).toEqual(delSigillo(m.mazzo));
      const tipiPrima = new Set(m.mazzo.filter(eBase).map((id) => forma(id).tipo));
      const tipiNuovi = diverso.filter((id) => eBase(id) && forma(id).tipo !== m.sigillo).map((id) => forma(id).tipo);
      expect(tipiNuovi.length).toBeGreaterThan(0);
      expect(tipiNuovi.every((t) => !tipiPrima.has(t))).toBe(true);
      expect(diverso.filter((id) => !eBase(id))).toEqual(m.mazzo.filter((id) => !eBase(id)));
    }
    // Nella run: il settimo miniboss è il primo dell'ordine che torna, con la variante.
    const r = { ...run(3), minibossIncontrati: 6 };
    const settimo = finoA(r, "miniboss");
    const sf = fase(settimo, "duello").sfidante;
    expect(sf.ruolo).toBe("miniboss");
    expect(sf.id).toBe(r.ordini.miniboss[0]);
    expect(sf.variante).toBe(true);
    expect(sf.mazzo).not.toEqual(sfidante(sf.id, "miniboss", settimo.dove.isola).mazzo);
  });
});

describe("le offerte", () => {
  it("dopo un duello normale: una carta, un potenziamento e un ninnolo comune, nessuno che hai già", () => {
    for (let seme = 1; seme <= 20; seme++) {
      const r = esitoImposto(finoA(run(seme), "duello"), 0);
      const offerte = fase(r, "offerte").offerte;
      expect(offerte.map((o) => o.o).sort()).toEqual(["carta", "ninnolo", "potenziamento"]);
      for (const o of offerte) {
        if (o.o === "carta") {
          expect(r.mazzo).not.toContain(o.carta);
          expect(r.album).toContain(o.carta);
        }
        if (o.o === "potenziamento") {
          expect(r.mazzo).toContain(o.carta);
          expect(r.potenziate).not.toContain(o.carta);
        }
        if (o.o === "ninnolo") expect(ninnolo(o.ninnolo).rarita).toBe("comune");
      }
    }
  });

  it("se l'album non ha più carte da offrire, l'offerta di una carta diventa un potenziamento", () => {
    const r0 = run(8);
    const r = nuovaRun(r0.mazzo, "favillo", 8);
    expect(r.mazzo).toEqual(r0.mazzo);
    const offerte = fase(esitoImposto(finoA(r, "duello"), 0), "offerte").offerte;
    expect(offerte.some((o) => o.o === "carta")).toBe(false);
    expect(offerte.filter((o) => o.o === "potenziamento")).toHaveLength(2);
    expect(new Set(offerte.map((o) => JSON.stringify(o))).size).toBe(offerte.length);
  });

  it("quando non resta niente da offrire, il ripiego sono le perle, una volta sola", () => {
    const r = finoA(nuovaRun(run(8).mazzo, "favillo", 8), "duello");
    r.potenziate = [...r.mazzo];
    r.ninnoli = NINNOLI.map((n) => n.id);
    const dopo = esitoImposto(r, 0);
    expect(fase(dopo, "offerte").offerte).toEqual([{ o: "perle", perle: PERLE_RIPIEGO }]);
    expect(scegliOfferta(dopo, 0).perle).toBe(dopo.perle + PERLE_RIPIEGO);
  });

  it("dopo il miniboss carte migliori o ninnoli rari; dopo il boss tre ninnoli rari", () => {
    // Un album con anche gli aiuti delle buste: quelli dei mazzi iniziali sono già tutti nel mazzo.
    const album = [...ALBUM_INIZIALE, ...ID_AIUTI];
    for (let seme = 1; seme <= 10; seme++) {
      const mini = esitoImposto(finoA(nuovaRun(album, "favillo", seme), "miniboss"), 0);
      const dopoMini = fase(mini, "offerte").offerte;
      expect(dopoMini).toHaveLength(3);
      for (const o of dopoMini) {
        expect(["carta", "ninnolo"]).toContain(o.o);
        if (o.o === "carta") expect(carta(o.carta).rarita).not.toBe("comune");
        if (o.o === "ninnolo") expect(ninnolo(o.ninnolo).rarita).toBe("raro");
      }
      const boss = esitoImposto(finoA(run(seme), "boss"), 0);
      const dopoBoss = fase(boss, "offerte").offerte;
      expect(dopoBoss).toHaveLength(3);
      expect(new Set(dopoBoss.map((o) => JSON.stringify(o))).size).toBe(3);
      for (const o of dopoBoss) expect(o.o === "ninnolo" && ninnolo(o.ninnolo).rarita).toBe("raro");
    }
    // Se l'album non ha niente di meglio da offrire, dopo il miniboss si offrono le carte che ha.
    const solo = fase(esitoImposto(finoA(run(1), "miniboss"), 0), "offerte").offerte;
    for (const o of solo) if (o.o === "carta") expect(ALBUM_INIZIALE).toContain(o.carta);
  });
});

describe("le perle e il mercante", () => {
  it("le perle si guadagnano vincendo, di più col miniboss e col boss", () => {
    expect(esitoImposto(finoA(run(1), "duello"), 0).perle).toBe(PERLE.duello);
    const mini = finoA(run(1), "miniboss");
    expect(esitoImposto(mini, 0).perle - mini.perle).toBe(PERLE.miniboss);
    const boss = finoA(run(1), "boss");
    expect(esitoImposto(boss, 0).perle - boss.perle).toBe(PERLE.boss);
    // Una sconfitta non ne dà.
    const perso = esitoImposto(finoA(run(1), "duello"), 1);
    expect(perso.perle).toBe(0);
  });

  /** Il primo seme con un mercante raggiungibile, già davanti al banco. */
  function alMercante(): Run {
    for (let seme = 1; seme < 400; seme++) {
      const r = finoA(run(seme), "mercante");
      if (r.fase.f === "mercante") return r;
    }
    throw new Error("Nessun mercante.");
  }

  it("il mercante vende carte, potenziamenti e ninnoli, in perle", () => {
    const r = alMercante();
    const banco = fase(r, "mercante").banco;
    expect(banco.filter((m) => m.offerta.o === "carta")).toHaveLength(3);
    expect(banco.filter((m) => m.offerta.o === "potenziamento")).toHaveLength(2);
    expect(banco.filter((m) => m.offerta.o === "ninnolo")).toHaveLength(2);
    for (const m of banco) {
      if (m.offerta.o === "carta") {
        expect(m.prezzo).toBe(PREZZI_MERCANTE.carta[carta(m.offerta.carta).rarita]);
        expect(r.mazzo).not.toContain(m.offerta.carta);
      }
      if (m.offerta.o === "potenziamento") expect(m.prezzo).toBe(PREZZI_MERCANTE.potenziamento);
      if (m.offerta.o === "ninnolo") expect(m.prezzo).toBe(PREZZI_MERCANTE.ninnolo[ninnolo(m.offerta.ninnolo).rarita]);
    }
    const k = banco.findIndex((m) => m.offerta.o === "potenziamento");
    expect(() => compra({ ...r, perle: 0 }, k)).toThrow(/perle/);
    const comprato = compra({ ...r, perle: 200 }, k);
    expect(comprato.perle).toBe(200 - PREZZI_MERCANTE.potenziamento);
    expect(comprato.potenziate).toContain((banco[k].offerta as { carta: string }).carta);
    expect(fase(comprato, "mercante").banco).toHaveLength(banco.length - 1);
    // Una carta comprata prende il posto di un'altra, come un'offerta.
    const kc = fase(comprato, "mercante").banco.findIndex((m) => m.offerta.o === "carta");
    const esce = comprato.mazzo.find((id) => id !== comprato.compagno && !eBase(id))!;
    expect(() => compra(comprato, kc)).toThrow(/quale/);
    const conCarta = compra(comprato, kc, esce);
    expect(conCarta.mazzo).not.toContain(esce);
    expect(conCarta.mazzo).toHaveLength(CARTE_PER_MAZZO);
    expect(esciDalMercante(conCarta).fase).toEqual({ f: "mappa" });
  });
});

describe("le sorprese", () => {
  /** Il primo seme con una sorpresa del genere voluto, già davanti alla scelta. */
  function allaSorpresa(genere: "patto" | "baratto" | "azzardo", prepara: (r: Run) => Run = (r) => r): Run {
    for (let seme = 1; seme < 400; seme++) {
      const r = finoA(prepara(run(seme)), "sorpresa");
      if (r.fase.f === "sorpresa" && r.fase.sorpresa.s === genere) return r;
    }
    throw new Error(`Nessuna sorpresa ${genere}.`);
  }

  it("lasciar stare non cambia niente, se non la fase", () => {
    const r = allaSorpresa("azzardo");
    const dopo = rispondiSorpresa(r, false);
    expect({ ...dopo, fase: r.fase }).toEqual(r);
    expect(dopo.fase.f).toBe("mappa");
  });

  it("il patto: il ninnolo subito, e il duello dopo è col miniboss, col suo premio", () => {
    const r = allaSorpresa("patto");
    const so = fase(r, "sorpresa").sorpresa as { s: "patto"; ninnolo: string };
    let dopo = rispondiSorpresa(r, true);
    expect(dopo.ninnoli).toEqual([...r.ninnoli, so.ninnolo]);
    const p = prossimeTappe(dopo);
    expect(p.tappe.every((k) => tipo(dopo, k) === "duello")).toBe(true);
    dopo = scegliTappa(dopo, p.tappe[0]);
    expect(fase(dopo, "duello").sfidante.ruolo).toBe("miniboss");
    expect(dopo.patto).toBeUndefined();
    expect(esitoImposto(dopo, 0).perle - dopo.perle).toBe(PERLE.miniboss);
  });

  it("il baratto: lasci un ninnolo comune, prendi un raro", () => {
    const r = allaSorpresa("baratto", (x) => ({ ...x, ninnoli: ["alba"] }));
    const so = fase(r, "sorpresa").sorpresa as { s: "baratto"; lasci: string; prendi: string };
    expect(r.ninnoli).toContain(so.lasci);
    expect(ninnolo(so.lasci).rarita).toBe("comune");
    expect(ninnolo(so.prendi).rarita).toBe("raro");
    const dopo = rispondiSorpresa(r, true);
    expect(dopo.ninnoli).toEqual(r.ninnoli.map((id) => (id === so.lasci ? so.prendi : id)));
  });

  it("l'azzardo: le perle subito, e lo sfidante dopo ha il rinforzo di un'isola in più", () => {
    const r = allaSorpresa("azzardo");
    let dopo = rispondiSorpresa(r, true);
    expect(dopo.perle).toBe(r.perle + PERLE_AZZARDO);
    dopo = scegliTappa(dopo, prossimeTappe(dopo).tappe[0]);
    const sf = fase(dopo, "duello").sfidante;
    expect(sf.mazzo).toEqual(sfidante(sf.id, sf.ruolo, dopo.dove.isola + 1).mazzo);
    expect(sf.rinforzo).toBeGreaterThan(sfidante(sf.id, sf.ruolo, dopo.dove.isola).rinforzo);
    expect(dopo.azzardo).toBeUndefined();
  });
});

describe("la fine della run", () => {
  it("alla prima sconfitta: Conchiglie in proporzione a quanto sei arrivato, e niente busta", () => {
    let r = finoA(run(2), "boss");
    r = esitoImposto(r, 0);
    r = finoA(r, "duello");
    expect(r.dove.isola).toBe(1);
    const perso = esitoImposto(r, 1);
    const f = fase(perso, "fine");
    expect(f.vinta).toBe(false);
    expect(f.busta).toBeNull();
    const vinti = perso.diario.filter((d) => d.esito === "vinto").length;
    expect(vinti).toBeGreaterThanOrEqual(3);
    expect(f.conchiglie).toBe(vinti * CONCHIGLIE_SCALATA.perDuello + CONCHIGLIE_SCALATA.perBoss);
    expect(conchiglieDellaRun(perso.diario, false)).toBe(f.conchiglie);
    // Più lontano si arriva, più Conchiglie.
    expect(f.conchiglie).toBeGreaterThan(fase(esitoImposto(finoA(run(2), "duello"), 1), "fine").conchiglie);
    expect(() => scegliTappa(perso, 0)).toThrow();
  });

  it("battuto il terzo boss: Conchiglie, una busta, e la partita le riscuote", () => {
    const p0 = { ...scegliMazzoIniziale(nuovaPartita(4), "muschietto"), vittorie: { selene: 1 } };
    let p = iniziaScalata(p0, "muschietto");
    expect(() => iniziaScalata(p, "muschietto")).toThrow(/corso/);
    expect(() => riscuotiScalata(p)).toThrow();
    const fine = finoA(p.scalata!, "fine");
    const f = fase(fine, "fine");
    expect(f.vinta).toBe(true);
    expect(f.busta).toBe("corona");
    const duelli = fine.diario.length;
    expect(duelli).toBeGreaterThanOrEqual(DUELLI_PER_RUN.minimo);
    expect(duelli).toBeLessThanOrEqual(DUELLI_PER_RUN.massimo);
    expect(f.conchiglie).toBe(duelli * CONCHIGLIE_SCALATA.perDuello + ISOLE * CONCHIGLIE_SCALATA.perBoss + CONCHIGLIE_SCALATA.vittoria);
    p = salvaScalata(p, fine);
    const riscossa = riscuotiScalata(p);
    expect(riscossa.partita.scalata).toBeNull();
    expect(riscossa.partita.conchiglie).toBe(p.conchiglie + f.conchiglie);
    expect(riscossa.partita.busteDaAprire).toEqual([...p.busteDaAprire, "corona"]);
    expect(riscossa.busta).toBe("corona");
    // Riscossa la run, se ne può cominciare un'altra.
    expect(iniziaScalata(riscossa.partita, "muschietto").scalata).not.toBeNull();
  });

  it("un pareggio si rigioca con lo stesso sfidante e un seme nuovo, senza perle né stelle", () => {
    const r = finoA(run(5), "duello");
    const prima = fase(r, "duello");
    const pari = esitoImposto(r, "pareggio");
    const dopo = fase(pari, "duello");
    expect(dopo.sfidante).toEqual(prima.sfidante);
    expect(dopo.pareggi).toBe(1);
    expect(dopo.stato.seme).not.toBe(prima.stato.seme);
    expect(dopo.stato.registro.some((v) => v.v === "ko")).toBe(false);
    expect(pari.perle).toBe(r.perle);
    expect(pari.stelle).toEqual(r.stelle);
    expect(pari.diario.at(-1)).toMatchObject({ esito: "pareggio", sfidante: prima.sfidante.id, perle: 0, stelle: {} });
    // Due pareggi di fila: il conto sale; poi una vittoria va avanti come sempre.
    const ancora = esitoImposto(pari, "pareggio");
    expect(fase(ancora, "duello").pareggi).toBe(2);
    expect(fase(esitoImposto(ancora, 0), "offerte").offerte).toHaveLength(3);
  });
});

describe("il caso e il salvataggio", () => {
  it("tutta la run viene dal suo seme: stesse scelte, stessa run", () => {
    expect(finoA(run(9), "fine")).toEqual(finoA(run(9), "fine"));
    expect(finoA(run(9), "fine")).not.toEqual(finoA(run(10), "fine"));
  });

  it("la run sta nella partita: passa da JSON col duello in corso, e il duello riparte identico", () => {
    const p0 = { ...scegliMazzoIniziale(nuovaPartita(7), "ondina"), vittorie: { aurelio: 1 } };
    let p = iniziaScalata(p0, "ondina");
    let r = finoA(p.scalata!, "duello");
    const sf = fase(r, "duello").sfidante;
    // A metà del duello: tre turni, poi si salva.
    r = aggiornaDuello(r, giocaDuello(fase(r, "duello").stato, sf, 2, 3));
    expect(fase(r, "duello").stato.fase).not.toBe("fine");
    expect(fase(r, "duello").stato.registro.length).toBeGreaterThan(0);
    p = salvaScalata(p, r);
    const letta: unknown = JSON.parse(JSON.stringify(p));
    // Niente si perde passando da JSON: né la run, né il duello, né il caso (i semi).
    expect(letta).toStrictEqual(p);
    expect(partitaValida(letta)).toBe(true);
    const ripresa = normalizzaPartita(letta as Partita);
    expect(ripresa.scalata).toStrictEqual(p.scalata);
    // Il duello riparte identico: stessi passi da qui, stesso registro, stesso caso.
    const finisci = (s: StatoDuello) => giocaDuello(s, sf, 2);
    const a = finisci(fase(p.scalata!, "duello").stato);
    const b = finisci(fase(ripresa.scalata!, "duello").stato);
    expect(b.fase).toBe("fine");
    expect(b).toStrictEqual(a);
    // E la run va avanti uguale.
    const ra = chiudiDuello(aggiornaDuello(p.scalata!, a));
    const rb = chiudiDuello(aggiornaDuello(ripresa.scalata!, b));
    expect(rb).toStrictEqual(ra);
  });

  it("una run rovinata si scarta, una partita di prima della Scalata non ne ha", () => {
    const p = nuovaPartita(3);
    expect(p.scalata).toBeNull();
    const vecchia: Partial<Partita> = { ...p };
    delete vecchia.scalata;
    expect(normalizzaPartita(vecchia as Partita).scalata).toBeNull();
    expect(runValida(run())).toBe(true);
    for (const rovina of [{ mazzo: ["favillo"] }, { versione: 99 }, { fase: { f: "boh" } }, { ninnoli: ["non-esiste"] }]) {
      const rovinata = { ...p, scalata: { ...run(), ...rovina } } as unknown as Partita;
      expect(runValida(rovinata.scalata), JSON.stringify(rovina)).toBe(false);
      expect(normalizzaPartita(rovinata).scalata).toBeNull();
    }
  });

  it("il duello di una run si gioca davvero fino in fondo, e le stelle vengono dal suo registro", () => {
    let r = finoA(run(12), "duello");
    const { stato, sfidante: sf } = fase(r, "duello");
    const fine = giocaDuello(stato, sf, 2);
    expect(fine.fase).toBe("fine");
    // I KO del duello di una run portano la causa: senza, le stelle non si potrebbero contare.
    const ko = fine.registro.filter((v) => v.v === "ko");
    expect(ko.length).toBeGreaterThan(0);
    expect(ko.every((v) => v.v === "ko" && v.causa !== undefined)).toBe(true);
    r = chiudiDuello(aggiornaDuello(r, fine));
    const riga = r.diario.at(-1)!;
    expect(riga.turni).toBe(fine.turno);
    if (riga.esito === "vinto") expect(r.stelle).toEqual(riga.stelle);
    else expect(r.stelle).toEqual({});
  });
});
