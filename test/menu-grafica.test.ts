import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ALTEZZA, disegnaFondale, disegnaFotogramma, FOTOGRAMMI, ISTANTE_FERMO, LARGHEZZA, nuovaScena, type Pennello } from "../src/grafica/cielo.ts";
import { disegnoIcona, htmlIconaMenu, ICONE_MENU, LATO_ICONA, svgIconaMenu, TAVOLOZZA_ICONE } from "../src/grafica/icone-menu.ts";

/**
 * Il «pixel art più ricco» dei menu (12/12/2026): le icone disegnate a quadretti e il cielo di
 * notte che fa da sfondo agli schermi. Qui non c'è un browser: le icone si controllano sulla
 * griglia e sul testo dell'SVG, il cielo su un contesto finto che tiene il conto dei rettangoli.
 */

const leggi = (percorso: string) => readFileSync(new URL(percorso, import.meta.url), "utf8");

describe("le icone dei menu", () => {
  it("ogni disegno è una griglia 12×12 fatta solo di lettere della tavolozza (o del punto, il vuoto)", () => {
    expect(ICONE_MENU.length).toBeGreaterThanOrEqual(12);
    for (const nome of ICONE_MENU) {
      const righe = disegnoIcona(nome);
      expect(righe, nome).toHaveLength(LATO_ICONA);
      for (const riga of righe) {
        expect(riga, `${nome}: «${riga}»`).toHaveLength(LATO_ICONA);
        for (const lettera of riga) {
          if (lettera !== ".") expect(TAVOLOZZA_ICONE[lettera], `${nome}: lettera «${lettera}»`).toMatch(/^#[0-9a-f]{6}$/);
        }
      }
    }
  });

  it("nessuna icona è vuota e nessuna è uguale a un'altra", () => {
    const viste = new Map<string, string>();
    for (const nome of ICONE_MENU) {
      const testo = disegnoIcona(nome).join("\n");
      expect(testo.replace(/[.\n]/g, "").length, nome).toBeGreaterThan(20);
      expect(viste.get(testo), `${nome} è uguale a ${viste.get(testo)}`).toBeUndefined();
      viste.set(testo, nome);
    }
  });

  it("l'SVG ha i bordi netti, sta nel riquadro 12×12 e copre tanti quadretti quanti ne ha il disegno", () => {
    for (const nome of ICONE_MENU) {
      const svg = svgIconaMenu(nome);
      expect(svg).toContain(`viewBox="0 0 ${LATO_ICONA} ${LATO_ICONA}"`);
      expect(svg).toContain(`shape-rendering="crispEdges"`);
      let area = 0;
      for (const [, x, y, w, h] of svg.matchAll(/<rect x="(\d+)" y="(\d+)" width="(\d+)" height="(\d+)"/g)) {
        expect(Number(x) + Number(w)).toBeLessThanOrEqual(LATO_ICONA);
        expect(Number(y) + Number(h)).toBeLessThanOrEqual(LATO_ICONA);
        area += Number(w) * Number(h);
      }
      expect(area, nome).toBe(disegnoIcona(nome).join("").replace(/\./g, "").length);
    }
  });

  it("nella pagina è decorazione: chi legge lo schermo sente la scritta accanto, non l'icona", () => {
    const html = htmlIconaMenu("bottega", "col-titolo-icona");
    expect(html).toMatch(/^<span class="icona-menu col-titolo-icona"/);
    expect(html).toContain(`aria-hidden="true"`);
  });

  it("sullo schermo ogni quadretto vale due pixel interi (24 px), non una misura in em", () => {
    const css = leggi("../src/schermi/gioco.css");
    const regola = css.slice(css.indexOf("\n.icona-menu {"), css.indexOf("\n.icona-menu svg"));
    expect(regola).toContain("width: 24px");
    expect(regola).toContain("height: 24px");
  });
});

describe("le icone al loro posto negli schermi", () => {
  it("ogni voce della barra delle isole ha un'icona col nome del suo schermo", () => {
    const regioni = leggi("../src/schermi/regioni.ts");
    const voci = [...regioni.matchAll(/^\s+\["([a-z]+)", "[^"]+", /gm)].map((m) => m[1]);
    expect(voci).toEqual(["mazzi", "album", "dorsi", "bottega", "sfide", "obiettivi", "opzioni"]);
    for (const v of voci) expect(ICONE_MENU, v).toContain(v);
  });

  it("i lucchetti e i segni dei menu sono disegni a pixel, non emoji del sistema", () => {
    for (const f of ["regioni.ts", "album.ts", "bacheca.ts", "bottega.ts", "mazzi.ts", "obiettivi.ts", "dorsi.ts"]) {
      expect(leggi(`../src/schermi/${f}`), f).not.toMatch(/[\u{1F300}-\u{1FAFF}]/u);
    }
  });

  it("la barra delle isole sta a destra e lascia il posto al tasto del ritorno; in piedi torna al centro", () => {
    const css = leggi("../src/schermi/regioni.css");
    const barra = css.slice(css.indexOf("\n.isole-barra {"), css.indexOf("}", css.indexOf("\n.isole-barra {")));
    expect(barra).toContain("right: 20px");
    expect(barra).toContain("justify-content: flex-end");
    expect(barra).toMatch(/max-width: calc\(100% - \d+px\)/);
    const inPiedi = css.slice(css.indexOf(".isole-palco--verticale .isole-barra {\r\n  margin") > 0 ? css.indexOf(".isole-palco--verticale .isole-barra {\r\n  margin") : css.indexOf(".isole-palco--verticale .isole-barra {\n  margin"));
    expect(inPiedi.slice(0, inPiedi.indexOf("}"))).toContain("justify-content: center");
  });
});

function contestoFinto() {
  const colori = new Set<string>();
  const rettangoli: Array<[number, number, number, number, string]> = [];
  const immagini: Array<[unknown, number, number]> = [];
  let colore = "";
  const c: Pennello = {
    get fillStyle() {
      return colore;
    },
    set fillStyle(v) {
      colore = String(v);
      colori.add(colore);
    },
    fillRect: (x, y, w, h) => {
      for (const n of [x, y, w, h]) if (!Number.isFinite(n)) throw new Error(`numero non valido: ${n}`);
      rettangoli.push([x, y, w, h, colore]);
    },
    drawImage: (img, x, y) => {
      immagini.push([img, x, y]);
    },
  };
  return { c, colori, rettangoli, immagini };
}

describe("il cielo dei menu", () => {
  it("lo stesso seme dà la stessa scena, un seme diverso un'altra", () => {
    expect(nuovaScena(11)).toEqual(nuovaScena(11));
    expect(nuovaScena()).toEqual(nuovaScena(11));
    expect(nuovaScena(12)).not.toEqual(nuovaScena(11));
  });

  it("quello che si muove resta dentro la tela", () => {
    const scena = nuovaScena();
    expect(scena.stelle.length).toBeGreaterThan(50);
    for (const s of scena.stelle) {
      expect(s.x).toBeGreaterThanOrEqual(0);
      expect(s.x).toBeLessThan(LARGHEZZA);
      expect(s.y).toBeGreaterThanOrEqual(0);
      expect(s.y).toBeLessThan(ALTEZZA);
      expect(s.periodo).toBeGreaterThan(0);
    }
    for (const l of scena.luccichii) {
      expect(l.y).toBeLessThan(ALTEZZA);
      expect(l.periodo).toBeGreaterThan(0);
    }
  });

  it("il fondale copre tutta la tela, con colori veri, ed è sempre lo stesso", () => {
    const a = contestoFinto();
    disegnaFondale(a.c);
    for (const col of a.colori) expect(col).toMatch(/^#[0-9a-f]{6}$/);
    // Ogni pixel della tela è stato dipinto almeno una volta: niente buchi trasparenti sul viola della pagina.
    const dipinto = new Uint8Array(LARGHEZZA * ALTEZZA);
    for (const [x, y, w, h] of a.rettangoli) {
      for (let j = Math.max(0, y); j < Math.min(ALTEZZA, y + h); j++) {
        for (let i = Math.max(0, x); i < Math.min(LARGHEZZA, x + w); i++) dipinto[j * LARGHEZZA + i] = 1;
      }
    }
    expect(dipinto.reduce((s, v) => s + v, 0)).toBe(LARGHEZZA * ALTEZZA);
    const b = contestoFinto();
    disegnaFondale(b.c);
    expect(b.rettangoli).toEqual(a.rettangoli);
  });

  it("un fotogramma copia il fondale e ci disegna sopra; lo stesso istante dà lo stesso disegno, il tempo lo muove", () => {
    const scena = nuovaScena();
    const fondale = { finto: true } as unknown as CanvasImageSource;
    const fotogramma = (t: number) => {
      const f = contestoFinto();
      disegnaFotogramma(f.c, fondale, scena, t);
      expect(f.immagini).toEqual([[fondale, 0, 0]]);
      for (const col of f.colori) expect(col).toMatch(/^#[0-9a-f]{6}$/);
      expect(f.rettangoli.length).toBeGreaterThan(20);
      return f.rettangoli;
    };
    expect(fotogramma(ISTANTE_FERMO)).toEqual(fotogramma(ISTANTE_FERMO));
    const diversi = new Set<string>();
    for (let i = 0; i < FOTOGRAMMI * 4; i++) diversi.add(JSON.stringify(fotogramma(i / FOTOGRAMMI)));
    expect(diversi.size).toBeGreaterThan(8);
  });

  it("senza fondale pronto lo ridisegna da sé, invece di lasciare la tela vuota", () => {
    const f = contestoFinto();
    disegnaFotogramma(f.c, null, nuovaScena(), ISTANTE_FERMO);
    expect(f.immagini).toHaveLength(0);
    expect(f.rettangoli.length).toBeGreaterThan(200);
  });

  it("sta sotto il gioco e non prende i tocchi; si ferma dove c'è già un'altra scena animata", () => {
    const css = leggi("../src/schermi/gioco.css");
    const regola = css.slice(css.indexOf("\n.cielo {"), css.indexOf("}", css.indexOf("\n.cielo {")));
    expect(regola).toContain("pointer-events: none");
    expect(regola).toContain("z-index: 0");
    const sorgente = leggi("../src/grafica/cielo.ts");
    for (const schermo of ["titolo", "regione", "duello"]) expect(sorgente).toContain(`"${schermo}"`);
    expect(sorgente).toContain("prefers-reduced-motion");
    expect(leggi("../src/gioco.ts")).toContain("installaCielo()");
  });
});

/*
 * Lo scatto al cambio di schermo (12/12/2026, segnalato da Giulio): lo schermo nuovo saliva di
 * 8 px in quattro scatti, e la barra di scorrimento di Windows, che c'era solo negli schermi
 * lunghi, ricentrava tutto di mezza barra. Qui non c'è un browser: si guarda il foglio di stile.
 */
describe("il cambio di schermo non sobbalza", () => {
  const css = leggi("../src/schermi/gioco.css");

  it("l'entrata dello schermo non sposta niente: solo la luce", () => {
    const entrata = css.match(/@keyframes entra-schermo \{[\s\S]*?\n\}/)?.[0] ?? "";
    expect(entrata).toContain("opacity");
    expect(entrata).not.toMatch(/transform|translate/);
  });

  it("la pagina non ha la barra di scorrimento, che comparendo la restringeva", () => {
    expect(css).toMatch(/html \{\s*scrollbar-width: none;/);
    expect(css).toMatch(/html::-webkit-scrollbar \{\s*display: none;/);
  });
});
