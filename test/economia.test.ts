import { describe, expect, it } from "vitest";
import {
  TEMI_PREDEFINITI,
  aspettiDi,
  chiaveAspetto,
  idAssetAspetto,
  leggiChiave,
  nomeAspetto,
  temi,
  temiPossibili,
} from "../src/carte/aspetti.ts";
import { ID_CREATURE_CARTE } from "../src/carte/carte.ts";
import { leggiTemi, modelloTemi } from "../src/asset/temi.ts";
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
  segnaTrovato,
  type Partita,
} from "../src/avventura/partita.ts";
import { MAZZI_INIZIALI } from "../src/carte/mazzi.ts";

function conMazzo(seme = 7): Partita {
  return scegliMazzoIniziale(nuovaPartita("Prova", seme), MAZZI_INIZIALI[0].id);
}

describe("gli aspetti delle creature", () => {
  it("nei test valgono i tre temi predefiniti, e ogni creatura ha 1 + 2 aspetti speciali per tema", () => {
    expect(temi().map((t) => t.id)).toEqual(TEMI_PREDEFINITI.map((t) => t.id));
    for (const id of ID_CREATURE_CARTE) expect(aspettiDi(id), id).toHaveLength(1 + 2 * temi().length);
    expect(aspettiDi("energia-brace")).toEqual([]);
  });

  it("la chiave va e torna per ogni aspetto, e una chiave sbagliata non diventa un aspetto", () => {
    for (const id of ID_CREATURE_CARTE) for (const a of aspettiDi(id)) expect(leggiChiave(chiaveAspetto(a))).toEqual(a);
    expect(chiaveAspetto({ carta: "favillo", tema: "notturno", cromatico: true })).toBe("favillo/notturno/cromatico");
    for (const k of ["favillo", "favillo/carnevale", "favillo/notturno/lucido", "nessuno/base", "energia-brace/base/cromatico", "favillo/base/cromatico/x"]) {
      expect(leggiChiave(k), k).toBeNull();
    }
  });

  it("nomi e file degli aspetti", () => {
    expect(nomeAspetto({ carta: "favillo", tema: "notturno", cromatico: true })).toBe("Notturno cromatico");
    expect(nomeAspetto({ carta: "favillo", tema: null, cromatico: true })).toBe("Cromatico");
    expect(idAssetAspetto({ carta: "favillo", tema: "cristallo", cromatico: false })).toBe("aspetti/favillo-cristallo");
    expect(idAssetAspetto({ carta: "favillo", tema: null, cromatico: true })).toBe("aspetti/favillo-cromatico");
    expect(idAssetAspetto({ carta: "favillo", tema: null, cromatico: false })).toBe("creature/favillo");
  });
});

describe("il file dei temi (asset/aspetti.txt)", () => {
  it("legge temi per tutti e aspetti di una creatura sola, e salta le righe sbagliate", () => {
    const testo = [
      "﻿# commento",
      "notturno = Notturno",
      "favillo/carnevale = Carnevale",
      "tizzone/carnevale = Carnevale",
      "Notte Fonda = X",
      "base = Base",
      "favilo/estate = Estate",
      "senza uguale",
      "notturno = Doppio",
      "cristallo = <b>",
    ].join("\r\n");
    const { temi: t, problemi } = leggiTemi(testo, ID_CREATURE_CARTE);
    expect(t).toEqual([
      { id: "notturno", nome: "Notturno" },
      { id: "carnevale", nome: "Carnevale", solo: ["favillo", "tizzone"] },
    ]);
    expect(problemi.map((p) => p.riga)).toEqual([5, 6, 7, 8, 9, 10]);
    expect(problemi[2].perche).toMatch(/forse «favillo»/);
  });

  it("il modello creato la prima volta si rilegge uguale", () => {
    const { temi: t, problemi } = leggiTemi(modelloTemi(TEMI_PREDEFINITI), ID_CREATURE_CARTE);
    expect(problemi).toEqual([]);
    expect(t).toEqual(TEMI_PREDEFINITI);
  });
});

describe("gli aspetti nelle buste", () => {
  it("escono con le probabilità dichiarate (misurate su 60.000 creature)", () => {
    const s = { seme: 12345 };
    const carte = Array.from({ length: 60_000 }, (_, i) => ID_CREATURE_CARTE[i % ID_CREATURE_CARTE.length]);
    const usciti = tiraAspetti(s, carte, false);
    const alt = usciti.filter((a) => a?.tema).length / carte.length;
    const cro = usciti.filter((a) => a?.cromatico).length / carte.length;
    expect(alt).toBeGreaterThan(PROBABILITA.alternativo * 0.85);
    expect(alt).toBeLessThan(PROBABILITA.alternativo * 1.15);
    expect(cro).toBeGreaterThan(PROBABILITA.cromatico * 0.6);
    expect(cro).toBeLessThan(PROBABILITA.cromatico * 1.4);
    // Ogni tema esce, e solo temi della creatura.
    const visti = new Set(usciti.map((a) => a?.tema).filter(Boolean));
    expect([...visti].sort()).toEqual(temiPossibili("favillo").sort());
  });

  it("aiuti ed energie non hanno aspetti", () => {
    const s = { seme: 1 };
    expect(tiraAspetti(s, Array(500).fill("energia-brace"), false).every((a) => a === null)).toBe(true);
  });

  it(`la garanzia: dopo ${GARANZIA_CROMATICO - 1} buste senza cromatico la prossima ne ha uno`, () => {
    let p = conMazzo();
    p = { ...p, contatori: { ...p.contatori, busteSenzaCromatico: GARANZIA_CROMATICO - 1 } };
    const r = apriBustaPartita(p, "sorgente");
    expect(r.aspetti.some((a) => a?.cromatico)).toBe(true);
    expect(r.partita.contatori.busteSenzaCromatico).toBe(0);
    const dopo = apriBustaPartita(r.partita, "sorgente");
    expect(dopo.partita.contatori.busteSenzaCromatico).toBe(dopo.aspetti.some((a) => a?.cromatico) ? 0 : 1);
  });

  it("un aspetto trovato entra nella collezione e si mostra, se la creatura si mostrava normale", () => {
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
    // Tornare all'aspetto di base, e niente aspetti che non hai.
    const base = scegliAspetto(p, { carta: trovato!.carta, tema: null, cromatico: false });
    expect(aspettoMostrato(base, trovato!.carta)).toEqual({ carta: trovato!.carta, tema: null, cromatico: false });
    expect(() => scegliAspetto(p, { carta: "favillo", tema: "antico", cromatico: true })).toThrow();
  });
});

describe("le Conchiglie", () => {
  it("si guadagnano nei duelli: di più la prima volta e coi maestri, qualcosa anche perdendo", () => {
    const p = conMazzo();
    expect(esitoDuello(p, "teo", "vinto").conchiglie).toBe(GUADAGNI.primaVittoria);
    const dopo = esitoDuello(p, "teo", "vinto").partita;
    expect(dopo.conchiglie).toBe(GUADAGNI.primaVittoria);
    expect(esitoDuello(dopo, "teo", "vinto").conchiglie).toBe(GUADAGNI.rivincita);
    expect(esitoDuello(p, "teo", "perso").conchiglie).toBe(GUADAGNI.sconfitta);
    expect(esitoDuello(p, "teo", "pareggio").conchiglie).toBe(GUADAGNI.pareggio);
    expect(esitoDuello(p, "brunilde", "vinto").conchiglie).toBe(GUADAGNI.primaVittoriaMaestro);
    expect(esitoDuello(dopo, "teo", "vinto").partita.contatori.conchiglieGuadagnate).toBe(GUADAGNI.primaVittoria + GUADAGNI.rivincita);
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
    expect(inVendita(nuovaPartita("X", 1), "sorgente").si).toBe(false);
  });

  it("i premi: le buste vanno fra quelle da aprire e si prendono tutte insieme", () => {
    let p = dai(conMazzo(), { conchiglie: 30, buste: ["sorgente", "abisso"] });
    expect(p.conchiglie).toBe(30);
    expect(p.busteDaAprire).toEqual(["sorgente", "abisso"]);
    const r = prendiBusteDaAprire(p);
    expect(r.buste).toEqual(["sorgente", "abisso"]);
    expect(r.partita.busteDaAprire).toEqual([]);
    p = segnaTrovato(r.partita, "fucina-1");
    expect(p.trovati["fucina-1"]).toBe(true);
    expect(segnaTrovato(p, "fucina-1")).toBe(p);
  });
});

describe("i salvataggi di prima", () => {
  it("si completano senza perdere niente", () => {
    const nuova = conMazzo();
    const vecchia = structuredClone(nuova) as Partial<Partita>;
    for (const k of ["conchiglie", "aspetti", "aspettoScelto", "busteDaAprire", "obiettiviRiscossi", "sfide", "trovati", "contatori"] as const) delete vecchia[k];
    expect(partitaValida(vecchia)).toBe(true);
    const p = normalizzaPartita(vecchia as Partita);
    expect(p.conchiglie).toBe(0);
    expect(p.contatori).toEqual(nuova.contatori);
    expect(p.collezione).toEqual(nuova.collezione);
    expect(p.mazzi).toEqual(nuova.mazzi);
    // E una partita già completa resta com'è.
    expect(normalizzaPartita(nuova)).toEqual(nuova);
  });
});
