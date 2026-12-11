import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ESTENSIONI, PRECEDENZA } from "../src/asset/catalogo.ts";
import { CARTELLE_DISEGNI, daConvertire, immagineDentroSvg } from "../src/asset/webp.ts";

/**
 * `npm run webp` (11/12/2026, per la pubblicazione su GitHub Pages): quali disegni si convertono,
 * l'immagine dentro un SVG, e che il repo tenga i WebP e lasci fuori gli originali.
 */

const leggi = (percorso: string) => readFileSync(new URL(percorso, import.meta.url), "utf8");

describe("quali disegni si convertono", () => {
  it("un originale senza WebP sì; con un WebP più nuovo no; con un WebP più vecchio (ridisegnato) sì", () => {
    const lavoro = daConvertire([
      { percorso: "carte/favillo.png", modificato: 10 },
      { percorso: "carte/ondina.png", modificato: 10 },
      { percorso: "carte/ondina.webp", modificato: 20 },
      { percorso: "carte/grevo.png", modificato: 30 },
      { percorso: "carte/grevo.webp", modificato: 20 },
    ]);
    expect(lavoro).toEqual([
      { sorgente: "carte/favillo.png", destinazione: "carte/favillo.webp" },
      { sorgente: "carte/grevo.png", destinazione: "carte/grevo.webp" },
    ]);
  });

  it("con due originali per lo stesso nome vince il PNG; i file che non sono disegni si ignorano", () => {
    const lavoro = daConvertire([
      { percorso: "carte/favillo.svg", modificato: 1 },
      { percorso: "carte/favillo.png", modificato: 1 },
      { percorso: "carte/.gitkeep", modificato: 1 },
      { percorso: "carte/LEGGIMI", modificato: 1 },
      { percorso: "carte/vecchia.gif", modificato: 1 },
    ]);
    expect(lavoro).toEqual([{ sorgente: "carte/favillo.png", destinazione: "carte/favillo.webp" }]);
  });

  it("le estensioni maiuscole contano come le altre", () => {
    expect(daConvertire([{ percorso: "ritratti/rocco.PNG", modificato: 1 }])).toEqual([{ sorgente: "ritratti/rocco.PNG", destinazione: "ritratti/rocco.webp" }]);
  });
});

describe("l'immagine dentro un SVG", () => {
  const png = "iVBORw0KGgo=";

  it("un SVG che incornicia un PNG dà i byte del PNG", () => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg"><title>Cinerio</title><image width="63" height="88" xlink:href="data:image/png;base64,${png}"/></svg>`;
    expect([...immagineDentroSvg(svg)!.slice(0, 4)]).toEqual([0x89, 0x50, 0x4e, 0x47]);
  });

  it("un SVG disegnato davvero, o con due immagini, resta SVG", () => {
    expect(immagineDentroSvg(`<svg><path d="M0 0L1 1"/></svg>`)).toBeNull();
    expect(immagineDentroSvg(`<svg><rect width="2"/><image href="data:image/png;base64,${png}"/></svg>`)).toBeNull();
    expect(immagineDentroSvg(`<svg><image href="data:image/png;base64,${png}"/><image href="data:image/png;base64,${png}"/></svg>`)).toBeNull();
  });
});

describe("cosa va nel repo", () => {
  it("il gioco preferisce il WebP al PNG, così in locale si vede quello del sito; il nome da suggerire resta .png", () => {
    expect(PRECEDENZA.immagine[0]).toBe("webp");
    expect(ESTENSIONI.immagine[0]).toBe("png");
    // Stesse estensioni ammesse, solo in un altro ordine; gli altri formati non cambiano.
    expect([...PRECEDENZA.immagine].sort()).toEqual([...ESTENSIONI.immagine].sort());
    expect(PRECEDENZA.suono).toEqual(ESTENSIONI.suono);
  });

  it("gli originali delle cartelle dei disegni e asset/aiuti restano fuori da git; i modelli no", () => {
    const ignora = leggi("../.gitignore");
    for (const c of CARTELLE_DISEGNI) expect(ignora, c).toContain(`asset/${c}/**/*.png`);
    expect(ignora).toContain("asset/carte/**/*.svg");
    expect(ignora).toContain("asset/aiuti/");
    // Nessuna regola (le righe che non sono commenti) per i modelli o per i WebP.
    expect(ignora).not.toMatch(/^asset\/modelli/m);
    expect(ignora).not.toMatch(/^[^#\n]*\.webp/m);
  });
});
