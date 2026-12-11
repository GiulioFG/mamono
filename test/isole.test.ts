import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { palestra } from "../src/avventura/avversari.ts";
import { REGIONI, regione } from "../src/avventura/regioni.ts";
import { ISTANTE_FERMO, PIXEL, PRATI, disegnaFotogramma, disegnaMare, nuovaScena, type Decoro, type Isola, type Pennello, type Tela } from "../src/grafica/isole.ts";
import {
  CAMPIONE,
  CHIUSO,
  FONDO_KANJI,
  INGOMBRO_STIMATO,
  KANJI,
  PALCHI,
  SUGGERIMENTO,
  disposizione,
  scalaIsole,
  scegliVerso,
  statoCampione,
  statoPalestra,
  telaPer,
  type Riquadro,
} from "../src/schermi/isole-calcoli.ts";
import { TIPI } from "../src/motore/tipi.ts";

/**
 * La regione rifatta come il file di design «Mamono Isole» (11/12/2026): dove stanno isole,
 * etichette e zone da toccare, le scritte, la scala del palco, e il disegno su un contesto finto
 * (qui non c'è un browser). La schermata vera la provano le foto; qui i conti e il disegno.
 */

const leggi = (percorso: string) => readFileSync(new URL(percorso, import.meta.url), "utf8");

type Rettangolo = [number, number, number, number, string];

/** Un contesto che si segna i rettangoli e le immagini incollate. */
function finto(): Pennello & { rettangoli: Rettangolo[]; immagini: Array<[number, number]> } {
  const c = {
    fillStyle: "" as Pennello["fillStyle"],
    rettangoli: [] as Rettangolo[],
    immagini: [] as Array<[number, number]>,
    fillRect(x: number, y: number, w: number, h: number) {
      c.rettangoli.push([x, y, w, h, String(c.fillStyle)]);
    },
    drawImage(_img: CanvasImageSource, x: number, y: number) {
      c.immagini.push([x, y]);
    },
  };
  return c;
}

const COLORE = /^(#[0-9a-f]{6}|rgba?\(\d+,\d+,\d+(,[01](\.\d+)?)?\))$/;
const TELA_FILE: Tela = { larghezza: 320, altezza: 180, ox: 0, oy: 0 };

describe("dove stanno le isole", () => {
  it("le Isole Verdi in orizzontale sono il file: isole, rotte, etichette e zone da toccare al pixel", () => {
    const d = disposizione(regione("verdi"), "orizzontale", true);
    expect(d.palco).toEqual({ larghezza: 1280, altezza: 720 });
    expect(d.mappa.isole).toEqual([
      { x: 78, y: 112, rx: 42, ry: 22, decoro: "germoglio" },
      { x: 242, y: 112, rx: 42, ry: 22, decoro: "tuono" },
      { x: 160, y: 50, rx: 28, ry: 15, decoro: "campione", chiusa: true },
    ]);
    expect(d.mappa.rotte).toEqual([
      { da: 0, a: 2, n: 26, dx: 0, dy: -10 },
      { da: 1, a: 2, n: 26, dx: 0, dy: -10 },
    ]);
    expect(d.posti).toEqual([
      { chi: "serra", etichetta: { x: 312, y: 596 }, area: { x: 136, y: 376, larghezza: 352, altezza: 200 } },
      { chi: "torre", etichetta: { x: 968, y: 596 }, area: { x: 792, y: 376, larghezza: 352, altezza: 200 } },
      { chi: CAMPIONE, etichetta: { x: 640, y: 292 }, area: { x: 520, y: 128, larghezza: 240, altezza: 150 } },
    ]);
  });

  it("ogni regione ha un'isola per palestra, col tipo della palestra, e il campione per ultimo; il Faro un'isola sola", () => {
    for (const r of REGIONI) {
      for (const verso of ["orizzontale", "verticale"] as const) {
        const d = disposizione(r, verso, false);
        expect(d.mappa.isole.map((i) => i.decoro), `${r.id} ${verso}`).toEqual([
          ...r.palestre.map((id) => palestra(id).tipo),
          r.palestre.length ? "campione" : "faro",
        ]);
        expect(d.posti.map((p) => p.chi)).toEqual([...r.palestre, CAMPIONE]);
        expect(d.mappa.rotte).toHaveLength(r.palestre.length);
      }
    }
    expect(disposizione(regione("faro"), "orizzontale", false).mappa.isole).toEqual([{ x: 160, y: 100, rx: 50, ry: 26, decoro: "faro", chiusa: false }]);
  });

  it("in piedi tutto sta nel palco stretto, e le etichette non si toccano", () => {
    for (const r of REGIONI) {
      const d = disposizione(r, "verticale", false);
      const { larghezza: L } = d.palco;
      for (const p of d.posti) {
        expect(p.area.x, r.id).toBeGreaterThanOrEqual(0);
        expect(p.area.x + p.area.larghezza, r.id).toBeLessThanOrEqual(L);
      }
      for (const i of d.mappa.isole) {
        expect((i.x - i.rx) * PIXEL, r.id).toBeGreaterThanOrEqual(-4 * 5);
        expect((i.x + i.rx) * PIXEL, r.id).toBeLessThanOrEqual(L + 4 * 5);
      }
      // Un'etichetta è alta una sessantina di pixel: fra una e la sotto ce ne vogliono di più.
      const alte = d.posti.map((p) => p.etichetta.y).sort((a, b) => a - b);
      for (let k = 1; k < alte.length; k++) expect(alte[k] - alte[k - 1], r.id).toBeGreaterThan(80);
    }
  });

  it("in piedi la seconda rotta gira attorno alla prima isola invece di passarci sotto", () => {
    const d = disposizione(regione("verdi"), "verticale", false);
    const [p1, p2, c] = d.mappa.isole;
    const r = d.mappa.rotte[1];
    for (let i = 1; i < r.n; i++) {
      const f = i / r.n;
      const s = Math.sin(Math.PI * f);
      const x = p2.x + (c.x - p2.x) * f + s * r.dx;
      const y = p2.y + (c.y - p2.y) * f + s * r.dy;
      // Fuori dalla sponda della prima isola (rx + 5, ry + 4, due pixel più in basso).
      expect(((x - p1.x) / (p1.rx + 5)) ** 2 + ((y - p1.y - 2) / (p1.ry + 4)) ** 2, `trattino ${i}`).toBeGreaterThan(1);
    }
  });
});

describe("le etichette", () => {
  it("un kanji per tipo, tutti diversi; 森, 風 e 王 sono quelli del file", () => {
    const decori: Decoro[] = [...TIPI, "campione", "faro"];
    for (const d of decori) {
      expect(KANJI[d], d).toMatch(/^\p{Script=Han}$/u);
      expect(FONDO_KANJI[d], d).toMatch(/^#[0-9a-f]{6}$/);
      expect(PRATI[d].erba, d).toMatch(/^#[0-9a-f]{6}$/);
    }
    expect(new Set(decori.map((d) => KANJI[d])).size).toBe(decori.length);
    expect([KANJI.germoglio, KANJI.tuono, KANJI.campione]).toEqual(["森", "風", "王"]);
    expect(palestra("torre").tipo).toBe("tuono");
  });

  it("i kanji stanno nel sottoinsieme di DotGothic16, che dice quali caratteri ha", () => {
    const foglio = leggi("../src/schermi/gioco.css");
    for (const k of [...Object.values(KANJI), CHIUSO]) expect(foglio, k).toContain(k);
  });

  it("le scritte del file: battuti, sigilli, Invio", () => {
    expect(statoPalestra(0, 3, false)).toBe("0/3 battuti");
    expect(statoPalestra(3, 3, true)).toBe("sigillo preso");
    const selene = { nome: "Selene", titolo: "Campionessa" };
    expect(statoCampione(selene, false, false, false)).toBe("封 servono i sigilli");
    expect(statoCampione(selene, false, false, true)).toBe("Selene");
    expect(statoCampione(selene, false, true, true)).toBe("battuto ✓");
    expect(statoCampione({ nome: "Nico", titolo: "In cima al Faro" }, true, false, true)).toBe("In cima al Faro");
    expect(SUGGERIMENTO.salpa).toBe("Invio per salpare");
    expect(SUGGERIMENTO.chiuso).toBe("servono i sigilli per salpare");
  });
});

describe("quanto si ingrandisce il palco", () => {
  // Le misure del contenuto come le prende il browser a 1280×720 (barra, ritorno, etichette, zone, riga).
  const orizzontale: Riquadro = { sinistra: 20, destra: 1144, alto: 20, basso: 702 };
  const verticale: Riquadro = { sinistra: 12, destra: 588, alto: 28, basso: 1204 };

  it("a 1280×720 e a 1920×1080 è la scala del file", () => {
    expect(scalaIsole(1280, 720, PALCHI.orizzontale, orizzontale)).toBe(1);
    expect(scalaIsole(1920, 1080, PALCHI.orizzontale, orizzontale)).toBe(1.5);
    expect(scegliVerso(1280, 720, false)).toBe("orizzontale");
    expect(scegliVerso(1920, 1080, false)).toBe("orizzontale");
  });

  it("sui telefoni il contenuto sta intero, coi margini: in piedi si mettono in piedi anche le isole", () => {
    for (const [w, h, verso] of [
      [390, 844, "verticale"],
      [844, 390, "orizzontale"],
      [360, 640, "verticale"],
      [1600, 720, "orizzontale"],
      [768, 1024, "verticale"],
    ] as const) {
      expect(scegliVerso(w, h, false), `${w}×${h}`).toBe(verso);
      const palco = PALCHI[verso];
      const c = verso === "verticale" ? verticale : orizzontale;
      const s = scalaIsole(w, h, palco, c);
      const x0 = w / 2 - (palco.larghezza / 2) * s;
      const y0 = h / 2 - (palco.altezza / 2) * s;
      expect(x0 + c.sinistra * s, `${w}×${h}`).toBeGreaterThanOrEqual(12 - 1e-9);
      expect(x0 + c.destra * s, `${w}×${h}`).toBeLessThanOrEqual(w - 12 + 1e-9);
      expect(y0 + c.alto * s, `${w}×${h}`).toBeGreaterThanOrEqual(12 - 1e-9);
      expect(y0 + c.basso * s, `${w}×${h}`).toBeLessThanOrEqual(h - 12 + 1e-9);
    }
    // In piedi le scritte restano grandi il doppio di come sarebbero col palco del file.
    expect(scalaIsole(390, 844, PALCHI.verticale, verticale)).toBeGreaterThan(2 * scalaIsole(390, 844, PALCHI.orizzontale, orizzontale));
  });

  it("con la mappa disegnata da chi gioca si resta in orizzontale, anche in piedi", () => {
    expect(scegliVerso(390, 844, true)).toBe("orizzontale");
    expect(INGOMBRO_STIMATO.orizzontale.alto).toBe(20);
  });

  it("la tela copre lo schermo intero, col palco al suo posto e scarti pari", () => {
    expect(telaPer(1280, 720, 1, PALCHI.orizzontale)).toEqual(TELA_FILE);
    expect(telaPer(1920, 1080, 1.5, PALCHI.orizzontale)).toEqual(TELA_FILE);
    for (const [w, h, s, verso] of [
      [844, 390, 0.538, "orizzontale"],
      [390, 844, 0.635, "verticale"],
      [2560, 1080, 1.4, "orizzontale"],
    ] as const) {
      const t = telaPer(w, h, s, PALCHI[verso]);
      expect(t.ox % 2, `${w}×${h}`).toBe(0);
      expect(t.oy % 2, `${w}×${h}`).toBe(0);
      expect(t.larghezza * PIXEL * s, `${w}×${h}`).toBeGreaterThanOrEqual(w);
      expect(t.altezza * PIXEL * s, `${w}×${h}`).toBeGreaterThanOrEqual(h);
      expect(t.larghezza - 2 * t.ox).toBe(PALCHI[verso].larghezza / PIXEL);
    }
  });
});

describe("il disegno", () => {
  it("il mare copre ogni riga della tela, coi colori del file, e il bordo in alto a sinistra è il più scuro", () => {
    for (const tela of [TELA_FILE, { larghezza: 360, altezza: 200, ox: 20, oy: 10 }]) {
      const c = finto();
      disegnaMare(c, tela, 320);
      const perRiga = new Map<number, number>();
      for (const [x, y, w, h, colore] of c.rettangoli) {
        expect(h).toBe(1);
        expect(x).toBeGreaterThanOrEqual(0);
        expect(colore).toMatch(COLORE);
        perRiga.set(y, (perRiga.get(y) ?? 0) + w);
      }
      expect(perRiga.size).toBe(tela.altezza);
      for (const w of perRiga.values()) expect(w).toBe(tela.larghezza);
      expect(c.rettangoli[0][4]).toBe("rgb(14,10,36)");
    }
  });

  it("le onde sono i tiri del file (dado di Park-Miller, seme 41) e restano uguali", () => {
    const a = nuovaScena();
    const primo = ((41 * 16807) % 2147483647 - 1) / 2147483646;
    expect(a.onde).toHaveLength(150);
    expect(a.onde[0].x).toBeCloseTo(primo * 320, 9);
    expect(a.vento).toHaveLength(10);
    expect(a.petali).toHaveLength(10);
    expect(nuovaScena()).toEqual(a);
  });

  const fotogramma = (isole: Isola[], scelta: number, t = ISTANTE_FERMO, tela = TELA_FILE) => {
    const c = finto();
    disegnaFotogramma(c, {} as CanvasImageSource, nuovaScena(), { isole, rotte: [] }, tela, t, scelta);
    return c;
  };

  it("ogni regione si disegna, in orizzontale e in piedi, con colori validi e il fondo incollato una volta", () => {
    for (const r of REGIONI) {
      for (const verso of ["orizzontale", "verticale"] as const) {
        const d = disposizione(r, verso, true);
        const c = finto();
        disegnaFotogramma(c, {} as CanvasImageSource, nuovaScena(), d.mappa, TELA_FILE, ISTANTE_FERMO, 0);
        expect(c.immagini).toEqual([[0, 0]]);
        for (const [x, y, w, h, colore] of c.rettangoli) {
          expect([x, y, w, h].every(Number.isFinite), `${r.id} ${verso}`).toBe(true);
          expect(colore, `${r.id} ${verso}`).toMatch(COLORE);
        }
      }
    }
  });

  it("la freccia c'è solo sull'isola scelta, e il lucchetto solo sul campione chiuso", () => {
    const campione = (chiusa: boolean): Isola => ({ x: 160, y: 50, rx: 28, ry: 15, decoro: "campione", chiusa });
    const rosa = (c: ReturnType<typeof finto>, colore: string) => c.rettangoli.filter((r) => r[4] === colore).length;
    expect(rosa(fotogramma([campione(true)], -1), "#ffe4ee")).toBe(0);
    expect(rosa(fotogramma([campione(true)], 0), "#ffe4ee")).toBe(1);
    expect(rosa(fotogramma([campione(true)], -1), "#ff8fb0")).toBe(1);
    expect(rosa(fotogramma([campione(false)], -1), "#ff8fb0")).toBe(0);
    // Il prato del campione chiuso è spento verso il viola, come nel file.
    expect(fotogramma([campione(true)], -1).rettangoli.some((r) => r[4] === "rgb(146,113,79)")).toBe(true);
  });

  it("si muove: due istanti diversi danno due disegni diversi, lo stesso istante lo stesso", () => {
    const isole = disposizione(regione("scure"), "orizzontale", false).mappa.isole;
    expect(fotogramma(isole, 0, 2).rettangoli).toEqual(fotogramma(isole, 0, 2).rettangoli);
    expect(fotogramma(isole, 0, 2).rettangoli).not.toEqual(fotogramma(isole, 0, 2.5).rettangoli);
  });

  it("su una tela più grande le isole si spostano col palco e le onde si ripetono a mattonelle", () => {
    const isola: Isola = { x: 160, y: 50, rx: 28, ry: 15, decoro: "campione" };
    const larga: Tela = { larghezza: 960, altezza: 180, ox: 320, oy: 0 };
    const qui = fotogramma([isola], -1, ISTANTE_FERMO, TELA_FILE).rettangoli;
    const la = fotogramma([isola], -1, ISTANTE_FERMO, larga).rettangoli;
    const onde = (r: Rettangolo[]) => r.filter((x) => x[3] === 1 && ["#ff9ab0", "#6a5ac0", "#3e2e78"].includes(x[4])).length;
    expect(onde(la)).toBe(3 * onde(qui));
    const sabbia = (r: Rettangolo[]) => r.filter((x) => x[4] === "#e8b48a").map((x) => x[0]);
    expect(sabbia(la)).toEqual(sabbia(qui).map((x) => x + 320));
  });
});
