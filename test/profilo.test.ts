/// <reference types="vite/client" />
import { describe, expect, it } from "vitest";
import { ALBERO, nodoAlbero } from "../src/dati/albero.ts";
import { CREATURE, INIZIALI } from "../src/dati/creature.ts";
import sorgenteRun from "../src/motore/run.ts?raw";
import {
  COSTO_SBLOCCO,
  ORE_MASSIME_RIFUGIO,
  POSTI_RIFUGIO,
  compraBonus,
  congeda,
  maturati,
  ospita,
  pienoAlle,
  raccogli,
  resaRifugio,
  riaccendiGuida,
  segnaConsiglio,
  spegniGuida,
  frammentiDellaRun,
  nuovoProfilo,
  puoComprare,
  registraRun,
  ripara,
  sbloccaIniziale,
  sbloccabili,
  type Profilo,
} from "../src/motore/profilo.ts";
import { generaMappa } from "../src/motore/mappa.ts";
import {
  CARTE_IN_RICOMPENSA,
  PREZZI,
  aggiornaScontro,
  carteInRicompensa,
  concludiScontro,
  curaRiposo,
  entra,
  nuovaRun,
  raggiungibili,
  type Bonus,
  type StatoRun,
} from "../src/motore/run.ts";
import { mazzoIniziale } from "../src/motore/scontro.ts";
import { giocaRun } from "./giocatore.ts";

/** Una run finita a mano, con le statistiche volute. */
function runFinita(seme: number, esito: "vinta" | "persa", stat: Partial<StatoRun["statistiche"]> = {}): StatoRun {
  const run = nuovaRun(seme, "favillo");
  run.statistiche = { ...run.statistiche, ...stat };
  run.fase = { tipo: "fine", esito };
  return run;
}

const ricco = (frammenti = 1000): Profilo => ({ ...nuovoProfilo(), frammenti });

describe("frammenti e registrazione", () => {
  it("ogni voce vale quanto dice; la vittoria porta un premio", () => {
    const voci = frammentiDellaRun(runFinita(1, "vinta", { vittorie: 10, elite: 2, boss: 3, catture: 4, evoluzioni: 1 }));
    const totale = voci.reduce((t, v) => t + v.valore, 0);
    // 5 normali + 2×3 élite + 3×6 boss + 4×2 catture + 1×2 evoluzioni + 12
    expect(totale).toBe(5 + 6 + 18 + 8 + 2 + 12);
    expect(frammentiDellaRun(runFinita(1, "persa"))).toEqual([]);
  });

  it("registrare una run la incassa una volta sola", () => {
    const run = runFinita(77, "persa", { vittorie: 3 });
    const una = registraRun(nuovoProfilo(), run);
    expect(una.frammenti).toBe(3);
    expect(una.record.run).toBe(1);
    expect(registraRun(una, run)).toBe(una);
    expect(() => registraRun(nuovoProfilo(), nuovaRun(1, "favillo"))).toThrow(); // non finita
  });

  it("il Bestiario si riempie con le creature viste e avute", () => {
    const run = runFinita(5, "persa");
    run.viste.push("grevo", "vorago");
    run.avute.push("grevo");
    const p = registraRun(nuovoProfilo(), run);
    expect(p.bestiario.viste).toEqual(expect.arrayContaining(["favillo", "grevo", "vorago"]));
    expect(p.bestiario.avute).toEqual(expect.arrayContaining(["favillo", "grevo"]));
    expect(p.bestiario.avute).not.toContain("vorago");
  });

  it("una run vera registra le creature incontrate e quelle evolute", () => {
    const fine = giocaRun(11, "muschietto");
    expect(fine.viste.length).toBeGreaterThan(1);
    for (const id of fine.avute) expect(fine.viste).toContain(id);
    for (const m of fine.squadra) expect(fine.avute).toContain(m.creatura);
  });
});

describe("albero dei bonus", () => {
  it("costa i frammenti del livello, non supera il massimo, rispetta i prerequisiti", () => {
    let p = ricco(1000);
    expect(puoComprare(p, "tasche").ok).toBe(false); // serve Scorte
    p = compraBonus(p, "scorte");
    expect(p.frammenti).toBe(1000 - nodoAlbero("scorte").costi[0]);
    expect(puoComprare(p, "tasche").ok).toBe(true);
    p = compraBonus(compraBonus(p, "scorte"), "scorte");
    expect(p.bonus.scorte).toBe(3);
    expect(puoComprare(p, "scorte")).toEqual({ ok: false, motivo: "Già al massimo." });
    expect(() => compraBonus(p, "scorte")).toThrow();
  });

  it("senza frammenti non si compra", () => {
    const v = puoComprare(nuovoProfilo(), "scorte");
    expect(v.ok).toBe(false);
    expect(() => compraBonus(nuovoProfilo(), "scorte")).toThrow();
  });

  it("ogni prerequisito esiste, e ogni nodo si può raggiungere comprando in ordine", () => {
    let p = ricco(100000);
    for (let giro = 0; giro < 10; giro++) {
      for (const n of ALBERO) if (puoComprare(p, n.id).ok) p = compraBonus(p, n.id);
    }
    for (const n of ALBERO) expect(p.bonus[n.id], n.id).toBe(n.costi.length);
  });

  it("ogni bonus è usato dal motore della run", () => {
    for (const n of ALBERO) expect(sorgenteRun, n.id).toContain(`"${n.id}"`);
  });
});

describe("i bonus dentro la run", () => {
  const tutto: Bonus = Object.fromEntries(ALBERO.map((n) => [n.id, n.costi.length]));

  it("monete, PV, esperienza, carte potenziate e un ninnolo dall'inizio", () => {
    const run = nuovaRun(3, "favillo", tutto);
    expect(run.monete).toBe(60);
    expect(run.squadra[0].pvMax).toBe(CREATURE.favillo.pv + 12);
    expect(run.squadra[0].pv).toBe(run.squadra[0].pvMax);
    expect(run.squadra[0].esperienza).toBe(2);
    expect(run.mazzo).toContain("colpo+");
    expect(run.mazzo).toContain("difesa+");
    expect(run.mazzo).toContain("cattura+");
    expect(run.mazzo).not.toContain("cattura");
    // Snello: un Colpo e una Difesa in meno; Affilato ne ha già potenziato uno per tipo.
    expect(run.mazzo).toHaveLength(mazzoIniziale("favillo").length - 2);
    expect(run.ninnoli).toHaveLength(1);
  });

  it("senza bonus la run è quella di sempre", () => {
    const run = nuovaRun(3, "favillo");
    expect(run.monete).toBe(0);
    expect(run.mazzo).toEqual(mazzoIniziale("favillo"));
    expect(run.ninnoli).toEqual([]);
    expect(carteInRicompensa(run)).toBe(CARTE_IN_RICOMPENSA);
  });

  it("riposo più forte, ricompense da 4 carte, mercante scontato", () => {
    const run = nuovaRun(3, "favillo", tutto);
    expect(curaRiposo(run)).toBeCloseTo(0.5);
    expect(carteInRicompensa(run)).toBe(4);
    run.mappa = generaMappa({ seme: 4 });
    const mercante = run.mappa.nodi.find((n) => n.tipo === "mercante")!;
    run.percorso = [run.mappa.nodi.find((n) => n.verso.includes(mercante.id))!.id];
    const dentro = entra(run, mercante.id);
    if (dentro.fase.tipo !== "mercante") throw new Error();
    for (const o of dentro.fase.ninnoli) expect(o.prezzo).toBe(Math.round(PREZZI.ninnolo(o.id) * 0.8));
  });

  it("evolvendo si tengono i PV massimi guadagnati per strada", () => {
    let run = nuovaRun(3, "favillo", { vigore: 3 });
    run.squadra[0].esperienza = 3;
    run = entra(run, raggiungibili(run)[0]);
    if (run.fase.tipo !== "scontro") throw new Error();
    const sc = structuredClone(run.fase.scontro);
    sc.esito = "vittoria";
    run = concludiScontro(aggiornaScontro(run, sc));
    expect(run.squadra[0].creatura).toBe("fiammardo");
    expect(run.squadra[0].pvMax).toBe(CREATURE.fiammardo.pv + 12);
  });
});

describe("creature iniziali", () => {
  it("si sblocca solo una creatura di base già avuta in squadra, pagando", () => {
    let p = ricco(COSTO_SBLOCCO);
    expect(sbloccabili(p)).toEqual([]);
    p.bestiario.avute = ["grevo", "grevone", "favillo"];
    expect(sbloccabili(p)).toEqual(["grevo"]); // non l'evoluta, non chi è già iniziale
    p = sbloccaIniziale(p, "grevo");
    expect(p.iniziali).toContain("grevo");
    expect(p.frammenti).toBe(0);
    expect(() => sbloccaIniziale(p, "grevo")).toThrow();
    expect(() => sbloccaIniziale(nuovoProfilo(), "fosco")).toThrow();
  });
});

describe("profilo da localStorage o da file", () => {
  it("un profilo salvato si rilegge identico", () => {
    const p = registraRun(compraBonus(ricco(50), "scorte"), runFinita(9, "vinta", { vittorie: 4 }));
    expect(ripara(JSON.parse(JSON.stringify(p)))).toEqual(p);
  });

  it("scarta ciò che non è un profilo, e ripara quello che si può", () => {
    expect(ripara(null)).toBeNull();
    expect(ripara("ciao")).toBeNull();
    expect(ripara({ versione: 99 })).toBeNull();
    const riparato = ripara({
      versione: 1,
      frammenti: -5,
      iniziali: ["grevo", "nessuno"],
      bonus: { scorte: 9, inventato: 2 },
      bestiario: { viste: ["fosco", 3], avute: "no" },
    })!;
    expect(riparato.frammenti).toBe(0);
    expect(riparato.iniziali).toEqual([...INIZIALI, "grevo"]);
    expect(riparato.bonus).toEqual({ scorte: 3 });
    expect(riparato.bestiario).toEqual({ viste: ["fosco"], avute: [] });
  });
});

describe("il Rifugio", () => {
  const ORA = 3_600_000;
  const T0 = 1_700_000_000_000;
  const conAvute = (...avute: string[]): Profilo => {
    const p = nuovoProfilo();
    p.bestiario.avute = avute;
    return p;
  };

  it("matura 1 l'ora per una base, 2 per un'evoluta, fino a 8 ore", () => {
    let p = ospita(conAvute("grevo", "grevone"), "grevo", T0);
    p = ospita(p, "grevone", T0);
    expect(resaRifugio(p)).toBe(3);
    expect(maturati(p, T0)).toBe(0);
    expect(maturati(p, T0 + 2 * ORA)).toBe(6);
    expect(maturati(p, T0 + 8 * ORA)).toBe(24);
    expect(maturati(p, T0 + 100 * ORA)).toBe(24); // il tetto
    expect(pienoAlle(p)).toBe(T0 + ORE_MASSIME_RIFUGIO * ORA);
  });

  it("raccogliere incassa, e il pezzo d'ora non ancora maturato non si perde", () => {
    let p = ospita(conAvute("grevo"), "grevo", T0);
    p = raccogli(p, T0 + 1.5 * ORA);
    expect(p.frammenti).toBe(1);
    expect(p.record.frammentiTotali).toBe(1);
    // La mezz'ora avanzata più un'altra mezz'ora fanno il secondo frammento.
    expect(maturati(p, T0 + 2 * ORA)).toBe(1);
    expect(raccogli(p, T0 + 2 * ORA).frammenti).toBe(2);
  });

  it("pieno: raccogliendo si riparte da adesso, non da prima", () => {
    let p = ospita(conAvute("grevo"), "grevo", T0);
    p = raccogli(p, T0 + 30 * ORA);
    expect(p.frammenti).toBe(8);
    expect(maturati(p, T0 + 31 * ORA)).toBe(1);
  });

  it("se l'orologio torna indietro non matura niente", () => {
    const p = ospita(conAvute("grevo"), "grevo", T0);
    expect(maturati(p, T0 - 5 * ORA)).toBe(0);
    const q = raccogli(p, T0 - 5 * ORA);
    expect(q.frammenti).toBe(0);
    expect(maturati(q, T0 - 4 * ORA)).toBe(1);
  });

  it("solo creature avute, una volta sola, al massimo tre posti; congedare raccoglie", () => {
    const base = conAvute("grevo", "fosco", "ondina", "felcina");
    expect(() => ospita(base, "scattino", T0)).toThrow(); // mai avuta
    let p = ospita(base, "grevo", T0);
    expect(() => ospita(p, "grevo", T0)).toThrow(); // già dentro
    p = ospita(ospita(p, "fosco", T0), "ondina", T0);
    expect(p.rifugio.ospiti).toHaveLength(POSTI_RIFUGIO);
    expect(() => ospita(p, "felcina", T0)).toThrow(); // pieno
    p = congeda(p, "fosco", T0 + 2 * ORA);
    expect(p.frammenti).toBe(6);
    expect(p.rifugio.ospiti).toEqual(["grevo", "ondina"]);
    p = congeda(congeda(p, "grevo", T0 + 2 * ORA), "ondina", T0 + 2 * ORA);
    expect(p.rifugio).toEqual({ ospiti: [], dal: null });
  });

  it("un profilo della fase 3 si apre: Rifugio vuoto, consigli spenti per chi ha già giocato", () => {
    const vecchio = JSON.parse(JSON.stringify(nuovoProfilo()));
    delete vecchio.rifugio;
    delete vecchio.guida;
    vecchio.record.run = 5;
    const p = ripara(vecchio)!;
    expect(p.rifugio).toEqual({ ospiti: [], dal: null });
    expect(p.guida).toEqual({ visti: [], spenta: true });
    vecchio.record.run = 0;
    expect(ripara(vecchio)!.guida.spenta).toBe(false);
  });

  it("un file manomesso non mette nel Rifugio chi non hai mai avuto, né più di tre", () => {
    const p = ripara({
      ...nuovoProfilo(),
      bestiario: { viste: [], avute: ["grevo", "fosco", "ondina", "felcina"] },
      rifugio: { ospiti: ["vorago", "grevo", "grevo", "fosco", "ondina", "felcina"], dal: T0 },
    })!;
    expect(p.rifugio.ospiti).toEqual(["grevo", "fosco", "ondina"]);
  });
});

describe("i consigli", () => {
  it("si segnano una volta, si spengono e si riaccendono", () => {
    let p = segnaConsiglio(nuovoProfilo(), "mappa");
    expect(segnaConsiglio(p, "mappa")).toBe(p);
    p = spegniGuida(p);
    expect(p.guida.spenta).toBe(true);
    expect(riaccendiGuida(p).guida).toEqual({ visti: [], spenta: false });
  });
});
