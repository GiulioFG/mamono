import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Partita } from "../src/avventura/partita.ts";

/**
 * La schermata iniziale di Mamono (11/12/2026, dal file di design «Mamono Home»): le voci del menu
 * e dove portano, il nome nella pagina, i caratteri serviti dal gioco, quanto si ingrandiscono
 * titolo e menu, e la scena dello sfondo disegnata su un contesto finto (qui non c'è un browser).
 */

const { vai, stato } = vi.hoisted(() => ({ vai: vi.fn(), stato: { partita: null as Partita | null } }));
vi.mock("../src/schermi/app.ts", async (originale) => ({
  ...(await originale<typeof import("../src/schermi/app.ts")>()),
  vai: (...a: unknown[]) => vai(...a),
}));
vi.mock("../src/schermi/stato.ts", async (originale) => ({
  ...(await originale<typeof import("../src/schermi/stato.ts")>()),
  partita: () => stato.partita!,
}));
// Il logo scritto, non l'immagine che potrebbe stare nella cartella `asset/` di chi lancia i test.
vi.mock("../src/asset/risorse.ts", async (originale) => ({
  ...(await originale<typeof import("../src/asset/risorse.ts")>()),
  urlAsset: () => null,
}));

import { completezza, nuovaPartita } from "../src/avventura/partita.ts";
import { ALTEZZA, LARGHEZZA, disegnaFondale, disegnaFotogramma, type Pennello } from "../src/grafica/sfondo-titolo.ts";
import { htmlLogo } from "../src/schermi/carta-vista.ts";
import { copertura, DESTINAZIONI, notaRiprendi, PALCO, scalaContenuto, vociTitolo, type AzioniTitolo, type Ingombro } from "../src/schermi/titolo-calcoli.ts";

const leggi = (percorso: string) => readFileSync(new URL(percorso, import.meta.url), "utf8");

afterEach(() => {
  vai.mockReset();
  stato.partita = null;
  vi.unstubAllGlobals();
});

function spie(): AzioniTitolo {
  return { riprendi: vi.fn(), nuovo: vi.fn(), impostazioni: vi.fn() };
}

describe("le voci della schermata iniziale", () => {
  it("sono quelle scelte da Giulio l'11/12, nel suo ordine, con le righe sotto; dal 12/12 senza l'Archivio", () => {
    const voci = vociTitolo("2 sigilli · 37/41 carte", spie());
    expect(voci.map((v) => v.testo)).toEqual(["Riprendi Run", "Nuova Run", "Impostazioni"]);
    expect(voci.map((v) => v.nota)).toEqual(["2 sigilli · 37/41 carte", undefined, undefined]);
    expect(voci.some((v) => v.spenta)).toBe(false);
  });

  it("«Cronache antiche» non c'è più: la Spedizione si apre solo dall'indirizzo", () => {
    expect(vociTitolo("x", spie()).some((v) => /cronache/i.test(v.testo))).toBe(false);
    expect(Object.keys(DESTINAZIONI).sort()).toEqual(["impostazioni", "riprendi"]);
    expect(leggi("../src/main.ts")).toContain(`if (modo === "spedizione")`);
  });

  it("senza una partita salvata «Riprendi Run» è spenta e lo dice", () => {
    const [riprendi, ...resto] = vociTitolo(null, spie());
    expect(riprendi).toMatchObject({ testo: "Riprendi Run", nota: "nessuna partita salvata", spenta: true });
    expect(resto.every((v) => !v.spenta)).toBe(true);
  });

  it("la voce in più (la Modalità Sviluppatore) va in fondo, dopo Impostazioni", () => {
    const inPiu = { testo: "Modalità Sviluppatore", azione: vi.fn() };
    const voci = vociTitolo("x", spie(), inPiu);
    expect(voci).toHaveLength(4);
    expect(voci[2].testo).toBe("Impostazioni");
    expect(voci[3]).toBe(inPiu);
    expect(vociTitolo("x", spie(), undefined)).toHaveLength(3);
  });

  it("ogni voce fa la sua azione, e solo quella", () => {
    const a = spie();
    const voci = vociTitolo("x", a);
    const attese: Array<keyof AzioniTitolo> = ["riprendi", "nuovo", "impostazioni"];
    voci.forEach((v, i) => {
      v.azione();
      for (const k of attese) expect(a[k], `${v.testo} → ${k}`).toHaveBeenCalledTimes(attese.indexOf(k) <= i ? 1 : 0);
    });
  });

  it("la riga sotto «Riprendi Run» è quella vera della partita: sigilli e carte", () => {
    const p = nuovaPartita(7);
    const c = completezza(p);
    expect(notaRiprendi(p)).toBe(`0 sigilli · ${c.avute}/${c.totale} carte`);
  });

  it("l'Archivio degli Assets non è più nel menu del titolo: resta fra le scorciatoie della modalità sviluppatore", () => {
    expect(vociTitolo("x", spie()).some((v) => /archivio|assets/i.test(v.testo))).toBe(false);
    expect("archivio" in DESTINAZIONI).toBe(false);
    expect(leggi("../src/schermi/sviluppo-calcoli.ts")).toContain(`{ testo: "Archivio degli Assets", schermo: "officina"`);
  });

  it("Impostazioni apre le opzioni e torna al titolo", () => {
    DESTINAZIONI.impostazioni();
    expect(vai).toHaveBeenLastCalledWith("opzioni", { dopo: { schermo: "titolo" } });
  });

  it("Riprendi Run riparte dalla scelta del mazzo, dalla regione in cui eri o dalla mappa", () => {
    const p = nuovaPartita(3);
    stato.partita = p;
    DESTINAZIONI.riprendi();
    expect(vai).toHaveBeenLastCalledWith("scelta-mazzo");
    p.storia["mazzo-scelto"] = true;
    DESTINAZIONI.riprendi();
    expect(vai).toHaveBeenLastCalledWith("regioni");
    p.regione = "ardenti";
    DESTINAZIONI.riprendi();
    expect(vai).toHaveBeenLastCalledWith("regione", { id: "ardenti" });
  });
});

describe("il nome: Mamono", () => {
  it("il titolo della pagina", () => {
    expect(leggi("../index.html")).toContain("<title>Mamono · spiriti delle maree</title>");
  });

  it("il logo scritto: kanji, nome e motto, e non più il nome di prima", () => {
    const logo = htmlLogo();
    expect(logo).toContain(">魔物<");
    expect(logo).toContain(">MAMONO<");
    expect(logo).toContain(">spiriti delle maree<");
    expect(logo).not.toMatch(/creature/i);
  });

  it("i caratteri del titolo li serve il gioco (niente Google), con «swap» e la licenza accanto", () => {
    const foglio = leggi("../src/schermi/gioco.css");
    const facce = foglio.match(/@font-face\s*{[^}]*}/g) ?? [];
    for (const famiglia of ["Pixelify Sans", "DotGothic16"]) {
      const f = facce.find((x) => x.includes(`"${famiglia}"`));
      expect(f, famiglia).toBeDefined();
      expect(f).toMatch(/src:\s*url\("\.\/caratteri\/[a-z0-9-]+\.woff2"\)/);
      expect(f).toContain("font-display: swap");
    }
    for (const licenza of ["OFL-DotGothic16.txt", "OFL-PixelifySans.txt"]) {
      expect(leggi(`../src/schermi/caratteri/${licenza}`)).toContain("SIL Open Font License");
    }
    for (const f of ["../index.html", "../src/schermi/gioco.css", "../src/schermi/titolo.css"]) expect(leggi(f), f).not.toContain("fonts.googleapis");
  });
});

describe("quanto si ingrandiscono titolo e menu", () => {
  // Le misure del contenuto come le prende il browser a 1280×720 (col piede, senza il piede sui telefoni).
  const conPiede: Ingombro = { larghezza: 502, alto: 72, basso: 666 };
  const senzaPiede: Ingombro = { larghezza: 432, alto: 72, basso: 620 };
  /** Dove finisce il contenuto sullo schermo, col palco centrato come lo sfondo. */
  const bordi = (w: number, h: number, c: Ingombro, s: number) => ({
    sinistra: w / 2 - (c.larghezza / 2) * s,
    alto: h / 2 + (c.alto - PALCO.altezza / 2) * s,
    basso: h / 2 + (c.basso - PALCO.altezza / 2) * s,
  });

  it("a 1280×720 e a 1920×1080 è quella del file: la copertura", () => {
    expect(scalaContenuto(1280, 720, conPiede)).toBe(1);
    expect(scalaContenuto(1920, 1080, conPiede)).toBe(1.5);
  });

  it("su un telefono, in piedi o di traverso, lo sfondo copre ma il contenuto sta intero", () => {
    for (const [w, h] of [
      [390, 844],
      [844, 390],
      [360, 640],
      [1600, 720],
    ]) {
      const s = scalaContenuto(w, h, senzaPiede);
      expect(s, `${w}×${h}`).toBeLessThan(copertura(w, h));
      const b = bordi(w, h, senzaPiede, s);
      expect(b.sinistra, `${w}×${h}`).toBeGreaterThanOrEqual(12 - 1e-9);
      expect(b.alto, `${w}×${h}`).toBeGreaterThanOrEqual(12 - 1e-9);
      expect(b.basso, `${w}×${h}`).toBeLessThanOrEqual(h - 12 + 1e-9);
    }
  });
});

/** Un contesto 2D finto: tiene i colori usati e i rettangoli, e dice se qualcosa è fuori posto. */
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

describe("la scena dello sfondo", () => {
  it("il fondale si disegna su un contesto finto, con colori veri, ed è sempre lo stesso", () => {
    const a = contestoFinto();
    const scena = disegnaFondale(a.c);
    for (const col of a.colori) expect(col).toMatch(/^(#[0-9a-f]{6}|rgb\(\d{1,3},\d{1,3},\d{1,3}\))$/);
    // Il primo pixel del cielo è il colore più alto del file, #120d2e.
    expect(a.rettangoli[0]).toEqual([0, 0, 1, 1, "rgb(18,13,46)"]);
    expect(scena.onde).toHaveLength(170);
    expect(scena.nuvole).toHaveLength(6);
    const b = contestoFinto();
    expect(disegnaFondale(b.c)).toEqual(scena);
    expect(b.rettangoli).toEqual(a.rettangoli);
  });

  it("ogni fotogramma copia il fondale e ci disegna sopra; il tempo lo muove", () => {
    const scena = disegnaFondale(contestoFinto().c);
    const fondale = { finto: true } as unknown as CanvasImageSource;
    const fotogramma = (t: number) => {
      const f = contestoFinto();
      disegnaFotogramma(f.c, fondale, scena, t);
      expect(f.immagini).toEqual([[fondale, 0, 0]]);
      for (const col of f.colori) expect(col).toMatch(/^#[0-9a-f]{6}$/);
      // In verticale niente esce dal canvas: solo le nuvole escono dai lati, entrando e uscendo.
      for (const [, y, , h] of f.rettangoli) expect(y + h > 0 && y < ALTEZZA, `riga ${y}`).toBe(true);
      expect(f.rettangoli.some(([x, , w]) => x < LARGHEZZA && x + w > 0)).toBe(true);
      return f.rettangoli;
    };
    for (const t of [0, 2.1, 37.5, 600]) fotogramma(t);
    expect(fotogramma(2.1)).toEqual(fotogramma(2.1));
    expect(fotogramma(2.1)).not.toEqual(fotogramma(2.6));
  });
});
