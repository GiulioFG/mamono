import { beforeEach, describe, expect, it, vi } from "vitest";

/*
 * Le carte immagine (fase 3 del brief delle partite veloci). Le immagini vere di `asset/` qui non
 * contano: `urlAsset` risponde con quelle di `finte`, così il test non dipende da cosa c'è nella
 * cartella. Niente partita salvata (nei test non c'è localStorage): l'aspetto si passa sempre.
 */
const finte = vi.hoisted(() => new Map<string, string>());
vi.mock("../src/asset/risorse.ts", async (originale) => ({
  ...(await originale<typeof import("../src/asset/risorse.ts")>()),
  urlAsset: (id: string) => finte.get(id) ?? null,
}));
vi.mock("../src/schermi/stato.ts", async (originale) => ({
  ...(await originale<typeof import("../src/schermi/stato.ts")>()),
  haPartita: () => false,
}));

import { readFileSync } from "node:fs";
import { CARTELLE_DI_PRIMA, CARTELLA_MODELLI } from "../src/asset/controllo.ts";
import { impronta, leggiImpronte, testoValori, valoriDi, type ImmagineCarta } from "../src/asset/valori.ts";
import { ID_CARTE, carta, cartaCreatura } from "../src/carte/carte.ts";
import { CARTA, ZONA_ILLUSTRAZIONE, ZONE, stileRitaglio } from "../src/grafica/carta-vuota.ts";
import { htmlArte, htmlCarta } from "../src/schermi/carta-vista.ts";

const CROMATICA = { carta: "favillo", cromatico: true } as const;

beforeEach(() => finte.clear());

describe("la carta provvisoria (finché l'immagine manca)", () => {
  it("una creatura: la carta vuota coi numeri per giocare, e nessun disegno", () => {
    const html = htmlCarta("favillo", { aspetto: null });
    const c = cartaCreatura("favillo");
    expect(html).toContain("carta--provvisoria");
    expect(html).not.toContain("carta--immagine");
    expect(html).toContain(`<span class="carta-nome">favillo</span>`);
    expect(html).toContain(`${c.pv}</span>`);
    for (const a of c.attacchi) expect(html).toContain(a.nome);
    expect(html).toContain("arte-vuota");
    expect(html).not.toContain("<img");
    // Le cose di prima non ci sono più: descrizione, cornici, temi.
    expect(html).not.toMatch(/carta-descrizione|con-cornice|aspetto-|ripiego-/);
  });

  it("un aiuto: il suo testo, e la zona dell'illustrazione vuota (nemmeno il simbolo)", () => {
    const html = htmlCarta("bussola", { aspetto: null });
    expect(html).toContain("carta--provvisoria");
    expect(html).toContain('<span class="arte-vuota"></span>');
    const c = carta("bussola");
    if (c.genere === "aiuto") expect(html).toContain(c.testo.slice(0, 20));
  });

  it("piccola: solo la testa e la zona dell'illustrazione", () => {
    const html = htmlCarta("favillo", { piccola: true, aspetto: null });
    expect(html).toContain("carta--piccola");
    expect(html).not.toContain("carta-attacchi");
  });

  it("mai vista: niente nome né rarità, anche se l'immagine c'è", () => {
    finte.set("carte/favillo", "u/favillo.png");
    const html = htmlCarta("favillo", { ignota: true, piccola: true });
    expect(html).toContain("carta--ignota");
    expect(html).not.toMatch(/favillo\.png|carta-nome|rarita-/);
  });
});

describe("la carta immagine", () => {
  it("se c'è il file, la carta è quello: niente numeri del gioco sopra", () => {
    finte.set("carte/favillo", "u/favillo.png");
    const html = htmlCarta("favillo", { aspetto: null });
    expect(html).toContain("carta--immagine");
    expect(html).toContain('src="u/favillo.png"');
    expect(html).not.toMatch(/carta-attacchi|carta-testa|ricolorata/);
  });

  it("i contrassegni del gioco stanno sugli angoli (le copie no: se ne tiene una)", () => {
    finte.set("carte/favillo", "u/favillo.png");
    const html = htmlCarta("favillo", { aspetto: null, nuova: true });
    expect(html).toContain('<span class="carta-nuova">nuova!</span>');
    expect(html).not.toContain("carta-quante");
  });

  it("solo l'album la scarica quando serve: nel duello la carta dev'essere già pronta", () => {
    finte.set("carte/favillo", "u/favillo.png");
    expect(htmlCarta("favillo", { piccola: true, pigra: true })).toContain('loading="lazy"');
    expect(htmlCarta("favillo", { piccola: true })).not.toContain("loading=");
  });

  it("la cromatica senza il suo file: la carta normale ricolorata, col riflesso e il segno ✦", () => {
    finte.set("carte/favillo", "u/favillo.png");
    const html = htmlCarta("favillo", { aspetto: CROMATICA });
    expect(html).toMatch(/class="[^"]*\bcromatica\b/);
    expect(html).toContain('src="u/favillo.png"');
    expect(html).toContain("carta-img ricolorata");
    expect(html).toContain("✦");
  });

  it("la cromatica col suo file: quello, senza ricolorare", () => {
    finte.set("carte/favillo", "u/favillo.png");
    finte.set("carte/favillo-cromatico", "u/favillo-c.png");
    const html = htmlCarta("favillo", { aspetto: CROMATICA });
    expect(html).toContain('src="u/favillo-c.png"');
    expect(html).not.toContain("ricolorata");
  });

  it("la cromatica senza nessuna immagine resta la provvisoria, col bordo e il segno della cromatica", () => {
    const html = htmlCarta("favillo", { aspetto: CROMATICA });
    expect(html).toContain("carta--provvisoria");
    expect(html).toMatch(/\bcromatica\b/);
  });

  it("le carte dell'avversario (aspetto null) sono sempre normali; gli aiuti non hanno la cromatica", () => {
    finte.set("carte/favillo", "u/favillo.png");
    finte.set("carte/favillo-cromatico", "u/favillo-c.png");
    expect(htmlCarta("favillo", { aspetto: null })).not.toMatch(/favillo-c\.png|\bcromatica\b/);
    expect(htmlCarta("bussola", { aspetto: { carta: "bussola", cromatico: true } })).not.toMatch(/\bcromatica\b/);
  });
});

describe("l'illustrazione fuori dalla carta (campo del duello, miniature)", () => {
  it("con l'immagine è il ritaglio della zona; senza, il simbolo del tipo in un riquadro vuoto", () => {
    expect(htmlArte("favillo", null)).toMatch(/^<span class="arte-vuota"><svg/);
    finte.set("carte/favillo", "u/favillo.png");
    const html = htmlArte("favillo", null);
    expect(html).toContain('class="arte-ritaglio"');
    expect(html).toContain(stileRitaglio());
    expect(htmlArte("favillo", CROMATICA)).toContain('class="ricolorata"');
  });

  /** Dove finisce la zona dell'illustrazione dentro un contenitore `w`×`h`, con lo stile del ritaglio. */
  function zonaNelContenitore(w: number, h: number) {
    const s = stileRitaglio();
    const m = /width:max\(([\d.]+)cqw,([\d.]+)cqh\).*translate\(-([\d.]+)%,-([\d.]+)%\)/.exec(s)!;
    const larga = Math.max((Number(m[1]) * w) / 100, (Number(m[2]) * h) / 100);
    const alta = (larga * CARTA.altezza) / CARTA.larghezza;
    const x0 = w / 2 - (Number(m[3]) / 100) * larga;
    const y0 = h / 2 - (Number(m[4]) / 100) * alta;
    const k = larga / CARTA.larghezza;
    const z = ZONA_ILLUSTRAZIONE;
    return { sinistra: x0 + z.x * k, destra: x0 + (z.x + z.w) * k, sopra: y0 + z.y * k, sotto: y0 + (z.y + z.h) * k };
  }

  it("la zona copre il contenitore, largo o quadrato, ed è centrata", () => {
    for (const [w, h] of [
      [172, 107],
      [160, 90],
      [36, 36],
      [124, 124],
      [96, 96],
      [678, 430],
    ]) {
      const z = zonaNelContenitore(w, h);
      const tolleranza = 0.01;
      expect(z.sinistra, `${w}×${h}`).toBeLessThanOrEqual(tolleranza);
      expect(z.sopra, `${w}×${h}`).toBeLessThanOrEqual(tolleranza);
      expect(z.destra, `${w}×${h}`).toBeGreaterThanOrEqual(w - tolleranza);
      expect(z.sotto, `${w}×${h}`).toBeGreaterThanOrEqual(h - tolleranza);
      expect((z.sinistra + z.destra) / 2).toBeCloseTo(w / 2, 1);
      expect((z.sopra + z.sotto) / 2).toBeCloseTo(h / 2, 1);
    }
    // Con le proporzioni della zona, la zona è proprio il contenitore.
    const giusta = zonaNelContenitore(678, 430);
    expect(giusta.sinistra).toBeCloseTo(0, 1);
    expect(giusta.sotto).toBeCloseTo(430, 1);
  });
});

describe("la carta vuota", () => {
  it("è 5:7, e le zone stanno dentro il margine di sicurezza, una sotto l'altra", () => {
    expect(CARTA.larghezza / CARTA.altezza).toBeCloseTo(5 / 7, 5);
    let sotto = CARTA.margine;
    for (const z of ZONE) {
      expect(z.x, z.nome).toBeGreaterThanOrEqual(CARTA.margine);
      expect(z.x + z.w, z.nome).toBeLessThanOrEqual(CARTA.larghezza - CARTA.margine);
      expect(z.y, z.nome).toBeGreaterThanOrEqual(sotto);
      expect(z.y + z.h, z.nome).toBeLessThanOrEqual(CARTA.altezza - CARTA.margine);
      sotto = z.y + z.h;
    }
    expect(ZONE).toContain(ZONA_ILLUSTRAZIONE);
  });

  it("la proporzione del riquadro della provvisoria è quella della zona dell'illustrazione", () => {
    const css = readFileSync(new URL("../src/schermi/gioco.css", import.meta.url), "utf8");
    expect(css).toContain(`--carta-arte-proporzioni: ${ZONA_ILLUSTRAZIONE.w} / ${ZONA_ILLUSTRAZIONE.h};`);
  });
});

describe("le cartelle che il gioco non carica", () => {
  it("risorse.ts lascia fuori i modelli e tutte le cartelle di prima", () => {
    const testo = readFileSync(new URL("../src/asset/risorse.ts", import.meta.url), "utf8");
    for (const c of [CARTELLA_MODELLI, ...Object.keys(CARTELLE_DI_PRIMA)]) expect(testo, c).toContain(`"!/asset/${c}/**"`);
  });
});

describe("VALORI.md", () => {
  const vuote = new Map<string, ImmagineCarta[]>();

  it("il nome non fa parte dei valori; i numeri sì, e due carte diverse hanno impronte diverse", () => {
    expect(valoriDi("favillo")).not.toHaveProperty("nome");
    expect(valoriDi("favillo")).toMatchObject({ pv: cartaCreatura("favillo").pv });
    expect(impronta(valoriDi("favillo"))).toMatch(/^[0-9a-f]{8}$/);
    expect(impronta(valoriDi("favillo"))).toBe(impronta(valoriDi("favillo")));
    const tutte = new Set(ID_CARTE.map((id) => impronta(valoriDi(id))));
    expect(tutte.size).toBe(ID_CARTE.length);
  });

  it("al primo giro ogni carta prende la data di oggi; al giro dopo la tiene, se i numeri non cambiano", () => {
    const primo = testoValori(new Map(), "2026-12-06", vuote);
    for (const id of ID_CARTE) expect(primo.testo, id).toContain(`<!-- valori ${id} ${impronta(valoriDi(id))} 2026-12-06 -->`);
    expect(primo.cambiate).toEqual([]);
    expect(primo.daRidisegnare).toEqual([]);
    expect(primo.testo).toContain("Da ridisegnare: 0");
    expect(primo.testo).toContain(`Carte con un'immagine: **0** su ${ID_CARTE.length}`);

    const secondo = testoValori(leggiImpronte(primo.testo), "2026-12-20", vuote);
    expect(secondo.testo).toBe(primo.testo);
  });

  it("se i numeri di una carta cambiano, la sua data diventa oggi e le immagini più vecchie vanno ridisegnate", () => {
    const prima = leggiImpronte(testoValori(new Map(), "2026-12-06", vuote).testo);
    prima.set("favillo", { impronta: "00000000", data: "2026-12-06" });
    const immagini = new Map<string, ImmagineCarta[]>([
      [
        "favillo",
        [
          { file: "carte/favillo.png", data: "2026-12-08" },
          { file: "carte/favillo-cromatico.png", data: "2026-12-21" },
        ],
      ],
      ["tizzone", [{ file: "carte/tizzone.png", data: "2026-12-09" }]],
    ]);
    const esito = testoValori(prima, "2026-12-20", immagini);
    expect(esito.cambiate).toEqual(["favillo"]);
    expect(esito.daRidisegnare).toEqual([{ id: "favillo", file: "carte/favillo.png", immagine: "2026-12-08", valori: "2026-12-20" }]);
    expect(esito.testo).toContain("Da ridisegnare: 1");
    expect(esito.testo).toContain("### `favillo` — ✏️ da ridisegnare");
    expect(esito.testo).toContain(`<!-- valori favillo ${impronta(valoriDi("favillo"))} 2026-12-20 -->`);
    expect(esito.testo).toContain(`Carte con un'immagine: **2** su ${ID_CARTE.length}`);
  });

  it("senza un file di prima, le immagini che ci sono valgono: nessuna da ridisegnare, neanche al giro dopo", () => {
    const immagini = new Map<string, ImmagineCarta[]>([
      [
        "favillo",
        [
          { file: "carte/favillo.png", data: "2026-11-02" },
          { file: "carte/favillo-cromatico.png", data: "2026-11-30" },
        ],
      ],
    ]);
    const primo = testoValori(new Map(), "2026-12-06", immagini);
    expect(primo.daRidisegnare).toEqual([]);
    expect(primo.testo).toContain(`<!-- valori favillo ${impronta(valoriDi("favillo"))} 2026-11-02 -->`);
    expect(testoValori(leggiImpronte(primo.testo), "2026-12-07", immagini).daRidisegnare).toEqual([]);
  });
});
