import { describe, expect, it } from "vitest";
import { catalogo, idDaPercorso } from "../src/asset/catalogo.ts";
import { analizza, eDiServizio, leggimi } from "../src/asset/controllo.ts";
import { annullaProva, provaFile, urlAsset } from "../src/asset/risorse.ts";
import { MANOPOLE, modelloCss } from "../src/asset/stile-carte-modello.ts";
import { aspettiDi, eBase, idAssetAspetto } from "../src/carte/aspetti.ts";
import { ID_CREATURE_CARTE } from "../src/carte/carte.ts";
import { TIPI } from "../src/motore/tipi.ts";
import { readFileSync } from "node:fs";

// Dal disco: Vitest consegna i .css vuoti anche con «?raw» (vedi node-fs.d.ts).
const CSS_GIOCO = readFileSync(new URL("../src/schermi/gioco.css", import.meta.url), "utf8");
import { aspettoDelLato, aspettoVisibile, htmlArte, htmlCarta } from "../src/schermi/carta-vista.ts";

/**
 * Le carte che si vestono: aspetti speciali (con il ripiego quando manca l'immagine), cornici
 * disegnate e il file `asset/carte.css`. I temi nei test sono i tre di partenza (vedi
 * `dati/temi-tuoi.ts`), ma le IMMAGINI di `asset/` sì che si vedono: i test non devono dipendere
 * da cosa c'è nella cartella di chi li lancia, quindi le cornici si provano con `provaFile`.
 */

const NOTTURNO_CROMATICO = { carta: "favillo", tema: "notturno", cromatico: true } as const;

describe("gli aspetti sulle carte", () => {
  it("un aspetto speciale si vede: classi, segno e filtro di ripiego sull'illustrazione", () => {
    const h = htmlCarta("favillo", { aspetto: NOTTURNO_CROMATICO });
    expect(h).toContain("con-aspetto");
    expect(h).toContain("aspetto-notturno");
    expect(h).toMatch(/class="carta [^"]*cromatica/);
    expect(h).toContain('data-aspetto="Notturno cromatico"');
    expect(h).toContain("carta-aspetto");
    // Il filtro va sull'illustrazione stessa (il primo tag: il ritratto o l'immagine normale), non
    // su un involucro nuovo. Vale finché nessuno ha disegnato il Notturno cromatico di Favillo.
    const arte = htmlArte("favillo", NOTTURNO_CROMATICO);
    if (!arte.includes("aspetti/favillo-notturno")) {
      expect(arte).toMatch(/^<(svg|img)[^>]*class="[^"]*arte-aspetto ripiego-tema tema-notturno ripiego-cromatico"/);
      expect(arte).toMatch(/^<(svg|img)[^>]*style="[^"]*--tono:\d+deg"/);
    }
  });

  it("`null` vuol dire aspetto di base, e una carta mai vista non ne ha mai uno", () => {
    for (const h of [htmlCarta("favillo", { aspetto: null }), htmlCarta("favillo", { aspetto: NOTTURNO_CROMATICO, ignota: true })]) {
      expect(h).not.toContain("con-aspetto");
      expect(h).not.toContain("cromatica");
      expect(h).not.toContain("arte-aspetto");
    }
    // Aiuti ed energie non hanno aspetti, anche se qualcuno gliene passa uno.
    expect(htmlCarta("borraccia", { aspetto: NOTTURNO_CROMATICO })).not.toContain("con-aspetto");
  });

  it("nel duello le carte dell'avversario restano di base, le tue no", () => {
    expect(aspettoDelLato(1)).toBeNull();
    expect(aspettoDelLato(0)).toBeUndefined();
    expect(aspettoVisibile("favillo", aspettoDelLato(1))).toBeNull();
    expect(aspettoVisibile("favillo", NOTTURNO_CROMATICO)).toEqual(NOTTURNO_CROMATICO);
    // Senza partita (qui nei test) «il tuo aspetto» è quello di base.
    expect(aspettoVisibile("favillo")).toBeNull();
  });

  it("la cornice più precisa vince: cromatica, poi rara, poi del tipo, poi quella per tutte", () => {
    const prova = (id: string) => provaFile(id, new Blob(["x"], { type: "image/png" }));
    const cornice = (h: string) => /--cornice:url\('([^']*)'\)/.exec(h)?.[1] ?? null;
    const prima = ["cornici/carta", "cornici/brace", "cornici/rara", "cornici/cromatica"].map(urlAsset);
    try {
      prova("cornici/carta");
      prova("cornici/brace");
      prova("cornici/rara");
      prova("cornici/cromatica");
      const [carta, brace, rara, cromatica] = ["cornici/carta", "cornici/brace", "cornici/rara", "cornici/cromatica"].map(urlAsset);
      expect(cornice(htmlCarta("borraccia"))).toBe(carta);
      expect(cornice(htmlCarta("favillo", { aspetto: null }))).toBe(brace);
      expect(cornice(htmlCarta("fiammardo", { aspetto: null }))).toBe(rara);
      expect(cornice(htmlCarta("favillo", { aspetto: NOTTURNO_CROMATICO }))).toBe(cromatica);
      expect(htmlCarta("favillo", { aspetto: null })).toContain("con-cornice");
      // Una carta mai vista prende solo quella per tutte: la cornice delle rare la tradirebbe.
      expect(cornice(htmlCarta("fiammardo", { ignota: true }))).toBe(carta);
    } finally {
      for (const id of ["cornici/carta", "cornici/brace", "cornici/rara", "cornici/cromatica"]) annullaProva(id);
    }
    expect(["cornici/carta", "cornici/brace", "cornici/rara", "cornici/cromatica"].map(urlAsset)).toEqual(prima);
  });
});

describe("le cartelle aspetti/ e cornici/", () => {
  const voci = catalogo();
  const ids = new Set(voci.map((a) => a.id));

  it("ogni aspetto speciale di ogni creatura ha la sua voce, col nome del file che il gioco cerca", () => {
    let attesi = 0;
    for (const id of ID_CREATURE_CARTE) {
      for (const a of aspettiDi(id).filter((x) => !eBase(x))) {
        attesi++;
        expect(ids.has(idAssetAspetto(a)), idAssetAspetto(a)).toBe(true);
      }
    }
    expect(voci.filter((a) => a.cartella === "aspetti")).toHaveLength(attesi);
    expect(idDaPercorso("aspetti/favillo-notturno-cromatico.png")).toEqual({ id: "aspetti/favillo-notturno-cromatico", estensione: "png" });
  });

  it("le cornici: una per tutte, una per tipo, aiuti, energie, rare e cromatiche", () => {
    const cornici = voci.filter((a) => a.cartella === "cornici").map((a) => a.nome);
    expect(cornici.sort()).toEqual(["carta", ...TIPI, "aiuto", "energia", "rara", "cromatica"].sort());
  });

  it("il controllo riconosce i file giusti e segnala un tema che non esiste", () => {
    const e = analizza(["aspetti/favillo-cromatico.png", "cornici/rara.png", "aspetti/favillo-carnevale.png", "aspetti.txt", "carte.css"]);
    expect([...e.usati.keys()].sort()).toEqual(["aspetti/favillo-cromatico", "cornici/rara"]);
    expect(e.problemi.map((p) => p.percorso)).toEqual(["aspetti/favillo-carnevale.png"]);
    expect(eDiServizio("aspetti.txt") && eDiServizio("carte.css")).toBe(true);
  });

  it("LEGGIMI spiega aspetti, probabilità, cornici e manopole", () => {
    const t = leggimi(analizza([]));
    expect(t).toContain("asset/aspetti.txt");
    expect(t).toContain("4%");
    expect(t).toContain("0,3%");
    expect(t).toContain("asset/carte.css");
    for (const [nome] of MANOPOLE) expect(t).toContain(`\`${nome}\``);
  });
});

describe("il modello di asset/carte.css", () => {
  it("appena creato non cambia niente: tolti i commenti restano solo selettori vuoti", () => {
    const senzaCommenti = modelloCss().replace(/\/\*[\s\S]*?\*\//g, "");
    expect(senzaCommenti).not.toMatch(/[:;]/);
    // E i commenti sono chiusi bene: nessun «*/» spaiato che ne chiuda uno a metà.
    expect(modelloCss().match(/\/\*/g)!.length).toBe(modelloCss().match(/\*\//g)!.length);
  });

  it("ogni manopola del modello esiste davvero nel foglio del gioco", () => {
    const carta = /\n\.carta \{([\s\S]*?)\n\}/.exec(CSS_GIOCO)![1];
    for (const [nome] of MANOPOLE) expect(carta, nome).toContain(`${nome}:`);
  });
});
