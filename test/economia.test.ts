import { describe, expect, it } from "vitest";
import { aspettiDi, chiaveAspetto, chiaveDiOggi, haAspetti, idAssetAspetto, leggiChiave, nomeAspetto, nomeCompleto } from "../src/carte/aspetti.ts";
import { ID_AIUTI, ID_CREATURE_CARTE } from "../src/carte/carte.ts";
import { GARANZIA_CROMATICO, GUADAGNI, PREZZI, PROBABILITA, inVendita, tiraAspetti } from "../src/avventura/economia.ts";
import {
  apriBustaPartita,
  aspettiPosseduti,
  aspettoMostrato,
  compraBusta,
  dai,
  esitoDuello,
  normalizzaPartita,
  nuovaPartita,
  partitaValida,
  prendiBusteDaAprire,
  scegliAspetto,
  scegliMazzoIniziale,
  type Partita,
} from "../src/avventura/partita.ts";
import { MAZZI_INIZIALI } from "../src/carte/mazzi.ts";

function conMazzo(seme = 7): Partita {
  return scegliMazzoIniziale(nuovaPartita(seme), MAZZI_INIZIALI[0].id);
}

describe("la cromatica delle creature", () => {
  it("ogni creatura ne ha una, gli aiuti nessuna", () => {
    for (const id of ID_CREATURE_CARTE) expect(aspettiDi(id), id).toEqual([{ carta: id, cromatico: true }]);
    for (const id of ID_AIUTI) {
      expect(haAspetti(id), id).toBe(false);
      expect(aspettiDi(id), id).toEqual([]);
    }
  });

  it("la chiave va e torna, e una chiave sbagliata non diventa un aspetto", () => {
    for (const id of ID_CREATURE_CARTE) for (const a of aspettiDi(id)) expect(leggiChiave(chiaveAspetto(a))).toEqual(a);
    expect(chiaveAspetto({ carta: "favillo", cromatico: true })).toBe("favillo/base/cromatico");
    expect(chiaveAspetto({ carta: "favillo", cromatico: false })).toBe("favillo/base");
    for (const k of ["favillo", "favillo/notturno", "favillo/notturno/cromatico", "favillo/base/lucido", "nessuno/base", "bussola/base/cromatico", "favillo/base/cromatico/x"]) {
      expect(leggiChiave(k), k).toBeNull();
    }
  });

  it("le chiavi dei temi di prima: il tema cromatico diventa la cromatica, il tema e basta sparisce", () => {
    expect(chiaveDiOggi("favillo/base/cromatico")).toBe("favillo/base/cromatico");
    expect(chiaveDiOggi("favillo/notturno/cromatico")).toBe("favillo/base/cromatico");
    expect(chiaveDiOggi("favillo/carnevale/cromatico")).toBe("favillo/base/cromatico");
    expect(chiaveDiOggi("favillo/notturno")).toBeNull();
    expect(chiaveDiOggi("bussola/notturno/cromatico")).toBeNull();
    expect(chiaveDiOggi("nessuno/notturno/cromatico")).toBeNull();
    expect(chiaveDiOggi("favillo/notturno/cromatico/x")).toBeNull();
  });

  it("nomi e file", () => {
    expect(nomeAspetto({ carta: "favillo", cromatico: true })).toBe("Cromatica");
    expect(nomeAspetto({ carta: "favillo", cromatico: false })).toBe("Normale");
    // Nei test il nome della carta è il suo id (asset/nomi.txt non si legge).
    expect(nomeCompleto({ carta: "favillo", cromatico: true })).toBe("favillo · Cromatica");
    expect(idAssetAspetto({ carta: "favillo", cromatico: true })).toBe("carte/favillo-cromatico");
    expect(idAssetAspetto({ carta: "favillo", cromatico: false })).toBe("carte/favillo");
  });
});

describe("la cromatica nelle buste", () => {
  it("esce con la probabilità dichiarata (misurata su 200.000 creature)", () => {
    const s = { seme: 12345 };
    const carte = Array.from({ length: 200_000 }, (_, i) => ID_CREATURE_CARTE[i % ID_CREATURE_CARTE.length]);
    const usciti = tiraAspetti(s, carte, false);
    expect(usciti.every((a, i) => a === null || (a.cromatico && a.carta === carte[i]))).toBe(true);
    const cro = usciti.filter((a) => a?.cromatico).length / carte.length;
    expect(cro).toBeGreaterThan(PROBABILITA.cromatico * 0.75);
    expect(cro).toBeLessThan(PROBABILITA.cromatico * 1.25);
  });

  it("gli aiuti non hanno la cromatica, nemmeno con la garanzia", () => {
    const s = { seme: 1 };
    expect(tiraAspetti(s, Array(500).fill("bussola"), false).every((a) => a === null)).toBe(true);
    expect(tiraAspetti(s, ["bussola", "rete"], true)).toEqual([null, null]);
  });

  it("la garanzia cade sull'ultima creatura della busta", () => {
    const fuori = tiraAspetti({ seme: 3 }, ["favillo", "bussola", "ondina", "rete"], true);
    expect(fuori.filter(Boolean).length).toBeGreaterThanOrEqual(1);
    if (fuori.filter(Boolean).length === 1) expect(fuori[2]).toEqual({ carta: "ondina", cromatico: true });
  });

  it(`la garanzia: dopo ${GARANZIA_CROMATICO - 1} buste senza cromatiche la prossima ne ha una`, () => {
    let p = conMazzo();
    p = { ...p, contatori: { ...p.contatori, busteSenzaCromatico: GARANZIA_CROMATICO - 1 } };
    const r = apriBustaPartita(p, "sorgente");
    expect(r.aspetti.some((a) => a?.cromatico)).toBe(true);
    expect(r.partita.contatori.busteSenzaCromatico).toBe(0);
    const dopo = apriBustaPartita(r.partita, "sorgente");
    expect(dopo.partita.contatori.busteSenzaCromatico).toBe(dopo.aspetti.some((a) => a?.cromatico) ? 0 : 1);
  });

  it("una cromatica trovata entra nella collezione e si mostra, se la creatura si mostrava normale", () => {
    let p = conMazzo(99);
    let trovato = null;
    for (let i = 0; i < 400 && !trovato; i++) {
      const r = apriBustaPartita(p, "sorgente");
      p = r.partita;
      trovato = r.aspetti.find(Boolean) ?? null;
    }
    expect(trovato).not.toBeNull();
    const k = chiaveAspetto(trovato!);
    expect(p.aspetti[k]).toBeGreaterThan(0);
    expect(aspettoMostrato(p, trovato!.carta)).toEqual(trovato);
    expect(aspettiPosseduti(p, trovato!.carta)).toContainEqual(trovato);
    // Tornare alla carta normale, e niente cromatiche che non hai.
    const base = scegliAspetto(p, { carta: trovato!.carta, cromatico: false });
    expect(aspettoMostrato(base, trovato!.carta)).toEqual({ carta: trovato!.carta, cromatico: false });
    const altra = ID_CREATURE_CARTE.find((id) => !p.aspetti[chiaveAspetto({ carta: id, cromatico: true })])!;
    expect(() => scegliAspetto(p, { carta: altra, cromatico: true })).toThrow();
  });
});

describe("le Conchiglie", () => {
  it("si guadagnano nei duelli: di più la prima volta e coi maestri, qualcosa anche perdendo", () => {
    const p = conMazzo();
    expect(esitoDuello(p, "rocco", "vinto").conchiglie).toBe(GUADAGNI.primaVittoria);
    const dopo = esitoDuello(p, "rocco", "vinto").partita;
    expect(dopo.conchiglie).toBe(GUADAGNI.primaVittoria);
    expect(esitoDuello(dopo, "rocco", "vinto").conchiglie).toBe(GUADAGNI.rivincita);
    expect(esitoDuello(p, "rocco", "perso").conchiglie).toBe(GUADAGNI.sconfitta);
    expect(esitoDuello(p, "rocco", "pareggio").conchiglie).toBe(GUADAGNI.pareggio);
    expect(esitoDuello(p, "brunilde", "vinto").conchiglie).toBe(GUADAGNI.primaVittoriaMaestro);
    expect(esitoDuello(dopo, "rocco", "vinto").partita.contatori.conchiglieGuadagnate).toBe(GUADAGNI.primaVittoria + GUADAGNI.rivincita);
  });

  it("si spendono in buste: servono abbastanza Conchiglie e la busta in vendita", () => {
    const p = conMazzo();
    expect(compraBusta(p, "sorgente")).toEqual({ errore: expect.stringMatching(/Ti servono 100 Conchiglie/) });
    const ricco = dai(p, { conchiglie: 1000 });
    expect(compraBusta(ricco, "abisso")).toEqual({ errore: expect.stringMatching(/primo sigillo/) });
    expect(compraBusta(ricco, "corona")).toEqual({ errore: expect.stringMatching(/Faro/) });
    const r = compraBusta(ricco, "sorgente");
    expect("partita" in r && r.partita.conchiglie).toBe(1000 - PREZZI.sorgente);
    expect("partita" in r && r.partita.contatori.busteComprate).toBe(1);
    expect(inVendita(nuovaPartita(1), "sorgente").si).toBe(false);
  });

  it("i premi: le buste vanno fra quelle da aprire e si prendono tutte insieme", () => {
    let p = dai(conMazzo(), { conchiglie: 30, buste: ["sorgente", "abisso"] });
    expect(p.conchiglie).toBe(30);
    expect(p.busteDaAprire).toEqual(["sorgente", "abisso"]);
    const r = prendiBusteDaAprire(p);
    expect(r.buste).toEqual(["sorgente", "abisso"]);
    expect(r.partita.busteDaAprire).toEqual([]);
  });
});

describe("i salvataggi di prima", () => {
  it("si completano senza perdere niente", () => {
    const nuova = conMazzo();
    const vecchia = structuredClone(nuova) as Partial<Partita>;
    for (const k of ["conchiglie", "aspetti", "aspettoScelto", "busteDaAprire", "obiettiviRiscossi", "sfide", "regione", "contatori"] as const) delete vecchia[k];
    expect(partitaValida(vecchia)).toBe(true);
    const p = normalizzaPartita(vecchia as Partita);
    expect(p.conchiglie).toBe(0);
    expect(p.contatori).toEqual(nuova.contatori);
    expect(p.collezione).toEqual(nuova.collezione);
    expect(p.mazzi).toEqual(nuova.mazzi);
    expect(p.regione).toBeNull();
    // E una partita già completa resta com'è.
    expect(normalizzaPartita(nuova)).toEqual(nuova);
  });

  it("le cromatiche dei temi si tengono, i temi senza cromatica spariscono, le scelte restano solo se valgono", () => {
    const p = conMazzo();
    const vecchia = {
      ...p,
      aspetti: { "favillo/notturno/cromatico": 1, "favillo/base/cromatico": 2, "favillo/notturno": 3, "ondina/cristallo": 1, "tizzone/antico/cromatico": 1, "bussola/base/cromatico": 1 },
      aspettoScelto: { favillo: "favillo/notturno/cromatico", ondina: "ondina/cristallo", tizzone: "tizzone/base" },
    };
    const q = normalizzaPartita(vecchia);
    expect(q.aspetti).toEqual({ "favillo/base/cromatico": 3, "tizzone/base/cromatico": 1 });
    expect(q.aspettoScelto).toEqual({ favillo: "favillo/base/cromatico" });
    expect(aspettoMostrato(q, "favillo")).toEqual({ carta: "favillo", cromatico: true });
    expect(aspettoMostrato(q, "ondina")).toEqual({ carta: "ondina", cromatico: false });
  });
});
