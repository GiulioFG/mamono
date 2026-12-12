import { describe, expect, it } from "vitest";
import { MAESTRI, avversario } from "../src/avventura/avversari.ts";
import { normalizzaPartita, nuovaPartita, partitaValida, scegliMazzoIniziale, type Partita } from "../src/avventura/partita.ts";
import { ID_AIUTI, ID_CARTE, carta, eBase } from "../src/carte/carte.ts";
import { forma, formeDellaLinea, ID_FORME, ID_RISVEGLIATE } from "../src/carte/forme.ts";
import { AIUTI_INIZIALI, BASI_MINIME, CARTE_PER_MAZZO, problemiMazzo } from "../src/carte/mazzi.ts";
import type { StatoDuello } from "../src/duello/regole.ts";
import { duelliDellIsola, eDuello, generaMappa, minibossDellIsola, problemaIsola, tutteRaggiungibili, type Isola, type TipoTappa } from "../src/scalata/mappa.ts";
import { basiDellAlbum, mazzoDelCompagno, problemaSostituzione } from "../src/scalata/mazzo.ts";
import { potenziabile } from "../src/scalata/modifiche.ts";
import { NINNOLI, ninnolo } from "../src/scalata/ninnoli.ts";
import {
  AIUTI_DEL_MAZZO,
  CONCHIGLIE_SCALATA,
  DUELLI_PER_RUN,
  ISOLE,
  PERLE,
  PERLE_AZZARDO,
  PERLE_RIPIEGO,
  ESERCIZI_PER_ALLENAMENTO,
  STELLE_MASSIME,
  PREZZI_MERCANTE,
  PV_PER_ISOLA,
  DANNO_PER_STELLA,
  DUELLI_DEL_GIORNO,
  RIGHE_DELLE_ISOLE,
  RIGHE_PER_ISOLA,
  RINFORZO_PER_ISOLA,
  TAPPE_PER_RIGA,
} from "../src/scalata/numeri.ts";
import {
  aggiornaDuello,
  chiudiDuello,
  compra,
  conchiglieDellaRun,
  esciDalMercante,
  nuovaRun,
  prezzoDaPagare,
  prossimeTappe,
  rispondiSorpresa,
  scegliEsercizio,
  type Esercizio,
  runValida,
  scegliBaseCercata,
  scegliOfferta,
  scegliTappa,
  sfidanteDellaTappa,
  tappeChiuse,
  tipoDellaTappa,
  type Fase,
  type Run,
  type Sorpresa,
} from "../src/scalata/run.ts";
import { abbandonaScalata, bustaDellaVittoria, iniziaScalata, riscuotiScalata, salvaScalata, scalataAperta } from "../src/scalata/scalata.ts";
import { BOSS, incontra, MEMBRI, mazzoDiverso, offerto, pvDellIsolaValidi, rinforza, sfidante } from "../src/scalata/sfidanti.ts";
import { TIPI } from "../src/motore/tipi.ts";
import { ALBUM_INIZIALE, esitoImposto, giocaDuello, passo } from "./scalata-aiuto.ts";
import { BRAVO, giocaRun, SEMPLICE } from "./scalata-giocatori.ts";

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
 * è una carta, il mercante lo lascia stare, e le sorprese le accetta solo se `o.accetta` dice sì.
 * Si ferma appena scelta la tappa voluta, o a run finita: chi chiama guarda la fase. Con `o.prima`
 * si ferma un passo prima, sulla mappa, con la tappa voluta fra le prossime. Con «fine», che non è
 * una tappa, gioca la run intera, passando dalle tappe di tipo `o.strada` quando può.
 */
function finoA(r0: Run, voluto: TipoTappa | "boss" | "fine", o: { strada?: TipoTappa; accetta?: (so: Sorpresa) => boolean; prima?: true } = {}): Run {
  let r = r0;
  const verso = voluto === "fine" && o.strada ? o.strada : voluto;
  for (let passi = 0; passi < 100; passi++) {
    switch (r.fase.f) {
      case "mappa": {
        const p = prossimeTappe(r);
        const k =
          p.tappe.find((x) => tipo(r, x) === verso) ??
          p.tappe.find((x) => p.riga < r.isole[p.isola].righe.length && portaA(r.isole[p.isola], p.riga, x, verso)) ??
          p.tappe[0];
        const scelta = tipo(r, k);
        if (scelta === voluto && o.prima) return r;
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
        r = rispondiSorpresa(r, o.accetta?.(r.fase.sorpresa) ?? false);
        break;
      case "allenamento":
        r = scegliEsercizio(r, 0);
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
  it("il compagno, 5 basi dell'album con almeno una del suo tipo, i 14 aiuti del mazzo modesto", () => {
    for (let seme = 1; seme <= 30; seme++) {
      for (const compagno of ["favillo", "felcina", "corallina"]) {
        const m = mazzoDelCompagno(ALBUM_INIZIALE, compagno, { seme });
        expect(m).toHaveLength(CARTE_PER_MAZZO);
        expect(problemiMazzo(m)).toEqual([]);
        expect(m).toContain(compagno);
        const basi = m.filter(eBase);
        expect(basi).toHaveLength(6);
        expect(basi.filter((id) => id !== compagno && forma(id).tipo === forma(compagno).tipo).length).toBeGreaterThanOrEqual(1);
        expect(m.filter((id) => !eBase(id)).sort()).toEqual([...AIUTI_DEL_MAZZO].sort());
      }
    }
  });

  it("i 14 aiuti del mazzo modesto sono 14 aiuti diversi, e quelli che restano fuori si trovano nell'album", () => {
    expect(new Set(AIUTI_DEL_MAZZO).size).toBe(14);
    for (const id of AIUTI_DEL_MAZZO) expect(ID_AIUTI, id).toContain(id);
    // Quelli dei mazzi iniziali che il passo B ha tolto restano carte dell'album: le offerte li
    // possono riportare.
    for (const id of AIUTI_INIZIALI.filter((a) => !AIUTI_DEL_MAZZO.includes(a))) expect(ALBUM_INIZIALE, id).toContain(id);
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
  /**
   * Che riga è, dai tipi delle sue tappe: i duelli (due e un allenamento), tutta miniboss, o la
   * sosta (il mercante con una sorpresa e un duello, o con un duello e un allenamento; alla Quota
   * 10, dove un'isola può non avere la riga dei duelli, anche con una sorpresa e un allenamento).
   */
  const ruoloDellaRiga = (riga: Isola["righe"][number]): "duelli" | "miniboss" | "sosta" | "altro" => {
    const tipi = riga.map((t) => t.tipo).sort().join();
    if (tipi === "allenamento,duello,duello") return "duelli";
    if (tipi === "miniboss,miniboss,miniboss") return "miniboss";
    return ["allenamento,duello,mercante", "duello,mercante,sorpresa", "allenamento,mercante,sorpresa"].includes(tipi) ? "sosta" : "altro";
  };

  it("tre scelte a ogni passo: ogni riga ha tre tappe, e da ogni tappa si va a tutte e tre quelle dopo (12/12/2026)", () => {
    expect(TAPPE_PER_RIGA).toBe(3);
    for (let seme = 1; seme <= 400; seme++) {
      const isole = generaMappa({ seme: seme * 7919 });
      expect(isole).toHaveLength(ISOLE);
      for (const isola of isole) {
        expect(tutteRaggiungibili(isola)).toBe(true);
        isola.righe.forEach((riga, r) => {
          expect(riga).toHaveLength(TAPPE_PER_RIGA);
          for (const t of riga) expect(t.verso).toEqual(r + 1 < isola.righe.length ? [0, 1, 2] : []);
        });
      }
    }
    // E la run lo vede: all'inizio, dopo ogni tappa e dopo ogni boss le tappe davanti sono tre;
    // solo il boss è una tappa sola.
    for (const seme of [1, 2, 3]) {
      let r = run(seme);
      for (let passi = 0; passi < 200 && r.fase.f !== "fine"; passi++) {
        if (r.fase.f === "mappa") {
          const p = prossimeTappe(r);
          expect(p.tappe, `seme ${seme}`).toEqual(p.riga === r.isole[p.isola].righe.length ? [0] : [0, 1, 2]);
          r = scegliTappa(r, p.tappe[passi % p.tappe.length]);
        } else r = r.fase.f === "duello" ? esitoImposto(r, 0) : passo(r);
      }
      expect(fase(r, "fine").vinta).toBe(true);
    }
    // Una mappa di prima, a bivi, non è «tutta raggiungibile»: lo schermo ne disegna i collegamenti.
    const diPrima = structuredClone(generaMappa({ seme: 5 })[0]);
    diPrima.righe[0][0].verso = [0];
    expect(tutteRaggiungibili(diPrima)).toBe(false);
  });

  it("uno step in più per run: tre righe nelle prime due isole, quattro nella terza; la Scalata del giorno resta a tre", () => {
    expect(RIGHE_DELLE_ISOLE).toEqual([3, 3, 4]);
    expect(RIGHE_DELLE_ISOLE).toHaveLength(ISOLE);
    // Uno step in più di prima, quando le righe erano tre per isola: uno per run, non uno per isola.
    expect(RIGHE_DELLE_ISOLE.reduce((t, n) => t + n, 0)).toBe(ISOLE * RIGHE_PER_ISOLA + 1);
    for (let seme = 1; seme <= 100; seme++) {
      expect(generaMappa({ seme }).map((i) => i.righe.length)).toEqual([...RIGHE_DELLE_ISOLE]);
      expect(generaMappa({ seme }, { minibossPerIsola: 2 }).map((i) => i.righe.length)).toEqual([...RIGHE_DELLE_ISOLE]);
      const giorno = generaMappa({ seme }, { isole: 1, duelli: DUELLI_DEL_GIORNO });
      expect(giorno.map((i) => i.righe.length)).toEqual([RIGHE_PER_ISOLA]);
    }
  });

  it("cosa c'è nelle righe: due duelli e un allenamento, il miniboss, e la sosta col mercante, un duello e una sorpresa (o un allenamento)", () => {
    const ordini = new Set<string>();
    let sorprese = 0;
    for (let seme = 1; seme <= 400; seme++) {
      const isole = generaMappa({ seme: seme * 7919 });
      isole.forEach((isola, i) => {
        const ruoli = isola.righe.map(ruoloDellaRiga);
        ordini.add(`${i}:${ruoli.join()}`);
        expect(problemaIsola(isola)).toBeNull();
        expect(ruoli).not.toContain("altro");
        expect(ruoli.filter((x) => x === "miniboss"), `seme ${seme}`).toHaveLength(1);
        expect(ruoli.filter((x) => x === "sosta")).toHaveLength(1);
        // La riga in più della terza isola è una seconda riga di duelli.
        expect(ruoli.filter((x) => x === "duelli")).toHaveLength(isola.righe.length - 2);
        // La sorpresa c'è quando la riga dopo la sosta è quella dei duelli, e solo allora: se no,
        // la sosta è il mercante, un duello e un allenamento.
        const s = ruoli.indexOf("sosta");
        const conSorpresa = isola.righe[s].some((t) => t.tipo === "sorpresa");
        expect(conSorpresa, `seme ${seme}, isola ${i + 1}`).toBe(ruoli[s + 1] === "duelli");
        expect(isola.righe[s].map((t) => t.tipo).sort().join()).toBe(conSorpresa ? "duello,mercante,sorpresa" : "allenamento,duello,mercante");
        if (conSorpresa) sorprese++;
      });
      // La prima riga della prima isola è quella dei duelli: la run comincia con un duello normale
      // o con un allenamento, mai col miniboss o col mercante.
      expect(ruoloDellaRiga(isole[0].righe[0])).toBe("duelli");
    }
    // Le righe cambiano posto da una run all'altra, e le sorprese si incontrano.
    expect(ordini.size).toBeGreaterThan(10);
    expect(sorprese).toBeGreaterThan(100);
    // Alla Quota 10 la prima riga dei duelli di ogni isola è del miniboss; la quarta riga della
    // terza isola resta di duelli normali, perché i maestri sono sei e sei sono già le loro righe.
    for (let seme = 1; seme <= 100; seme++) {
      const ruoli = generaMappa({ seme }, { minibossPerIsola: 2 }).map((isola) => isola.righe.map(ruoloDellaRiga));
      expect(ruoli.map((x) => x.filter((y) => y === "miniboss").length)).toEqual([2, 2, 2]);
      expect(ruoli.map((x) => x.filter((y) => y === "duelli").length)).toEqual([0, 0, 1]);
      expect(ruoli[2].indexOf("miniboss")).toBeLessThan(ruoli[2].indexOf("duelli"));
    }
  });

  it("nessuna riga ha tre tappe uguali, tranne quella del miniboss, e ogni isola ha il suo allenamento (12/12/2026)", () => {
    // La richiesta dell'utente: «un altro elemento oltre a duelli e mini boss, altrimenti mi
    // sembra troppo banale fare una scelta tra tre opzioni perché sono uguali».
    const posti = new Set<number>();
    for (let seme = 1; seme <= 400; seme++) {
      for (const minibossPerIsola of [1, 2]) {
        const isole = generaMappa({ seme: seme * 7919 }, { minibossPerIsola });
        for (const isola of isole) {
          for (const riga of isola.righe) {
            const tipi = new Set(riga.map((t) => t.tipo));
            if (tipi.size === 1) expect([...tipi], `seme ${seme}`).toEqual(["miniboss"]);
            // Fuori dalla riga del miniboss le tappe uguali sono al più due: i due duelli.
            else expect(tipi.size, `seme ${seme}: ${riga.map((t) => t.tipo).join()}`).toBeGreaterThanOrEqual(2);
            if (minibossPerIsola === 1) riga.forEach((t, k) => t.tipo === "allenamento" && posti.add(k));
          }
          expect(isola.righe.flat().filter((t) => t.tipo === "allenamento").length, `seme ${seme}, ${minibossPerIsola} miniboss`).toBeGreaterThanOrEqual(1);
        }
        // E la riga del miniboss resta tutta sua: la decisione del 10/12 non cambia.
        for (const isola of isole) expect(isola.righe.filter((riga) => riga.every((t) => t.tipo === "miniboss"))).toHaveLength(minibossPerIsola);
      }
    }
    // L'allenamento è mescolato fra i duelli: non sta sempre nello stesso posto della riga.
    expect([...posti].sort()).toEqual([0, 1, 2]);
  });

  it("ogni percorso di ogni run fa fra 6 e 13 duelli, boss compresi, su 400 semi", () => {
    // Fino alla mattina del 12/12/2026 erano 10–13: la riga dei duelli erano tre duelli. Con
    // l'allenamento in quella riga i duelli normali li sceglie tutti chi gioca; miniboss e boss no.
    expect(DUELLI_PER_RUN).toEqual({ minimo: 6, massimo: 13 });
    for (let seme = 1; seme <= 400; seme++) {
      const isole = generaMappa({ seme: seme * 7919 });
      let minimo = ISOLE;
      let massimo = ISOLE;
      for (const isola of isole) {
        // I conti di duelliDellIsola sono quelli dei percorsi veri.
        const duelli = percorsi(isola).map((p) => p.filter(eDuello).length);
        expect(Math.min(...duelli)).toBe(duelliDellIsola(isola).minimo);
        expect(Math.max(...duelli)).toBe(duelliDellIsola(isola).massimo);
        minimo += Math.min(...duelli);
        massimo += Math.max(...duelli);
      }
      // Non «dentro i limiti» ma proprio i limiti: 6 coi soli miniboss e boss, 13 con ogni duello normale.
      expect([minimo, massimo]).toEqual([DUELLI_PER_RUN.minimo, DUELLI_PER_RUN.massimo]);
    }
    // Una mappa che non sta nei limiti chiesti non esce: lancia, invece di dare una run sbagliata.
    expect(() => generaMappa({ seme: 1 }, { duelli: { minimo: 8, massimo: 10 } })).toThrow(/duelli/);
  });

  it("il miniboss è obbligatorio: ogni percorso di ogni isola ne incontra esattamente uno (D1)", () => {
    for (let seme = 1; seme <= 400; seme++) {
      for (const isola of generaMappa({ seme: seme * 104729 })) {
        expect(minibossDellIsola(isola)).toEqual({ minimo: 1, massimo: 1 });
        for (const p of percorsi(isola)) expect(p.filter((t) => t === "miniboss"), `seme ${seme}`).toHaveLength(1);
      }
    }
    // Un'isola dove un percorso lo evita non passa i controlli della mappa.
    const isola = structuredClone(generaMappa({ seme: 5 })[1]);
    const riga = isola.righe.findIndex((r) => r.some((t) => t.tipo === "miniboss"));
    isola.righe[riga][0].tipo = "duello";
    expect(problemaIsola(isola)).toMatch(/miniboss/);
  });

  it("si va solo avanti, e dopo l'ultima riga dell'isola c'è il boss: la terza nelle prime due, la quarta nell'ultima", () => {
    expect(() => scegliTappa(run(2), 9)).toThrow();
    let r = finoA(run(2), "boss");
    expect(r.dove).toMatchObject({ isola: 0, riga: RIGHE_PER_ISOLA });
    expect(fase(r, "duello").sfidante.ruolo).toBe("boss");
    expect(() => scegliTappa(r, 0)).toThrow();
    // Nella terza isola la riga del boss è la quinta (indice 4): prima ci sono quattro tappe.
    for (let isola = 1; isola < ISOLE; isola++) r = finoA(esitoImposto(r, 0), "boss");
    expect(r.dove).toMatchObject({ isola: ISOLE - 1, riga: RIGHE_DELLE_ISOLE[ISOLE - 1] });
    expect(r.percorso).toHaveLength(RIGHE_DELLE_ISOLE[ISOLE - 1] + 1);
    expect(fase(esitoImposto(r, 0), "fine").vinta).toBe(true);
  });

  it("la strada fatta nell'isola: una tappa per riga, e ricomincia a ogni isola", () => {
    let r = run(8);
    expect(r.percorso).toBeUndefined();
    const scelte: number[] = [];
    for (let passi = 0; passi < 60; passi++) {
      if (r.fase.f === "mappa") {
        const p = prossimeTappe(r);
        if (p.isola > 0) break;
        const k = p.tappe[(passi + 1) % p.tappe.length];
        scelte.push(k);
        r = scegliTappa(r, k);
        expect(r.percorso).toEqual(scelte);
        expect(runValida(r)).toBe(true);
      } else r = r.fase.f === "duello" ? esitoImposto(r, 0) : passo(r);
    }
    // Tre tappe e il boss; e sulla mappa dell'isola dopo la strada è ancora quella dell'isola
    // finita, finché non scegli.
    expect(scelte).toHaveLength(RIGHE_PER_ISOLA + 1);
    expect(fase(r, "mappa") && r.percorso).toEqual(scelte);
    r = scegliTappa(r, 2);
    expect(r.dove).toMatchObject({ isola: 1, riga: 0, tappa: 2 });
    expect(r.percorso).toEqual([2]);
    // Una strada che non torna con la posizione si scarta; senza strada la run resta valida.
    expect(runValida({ ...r, percorso: [1] })).toBe(false);
    expect(runValida({ ...r, percorso: [0, 2] })).toBe(false);
    expect(runValida({ ...r, percorso: "2" as unknown as number[] })).toBe(false);
    const senza = structuredClone(r);
    delete senza.percorso;
    expect(runValida(senza)).toBe(true);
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
      // I primi tre della fila sono i tre maestri che il mazzo modesto batte più spesso: sono
      // quelli fra cui si sceglie il miniboss della prima isola.
      expect(r.ordini.miniboss.slice(0, 3).sort()).toEqual(["ardesio", "corvina", "marina"]);
    }
    expect(primi.size).toBeGreaterThan(5);
    // In una run vinta i tre boss sono diversi, e anche i miniboss.
    const fine = finoA(run(6), "fine");
    expect(fase(fine, "fine").vinta).toBe(true);
    const boss = fine.diario.filter((d) => d.ruolo === "boss").map((d) => d.sfidante);
    const mini = fine.diario.filter((d) => d.ruolo === "miniboss").map((d) => d.sfidante);
    expect(new Set(boss).size).toBe(ISOLE);
    expect(new Set(mini).size).toBe(mini.length);
    // Un miniboss per isola, e senza patti nessuno in più.
    expect(mini).toHaveLength(ISOLE);
    expect(fine.diario.filter((d) => d.ruolo === "membro").every((d) => MEMBRI.includes(d.sfidante))).toBe(true);
  });

  it("sulla prima isola hanno il mazzo e il livello dell'avventura (i PV li guarda il test qui sotto), poi a ogni isola mazzi più forti; i boss al livello 3", () => {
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

  it("miniboss e boss hanno PV in meno sulla prima isola e in più sulle altre, i membri mai (fase 6, passi B e D)", () => {
    // La tabella: i membri a 0 ovunque; miniboss e boss in meno sulla prima isola, in più dopo, e
    // mai meno di un'isola prima (gli sfidanti crescono), con numeri che il duello può giocare.
    expect(PV_PER_ISOLA.membro).toEqual(Array(ISOLE).fill(0));
    for (const ruolo of ["miniboss", "boss"] as const) {
      const v = PV_PER_ISOLA[ruolo];
      expect(v, ruolo).toHaveLength(ISOLE);
      expect(v[0], ruolo).toBeLessThan(0);
      for (let i = 1; i < ISOLE; i++) {
        expect(v[i], `${ruolo}, isola ${i + 1}`).toBeGreaterThan(0);
        expect(v[i], `${ruolo}, isola ${i + 1}`).toBeGreaterThanOrEqual(v[i - 1]);
      }
      for (const pv of v) expect(pvDellIsolaValidi(pv), `${ruolo}: ${pv}`).toBe(true);
    }
    for (const id of [...MEMBRI, ...MAESTRI.map((a) => a.id), ...BOSS]) {
      const ruolo = BOSS.includes(id) ? "boss" : avversario(id).sigillo ? "miniboss" : "membro";
      const v = PV_PER_ISOLA[ruolo];
      // Le isole 0-2, e la 3 che c'è solo con l'azzardo sulla terza: vale quella dell'ultima.
      const pv = [0, 1, 2, 3].map((isola) => sfidante(id, ruolo, isola).pv);
      // Assente dove è 0: un membro è lo sfidante della fase 5, campo per campo.
      expect(pv, id).toEqual([v[0], v[1], v[2], v[2]].map((n) => n || undefined));
      if (ruolo === "membro") expect(Object.keys(sfidante(id, ruolo, 0))).not.toContain("pv");
    }
  });

  it("i PV in meno non lasciano mai a una creatura 10 PV o meno, e una run salvata lo controlla (fase 6, passo D)", () => {
    // La creatura più debole del gioco ne ha 50 (il commento di `pvDellIsolaValidi`): se ne
    // possono togliere fino a 39, non 40.
    const tutte = [...ID_CARTE.filter((id) => carta(id).genere === "creatura"), ...ID_FORME, ...ID_RISVEGLIATE];
    expect(Math.min(...tutte.map((id) => forma(id).pv))).toBe(50);
    for (const pv of [-39, -30, -1, 1, 30, 200]) expect(pvDellIsolaValidi(pv), String(pv)).toBe(true);
    for (const pv of [-40, -100, 0, 2.5, "30", null, undefined, Number.NaN]) expect(pvDellIsolaValidi(pv), String(pv)).toBe(false);
    // Sulla prima isola ogni creatura di ogni miniboss e boss, in ogni sua forma, resta sopra i 10.
    for (const id of [...MAESTRI.map((a) => a.id), ...BOSS]) {
      const sf = sfidante(id, BOSS.includes(id) ? "boss" : "miniboss", 0);
      expect(sf.pv, id).toBeLessThan(0);
      for (const c of sf.mazzo.filter((x) => carta(x).genere === "creatura")) {
        for (const f of [c, ...formeDellaLinea(c), ...ID_RISVEGLIATE.filter((r) => forma(r).linea === c)]) expect(forma(f).pv + sf.pv!, `${id}: ${f}`).toBeGreaterThan(10);
      }
    }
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

  it("le file degli sfidanti: ogni tappa offre il suo, lo scelto passa fra gli incontrati e gli altri vanno in fondo", () => {
    const fila = ["a", "b", "c", "d", "e", "f"];
    // Nessuno incontrato: le tre tappe offrono i primi tre.
    expect([0, 1, 2].map((posto) => offerto(fila, 0, posto))).toEqual(["a", "b", "c"]);
    expect(incontra(fila, 0, 3, 1)).toEqual(["b", "d", "e", "f", "a", "c"]);
    expect(incontra(fila, 0, 3, 0)).toEqual(["a", "d", "e", "f", "b", "c"]);
    // Con una tappa sola è la fila di prima, presa in ordine.
    for (let n = 0; n < 14; n++) expect(incontra(fila, n, 1, 0)).toEqual(fila);
    // Due incontrati: restano davanti, e si offrono quelli dopo.
    expect([0, 1, 2].map((posto) => offerto(fila, 2, posto))).toEqual(["c", "d", "e"]);
    expect(incontra(fila, 2, 3, 2)).toEqual(["a", "b", "e", "f", "c", "d"]);
    // Ne aspettano meno delle tappe: le tappe in più ripiegano su quelli, mai su uno già incontrato.
    expect([0, 1, 2].map((posto) => offerto(fila, 4, posto))).toEqual(["e", "f", "e"]);
    expect(incontra(fila, 4, 3, 2)).toEqual(fila);
    expect(incontra(fila, 4, 3, 1)).toEqual(["a", "b", "c", "d", "f", "e"]);
    expect([0, 1, 2].map((posto) => offerto(fila, 5, posto))).toEqual(["f", "f", "f"]);
    // Finita la fila si ricomincia: tutti tornano ad aspettare.
    expect([0, 1, 2].map((posto) => offerto(fila, 6, posto))).toEqual(["a", "b", "c"]);
    expect(incontra(fila, 7, 3, 1)).toEqual(["a", "c", "e", "f", "b", "d"]);
    // Scartandone due a ogni riga, prima di rivederne uno li vedi tutti; e la fila resta quella.
    let f = [...fila];
    const visti: string[] = [];
    for (let n = 0; n < 2; n++) {
      visti.push(...[0, 1, 2].map((posto) => offerto(f, n, posto)));
      f = incontra(f, n, 3, 0);
    }
    expect(new Set(visti).size).toBe(6);
    expect([...f].sort()).toEqual(fila);
  });

  it("tre scelte vere: le tappe della riga davanti portano a sfidanti diversi, e il duello è con quello annunciato", () => {
    for (let seme = 1; seme <= 12; seme++) {
      let r = run(seme);
      const primaIsola = new Set<string>();
      for (let passi = 0; passi < 200 && r.fase.f !== "fine"; passi++) {
        if (r.fase.f !== "mappa") {
          // Fuori dalla mappa non si annuncia nessuno.
          expect(sfidanteDellaTappa(r, r.dove.isola, r.dove.riga, r.dove.tappa)).toBeNull();
          r = r.fase.f === "duello" ? esitoImposto(r, 0) : passo(r);
          continue;
        }
        const p = prossimeTappe(r);
        const chi = p.tappe.map((k) => sfidanteDellaTappa(r, p.isola, p.riga, k));
        const tipi = p.tappe.map((k) => tipo(r, k));
        // Mercante, sorpresa e allenamento non hanno uno sfidante; ogni duello sì, e tutti diversi sulla riga.
        tipi.forEach((t, i) => expect(chi[i] === null, `seme ${seme}: ${t}`).toBe(t === "mercante" || t === "sorpresa" || t === "allenamento"));
        const id = chi.filter((c) => c !== null).map((c) => c!.id);
        expect(new Set(id).size, `seme ${seme}: ${id.join()}`).toBe(id.length);
        tipi.forEach((t, i) => {
          if (t === "duello") expect(MEMBRI).toContain(chi[i]!.id);
          if (t === "miniboss") expect(MAESTRI.map((a) => a.id)).toContain(chi[i]!.id);
          if (t === "boss") expect(chi[i]).toEqual({ id: r.ordini.boss[p.isola], ruolo: "boss" });
        });
        if (p.isola === 0 && tipi[0] === "miniboss") id.forEach((x) => primaIsola.add(x));
        // Le righe più avanti e quelle passate non annunciano nessuno: dipende da chi incontri prima.
        expect(sfidanteDellaTappa(r, p.isola, p.riga + 1, 0)).toBeNull();
        expect(sfidanteDellaTappa(r, p.isola, p.riga, 7)).toBeNull();
        // Si prende ogni volta una tappa diversa, e il duello è con chi era annunciato.
        const scelta = (passi + seme) % p.tappe.length;
        r = scegliTappa(r, p.tappe[scelta]);
        if (chi[scelta]) expect(fase(r, "duello").sfidante).toMatchObject(chi[scelta]!);
        expect(runValida(r)).toBe(true);
        expect([...r.ordini.miniboss].sort()).toEqual(MAESTRI.map((a) => a.id).sort());
        expect([...r.ordini.membri].sort()).toEqual([...MEMBRI].sort());
      }
      expect(fase(r, "fine").vinta).toBe(true);
      // La riga del miniboss della prima isola offre proprio i tre maestri della prima isola.
      expect([...primaIsola].sort()).toEqual(["ardesio", "corvina", "marina"]);
      // Nessuno torna due volte: i maestri perché non si ripetono, i membri perché in una run i
      // duelli normali sono al più sette e i membri dodici.
      const visti = r.diario.map((d) => d.sfidante);
      expect(new Set(visti).size, `seme ${seme}`).toBe(visti.length);
    }
  });

  it("chi scarti torna in fondo alla fila: nelle righe dopo si vedono gli altri, e gli incontrati restano davanti", () => {
    const r0 = run(9);
    const [a, b, c, d, e] = r0.ordini.membri;
    // La prima riga della run è quella dei duelli: due duelli, coi primi due membri della fila, e
    // un allenamento. Prendi il secondo duello.
    const p0 = prossimeTappe(r0);
    const duelli = p0.tappe.filter((k) => tipo(r0, k) === "duello");
    expect(duelli.map((k) => sfidanteDellaTappa(r0, p0.isola, p0.riga, k)!.id)).toEqual([a, b]);
    const r1 = scegliTappa(r0, duelli[1]);
    expect(fase(r1, "duello").sfidante.id).toBe(b);
    expect(r1.membriIncontrati).toBe(1);
    expect(r1.ordini.membri.slice(0, 4)).toEqual([b, c, d, e]);
    expect(r1.ordini.membri.slice(-1)).toEqual([a]);
    // La run di partenza non cambia sotto mano: le mosse lavorano su una copia.
    expect(r0.ordini.membri.slice(0, 3)).toEqual([a, b, c]);
    // Il prossimo duello normale offre quelli dopo, non quello scartato.
    const r2 = finoA(esitoImposto(r1, 0), "duello", { prima: true });
    const p = prossimeTappe(r2);
    const offerti = p.tappe.filter((k) => tipo(r2, k) === "duello").map((k) => sfidanteDellaTappa(r2, p.isola, p.riga, k)!.id);
    expect(offerti.length).toBeGreaterThanOrEqual(1);
    expect(offerti).toEqual([c, d].slice(0, offerti.length));
  });

  it("col patto le tappe di duello della riga mostrano due maestri, portano a quello scelto, e l'allenamento è chiuso", () => {
    // La riga dei duelli davanti (due duelli e un allenamento), e il patto addosso.
    const libera = run(11);
    const tutte = prossimeTappe(libera).tappe;
    expect(tutte.map((k) => tipo(libera, k)).sort()).toEqual(["allenamento", "duello", "duello"]);
    expect(tappeChiuse(libera)).toEqual([]);
    const r = { ...libera, patto: true as const };
    const p = prossimeTappe(r);
    expect(p.tappe.map((k) => tipo(r, k))).toEqual(["duello", "duello"]);
    const chi = p.tappe.map((k) => sfidanteDellaTappa(r, p.isola, p.riga, k)!);
    expect(chi.map((c) => c.ruolo)).toEqual(["miniboss", "miniboss"]);
    expect(chi.map((c) => c.id)).toEqual(r.ordini.miniboss.slice(0, 2));
    // Il prezzo non si scansa: l'allenamento della riga è chiuso finché il patto non è pagato.
    const allenamento = tutte.find((k) => tipo(libera, k) === "allenamento")!;
    expect(tappeChiuse(r)).toEqual([allenamento]);
    expect(prezzoDaPagare(r)).toBe("patto");
    expect(() => scegliTappa(r, allenamento)).toThrow(/non si raggiunge/);
    const dopo = scegliTappa(r, p.tappe[1]);
    expect(fase(dopo, "duello").sfidante).toMatchObject({ id: chi[1].id, ruolo: "miniboss" });
    expect(dopo.patto).toBeUndefined();
    expect(tappeChiuse(esitoImposto(dopo, 0))).toEqual([]);
    expect(dopo.minibossIncontrati).toBe(1);
    expect(dopo.membriIncontrati).toBe(0);
  });
});

describe("le offerte", () => {
  it("dopo un duello normale: carte e potenziamenti, almeno uno per genere, nessun ninnolo e niente che hai già", () => {
    for (let seme = 1; seme <= 20; seme++) {
      const r = esitoImposto(finoA(run(seme), "duello"), 0);
      const offerte = fase(r, "offerte").offerte;
      // Decisione E3 (brief §16): i ninnoli vengono da miniboss, boss, mercante e sorprese.
      expect(offerte).toHaveLength(3);
      expect(offerte.some((o) => o.o === "ninnolo")).toBe(false);
      expect(offerte.some((o) => o.o === "carta")).toBe(true);
      expect(offerte.some((o) => o.o === "potenziamento")).toBe(true);
      expect(new Set(offerte.map((o) => JSON.stringify(o))).size).toBe(3);
      for (const o of offerte) {
        if (o.o === "carta") {
          expect(r.mazzo).not.toContain(o.carta);
          expect(r.album).toContain(o.carta);
        }
        if (o.o === "potenziamento") {
          expect(r.mazzo).toContain(o.carta);
          expect(r.potenziate).not.toContain(o.carta);
        }
      }
    }
  });

  it("se l'album non ha più carte da offrire, l'offerta di una carta diventa un potenziamento", () => {
    const r0 = run(8);
    const r = nuovaRun(r0.mazzo, "favillo", 8);
    expect(r.mazzo).toEqual(r0.mazzo);
    const offerte = fase(esitoImposto(finoA(r, "duello"), 0), "offerte").offerte;
    expect(offerte.some((o) => o.o === "carta")).toBe(false);
    expect(offerte.filter((o) => o.o === "potenziamento")).toHaveLength(3);
    expect(new Set(offerte.map((o) => JSON.stringify(o))).size).toBe(offerte.length);
  });

  it("dopo un duello normale il ripiego salta i ninnoli: senza carte né potenziamenti, le perle", () => {
    const r = finoA(nuovaRun(run(8).mazzo, "favillo", 8), "duello");
    r.potenziate = [...r.mazzo];
    expect(r.ninnoli).toEqual([]);
    const dopo = esitoImposto(r, 0);
    expect(fase(dopo, "offerte").offerte).toEqual([{ o: "perle", perle: PERLE_RIPIEGO }]);
  });

  it("dopo il boss, coi rari tutti presi, i ninnoli comuni; senza più niente da offrire, le perle una volta sola", () => {
    // Dove i ninnoli contano: dopo un duello normale non se ne offrono (E3), quindi questo ripiego
    // si vede dopo il boss (revisione del passo B, B2). L'album è il mazzo, tutto potenziato.
    const r = finoA(nuovaRun(run(8).mazzo, "favillo", 8), "boss");
    r.potenziate = r.mazzo.filter(potenziabile);
    r.ninnoli = NINNOLI.filter((n) => n.rarita === "raro").map((n) => n.id);
    const comuni = fase(esitoImposto(r, 0), "offerte").offerte;
    expect(comuni).toHaveLength(3);
    expect(new Set(comuni.map((o) => JSON.stringify(o))).size).toBe(3);
    for (const o of comuni) expect(o.o === "ninnolo" && ninnolo(o.ninnolo).rarita).toBe("comune");
    r.ninnoli = NINNOLI.map((n) => n.id);
    const dopo = esitoImposto(r, 0);
    expect(runValida(dopo)).toBe(true);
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
    expect(() => compra({ ...r, perle: 0 }, k)).toThrow(/Monetine della run/);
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

  it("dopo un acquisto il banco perde quello che non si può più comprare, e il resto si compra", () => {
    let provati = 0;
    for (let seme = 1; seme < 400 && provati < 5; seme++) {
      const r = finoA(run(seme), "mercante");
      if (r.fase.f !== "mercante") continue;
      const banco = r.fase.banco;
      // Una carta del banco che prende il posto di una carta di cui il banco vende il potenziamento.
      const pot = banco.find((m) => m.offerta.o === "potenziamento");
      if (!pot || pot.offerta.o !== "potenziamento") continue;
      const esce = pot.offerta.carta;
      const kc = banco.findIndex((m) => m.offerta.o === "carta" && problemaSostituzione(r.mazzo, r.compagno, m.offerta.carta, esce) === null);
      if (kc < 0) continue;
      provati++;
      const dopo = compra({ ...r, perle: 1000 }, kc, esce);
      const resta = fase(dopo, "mercante").banco;
      expect(resta.some((m) => m.offerta.o === "potenziamento" && m.offerta.carta === esce)).toBe(false);
      expect(resta).toHaveLength(banco.length - 2);
      // Tutto quello che resta sul banco si compra davvero.
      resta.forEach((m, k) => {
        const via = m.offerta.o === "carta" ? dopo.mazzo.find((id) => problemaSostituzione(dopo.mazzo, dopo.compagno, (m.offerta as { carta: string }).carta, id) === null) : undefined;
        expect(() => compra(dopo, k, via), JSON.stringify(m)).not.toThrow();
      });
    }
    expect(provati).toBe(5);
  });

  it("offerte e mercante non propongono mai il potenziamento di un aiuto che non si potenzia (D3)", () => {
    const daUno = ["bussola", "fischietto", "erbe", "ancora", "amuleto"];
    let potenziamenti = 0;
    const guarda = (o: { o: string; carta?: string }) => {
      if (o.o !== "potenziamento") return;
      potenziamenti++;
      expect(potenziabile(o.carta!), o.carta).toBe(true);
      expect(daUno).not.toContain(o.carta);
    };
    for (let seme = 1; seme <= 60; seme++) {
      // Il mazzo del compagno ha Bussola e Fischietto, due aiuti da 1 mana: prima della decisione D3
      // erano fra i potenziamenti possibili. Erbe, Ancora e Amuleto ci entrano con le offerte.
      const r = run(seme);
      expect(daUno.filter((id) => r.mazzo.includes(id))).toEqual(["bussola", "fischietto"]);
      for (const o of fase(esitoImposto(finoA(r, "duello"), 0), "offerte").offerte) guarda(o);
      const m = finoA(r, "mercante");
      if (m.fase.f === "mercante") for (const merce of m.fase.banco) guarda(merce.offerta);
    }
    expect(potenziamenti).toBeGreaterThan(50);
    // Potenziato tutto quello che si potenzia, l'offerta di un potenziamento passa ad altro.
    const r = finoA(run(3), "duello");
    r.potenziate = r.mazzo.filter(potenziabile);
    for (const o of fase(esitoImposto(r, 0), "offerte").offerte) expect(o.o).not.toBe("potenziamento");
  });
});

describe("l'allenamento (12/12/2026): il mazzo migliora senza lottare", () => {
  it("tre esercizi a carte scoperte: una stella al compagno, una a un'altra creatura, un potenziamento", () => {
    expect(ESERCIZI_PER_ALLENAMENTO).toBe(3);
    for (let seme = 1; seme <= 30; seme++) {
      const r = finoA(run(seme), "allenamento");
      const esercizi = fase(r, "allenamento").esercizi;
      expect(esercizi).toHaveLength(3);
      expect(esercizi[0]).toEqual({ e: "stella", carta: r.compagno });
      const [, altra, potenziamento] = esercizi;
      expect(altra.e).toBe("stella");
      expect(potenziamento.e).toBe("potenziamento");
      if (altra.e !== "stella" || potenziamento.e !== "potenziamento") continue;
      expect(altra.carta).not.toBe(r.compagno);
      expect(r.mazzo).toContain(altra.carta);
      expect(carta(altra.carta).genere).toBe("creatura");
      expect(r.mazzo).toContain(potenziamento.carta);
      expect(potenziabile(potenziamento.carta)).toBe(true);
      expect(r.potenziate).not.toContain(potenziamento.carta);
      // A metà dell'allenamento la run si salva e torna com'era.
      expect(runValida(r)).toBe(true);
      expect(JSON.parse(JSON.stringify(r))).toEqual(r);
      expect(runValida(JSON.parse(JSON.stringify(r)))).toBe(true);
    }
  });

  it("scegli un esercizio e torni alla mappa: la stella o il potenziamento, e nient'altro", () => {
    const r = finoA(run(4), "allenamento");
    const esercizi = fase(r, "allenamento").esercizi;
    // Vale meno di un duello vinto: niente Monetine della run, niente diario, niente Maestria,
    // niente offerte. In cambio non si può perdere.
    const resto = (x: Run) => ({ perle: x.perle, diario: x.diario, maestria: x.puntiMaestria, mazzo: x.mazzo, ninnoli: x.ninnoli, dove: x.dove, imprese: x.imprese });
    const stella = scegliEsercizio(r, 0);
    expect(stella.fase).toEqual({ f: "mappa" });
    expect(stella.stelle).toEqual({ [r.compagno]: 1 });
    expect(stella.potenziate).toEqual(r.potenziate);
    expect(resto(stella)).toEqual(resto(r));
    expect(runValida(stella)).toBe(true);
    const k = esercizi.findIndex((e) => e.e === "potenziamento");
    const potenziata = scegliEsercizio(r, k);
    expect(potenziata.potenziate).toEqual([...r.potenziate, (esercizi[k] as { carta: string }).carta]);
    expect(potenziata.stelle).toEqual(r.stelle);
    expect(resto(potenziata)).toEqual(resto(r));
    expect(runValida(potenziata)).toBe(true);
    // La run che si riceve non cambia; un esercizio che non c'è, o fuori dall'allenamento, è un errore.
    expect(r.stelle).toEqual({});
    expect(() => scegliEsercizio(r, 7)).toThrow(/esercizio/);
    expect(() => scegliEsercizio(stella, 0)).toThrow(/fase/);
    // La stella dell'allenamento è una stella dei veterani: nel duello dopo vale i suoi danni.
    const duello = finoA(stella, "miniboss");
    expect(fase(duello, "duello").stato.modifiche![0].dannoCarta).toEqual({ [r.compagno]: DANNO_PER_STELLA });
  });

  it("il tetto delle stelle e il ripiego: mai una stella a chi è al massimo, mai due volte lo stesso esercizio", () => {
    const prima = finoA(run(6), "allenamento", { prima: true });
    const k = prossimeTappe(prima).tappe.find((x) => tipo(prima, x) === "allenamento")!;
    const creature = prima.mazzo.filter((id) => carta(id).genere === "creatura");
    // Il compagno al massimo: la sua stella non si offre, e i posti restano tre.
    const pieno = fase(scegliTappa({ ...prima, stelle: { [prima.compagno]: STELLE_MASSIME } }, k), "allenamento").esercizi;
    expect(pieno).toHaveLength(3);
    expect(pieno.some((e) => e.e === "stella" && e.carta === prima.compagno)).toBe(false);
    expect(new Set(pieno.map((e) => JSON.stringify(e))).size).toBe(3);
    // Tutte le creature al massimo: tre potenziamenti diversi.
    const tutteStelle = Object.fromEntries(creature.map((id) => [id, STELLE_MASSIME]));
    const soloPiu = fase(scegliTappa({ ...prima, stelle: tutteStelle }, k), "allenamento").esercizi;
    expect(soloPiu.map((e) => e.e)).toEqual(["potenziamento", "potenziamento", "potenziamento"]);
    expect(new Set(soloPiu.map((e) => (e as { carta: string }).carta)).size).toBe(3);
    // Tutto potenziato: tre stelle, la prima al compagno.
    const soloStelle = fase(scegliTappa({ ...prima, potenziate: prima.mazzo.filter(potenziabile) }, k), "allenamento").esercizi;
    expect(soloStelle.map((e) => e.e)).toEqual(["stella", "stella", "stella"]);
    expect(new Set(soloStelle.map((e) => (e as { carta: string }).carta)).size).toBe(3);
    // Non resta niente: le Monetine del ripiego, una volta sola, come nelle offerte.
    const finito = scegliTappa({ ...prima, stelle: tutteStelle, potenziate: prima.mazzo.filter(potenziabile) }, k);
    expect(fase(finito, "allenamento").esercizi).toEqual([{ e: "perle", perle: PERLE_RIPIEGO }]);
    expect(scegliEsercizio(finito, 0).perle).toBe(finito.perle + PERLE_RIPIEGO);
    expect(runValida(finito)).toBe(true);
    // Una stella presa due volte di fila non passa il tetto: all'ultima il compagno è al massimo.
    let r: Run = { ...prima, stelle: { [prima.compagno]: STELLE_MASSIME - 1 } };
    r = scegliEsercizio(scegliTappa(r, k), 0);
    expect(r.stelle[prima.compagno]).toBe(STELLE_MASSIME);
  });

  it("un allenamento rovinato nel salvataggio non si legge", () => {
    const r = finoA(run(4), "allenamento");
    const con = (esercizi: unknown, altro: Partial<Run> = {}) => runValida({ ...r, ...altro, fase: { f: "allenamento", esercizi } });
    const buoni = fase(r, "allenamento").esercizi;
    expect(con(buoni)).toBe(true);
    const fuori = ID_CARTE.find((id) => carta(id).genere === "creatura" && !r.mazzo.includes(id))!;
    const rovine: unknown[] = [
      undefined,
      [],
      "stella",
      [...buoni, ...buoni],
      [{ e: "stella" }],
      [{ e: "stella", carta: "taccuino" }],
      [{ e: "stella", carta: fuori }],
      [{ e: "potenziamento", carta: fuori }],
      [{ e: "perle", perle: -5 }],
      [{ e: "carta", carta: r.compagno }],
      [null],
    ];
    for (const e of rovine) expect(con(e), JSON.stringify(e)).toBe(false);
    // Un esercizio che con la run com'è non si può fare: la stella oltre il tetto, il «+» già preso.
    const stella: Esercizio = { e: "stella", carta: r.compagno };
    expect(con([stella], { stelle: { [r.compagno]: STELLE_MASSIME } })).toBe(false);
    const potenziata = (buoni.find((e) => e.e === "potenziamento") as { carta: string }).carta;
    expect(con(buoni, { potenziate: [potenziata] })).toBe(false);
  });

  it("i giocatori automatici la sanno usare: si allenano, e le run arrivano in fondo valide", () => {
    for (const g of [SEMPLICE, BRAVO]) {
      let allenamenti = 0;
      for (let seme = 1; seme <= 6; seme++) {
        const r = giocaRun(g, ALBUM_INIZIALE, "favillo", seme * 31, {
          passo: (x) => {
            const f = x.fase.f;
            if (f === "allenamento") allenamenti++;
            if (!runValida(x)) throw new Error(`Run non valida in fase ${f}.`);
          },
        });
        expect(r.fase.f).toBe("fine");
      }
      expect(allenamenti, g.nome).toBeGreaterThan(0);
    }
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
    // Il prezzo non si scansa: dei tre posti della riga restano i due duelli, e l'allenamento è
    // chiuso. Lasciando stare la sorpresa la riga è tutta aperta.
    expect(p.tappe).toHaveLength(2);
    expect(tappeChiuse(dopo)).toHaveLength(1);
    expect(tipo(rispondiSorpresa(r, false), tappeChiuse(dopo)[0])).toBe("allenamento");
    expect(prossimeTappe(rispondiSorpresa(r, false)).tappe).toHaveLength(3);
    dopo = scegliTappa(dopo, p.tappe[0]);
    expect(fase(dopo, "duello").sfidante.ruolo).toBe("miniboss");
    expect(dopo.patto).toBeUndefined();
    expect(esitoImposto(dopo, 0).perle - dopo.perle).toBe(PERLE.miniboss);
  });

  it("il patto non fa mai ripetere un miniboss: i tre della mappa e quelli dei patti stanno nei sei maestri", () => {
    let patti = 0;
    for (let seme = 1; seme <= 80; seme++) {
      const fine = finoA(run(seme), "fine", { strada: "sorpresa", accetta: (so) => so.s === "patto" });
      expect(fase(fine, "fine").vinta).toBe(true);
      const mini = fine.diario.filter((d) => d.ruolo === "miniboss").map((d) => d.sfidante);
      expect(new Set(mini).size, `seme ${seme}`).toBe(mini.length);
      expect(mini.length).toBeGreaterThanOrEqual(ISOLE);
      expect(mini.length).toBeLessThanOrEqual(MAESTRI.length);
      patti += mini.length - ISOLE;
    }
    expect(patti).toBeGreaterThan(10);
    // Con tre maestri già incontrati, i tre della mappa bastano a fare sei: niente patto.
    for (let seme = 1; seme <= 80; seme++) {
      const fine = finoA({ ...run(seme), minibossIncontrati: 3 }, "fine", {
        strada: "sorpresa",
        accetta: (so) => {
          expect(so.s).not.toBe("patto");
          return false;
        },
      });
      expect(fine.minibossIncontrati).toBe(3 + ISOLE);
    }
  });

  let tappeConSorpresa: Array<{ r: Run; k: number }> | undefined;
  /**
   * Le tappe con una sorpresa dei semi da 1 a 60, un passo prima di entrarci: la run sulla mappa e
   * l'indice della tappa. Chi chiama mette i ninnoli che vuole e ci entra, così le offerte prese
   * per strada (il boss dà un ninnolo raro) non cambiano quelli in mano. Si calcolano una volta
   * (le mosse non cambiano la run che ricevono); `daCapo` le rifà dai semi.
   */
  function primaDelleSorprese(daCapo = false): Array<{ r: Run; k: number }> {
    if (tappeConSorpresa && !daCapo) return tappeConSorpresa;
    const tappe: Array<{ r: Run; k: number }> = [];
    for (let seme = 1; seme <= 60; seme++) {
      const r = finoA(run(seme), "sorpresa", { prima: true });
      if (r.fase.f !== "mappa") continue;
      tappe.push({ r, k: prossimeTappe(r).tappe.find((x) => tipo(r, x) === "sorpresa")! });
    }
    return (tappeConSorpresa = tappe);
  }
  /** La sorpresa che si trova entrando con i ninnoli `ninnoli` in mano. */
  const conNinnoli = (t: { r: Run; k: number }, ninnoli: string[]) => scegliTappa({ ...t.r, ninnoli: [...ninnoli] }, t.k);
  /** La prima sorpresa che è un baratto, entrando con i ninnoli `ninnoli`. */
  function baratto(ninnoli: string[], tappe = primaDelleSorprese()): Run {
    for (const t of tappe) {
      const r = conNinnoli(t, ninnoli);
      if (fase(r, "sorpresa").sorpresa.s === "baratto") return r;
    }
    throw new Error("Nessun baratto.");
  }
  const RARI = NINNOLI.filter((n) => n.rarita === "raro").map((n) => n.id);

  it("il baratto: lasci un ninnolo qualunque, anche il tuo solo raro, e prendi un raro che non hai (M1)", () => {
    // Revisione del passo B (M1): il baratto voleva un ninnolo comune, e con E3 i comuni non
    // arrivano più dopo i duelli normali. Ora si lascia un ninnolo qualunque, uno per uno.
    const r = baratto(["stendardo"]);
    const so = fase(r, "sorpresa").sorpresa as { s: "baratto"; lasci: string; prendi: string };
    expect(so.lasci).toBe("stendardo");
    expect(ninnolo(so.prendi).rarita).toBe("raro");
    expect(so.prendi).not.toBe(so.lasci);
    const dopo = rispondiSorpresa(r, true);
    expect(dopo.ninnoli).toEqual([so.prendi]);
    expect(runValida(dopo)).toBe(true);
    // Con più ninnoli, comuni e rari: lasci uno dei tuoi, il raro è uno che non hai, e i ninnoli
    // restano quanti erano.
    const mano = ["alba", "corteccia", "tipo-brace"];
    const r2 = baratto(mano);
    const so2 = fase(r2, "sorpresa").sorpresa as { s: "baratto"; lasci: string; prendi: string };
    expect(mano).toContain(so2.lasci);
    expect(mano).not.toContain(so2.prendi);
    expect(ninnolo(so2.prendi).rarita).toBe("raro");
    const dopo2 = rispondiSorpresa(r2, true);
    expect(dopo2.ninnoli).toHaveLength(mano.length);
    expect(dopo2.ninnoli).toEqual(mano.map((id) => (id === so2.lasci ? so2.prendi : id)));
    expect(new Set(dopo2.ninnoli).size).toBe(mano.length);
    // Lo stesso seme, la stessa sorpresa: rifatte dai semi, con altre run nel mezzo.
    expect(baratto(mano, primaDelleSorprese(true))).toEqual(r2);
  });

  it("il baratto non si offre senza ninnoli, né quando i rari li hai tutti", () => {
    const tappe = primaDelleSorprese();
    expect(tappe.length).toBeGreaterThan(20);
    let baratti = 0;
    for (const t of tappe) {
      expect(fase(conNinnoli(t, []), "sorpresa").sorpresa.s).not.toBe("baratto");
      expect(fase(conNinnoli(t, RARI), "sorpresa").sorpresa.s).not.toBe("baratto");
      expect(fase(conNinnoli(t, [...RARI, "alba", "sandali"]), "sorpresa").sorpresa.s).not.toBe("baratto");
      if (fase(conNinnoli(t, ["sandali"]), "sorpresa").sorpresa.s === "baratto") baratti++;
    }
    // Con un ninnolo in mano e i rari da prendere, invece, il baratto esce.
    expect(baratti).toBeGreaterThan(0);
  });

  it("lasciare il Sonaglio non tocca la base cercata: il duello dopo non la cerca, e torna col Sonaglio", () => {
    const r0 = baratto(["sonaglio"]);
    const altra = r0.mazzo.find((id) => eBase(id) && id !== r0.compagno)!;
    const r = scegliBaseCercata(r0, altra);
    expect(fase(r, "sorpresa").sorpresa).toMatchObject({ s: "baratto", lasci: "sonaglio" });
    const dopo = rispondiSorpresa(r, true);
    expect(dopo.ninnoli).not.toContain("sonaglio");
    expect(dopo.baseCercata).toBe(altra);
    expect(runValida(dopo)).toBe(true);
    expect(fase(finoA(dopo, "duello"), "duello").stato.modifiche![0].cercaBase).toBeUndefined();
    const ancora = finoA({ ...dopo, ninnoli: [...dopo.ninnoli, "sonaglio"] }, "duello");
    expect(fase(ancora, "duello").stato.modifiche![0].cercaBase).toBe(altra);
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
  it("alla prima sconfitta: Monetine in proporzione a quanto sei arrivato, e niente busta", () => {
    let r = finoA(run(2), "boss");
    r = esitoImposto(r, 0);
    r = finoA(r, "duello");
    expect(r.dove.isola).toBe(1);
    const perso = esitoImposto(r, 1);
    const f = fase(perso, "fine");
    expect(f.vinta).toBe(false);
    expect(riscuotiScalata({ ...scegliMazzoIniziale(nuovaPartita(2), "favillo"), scalata: perso }).busta).toBeNull();
    const vinti = perso.diario.filter((d) => d.esito === "vinto").length;
    expect(vinti).toBeGreaterThanOrEqual(3);
    expect(f.conchiglie).toBe(vinti * CONCHIGLIE_SCALATA.perDuello + CONCHIGLIE_SCALATA.perBoss);
    expect(conchiglieDellaRun(perso.diario, false)).toBe(f.conchiglie);
    // Più lontano si arriva, più Monetine.
    expect(f.conchiglie).toBeGreaterThan(fase(esitoImposto(finoA(run(2), "duello"), 1), "fine").conchiglie);
    expect(() => scegliTappa(perso, 0)).toThrow();
  });

  it("battuto il terzo boss: Monetine, una busta, e la partita le riscuote", () => {
    const p0 = { ...scegliMazzoIniziale(nuovaPartita(4), "muschietto"), vittorie: { selene: 1 } };
    let p = iniziaScalata(p0, "muschietto");
    expect(() => iniziaScalata(p, "muschietto")).toThrow(/corso/);
    expect(() => riscuotiScalata(p)).toThrow();
    const fine = finoA(p.scalata!, "fine");
    const f = fase(fine, "fine");
    expect(f.vinta).toBe(true);
    const duelli = fine.diario.length;
    expect(duelli).toBeGreaterThanOrEqual(DUELLI_PER_RUN.minimo);
    expect(duelli).toBeLessThanOrEqual(DUELLI_PER_RUN.massimo);
    expect(f.conchiglie).toBe(duelli * CONCHIGLIE_SCALATA.perDuello + ISOLE * CONCHIGLIE_SCALATA.perBoss + CONCHIGLIE_SCALATA.vittoria);
    p = salvaScalata(p, fine);
    // Una run finita e non riscossa: prima si riscuote, e il messaggio lo dice.
    expect(() => iniziaScalata(p, "muschietto")).toThrow(/riscuotila/);
    const riscossa = riscuotiScalata(p);
    expect(riscossa.partita.scalata).toBeNull();
    expect(riscossa.partita.conchiglie).toBe(p.conchiglie + f.conchiglie);
    // Nessun sigillo e il Faro chiuso: la Bottega vende solo la Sorgente.
    expect(p.sigilli).toEqual([]);
    expect(riscossa.busta).toBe("sorgente");
    expect(riscossa.partita.busteDaAprire).toEqual([...p.busteDaAprire, "sorgente"]);
    // Riscossa la run, se ne può cominciare un'altra.
    expect(iniziaScalata(riscossa.partita, "muschietto").scalata).not.toBeNull();
  });

  it("la busta della vittoria è la più cara che la Bottega vende: la Corona solo col Faro aperto (D2)", () => {
    const p = scegliMazzoIniziale(nuovaPartita(4), "muschietto");
    expect(bustaDellaVittoria(p)).toBe("sorgente");
    expect(bustaDellaVittoria({ ...p, sigilli: ["brace"] })).toBe("abisso");
    // Cinque sigilli non bastano: la Corona arriva col Faro, come in Bottega.
    expect(bustaDellaVittoria({ ...p, sigilli: ["brace", "germoglio", "pietra", "tuono", "marea"] })).toBe("abisso");
    const faro = { ...p, sigilli: [...TIPI], storia: { ...p.storia, "faro-aperto": true } };
    expect(bustaDellaVittoria(faro)).toBe("corona");
    // E la riscossione usa la partita di quel momento.
    const vinta: Run = { ...run(1), fase: { f: "fine", vinta: true, conchiglie: 100 } };
    expect(riscuotiScalata({ ...faro, scalata: vinta }).busta).toBe("corona");
    expect(riscuotiScalata({ ...p, scalata: vinta }).busta).toBe("sorgente");
  });

  it("abbandonare: la run finisce persa, con le Monetine dei duelli fatti, anche a metà di un duello", () => {
    const p0 = { ...scegliMazzoIniziale(nuovaPartita(4), "favillo"), vittorie: { selene: 1 } };
    expect(() => abbandonaScalata(p0)).toThrow();
    let p = iniziaScalata(p0, "favillo");
    const r = finoA(p.scalata!, "boss");
    expect(r.fase.f).toBe("duello");
    p = salvaScalata(p, r);
    const via = abbandonaScalata(p);
    expect(via.busta).toBeNull();
    expect(via.conchiglie).toBe(conchiglieDellaRun(r.diario, false));
    expect(via.conchiglie).toBeGreaterThan(0);
    expect(via.partita.conchiglie).toBe(p.conchiglie + via.conchiglie);
    expect(via.partita.scalata).toBeNull();
    expect(via.partita.busteDaAprire).toEqual(p.busteDaAprire);
    // Una run già finita si riscuote com'è, vinta compresa.
    const vinta = salvaScalata(p, finoA(r, "fine"));
    expect(abbandonaScalata(vinta)).toEqual(riscuotiScalata(vinta));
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
  it("tutta la run viene dal suo seme: stesse scelte, stessa run, anche con altre run nel mezzo", () => {
    // Revisione del passo B (A1): `ordiniDellaRun` mescolava sul posto l'elenco dei maestri della
    // prima isola, una costante del modulo, quindi ogni run cambiava la successiva. Lo stesso seme,
    // chiamato due volte di fila, dava un altro primo miniboss: il vecchio test qui sotto passava
    // solo perché col seme 9 i due mescolamenti cadevano sullo stesso maestro.
    for (let seme = 1; seme <= 20; seme++) {
      const a = run(seme);
      const b = run(seme);
      expect(b.ordini, `seme ${seme}`).toEqual(a.ordini);
      expect(b, `seme ${seme}`).toEqual(a);
    }
    // Giocata fino in fondo, e con altre run in mezzo: la stessa.
    const prima = finoA(run(9), "fine");
    for (let seme = 100; seme < 110; seme++) run(seme);
    expect(finoA(run(9), "fine")).toEqual(prima);
    expect(finoA(run(10), "fine")).not.toEqual(prima);
  });

  it("la run sta nella partita: passa da JSON col duello in corso, e il duello riparte identico", () => {
    // Il seme 4 e non il 7 di prima: col mazzo del passo B, col 7 lo sfidante vinceva al secondo
    // turno, e il test si fermava dopo un'azione sola (revisione del passo B, B3). Col 4 il duello
    // dura 13 turni.
    const p0 = { ...scegliMazzoIniziale(nuovaPartita(4), "ondina"), vittorie: { aurelio: 1 } };
    let p = iniziaScalata(p0, "ondina");
    let r = finoA(p.scalata!, "duello");
    const sf = fase(r, "duello").sfidante;
    // A metà del duello: tre azioni, poi si salva.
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

  it("una run giocata è valida a ogni passo, in tutte le fasi, anche passando da JSON", () => {
    const fasi = new Set<string>();
    for (let seme = 1; seme <= 12; seme++) {
      let r = run(seme);
      for (let passi = 0; passi < 100; passi++) {
        expect(runValida(r), `seme ${seme}, fase ${r.fase.f}`).toBe(true);
        expect(runValida(JSON.parse(JSON.stringify(r)))).toBe(true);
        fasi.add(r.fase.f);
        // Un passo, come lo farebbe chi gioca: strade diverse a seconda del seme, sorprese accettate.
        const f = r.fase;
        if (f.f === "fine") break;
        if (f.f === "mappa") {
          const t = prossimeTappe(r).tappe;
          r = scegliTappa(r, t[(seme + passi) % t.length]);
        } else if (f.f === "duello") r = esitoImposto(r, 0);
        else if (f.f === "offerte") {
          const k = f.offerte.findIndex((o) => o.o !== "carta");
          r = scegliOfferta(r, k >= 0 ? k : 0, k >= 0 ? undefined : r.mazzo.find((id) => id !== r.compagno && !eBase(id)));
        } else if (f.f === "mercante") r = esciDalMercante(r);
        else if (f.f === "allenamento") r = scegliEsercizio(r, (seme + passi) % f.esercizi.length);
        else r = rispondiSorpresa(r, true);
      }
      expect(r.fase.f).toBe("fine");
    }
    expect([...fasi].sort()).toEqual(["allenamento", "duello", "fine", "mappa", "mercante", "offerte", "sorpresa"]);
  });

  it("una run rovinata dentro si scarta: la prima mossa non può lanciare (revisione del passo A)", () => {
    const p0 = { ...scegliMazzoIniziale(nuovaPartita(4), "favillo"), vittorie: { selene: 1 } };
    const p = iniziaScalata(p0, "favillo");
    const r = p.scalata!;
    const basi = r.mazzo.filter((id) => eBase(id) && id !== r.compagno);
    const fuori = ID_AIUTI.filter((id) => !r.mazzo.includes(id));
    const baseFuori = basiDellAlbum(ALBUM_INIZIALE).find((id) => !r.mazzo.includes(id))!;
    const sf = sfidante(MEMBRI[0], "membro", 0);
    // Le rovine del revisore (`rovinata.mts`), e altre dello stesso genere.
    const casi: Record<string, (x: Run) => void> = {
      "offerte senza elenco": (x) => void ((x as { fase: unknown }).fase = { f: "offerte" }),
      "posizione vuota": (x) => void ((x as { dove: unknown }).dove = {}),
      "posizione fuori dalla mappa": (x) => void (x.dove = { isola: 0, riga: 1, tappa: 9 }),
      "ordini vuoti": (x) => void ((x as { ordini: unknown }).ordini = {}),
      "un boss che non c'è": (x) => void (x.ordini.boss[0] = "nessuno"),
      "isole vuote": (x) => void ((x as { isole: unknown }).isole = [{}, {}, {}]),
      "un'isola senza miniboss": (x) => void (x.isole[1].righe = x.isole[1].righe.map((riga) => riga.map((t) => (t.tipo === "miniboss" ? { ...t, tipo: "duello" as const } : t)))),
      "mazzo con 3 basi": (x) => void (x.mazzo = x.mazzo.map((id) => (id === basi[0] ? fuori[0] : id === basi[1] ? fuori[1] : id === basi[2] ? fuori[2] : id))),
      "compagno fuori dal mazzo": (x) => void (x.compagno = baseFuori),
      "base cercata fuori dal mazzo": (x) => void (x.baseCercata = baseFuori),
      "base cercata che non è una base": (x) => void (x.baseCercata = "taccuino"),
      "potenziata fuori dal mazzo": (x) => void (x.potenziate = [fuori[0]]),
      "potenziato un aiuto da 1 mana": (x) => void (x.potenziate = ["bussola"]),
      "troppe stelle": (x) => void (x.stelle = { favillo: 9 }),
      "duello senza stato": (x) => void ((x as { fase: unknown }).fase = { f: "duello", sfidante: sf, pareggi: 0 }),
      "duello con lo stato a metà": (x) => void ((x as { fase: unknown }).fase = { f: "duello", sfidante: sf, stato: { fase: "turno" }, pareggi: 0 }),
      "banco che vende perle": (x) => void ((x as { fase: unknown }).fase = { f: "mercante", banco: [{ prezzo: 10, offerta: { o: "perle", perle: 5 } }] }),
      "baratto di un ninnolo che non hai": (x) => void (x.fase = { f: "sorpresa", sorpresa: { s: "baratto", lasci: "alba", prendi: "corteccia" } }),
      "fine senza Monetine": (x) => void ((x as { fase: unknown }).fase = { f: "fine", vinta: true }),
    };
    for (const [nome, rovina] of Object.entries(casi)) {
      const q = structuredClone(p);
      rovina(q.scalata!);
      expect(runValida(q.scalata), nome).toBe(false);
      const letta = normalizzaPartita(JSON.parse(JSON.stringify(q)) as Partita);
      expect(letta.scalata, nome).toBeNull();
      expect(() => iniziaScalata(letta, "favillo"), nome).not.toThrow();
    }
  });

  it("la base cercata torna al compagno quando la sua carta esce dal mazzo", () => {
    let r = esitoImposto(finoA(run(4), "duello"), 0);
    const altra = r.mazzo.find((id) => eBase(id) && id !== r.compagno)!;
    expect(() => scegliBaseCercata(r, "taccuino")).toThrow(/base del mazzo/);
    r = scegliBaseCercata(r, altra);
    expect(r.baseCercata).toBe(altra);
    const k = fase(r, "offerte").offerte.findIndex((o) => o.o === "carta");
    const dopo = scegliOfferta(r, k, altra);
    expect(dopo.mazzo).not.toContain(altra);
    expect(dopo.baseCercata).toBe(r.compagno);
    expect(runValida(dopo)).toBe(true);
    // E col Sonaglio il duello dopo cerca il compagno.
    const duello = finoA({ ...dopo, ninnoli: [...dopo.ninnoli, "sonaglio"] }, "duello");
    expect(fase(duello, "duello").stato.modifiche![0].cercaBase).toBe(r.compagno);
  });

  it("le stelle di un duello vinto entrano nelle modifiche del duello dopo", () => {
    const r = finoA(run(12), "duello");
    const s = structuredClone(fase(r, "duello").stato);
    // Due KO d'attacco del compagno, scritti come li scrivono le regole nei duelli della Scalata.
    for (let n = 0; n < 2; n++) s.registro.push({ v: "ko", lato: 1, carta: "scattino", posto: "attiva", causa: "attacco", da: r.compagno, testo: "KO" });
    s.fase = "fine";
    s.vincitore = 0;
    const vinto = chiudiDuello(aggiornaDuello(r, s));
    expect(vinto.stelle).toEqual({ [r.compagno]: 2 });
    // Fino al duello subito dopo, senza prendere ninnoli (l'Artiglio del compagno sommerebbe i suoi).
    let dopo = scegliOfferta(vinto, fase(vinto, "offerte").offerte.findIndex((o) => o.o === "potenziamento"));
    while (dopo.fase.f !== "duello") {
      if (dopo.fase.f === "mappa") dopo = scegliTappa(dopo, prossimeTappe(dopo).tappe[0]);
      else if (dopo.fase.f === "mercante") dopo = esciDalMercante(dopo);
      else if (dopo.fase.f === "allenamento") dopo = scegliEsercizio(dopo, fase(dopo, "allenamento").esercizi.findIndex((e) => e.e !== "stella"));
      else dopo = rispondiSorpresa(dopo, false);
    }
    expect(fase(dopo, "duello").stato.modifiche![0].dannoCarta).toEqual({ [r.compagno]: 2 * DANNO_PER_STELLA });
  });

  it("col boss al livello 3 la run passa da JSON in più punti del duello, e il duello riparte identico", () => {
    const r0 = finoA(run(3), "boss");
    const { sfidante: sf, stato } = fase(r0, "duello");
    expect(sf.livello).toBe(3);
    const intero = giocaDuello(stato, sf, 2);
    expect(intero.fase).toBe("fine");
    for (const passi of [0, 3, 8]) {
      const r = aggiornaDuello(r0, giocaDuello(stato, sf, 2, passi));
      const letta: unknown = JSON.parse(JSON.stringify(r));
      expect(letta).toStrictEqual(r);
      expect(runValida(letta)).toBe(true);
      expect(giocaDuello(fase(letta as Run, "duello").stato, sf, 2), `dopo ${passi} passi`).toStrictEqual(intero);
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

describe("una run salvata prima del 12/12/2026 si finisce ancora", () => {
  const t = (tipo: TipoTappa, ...verso: number[]): Isola["righe"][number][number] => ({ tipo, verso });
  /**
   * Tre isole scritte a mano, fatte come le dava `generaMappa` fino all'11/12/2026: tre righe
   * ognuna, righe da 2 o 3 tappe, collegamenti a bivi (da una tappa non si va a tutte quelle
   * dopo), un miniboss su ogni percorso, le sorprese solo davanti a duelli normali, e fra 8 e 10
   * duelli a run coi boss (2–3 sulla prima, 2 sulla seconda, 1–2 sulla terza, più i tre boss).
   * Scritte a mano e non generate perché il codice che le faceva non c'è più: chi ha una run a
   * metà ha isole così nel salvataggio, e deve poterla finire.
   */
  const ISOLE_DI_PRIMA: Isola[] = [
    { righe: [[t("duello", 0, 1), t("duello", 1, 2)], [t("miniboss", 0), t("miniboss", 0, 1), t("miniboss", 1)], [t("mercante"), t("duello")]] },
    { righe: [[t("mercante", 0), t("sorpresa", 0, 1), t("mercante", 1)], [t("duello", 0, 1), t("duello", 1)], [t("miniboss"), t("miniboss")]] },
    { righe: [[t("miniboss", 0), t("miniboss", 0, 1)], [t("mercante", 0, 1), t("sorpresa", 1, 2)], [t("mercante"), t("duello"), t("duello")]] },
  ];

  /**
   * Una run com'era nel salvataggio di prima: le isole qui sopra, la fila dei maestri di allora
   * (uno dei tre della prima isola davanti, gli altri cinque dietro come capitava) e nessuna
   * strada ricordata (`percorso` non c'era).
   */
  function runDiPrima(seme: number): Run {
    const r = run(seme);
    const davanti = r.ordini.miniboss[1];
    const dietro = MAESTRI.map((a) => a.id).filter((id) => id !== davanti).reverse();
    return { ...r, isole: structuredClone(ISOLE_DI_PRIMA), ordini: { ...r.ordini, miniboss: [davanti, ...dietro] } };
  }

  it("le isole di prima sono a bivi, con righe da 2 e da 3, e la run è valida anche passando dal salvataggio", () => {
    const r = runDiPrima(21);
    expect(r.isole.map((i) => i.righe.length)).toEqual([3, 3, 3]);
    expect(new Set(r.isole.flatMap((i) => i.righe.map((riga) => riga.length)))).toEqual(new Set([2, 3]));
    expect(r.isole.some(tutteRaggiungibili)).toBe(false);
    for (const isola of r.isole) expect(problemaIsola(isola)).toBeNull();
    const conti = r.isole.map(duelliDellIsola);
    expect([conti.reduce((n, c) => n + c.minimo, ISOLE), conti.reduce((n, c) => n + c.massimo, ISOLE)]).toEqual([8, 10]);
    expect(runValida(r)).toBe(true);
    // Dentro una partita, letta dal disco: resta lei, e resta valida.
    const p0 = { ...scegliMazzoIniziale(nuovaPartita(4), "favillo"), vittorie: { aurelio: 1 } };
    const p = salvaScalata(iniziaScalata(p0, "favillo"), r);
    const letta: unknown = JSON.parse(JSON.stringify(p));
    expect(partitaValida(letta)).toBe(true);
    expect(normalizzaPartita(letta as Partita).scalata).toStrictEqual(r);
  });

  it("si gioca fino in fondo per ogni strada: sempre la prima tappa, sempre l'ultima, a turno", () => {
    const scelte: Array<(tappe: number[], passo: number) => number> = [(v) => v[0], (v) => v.at(-1)!, (v, n) => v[n % v.length]];
    for (const [quale, scegli] of scelte.entries()) {
      let r = runDiPrima(31 + quale);
      let duelli = 0;
      const maestri: string[] = [];
      for (let passi = 0; passi < 120 && r.fase.f !== "fine"; passi++) {
        if (r.fase.f === "mappa") {
          const p = prossimeTappe(r);
          // Si va solo dove porta il bivio: le tappe offerte sono quelle collegate, non tutta la riga.
          if (r.dove.isola === p.isola && r.dove.riga >= 0 && p.riga < r.isole[p.isola].righe.length) {
            expect(p.tappe).toEqual(r.isole[p.isola].righe[r.dove.riga][r.dove.tappa].verso);
          }
          // Anche in una riga di prima ogni tappa di duello ha il suo sfidante, e sono diversi.
          const chi = p.tappe.map((k) => sfidanteDellaTappa(r, p.isola, p.riga, k)).filter((x) => x !== null);
          expect(new Set(chi.map((x) => x.id)).size, `strada ${quale}, isola ${p.isola}, riga ${p.riga}`).toBe(chi.length);
          const k = scegli(p.tappe, passi);
          const atteso = sfidanteDellaTappa(r, p.isola, p.riga, k);
          r = scegliTappa(r, k);
          if (r.fase.f === "duello") {
            duelli++;
            if (atteso) expect(r.fase.sfidante.id).toBe(atteso.id);
            if (r.fase.sfidante.ruolo === "miniboss") maestri.push(r.fase.sfidante.id);
          }
        } else r = r.fase.f === "duello" ? esitoImposto(r, 0) : passo(r);
        expect(runValida(r), `strada ${quale}, passo ${passi}, fase ${r.fase.f}`).toBe(true);
        expect(runValida(JSON.parse(JSON.stringify(r)))).toBe(true);
      }
      expect(fase(r, "fine").vinta).toBe(true);
      // Una run di prima fa i suoi 8–10 duelli, non i 10–13 di adesso: lo step in più è delle run nuove.
      expect(duelli).toBeGreaterThanOrEqual(8);
      expect(duelli).toBeLessThanOrEqual(10);
      // Tre maestri, uno per isola, mai lo stesso due volte.
      expect(maestri).toHaveLength(ISOLE);
      expect(new Set(maestri).size).toBe(ISOLE);
    }
  });

  it("una mappa della mattina del 12/12 (righe di tre duelli, senza allenamenti) resta valida e si finisce", () => {
    // Fra la Scalata a tre scelte e l'allenamento sono passate poche ore, ma una run cominciata
    // allora ha righe di tre duelli e soste con due duelli: si rifà com'era da una mappa di adesso.
    const comeAllora = (r: Run): Run => ({
      ...r,
      isole: r.isole.map((isola) => ({ righe: isola.righe.map((riga) => riga.map((x) => ({ ...x, tipo: x.tipo === "allenamento" ? "duello" : x.tipo }))) })),
    });
    for (let seme = 1; seme <= 12; seme++) {
      let r = comeAllora(run(seme));
      expect(r.isole.flatMap((i) => i.righe.flat()).some((x) => x.tipo === "allenamento")).toBe(false);
      expect(r.isole.some((i) => i.righe.some((riga) => riga.every((x) => x.tipo === "duello")))).toBe(true);
      for (const isola of r.isole) expect(problemaIsola(isola)).toBeNull();
      expect(runValida(JSON.parse(JSON.stringify(r)))).toBe(true);
      const fasi = new Set<string>();
      for (let passi = 0; passi < 200 && r.fase.f !== "fine"; passi++) {
        fasi.add(r.fase.f);
        expect(runValida(r), `seme ${seme}, fase ${r.fase.f}`).toBe(true);
        if (r.fase.f === "mappa") {
          const p = prossimeTappe(r);
          // In una mappa di allora dopo una sorpresa ci sono solo duelli: il prezzo non chiude niente.
          if (p.riga < r.isole[p.isola].righe.length) expect(p.tappe, `seme ${seme}`).toEqual([0, 1, 2]);
          expect(tappeChiuse(r)).toEqual([]);
          r = scegliTappa(r, p.tappe[(seme + passi) % p.tappe.length]);
        } else if (r.fase.f === "duello") r = esitoImposto(r, 0);
        else if (r.fase.f === "sorpresa") r = rispondiSorpresa(r, true);
        else r = passo(r);
      }
      expect(fase(r, "fine").vinta).toBe(true);
      expect(fasi.has("allenamento")).toBe(false);
      // I duelli di allora: fra 10 e 13, più quelli dei patti.
      expect(r.diario.length).toBeGreaterThanOrEqual(10);
    }
  });

  it("ripresa a metà di un'isola non ha la strada fatta: non se la inventa, e dall'isola dopo la ricorda", () => {
    // Fino al mercante o al duello dell'ultima riga della prima isola, poi si salva come allora.
    let r = runDiPrima(41);
    while (!(r.fase.f === "mappa" && r.dove.isola === 0 && r.dove.riga === 1)) r = r.fase.f === "duello" ? esitoImposto(r, 0) : passo(r);
    const { percorso: _strada, ...salvata } = r;
    r = structuredClone(salvata);
    expect(runValida(r)).toBe(true);
    r = scegliTappa(r, prossimeTappe(r).tappe[0]);
    expect(r.percorso).toBeUndefined();
    expect(runValida(r)).toBe(true);
    // Si arriva alla seconda isola: da lì la strada si ricorda, come in una run nuova.
    while (!(r.fase.f === "mappa" && prossimeTappe(r).isola === 1)) r = r.fase.f === "duello" ? esitoImposto(r, 0) : passo(r);
    expect(r.percorso).toBeUndefined();
    r = scegliTappa(r, 2);
    expect(r.percorso).toEqual([2]);
    expect(runValida(r)).toBe(true);
  });
});

describe("le rovine del ricontrollo del passo A: runValida guarda anche dentro offerte, sorprese e duello", () => {
  /**
   * Le rovine di `rovinata2.mts`, lo script del ricontrollo: run che passavano `runValida` e poi
   * lanciavano alla prima mossa, o davano una run che non si salvava più. Ognuna si scarta al
   * caricamento, e la stessa run senza la rovina resta valida (così il test non passa per un'altra
   * ragione). `rovina` riceve una copia della run in duello o alle offerte, già valida.
   */
  // Il seme 5 e non il 4: dal 12/12/2026 il primo duello della run del seme 4 finisce al secondo
  // turno, e a metà non resta niente da rovinare.
  const p0 = { ...scegliMazzoIniziale(nuovaPartita(5), "favillo"), vittorie: { selene: 1 } };
  const inDuello = finoA(iniziaScalata(p0, "favillo").scalata!, "duello");
  const alleOfferte = esitoImposto(inDuello, 0);
  /** A metà del duello: quattro azioni, così l'attiva e la panchina ci sono. */
  const aMeta = aggiornaDuello(inDuello, giocaDuello(fase(inDuello, "duello").stato, fase(inDuello, "duello").sfidante, 2, 4));
  const fuori = ID_AIUTI.filter((id) => !inDuello.mazzo.includes(id) && potenziabile(id));
  const dentro = inDuello.mazzo.find((id) => !eBase(id))!;

  function siScarta(r: Run, nome: string): void {
    expect(runValida(r), nome).toBe(false);
    const letta = normalizzaPartita(JSON.parse(JSON.stringify({ ...p0, scalata: r })) as Partita);
    expect(letta.scalata, nome).toBeNull();
  }
  /** La run `base` con la fase `f` al posto della sua: la fase rovinata, il resto com'era. */
  const conFase = (base: Run, f: unknown): Run => ({ ...structuredClone(base), fase: f as Fase });
  /** Il duello a metà con lo stato cambiato da `cambia`. */
  function duelloRovinato(cambia: (s: StatoDuello) => void): Run {
    const r = structuredClone(aMeta);
    cambia(fase(r, "duello").stato);
    return r;
  }

  it("le run di partenza sono valide, e nel duello a metà l'attiva c'è", () => {
    for (const r of [inDuello, alleOfferte, aMeta]) expect(runValida(r)).toBe(true);
    expect(fase(aMeta, "duello").stato.giocatori[0].attiva).not.toBeNull();
  });

  it("offerte col potenziamento di una carta fuori dal mazzo", () => {
    siScarta(conFase(alleOfferte, { f: "offerte", offerte: [{ o: "potenziamento", carta: fuori[0] }] }), fuori[0]);
  });

  it("offerte con una carta che è già nel mazzo", () => {
    siScarta(conFase(alleOfferte, { f: "offerte", offerte: [{ o: "carta", carta: dentro }] }), dentro);
  });

  it("offerte con un ninnolo che hai già", () => {
    siScarta(conFase({ ...alleOfferte, ninnoli: ["alba"] }, { f: "offerte", offerte: [{ o: "ninnolo", ninnolo: "alba" }] }), "alba");
  });

  it("un banco col potenziamento di una carta fuori dal mazzo", () => {
    const merce = { offerta: { o: "potenziamento", carta: fuori[0] }, prezzo: PREZZI_MERCANTE.potenziamento };
    siScarta(conFase(inDuello, { f: "mercante", banco: [merce] }), fuori[0]);
  });

  it("un banco con una carta che è già nel mazzo", () => {
    const merce = { offerta: { o: "carta", carta: dentro }, prezzo: PREZZI_MERCANTE.carta.comune };
    siScarta(conFase(inDuello, { f: "mercante", banco: [merce] }), dentro);
  });

  it("un patto per un ninnolo che hai già", () => {
    siScarta(conFase({ ...inDuello, ninnoli: ["alba"] }, { f: "sorpresa", sorpresa: { s: "patto", ninnolo: "alba" } }), "patto");
  });

  it("un baratto per un ninnolo che hai già", () => {
    siScarta(conFase({ ...inDuello, ninnoli: ["alba", "corteccia"] }, { f: "sorpresa", sorpresa: { s: "baratto", lasci: "alba", prendi: "corteccia" } }), "baratto");
  });

  it("un duello con in mano una carta che non esiste", () => {
    siScarta(duelloRovinato((s) => void s.giocatori[0].mano.push("nessuna")), "mano");
  });

  it("un duello con nel mazzo «toString», che sta nel prototipo di CARTE", () => {
    siScarta(duelloRovinato((s) => void s.giocatori[1].mazzo.push("toString")), "mazzo");
  });

  it("un duello con un oggetto vuoto al posto dell'attiva", () => {
    siScarta(duelloRovinato((s) => void ((s.giocatori[0] as { attiva: unknown }).attiva = {})), "attiva");
  });

  it("un duello con l'attiva in una forma che non esiste", () => {
    siScarta(duelloRovinato((s) => void (s.giocatori[0].attiva!.carta = "nessuna")), "forma");
  });

  it("un duello con la panchina che non è un elenco di creature", () => {
    siScarta(duelloRovinato((s) => void ((s.giocatori[0] as { panchina: unknown }).panchina = [null])), "panchina nulla");
    siScarta(duelloRovinato((s) => void ((s.giocatori[1] as { panchina: unknown }).panchina = [{ carta: "favillo" }])), "panchina a metà");
  });
});

describe("i giocatori automatici delle misure (passo B)", () => {
  // Le misure del §9 (`scripts/misure-scalata.ts`) giocano migliaia di run con questi giocatori; qui
  // solo poche, per sapere che arrivano in fondo e che a ogni passo la run resta valida: mappa,
  // offerte, banco, sorprese e duello. Le quote non si guardano: con sei run non vogliono dire niente.
  it("sei run, tre per giocatore, arrivano in fondo e restano valide a ogni passo, anche a metà duello", () => {
    const basi = basiDellAlbum(ALBUM_INIZIALE);
    let passi = 0;
    let aMeta = 0;
    for (const [k, g] of [SEMPLICE, SEMPLICE, SEMPLICE, BRAVO, BRAVO, BRAVO].entries()) {
      const r = giocaRun(g, ALBUM_INIZIALE, basi[(k * 5) % basi.length], 11 + k * 7919, {
        passo(r) {
          passi++;
          expect(runValida(r), `${g.nome}, run ${k}, fase ${r.fase.f}`).toBe(true);
          expect(problemiMazzo(r.mazzo)).toEqual([]);
        },
        // `passo` vede il duello solo all'inizio, perché `giocaRun` lo gioca in un colpo solo
        // (revisione del passo B, B4). Qui lo si rigioca dall'inizio fino a metà: il duello è
        // deterministico, quindi lo stato è quello che il giocatore ha attraversato. Un passo di
        // `giocaDuello` è un turno intero o una promozione, quindi metà dei turni è metà duello o
        // poco prima. La run con quello stato, salvata come dopo ogni azione, deve restare valida
        // anche passando da JSON.
        duello(r, s) {
          const { stato, sfidante } = fase(r, "duello");
          const meta = giocaDuello(stato, sfidante, 2, Math.max(1, Math.floor(s.turno / 2)));
          if (meta.fase === "fine") return;
          aMeta++;
          const salvata = aggiornaDuello(r, meta);
          expect(runValida(salvata), `${g.nome}, run ${k}, a metà duello con ${sfidante.id}`).toBe(true);
          expect(runValida(JSON.parse(JSON.stringify(salvata)))).toBe(true);
        },
      });
      expect(fase(r, "fine").f).toBe("fine");
      expect(r.diario.length).toBeGreaterThan(0);
    }
    expect(passi).toBeGreaterThan(30);
    expect(aMeta).toBeGreaterThan(20);
  });
});
