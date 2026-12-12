import { describe, expect, it } from "vitest";
/**
 * La veste a pixel del «giro quasi finale» (12/12/2026): bordi cromatici, bordi della Maestria e
 * buste. Sono fogli di stile, quindi qui non si prova «com'è bello»: si fissano le poche cose che
 * si rompono senza che nessuno se ne accorga guardando una carta sola (quante animazioni girano
 * nell'album, le misure che non devono cambiare, il disegno che a riposo resta pulito).
 */
import { readFileSync } from "node:fs";

const leggi = (percorso: string) => readFileSync(new URL(percorso, import.meta.url), "utf8").replace(/\r\n/g, "\n");
const gioco = leggi("../src/schermi/gioco.css");
const duello = leggi("../src/schermi/duello.css");
const collezione = leggi("../src/schermi/collezione.css");

/** Le regole di un foglio come coppie (selettore, corpo); i commenti via, i @keyframes anche. */
function regole(css: string): [string, string][] {
  const pulito = css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/@keyframes[^{]+\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, "");
  return [...pulito.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, sel, corpo]) => [sel.trim(), corpo] as [string, string]);
}
/** Il corpo della regola con quel selettore esatto. */
function corpo(css: string, selettore: string): string {
  const trovate = regole(css).filter(([sel]) => sel.replace(/\s+/g, " ") === selettore);
  expect(trovate.length, selettore).toBeGreaterThan(0);
  return trovate.map(([, c]) => c).join("\n");
}

describe("il bordo cromatico a pixel", () => {
  it("è un disegno a quadretti di sei colori, non un gradiente sfumato", () => {
    const prisma = /--mm-prisma: url\("data:image\/svg\+xml,([^"]+)"\)/.exec(gioco)?.[1] ?? "";
    expect(prisma).toContain("shape-rendering='crispEdges'");
    expect(new Set(prisma.match(/fill='%23[0-9a-f]{6}'/g)).size).toBe(6);
    expect(gioco).toMatch(/--carta-bordo-cromatica: var\(--mm-prisma\) 0 0 \/ 3em 3em;/);
    expect(corpo(duello, ".cr--cromatica .cr-arte::before")).toContain("var(--mm-prisma)");
  });

  it("non cambia le misure della carta: stesso spessore, e il disegno nella stessa finestra", () => {
    expect(gioco).toMatch(/--carta-spessore: 0\.35em;/);
    expect(corpo(gioco, ".carta.carta--immagine.cromatica")).toMatch(/padding: var\(--carta-spessore\);/);
    expect(corpo(gioco, ".carta-finestra .carta-img")).toMatch(/scale: 1\.06;/);
    // Il filo scuro sta fuori (un'ombra, non un bordo) e quello chiaro è un'ombra della finestra.
    expect(corpo(gioco, ".carta.cromatica")).toMatch(/box-shadow:\s*0 0 0 1px #0a061e,/);
    expect(corpo(gioco, ".carta.cromatica")).not.toMatch(/(^|[\s;])border(-width)?\s*:/);
    expect(corpo(gioco, ".carta-finestra")).toMatch(/box-shadow: 0 0 0 1px #fff6d8;/);
  });

  it("nell'album non gira niente da solo: sulle carte piccole si anima solo quella sotto il puntatore", () => {
    const animate = regole(gioco).filter(([sel, c]) => /cromatica|carta-olo/.test(sel) && /animation:\s*(?!\s|none)/.test(c));
    expect(animate.length).toBeGreaterThanOrEqual(4);
    for (const [sel] of animate) {
      for (const uno of sel.split(",")) expect(uno.trim(), uno).toMatch(/:not\(\.carta--piccola\)|\.inclinata/);
    }
  });

  it("le sue animazioni vanno a scatti, anche in campo e nella busta", () => {
    for (const [nome, css] of [["gioco.css", gioco], ["duello.css", duello], ["collezione.css", collezione]] as const) {
      for (const [sel, c] of regole(css)) {
        if (!/cromatica|carta-olo/.test(sel)) continue;
        for (const [a] of c.matchAll(/animation:\s*(?!\s|none)[^;]+;/g)) expect(a, `${nome}: ${sel}`).toMatch(/steps\(\d+\)/);
      }
    }
    expect(corpo(collezione, ".buste-tavolo.cromatica .buste-aura")).toMatch(/animation: buste-ruota [\d.]+s steps\(\d+\) infinite;/);
  });

  it("a riposo il velo olografico sta fuori dalla carta: il disegno resta quello dipinto", () => {
    const velo = corpo(gioco, ".carta-olo::before, .carta-olo::after");
    expect(velo).toMatch(/mask: linear-gradient\([^;]+\) -10% 0 \/ 300% 100%;/);
    expect(velo).not.toMatch(/animation/);
    // E la passata finisce lì, fuori: da 100% a −10%, senza rientrare.
    expect(gioco).toMatch(/@keyframes olo-fascia \{\s*0% \{[^}]*mask-position: 100% 0;\s*\}\s*70%,\s*100% \{[^}]*mask-position: -10% 0;\s*\}/);
  });

  it("le scintille stanno su tre angoli: il quarto è del segno ✦", () => {
    const scintille = corpo(gioco, ".carta.cromatica::after");
    expect(scintille.match(/var\(--mm-scintilla\)/g)).toHaveLength(3);
    expect(scintille).not.toMatch(/left [^,;]+ bottom/);
    expect(scintille).toMatch(/pointer-events: none;/);
  });
});

describe("le cornici di metallo della Maestria", () => {
  const TONI = {
    bronzo: ["f0b070", "c8793a", "8a4a1e"],
    argento: ["f4f8ff", "c9d3e6", "7d879c"],
    oro: ["fff0a8", "f2c94c", "a8791a"],
  };

  it("ogni metallo ha angolo, lato, fianco e medaglia a quadretti, coi suoi tre toni e il filo scuro", () => {
    for (const [metallo, toni] of Object.entries(TONI)) {
      for (const pezzo of ["angolo", "lato", "fianco", "medaglia"]) {
        const svg = new RegExp(`--mae-${metallo}-${pezzo}: url\\("data:image/svg\\+xml,([^"]+)"\\)`).exec(collezione)?.[1] ?? "";
        expect(svg, `${metallo} ${pezzo}`).toContain("shape-rendering='crispEdges'");
        for (const tono of [...toni, "0a061e"]) expect(svg, `${metallo} ${pezzo} ${tono}`).toContain(`fill='%23${tono}'`);
      }
    }
  });

  it("l'oro è il più ricco: la gemma, il cordone sui lati e il luccichio; bronzo e argento stanno fermi", () => {
    const angolo = (m: string) => new RegExp(`--mae-${m}-angolo: url\\("([^"]+)"\\)`).exec(collezione)?.[1] ?? "";
    const colori = (svg: string) => new Set(svg.match(/fill='%23[0-9a-f]{6}'/g)).size;
    expect(colori(angolo("bronzo"))).toBeLessThan(colori(angolo("argento")));
    expect(colori(angolo("argento"))).toBeLessThan(colori(angolo("oro")));
    const animate = regole(collezione).filter(([sel, c]) => /album-carta--(bronzo|argento|oro)/.test(sel) && /animation:\s*(?!\s|none)/.test(c));
    expect(animate.map(([sel]) => sel)).toEqual([".album-carta--oro .carta::before"]);
    // A scatti, e fermo con «riduci movimento».
    expect(collezione).toMatch(/@keyframes maestria-oro \{\s*0% \{[^}]*animation-timing-function: steps\(7\);/);
    expect(collezione).toMatch(/@media \(prefers-reduced-motion: reduce\) \{\s*\.album-carta--oro \.carta::before \{\s*animation: none;/);
  });

  it("la cornice sta fuori dalla carta e ne prende le misure: `--anello` è quello di prima", () => {
    const carta = corpo(collezione, ".album-carta--bronzo .carta, .album-carta--argento .carta, .album-carta--oro .carta");
    // Lo usano anche le cornici della traversata (traversata.css) per mettersi fuori dal metallo.
    expect(carta).toMatch(/--anello: calc\(var\(--w\) \* 0\.045\);/);
    expect(leggi("../src/schermi/traversata.css")).toContain("var(--anello)");
    const cornice = corpo(collezione, ".album-carta--bronzo .carta::before, .album-carta--argento .carta::before, .album-carta--oro .carta::before");
    expect(cornice).toMatch(/position: absolute;/);
    expect(cornice).toMatch(/pointer-events: none;/);
    expect(cornice.match(/var\(--mae-angolo\)/g)).toHaveLength(4);
  });

  it("la targhetta del livello non alza la cella dell'album: il margine si riprende l'imbottitura", () => {
    const targa = corpo(collezione, ":is(.album-carta--bronzo, .album-carta--argento, .album-carta--oro) .album-maestria");
    const [, mSu, mGiu] = /margin: -(\d+)px 0 -(\d+)px;/.exec(targa) ?? [];
    const [, pSu, pGiu] = /padding: (\d+)px \d+px (\d+)px;/.exec(targa) ?? [];
    expect([mSu, mGiu]).toEqual([pSu, pGiu]);
    expect(mSu).toBeDefined();
  });

  it("barra, scheda e dorso tengono le misure di prima", () => {
    const barra = corpo(collezione, ".album-maestria-barra, .maestria-barra");
    expect(barra).toMatch(/width: 64px;\s*height: 5px;/);
    expect(corpo(collezione, ".maestria-scheda .maestria-barra")).toMatch(/width: 100%;\s*height: 8px;/);
    const scheda = corpo(collezione, ".maestria-scheda");
    expect(scheda).toMatch(/padding: 10px 12px;\s*border: 3px solid var\(--mm-filo\);/);
    // I toni del metallo li mettono le classi dei metalli, scritte prima: qui li cancellerebbe.
    expect(scheda).not.toMatch(/--metallo/);
    const dorso = corpo(collezione, ".maestria-dorso");
    expect(dorso).toMatch(/width: 54px;\s*aspect-ratio: 5 \/ 7;\s*border: 3px solid;/);
    expect(dorso).toMatch(/padding: 3px;/);
  });
});
