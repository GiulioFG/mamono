import { describe, expect, it } from "vitest";
import { catalogo } from "../src/asset/catalogo.ts";
import { AVVERSARI, FINALE, PALESTRE, REGIONI_CON_PALESTRE, avversario, importante, palestra, sfidantiDellaRegione, sfidantiDi } from "../src/avventura/avversari.ts";
import { obiettivo } from "../src/avventura/obiettivi.ts";
import { esitoDuello, normalizzaPartita, nuovaPartita, partitaValida, scegliMazzoIniziale, scegliRegione, type Partita } from "../src/avventura/partita.ts";
import { PERSONAGGI, spriteDi } from "../src/avventura/personaggi.ts";
import { fissaGiorno, sfideDelGiorno } from "../src/avventura/sfide.ts";
import { MISURA_MAPPA, POSTI, REGIONI, regione, regioneAperta, sigilliDelCampione } from "../src/avventura/regioni.ts";
import { figuraDiFronte } from "../src/grafica/ritratto-personaggio.ts";
import { TIPI } from "../src/motore/tipi.ts";

const conMazzo = (): Partita => scegliMazzoIniziale(nuovaPartita(11), "favillo");

describe("le regioni dell'arcipelago", () => {
  it("tre regioni con due palestre ciascuna, più il Faro; ogni palestra sta in una regione sola", () => {
    expect(REGIONI.map((r) => r.id)).toEqual(["ardenti", "verdi", "scure", "faro"]);
    expect(new Set(REGIONI.map((r) => r.nome)).size).toBe(REGIONI.length);
    const palestre = REGIONI.flatMap((r) => r.palestre);
    expect([...palestre].sort()).toEqual(PALESTRE.map((p) => p.id).sort());
    for (const r of REGIONI_CON_PALESTRE) {
      expect(r.palestre, r.id).toHaveLength(2);
      // I tipi della regione sono quelli delle sue palestre, nello stesso ordine dei pulsanti.
      expect(r.tipi, r.id).toEqual(r.palestre.map((id) => palestra(id).tipo));
    }
    expect(regione("faro").palestre).toEqual([]);
    expect([...regione("faro").tipi].sort()).toEqual([...TIPI].sort());
    expect(() => regione("atlantide")).toThrow();
  });

  it("i tipi delle tre regioni, messi insieme, sono tutti e sei: nessun sigillo manca e nessuno è doppio", () => {
    const tipi = REGIONI_CON_PALESTRE.flatMap((r) => r.tipi);
    expect(tipi).toHaveLength(TIPI.length);
    expect([...tipi].sort()).toEqual([...TIPI].sort());
  });

  it("ogni campione chiede i sigilli della sua regione e gioca una suprema; Nico li chiede tutti", () => {
    for (const r of REGIONI) {
      const c = avversario(r.campione);
      expect(c.luogo, r.id).toBe(r.id);
      expect([...(c.sigilli ?? [])].sort(), r.id).toEqual([...sigilliDelCampione(r)].sort());
      expect(c.livello, r.id).toBe(3);
      expect(importante(c), r.id).toBe(true);
    }
    expect(regione("faro").campione).toBe(FINALE);
  });

  it("gli sfidanti di una regione sono quelli delle sue palestre più il campione", () => {
    const ardenti = sfidantiDellaRegione(regione("ardenti")).map((a) => a.id);
    expect(ardenti).toEqual([...sfidantiDi("fucina"), ...sfidantiDi("cava")].map((a) => a.id).concat("gaspare"));
    // Tutti gli sfidanti stanno in una regione, tranne Nico che è in cima al Faro.
    const inRegione = new Set(REGIONI_CON_PALESTRE.flatMap(sfidantiDellaRegione).map((a) => a.id));
    expect(AVVERSARI.filter((a) => !inRegione.has(a.id)).map((a) => a.id)).toEqual([FINALE]);
  });

  it("le tre regioni sono sempre aperte; il Faro solo con sei sigilli, e lo dice", () => {
    const p = conMazzo();
    for (const r of REGIONI_CON_PALESTRE) expect(regioneAperta(p, r).si, r.id).toBe(true);
    const chiuso = regioneAperta({ sigilli: ["brace", "pietra"] }, regione("faro"));
    expect(chiuso).toEqual({ si: false, perche: "Servono tutti e sei i sigilli: ne hai 2." });
    expect(regioneAperta({ sigilli: [...TIPI] }, regione("faro")).si).toBe(true);
  });

  it("le isole della mappa stanno dentro l'immagine, e ce n'è una per palestra", () => {
    const tutte = [...POSTI.palestre, POSTI.campione, POSTI.faro];
    for (const { x, y } of tutte) {
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThan(100);
      expect(y).toBeGreaterThan(0);
      expect(y).toBeLessThan(100);
    }
    expect(POSTI.palestre.length).toBeGreaterThanOrEqual(Math.max(...REGIONI.map((r) => r.palestre.length)));
    // 16:9 come il file di design «Mamono Isole» e come lo schermo.
    expect(MISURA_MAPPA.larghezza / MISURA_MAPPA.altezza).toBeCloseTo(16 / 9);
  });

  it("ogni regione ha il suo posto nell'Officina, alla misura della mappa", () => {
    const voci = catalogo().filter((a) => a.cartella === "regioni");
    expect(voci.map((a) => a.nome).sort()).toEqual(REGIONI.map((r) => r.id).sort());
    for (const a of voci) expect(a.etichetta).toBe(regione(a.nome).nome);
  });
});

describe("la partita ricorda la regione", () => {
  it("una partita nuova non ne ha; sceglierla la segna, e sceglierla di nuovo non cambia niente", () => {
    const p = conMazzo();
    expect(p.regione).toBeNull();
    const q = scegliRegione(p, "verdi");
    expect(q.regione).toBe("verdi");
    expect(p.regione).toBeNull();
    expect(scegliRegione(q, "verdi")).toBe(q);
    expect(partitaValida(JSON.parse(JSON.stringify(q)))).toBe(true);
  });

  it("un salvataggio del mondo a caselle perde posizione, nome e luccichii, e tiene tutto il resto", () => {
    const nuova = esitoDuello(conMazzo(), "rocco", "vinto").partita;
    const vecchia = {
      ...structuredClone(nuova),
      nome: "Ada",
      posizione: { mappa: "porto", x: 3, y: 4, verso: "giu" },
      trovati: { "fucina-1": true },
      regione: undefined,
    } as unknown as Partita;
    expect(partitaValida(vecchia)).toBe(true);
    const p = normalizzaPartita(vecchia);
    for (const k of ["nome", "posizione", "trovati"]) expect(k in p, k).toBe(false);
    expect(p.regione).toBeNull();
    expect(p.vittorie).toEqual(nuova.vittorie);
    expect(p.collezione).toEqual(nuova.collezione);
    expect(p.conchiglie).toBe(nuova.conchiglie);
  });

  it("le sfide di oggi fissate su sfidanti che non esistono più si ripescano, invece di rompere la regione", () => {
    const giorno = "2026-12-06";
    const base = esitoDuello(conMazzo(), "rocco", "vinto").partita;
    const vecchia = { ...structuredClone(base), sfide: { giorno, avversari: ["teo", "nico", "rocco"], vinte: [] } } as Partita;
    expect(() => sfideDelGiorno(vecchia, giorno)).not.toThrow();
    expect(sfideDelGiorno(vecchia, giorno).map((s) => s.avversario)).toEqual(["rocco", "rocco", "rocco"]);
    const p = normalizzaPartita(vecchia);
    expect(p.sfide.avversari).toEqual([]);
    expect(fissaGiorno(p, giorno).sfide.avversari).toEqual(["rocco", "rocco", "rocco"]);
    // Quelli ancora veri restano com'erano.
    const buona = { ...structuredClone(base), sfide: { giorno, avversari: ["rocco", "rocco", "rocco"], vinte: [] } } as Partita;
    expect(normalizzaPartita(buona).sfide.avversari).toEqual(["rocco", "rocco", "rocco"]);
  });

  it("«Giro dell'arcipelago» conta gli sfidanti delle tre regioni, campioni compresi", () => {
    const giro = obiettivo("tutti-gli-sfidanti");
    const tutti = REGIONI_CON_PALESTRE.flatMap(sfidantiDellaRegione);
    expect(giro.misura(conMazzo()).totale).toBe(tutti.length);
    let p = conMazzo();
    for (const a of tutti) p = esitoDuello(p, a.id, "vinto").partita;
    expect(giro.misura(p).fatto).toBe(tutti.length);
  });
});

describe("i ritratti disegnati dal codice", () => {
  it("ogni personaggio ha la sua figura: 16×16, col contorno, diversa da quella degli altri", () => {
    const viste = new Set<string>();
    for (const p of PERSONAGGI) {
      const f = figuraDiFronte(p.aspetto);
      expect(f, p.id).toHaveLength(256);
      expect(f.filter(Boolean).length, p.id).toBeGreaterThan(100);
      // La prima riga è vuota nel modello: lì può esserci solo il contorno della testa.
      expect(f.slice(0, 16).every((c) => c === null || c === "#1b1626"), p.id).toBe(true);
      viste.add(JSON.stringify(f));
    }
    expect(viste.size).toBe(PERSONAGGI.length);
  });

  it("chi sfida qualcuno ha un ritratto", () => {
    const ids = new Set(PERSONAGGI.map((p) => p.id));
    for (const a of AVVERSARI) expect(ids.has(spriteDi(a.id)), a.id).toBe(true);
  });
});
