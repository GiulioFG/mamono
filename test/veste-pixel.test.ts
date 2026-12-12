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
