import { describe, expect, it, vi } from "vitest";
import { aspettiDi, chiaveAspetto, chiaveDiOggi, haAspetti, idAssetAspetto, leggiChiave, nomeAspetto, nomeCompleto } from "../src/carte/aspetti.ts";
import { BUSTE, CARTE_PER_BUSTA, apriBusta, type SerieBusta } from "../src/carte/buste.ts";
import { CARTE, ID_AIUTI, ID_CARTE, ID_CREATURE_CARTE, carta } from "../src/carte/carte.ts";
import { GARANZIA_CROMATICO, GUADAGNI, PREZZI, PROBABILITA, VALORE_DOPPIONE, inVendita, tiraAspetti } from "../src/avventura/economia.ts";
import { testoRiepilogo } from "../src/schermi/collezione-calcoli.ts";
import {
  apriBustaPartita,
  aspettiPosseduti,
  completezza,
  aspettoMostrato,
  compraBusta,
  dai,
  esitoDuello,
  leggiSalvataggio,
  normalizzaPartita,
  nuovaPartita,
  partitaValida,
  prendiBusteDaAprire,
  RARITA_DI_PRIMA,
  scegliAspetto,
  scegliMazzoIniziale,
  valoreDoppioni,
  type Contatori,
  type Partita,
} from "../src/avventura/partita.ts";
import { OBIETTIVI, daRiscuotere, obiettivo, statoObiettivo } from "../src/avventura/obiettivi.ts";
import { MAZZI_INIZIALI } from "../src/carte/mazzi.ts";
import { FORME, ID_DI_PRIMA } from "../src/carte/forme.ts";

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
    // Con questo seme nessuna esce da sola: la sola cromatica è quella della garanzia, sull'ultima creatura.
    expect(tiraAspetti({ seme: 3 }, ["favillo", "bussola", "ondina", "rete"], true)).toEqual([null, null, { carta: "ondina", cromatico: true }, null]);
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

  it("la garanzia tiene anche quando la busta Abisso esce senza creature", () => {
    // Un seme con cui la busta Abisso è fatta di soli aiuti: dal 06/12/2026 le creature sono solo fra
    // le comuni (6 basi e 3 aiuti), quindi succede quando le tre comuni sono i tre aiuti, 1 volta su 84.
    const creatura = (id: string) => CARTE[id].genere === "creatura";
    let seme = 1;
    while (apriBusta({ seme }, "abisso").some(creatura)) seme++;
    let conCreature = seme + 1;
    while (!apriBusta({ seme: conCreature }, "abisso").some(creatura)) conCreature++;
    // Senza garanzia nulla cambia; con la garanzia l'ultima COMUNE diventa una creatura (le basi sono
    // tutte comuni dal 06/12/2026) e le altre restano: la rara resta rara.
    const senza = apriBusta({ seme }, "abisso");
    const con = apriBusta({ seme }, "abisso", true);
    const k = BUSTE.abisso.schema.comuni - 1;
    expect(con.filter((_, i) => i !== k)).toEqual(senza.filter((_, i) => i !== k));
    expect(creatura(con[k])).toBe(true);
    expect(BUSTE.abisso.comuni).toContain(con[k]);
    expect(apriBusta({ seme: conCreature }, "abisso", true)).toEqual(apriBusta({ seme: conCreature }, "abisso"));
    // E nella partita: la promessa della Bottega («la prossima ne ha una») si mantiene.
    const p = { ...conMazzo(), seme, contatori: { ...conMazzo().contatori, busteSenzaCromatico: GARANZIA_CROMATICO - 1 } };
    const r = apriBustaPartita(p, "abisso");
    expect(r.aspetti.some((a) => a?.cromatico)).toBe(true);
    expect(r.partita.contatori.busteSenzaCromatico).toBe(0);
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

/** Una partita che ha già tutte le carte: ogni carta normale di una busta è un doppione. */
function conTutto(seme = 7): Partita {
  const p = conMazzo(seme);
  return { ...p, collezione: Object.fromEntries(ID_CARTE.map((id) => [id, 1])) };
}

describe("le buste da cinque e i doppioni", () => {
  it("cinque carte: Sorgente e Abisso 3 comuni, 1 non comune, 1 rara; Corona 2, 1 e 2", () => {
    const attese: Record<SerieBusta, [number, number, number]> = { sorgente: [3, 1, 1], abisso: [3, 1, 1], corona: [2, 1, 2] };
    const s = { seme: 21 };
    for (const serie of Object.keys(attese) as SerieBusta[]) {
      expect(BUSTE[serie].schema.comuni + BUSTE[serie].schema.noncomuni + BUSTE[serie].schema.rare, serie).toBe(CARTE_PER_BUSTA);
      for (let i = 0; i < 40; i++) {
        const carte = apriBusta(s, serie);
        const conta = (r: string) => carte.filter((id) => CARTE[id].rarita === r).length;
        expect([conta("comune"), conta("noncomune"), conta("rara")], serie).toEqual(attese[serie]);
        expect(carte.some((id) => CARTE[id].genere !== "creatura" && CARTE[id].genere !== "aiuto"), serie).toBe(false);
      }
    }
  });

  it("una carta che hai già diventa Monetine secondo la rarità, e la collezione resta a una copia", () => {
    const p = conTutto();
    const r = apriBustaPartita(p, "sorgente");
    let atteso = 0;
    r.carte.forEach((id, i) => {
      const valore = r.aspetti[i] ? 0 : VALORE_DOPPIONE[CARTE[id].rarita];
      expect(r.doppioni[i], id).toBe(valore);
      atteso += valore;
    });
    expect(atteso).toBeGreaterThan(0);
    expect(r.partita.conchiglie).toBe(p.conchiglie + atteso);
    expect(r.partita.contatori.conchiglieGuadagnate).toBe(p.contatori.conchiglieGuadagnate + atteso);
    expect(r.partita.collezione).toEqual(p.collezione);
    expect(VALORE_DOPPIONE).toEqual({ comune: 5, noncomune: 10, rara: 25 });
  });

  it("una carta nuova entra nella collezione e non vale Monetine", () => {
    const p = { ...conMazzo(), collezione: {} };
    const r = apriBustaPartita(p, "sorgente");
    r.carte.forEach((id, i) => {
      expect(r.doppioni[i], id).toBe(r.carte.indexOf(id) === i ? 0 : VALORE_DOPPIONE[CARTE[id].rarita]);
      expect(r.partita.collezione[id], id).toBe(1);
    });
  });

  it("una cromatica si tiene sempre, anche di una creatura che hai già", () => {
    const p = conTutto();
    const garantita = { ...p, contatori: { ...p.contatori, busteSenzaCromatico: GARANZIA_CROMATICO - 1 } };
    const r = apriBustaPartita(garantita, "sorgente");
    const i = r.aspetti.findIndex(Boolean);
    expect(i).toBeGreaterThanOrEqual(0);
    expect(r.doppioni[i]).toBe(0);
    expect(r.partita.aspetti[chiaveAspetto(r.aspetti[i]!)]).toBe(1);
    expect(r.partita.collezione[r.carte[i]]).toBe(1);
  });

  it("il riepilogo dice le nuove, i doppioni con le loro Monetine e le cromatiche", () => {
    expect(testoRiepilogo({ nuove: [true, true, false, false, false], aspetti: [null, null, null, null, null], doppioni: [0, 0, 5, 5, 10] })).toBe(
      "<b>2 nuove</b> per la collezione · 3 doppioni: <b>+20 Monetine</b>.",
    );
    expect(testoRiepilogo({ nuove: [false, false, false, false, false], aspetti: [null, null, null, null, { carta: "favillo", cromatico: true }], doppioni: [25, 0, 0, 0, 0] })).toBe(
      "Nessuna carta nuova · un doppione: <b>+25 Monetine</b> · <b>✦ una cromatica</b>.",
    );
    expect(testoRiepilogo({ nuove: [true, false], aspetti: [null, null], doppioni: [0, 0] })).toBe("<b>1 nuova</b> per la collezione.");
  });
});

describe("le Monetine", () => {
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

  it("chi si arrende perde come gli altri, ma senza le Monetine della sconfitta", () => {
    const p = conMazzo();
    expect(GUADAGNI.sconfitta).toBeGreaterThan(0);
    const resa = esitoDuello(p, "rocco", "perso", undefined, true);
    expect(resa.conchiglie).toBe(0);
    expect(resa.partita.conchiglie).toBe(p.conchiglie);
    expect(resa.partita.contatori.conchiglieGuadagnate).toBe(p.contatori.conchiglieGuadagnate);
    expect(resa.partita.sconfitte).toEqual(esitoDuello(p, "rocco", "perso").partita.sconfitte);
  });

  it("si spendono in buste: servono abbastanza Monetine e la busta in vendita", () => {
    const p = conMazzo();
    expect(compraBusta(p, "sorgente")).toEqual({ errore: expect.stringMatching(/Ti servono 100 Monetine/) });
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

  it("di prima delle vie: i contatori nuovi partono da zero, quelli vecchi restano", () => {
    const nuova = conMazzo();
    const vecchia = structuredClone(nuova) as Partita;
    const contatori = { ...vecchia.contatori, sfideVinte: 4 } as Partial<Partita["contatori"]>;
    delete contatori.evoluzioni;
    delete contatori.fasi2;
    delete contatori.vittorieTreVie;
    const p = normalizzaPartita({ ...vecchia, contatori } as Partita);
    expect(p.contatori).toEqual({ ...nuova.contatori, sfideVinte: 4 });
    expect(p.contatori.evoluzioni).toEqual({ aggro: 0, control: 0, utility: 0 });
    // Un conto a metà (o rovinato) si completa via per via, senza perdere quello che c'è.
    const mezza = normalizzaPartita({ ...vecchia, contatori: { ...vecchia.contatori, evoluzioni: { aggro: 2, control: "tante" } } } as unknown as Partita);
    expect(mezza.contatori.evoluzioni).toEqual({ aggro: 2, control: 0, utility: 0 });
  });

  it("un contatore rovinato vale zero, vecchio o nuovo che sia; quelli buoni restano", () => {
    const nuova = conMazzo();
    const rovinati = {
      busteSenzaCromatico: "tante",
      busteComprate: -3,
      sfideVinte: 5,
      conchiglieGuadagnate: 2.5,
      evoluzioni: { aggro: -3, control: "tante", utility: 4 },
      fasi2: "tante",
      vittorieTreVie: -3,
    };
    const p = normalizzaPartita({ ...structuredClone(nuova), contatori: rovinati } as unknown as Partita);
    expect(p.contatori).toEqual({ ...nuova.contatori, sfideVinte: 5, evoluzioni: { aggro: 0, control: 0, utility: 4 } });
    // Anche un blocco dei contatori che non è un oggetto si rimette a zero, invece di rompersi.
    const testo = normalizzaPartita({ ...structuredClone(nuova), contatori: "tante" } as unknown as Partita);
    expect(testo.contatori).toEqual(nuova.contatori);
  });

  it("le copie in più diventano Monetine, una volta sola", () => {
    const p = conMazzo();
    const comune = ID_CARTE.find((id) => CARTE[id].rarita === "comune")!;
    const noncomune = ID_CARTE.find((id) => CARTE[id].rarita === "noncomune")!;
    const rara = ID_CARTE.find((id) => CARTE[id].rarita === "rara")!;
    const vecchia = { ...p, conchiglie: 40, collezione: { ...p.collezione, [comune]: 3, [noncomune]: 2, [rara]: 1, "carta-sparita": 4 } };
    const valore = 2 * VALORE_DOPPIONE.comune + VALORE_DOPPIONE.noncomune;
    expect(valoreDoppioni(vecchia.collezione)).toBe(valore);
    const q = normalizzaPartita(vecchia);
    expect(q.conchiglie).toBe(40 + valore);
    expect(q.contatori.conchiglieGuadagnate).toBe(p.contatori.conchiglieGuadagnate + valore);
    expect([q.collezione[comune], q.collezione[noncomune], q.collezione[rara]]).toEqual([1, 1, 1]);
    // Il salvataggio letto non si tocca, e rileggerlo non paga due volte.
    expect(vecchia.collezione[comune]).toBe(3);
    expect(normalizzaPartita(q)).toEqual(q);
    expect(valoreDoppioni(q.collezione)).toBe(0);
  });

  it("le copie cromatiche non sono doppioni: prima contavano anche nella collezione, ora si tengono", () => {
    // favillo: una normale e una cromatica (con un tema di allora) → niente; ondina: due normali e una cromatica → un doppione.
    const collezione = { favillo: 2, ondina: 3 };
    const aspetti = { "favillo/notturno/cromatico": 1, "ondina/base/cromatico": 1 };
    expect(valoreDoppioni(collezione, aspetti)).toBe(VALORE_DOPPIONE[CARTE.ondina.rarita]);
    const q = normalizzaPartita({ ...conMazzo(), conchiglie: 0, collezione, aspetti });
    expect(q.conchiglie).toBe(VALORE_DOPPIONE[CARTE.ondina.rarita]);
    expect(Object.keys(q.aspetti)).toHaveLength(2);
  });

  it("una chiave come «constructor» in un salvataggio rovinato non vale niente e non blocca il resto", () => {
    const comune = ID_CARTE.find((id) => CARTE[id].rarita === "comune")!;
    expect(valoreDoppioni({ constructor: 2, toString: 5, [comune]: 3 })).toBe(2 * VALORE_DOPPIONE.comune);
  });

  it("all'avvio la conversione si scrive subito: l'avviso esce una volta, anche se chiudi senza giocare", async () => {
    const CHIAVE = "gioco-creature:avventura";
    const comune = ID_CARTE.find((id) => CARTE[id].rarita === "comune")!;
    const disco = new Map([[CHIAVE, JSON.stringify({ ...conMazzo(), conchiglie: 0, collezione: { ...conMazzo().collezione, [comune]: 3 } })]]);
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => disco.get(k) ?? null,
      setItem: (k: string, v: string) => void disco.set(k, v),
      removeItem: (k: string) => void disco.delete(k),
    });
    try {
      vi.resetModules();
      const primo = await import("../src/schermi/stato.ts");
      expect(primo.doppioniCambiati()).toBe(2 * VALORE_DOPPIONE.comune);
      expect((JSON.parse(disco.get(CHIAVE)!) as Partita).collezione[comune]).toBe(1);
      // Nessun `aggiorna`: la pagina si chiude e si riapre.
      vi.resetModules();
      const secondo = await import("../src/schermi/stato.ts");
      expect(secondo.doppioniCambiati()).toBe(0);
      expect(secondo.partita().conchiglie).toBe(2 * VALORE_DOPPIONE.comune);
    } finally {
      vi.unstubAllGlobals();
      vi.resetModules();
    }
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

  it("le evolute di prima diventano la base che manca o Monetine, e nessun id di prima resta a far lanciare carta()", () => {
    // Un salvataggio finto di prima del 06/12/2026: col mazzo di Favillo, più due Fiammardo (uno
    // cromatico, scelto nell'album), un Tizzonante, un Selvarbo (la cui base, Muschietto, manca) e
    // un mazzo salvato con dentro due evolute.
    const p = conMazzo();
    const vecchia = {
      ...p,
      conchiglie: 5,
      collezione: { ...p.collezione, fiammardo: 2, tizzonante: 1, selvarbo: 1 },
      aspetti: { "fiammardo/base/cromatico": 1 },
      aspettoScelto: { fiammardo: "fiammardo/base/cromatico" },
      viste: { ...p.viste, fiammardo: true, selvarbo: true, tizzonante: true },
      mazzi: [{ nome: "Fuoco", carte: [...p.mazzi[0].carte.slice(0, 18), "fiammardo", "grevone"] }, ...p.mazzi.slice(1)],
    } as Partita;
    expect(partitaValida(vecchia)).toBe(true);
    const { partita: q, conchiglie } = leggiSalvataggio(vecchia);
    // Fiammardo: la cromatica non è un doppione e Favillo c'è già, quindi resta una copia da pagare
    // (rara allora); Tizzonante, Tizzone c'è già: una non comune; Selvarbo dà Muschietto, gratis.
    const valore = VALORE_DOPPIONE.rara + VALORE_DOPPIONE.noncomune;
    expect(conchiglie).toBe(valore);
    expect(q.conchiglie).toBe(5 + valore);
    expect(q.collezione.muschietto).toBe(1);
    expect(q.viste.muschietto).toBe(true);
    for (const id of ["fiammardo", "tizzonante", "selvarbo", "grevone"]) {
      expect(q.collezione, id).not.toHaveProperty(id);
      expect(q.viste, id).not.toHaveProperty(id);
    }
    // La cromatica e la scelta dell'album passano alla base.
    expect(q.aspetti).toEqual({ "favillo/base/cromatico": 1 });
    expect(q.aspettoScelto).toEqual({ favillo: "favillo/base/cromatico" });
    expect(aspettoMostrato(q, "favillo")).toEqual({ carta: "favillo", cromatico: true });
    // Il mazzo perde le due evolute e resta da completare; gli altri non cambiano.
    expect(q.mazzi[0]).toEqual({ nome: "Fuoco", carte: p.mazzi[0].carte.slice(0, 18) });
    expect(q.mazzi.slice(1)).toEqual(p.mazzi.slice(1));
    // Ogni id rimasto è una carta: niente lancia aprendo album, mazzi o collezione.
    const ids = [...Object.keys(q.collezione), ...Object.keys(q.viste), ...q.mazzi.flatMap((m) => m.carte), ...Object.keys(q.aspettoScelto)];
    for (const id of ids) expect(() => carta(id), id).not.toThrow();
    // Rileggerlo non paga due volte.
    expect(leggiSalvataggio(q)).toEqual({ partita: q, conchiglie: 0 });
  });

  it("le rarità di allora sono quelle di tutte e 21 le evolute di prima, né una in più né una in meno", () => {
    // Una chiave di troppo non avrebbe la sua linea; una che manca resterebbe nella collezione, e
    // `carta()` lancerebbe aprendo l'album.
    expect(Object.keys(RARITA_DI_PRIMA).sort()).toEqual(Object.values(ID_DI_PRIMA).sort());
  });

  it("un salvataggio con tutte e 8 le forme sparite con i ruoli (brief del gameplay nuovo, §4.5): si apre, e non si perde niente", () => {
    // Un salvataggio della versione di oggi, mai convertito (per esempio esportato prima del
    // 06/12): col mazzo di Favillo, che ha già Tizzone e Nembino, e le 8 evolute di prima che come
    // forme non esistono più. Muschione prima di Selvarbo: la prima delle due dà Muschietto.
    const sparite = ["tizzonante", "muschione", "selvarbo", "grevone", "nembone", "marosone", "scogliera", "foscuro"];
    for (const id of sparite) expect(FORME[id], id).toBeUndefined();
    const p = conMazzo();
    expect([p.collezione.tizzone, p.collezione.nembino]).toEqual([1, 1]);
    const vecchia = {
      ...p,
      conchiglie: 7,
      collezione: { ...p.collezione, ...Object.fromEntries(sparite.map((id) => [id, 1])), foscuro: 2 },
      aspetti: { "foscuro/base/cromatico": 1 },
      aspettoScelto: { foscuro: "foscuro/base/cromatico" },
      viste: { ...p.viste, ...Object.fromEntries(sparite.map((id) => [id, true])) },
      mazzi: [{ nome: "Bestie", carte: [...p.mazzi[0].carte.slice(0, 18), "grevone", "scogliera"] }, ...p.mazzi.slice(1)],
    } as Partita;
    expect(partitaValida(vecchia)).toBe(true);
    const { partita: q, conchiglie } = leggiSalvataggio(vecchia);
    // Le basi che mancavano arrivano: Muschietto, Grevo, Ondina (da Marosone), Corallina, Fosco.
    for (const base of ["muschietto", "grevo", "ondina", "corallina", "fosco"]) {
      expect(q.collezione[base], base).toBe(1);
      expect(q.viste[base], base).toBe(true);
    }
    // Pagano come doppioni di allora Tizzonante (Tizzone c'era), Selvarbo (Muschietto è appena
    // arrivato da Muschione) e Nembone (Nembino c'era). Foscuro ha due copie, ma una è la
    // cromatica: niente da pagare.
    expect(conchiglie).toBe(VALORE_DOPPIONE.noncomune + 2 * VALORE_DOPPIONE.rara);
    expect(q.conchiglie).toBe(7 + conchiglie);
    expect(q.aspetti).toEqual({ "fosco/base/cromatico": 1 });
    expect(q.aspettoScelto).toEqual({ fosco: "fosco/base/cromatico" });
    for (const id of sparite) {
      expect(q.collezione, id).not.toHaveProperty(id);
      expect(q.viste, id).not.toHaveProperty(id);
    }
    // Niente si perde: le carte di prima ci sono tutte, i mazzi perdono solo le due sparite.
    for (const [id, n] of Object.entries(p.collezione)) expect(q.collezione[id], id).toBe(n);
    expect(q.mazzi[0]).toEqual({ nome: "Bestie", carte: p.mazzi[0].carte.slice(0, 18) });
    expect(q.mazzi.slice(1)).toEqual(p.mazzi.slice(1));
    // I contatori restano, e le Monetine della conversione contano come guadagnate.
    expect(q.contatori).toEqual({ ...p.contatori, conchiglieGuadagnate: p.contatori.conchiglieGuadagnate + conchiglie });
    const ids = [...Object.keys(q.collezione), ...Object.keys(q.viste), ...q.mazzi.flatMap((m) => m.carte), ...Object.keys(q.aspettoScelto)];
    for (const id of ids) expect(() => carta(id), id).not.toThrow();
    expect(leggiSalvataggio(q)).toEqual({ partita: q, conchiglie: 0 });
  });

  it("un salvataggio di oggi che nomina forme sparite (viste, album, obiettivi, contatori): si apre, e il resto resta com'è", () => {
    // Fatto prima della fase 2 del brief del gameplay nuovo: i contatori senza i Risvegli, e qua e
    // là id di forme che con i ruoli non ci sono più. Una forma non ha mai avuto un aspetto suo
    // (l'aspetto è della carta): quelle chiavi sono rovinate, e si lasciano cadere come le altre.
    const p = conMazzo();
    const { risvegli: _, ...contatori } = { ...p.contatori, evoluzioni: { aggro: 3, control: 1, utility: 2 }, fasi2: 2, vittorieTreVie: 1 };
    const oggi = {
      ...p,
      conchiglie: 120,
      viste: { ...p.viste, "tizzone-control-1": true, "cenerino-aggro-2": true },
      aspetti: { "favillo/base/cromatico": 1, "tizzone-control-1/base/cromatico": 1 },
      aspettoScelto: { favillo: "favillo/base/cromatico", "tizzone-control-1": "tizzone-control-1/base/cromatico" },
      obiettiviRiscossi: { "fase-due": true, "una-forma-sparita": true },
      contatori,
    } as unknown as Partita;
    expect(partitaValida(oggi)).toBe(true);
    const { partita: q, conchiglie } = leggiSalvataggio(oggi);
    // Niente da convertire, niente da pagare, niente di perso.
    expect([conchiglie, q.conchiglie]).toEqual([0, 120]);
    expect(q.collezione).toEqual(p.collezione);
    expect(q.mazzi).toEqual(p.mazzi);
    expect(q.viste).toMatchObject(p.viste);
    expect(q.contatori).toEqual<Contatori>({ ...contatori, risvegli: 0 });
    expect(q.obiettiviRiscossi).toEqual(oggi.obiettiviRiscossi);
    expect(q.aspetti).toEqual({ "favillo/base/cromatico": 1 });
    expect(q.aspettoScelto).toEqual({ favillo: "favillo/base/cromatico" });
    // Gli obiettivi si leggono tutti; quello del primo Risveglio parte da zero.
    for (const o of OBIETTIVI) expect(() => statoObiettivo(q, o), o.id).not.toThrow();
    expect(statoObiettivo(q, obiettivo("fase-due"))).toBe("riscosso");
    expect(obiettivo("primo-risveglio").misura(q)).toEqual({ fatto: 0, totale: 1 });
    expect(daRiscuotere(q)).toBeGreaterThanOrEqual(0);
    expect(completezza(q)).toEqual(completezza(p));
    expect(leggiSalvataggio(q)).toEqual({ partita: q, conchiglie: 0 });
  });

  it("una scelta dell'album che punta a un'altra carta non vale (salvataggio rovinato)", () => {
    const p = { ...conMazzo(), aspetti: { "ondina/base/cromatico": 1 }, aspettoScelto: { favillo: "ondina/base/cromatico" } };
    expect(aspettoMostrato(p, "favillo")).toEqual({ carta: "favillo", cromatico: false });
    expect(normalizzaPartita(p).aspettoScelto).toEqual({});
  });
});
