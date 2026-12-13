import { describe, expect, it } from "vitest";
/**
 * La veste a pixel del «giro quasi finale» (12/12/2026): bordi cromatici, bordi della Maestria e
 * buste. Sono fogli di stile, quindi qui non si prova «com'è bello»: si fissano le poche cose che
 * si rompono senza che nessuno se ne accorga guardando una carta sola (quante animazioni girano
 * nell'album, le misure che non devono cambiare, il disegno che a riposo resta pulito).
 */
import { readFileSync } from "node:fs";
import { htmlBusta } from "../src/schermi/carta-vista.ts";
import { BUSTA_ALTA, BUSTA_LARGA, FASCIA_BUSTA, mappaBusta, variabiliVeste } from "../src/schermi/veste-pixel.ts";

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

  // Il bordo a prisma e le scintille sono a pixel; il VELO olografico sopra il disegno no: è la
  // carta, e dal 13/12/2026 le carte sono fluide (come il saluto delle buste, `in-scena`).
  it("il bordo e le scintille vanno a scatti, anche in campo e nella busta; il velo olografico è liscio", () => {
    for (const [nome, css] of [["gioco.css", gioco], ["duello.css", duello], ["collezione.css", collezione]] as const) {
      for (const [sel, c] of regole(css)) {
        if (!/cromatica/.test(sel) || /carta-olo|in-scena/.test(sel)) continue;
        for (const [a] of c.matchAll(/animation:\s*(?!\s|none)[^;]+;/g)) expect(a, `${nome}: ${sel}`).toMatch(/steps\(\d+\)/);
      }
    }
    expect(corpo(collezione, ".buste-tavolo.cromatica .buste-aura")).toMatch(/animation: buste-ruota [\d.]+s steps\(\d+\) infinite;/);
    const velo = regole(gioco).filter(([sel, c]) => /carta-olo/.test(sel) && /animation: olo-fascia/.test(c));
    expect(velo.length).toBeGreaterThan(0);
    expect(velo.at(-1)![1]).toMatch(/animation: olo-fascia [\d.]+s ease-in-out infinite;/);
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
    // I pezzi a quadretti della scheda (interfaccia, a pixel).
    const angolo = (m: string) => new RegExp(`--mae-${m}-angolo: url\\("([^"]+)"\\)`).exec(collezione)?.[1] ?? "";
    const colori = (svg: string) => new Set(svg.match(/fill='%23[0-9a-f]{6}'/g)).size;
    expect(colori(angolo("bronzo"))).toBeLessThan(colori(angolo("argento")));
    expect(colori(angolo("argento"))).toBeLessThan(colori(angolo("oro")));
    // La cornice liscia attorno alla carta (dal 13/12/2026): argento e oro hanno più strati di
    // fondo del bronzo (i ribattini l'uno, la gemma in cima e il cordone l'altro).
    const strati = (sel: string) => (corpo(collezione, sel).match(/background:([^;]+);/)?.[1] ?? "").split(/,(?![^(]*\))/).length;
    const bronzo = strati(".album-carta--bronzo .carta::before, .album-carta--argento .carta::before, .album-carta--oro .carta::before");
    expect(bronzo).toBeLessThan(strati(".album-carta--argento .carta::before"));
    expect(bronzo).toBeLessThan(strati(".album-carta--oro .carta::before"));
    const oro = corpo(collezione, ".album-carta--oro .carta::before");
    expect(oro).toMatch(/var\(--mae-cordone\)/);
    expect(oro).toMatch(/var\(--mae-gemma\) center top/);
    const animate = regole(collezione).filter(([sel, c]) => /album-carta--(bronzo|argento|oro)/.test(sel) && /animation:\s*(?!\s|none)/.test(c));
    expect(animate.map(([sel]) => sel)).toEqual([".album-carta--oro .carta::before"]);
    // Liscio (è la carta), e fermo con «riduci movimento» e sotto il dito, dove la luce segue lui.
    expect(corpo(collezione, ".album-carta--oro .carta::before")).toMatch(/animation: maestria-oro 5s ease-in-out infinite;/);
    expect(collezione).toMatch(/@media \(prefers-reduced-motion: reduce\) \{\s*\.album-carta--oro \.carta::before \{\s*animation: none;/);
    expect(corpo(collezione, ".album-carta--oro .carta.inclinata::before")).toMatch(/animation: none;/);
    expect(corpo(collezione, ":is(.album-carta--bronzo, .album-carta--argento, .album-carta--oro) .carta.inclinata::before")).toMatch(/--mae-luce: calc\(75% - var\(--px\) \/ 2\);/);
  });

  it("la cornice sta fuori dalla carta e ne prende le misure: `--anello` è quello di prima", () => {
    const carta = corpo(collezione, ".album-carta--bronzo .carta, .album-carta--argento .carta, .album-carta--oro .carta");
    // Lo usano anche le cornici della traversata (traversata.css) per mettersi fuori dal metallo.
    expect(carta).toMatch(/--anello: calc\(var\(--w\) \* 0\.045\);/);
    expect(leggi("../src/schermi/traversata.css")).toContain("var(--anello)");
    const cornice = corpo(collezione, ".album-carta--bronzo .carta::before, .album-carta--argento .carta::before, .album-carta--oro .carta::before");
    expect(cornice).toMatch(/position: absolute;/);
    expect(cornice).toMatch(/pointer-events: none;/);
    expect(cornice).toMatch(/inset: calc\(var\(--a\) \* -1\);/);
    expect(cornice.match(/var\(--mae-borchia\)/g)).toHaveLength(4);
    // La maschera ad anello: la carta larga 100, l'anello 4,5 per lato (109 × 149), il buco con
    // l'angolo della carta (40/750 di 100 = 5,333) e il fuori con quello più l'anello.
    const maschera = /\n  mask: url\("([^"]+)"\)/.exec(cornice)?.[1] ?? "";
    expect(maschera).toContain("viewBox='0 0 109 149'");
    expect(maschera).toContain("preserveAspectRatio='none'");
    expect(maschera).toContain("fill-rule='evenodd'");
    expect(maschera).toMatch(/A5\.333 5\.333/);
    expect(maschera).toMatch(/A9\.833 9\.833/);
    // L'ombra la fa la carta: quella della cornice la maschera la taglierebbe.
    expect(cornice).not.toMatch(/box-shadow/);
    expect(carta).toMatch(/--carta-ombra:\s*0 0 0 calc\(var\(--anello\) \+ 1px\)/);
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

describe("le buste a pixel", () => {
  const SERIE = ["sorgente", "abisso", "corona"] as const;
  const premi = leggi("../src/schermi/premi.css");
  const busteTs = leggi("../src/schermi/buste.ts");
  /** La parte del foglio fra il commento della busta da aprire e il riepilogo: l'apertura e la rivelazione. */
  const apertura = collezione.slice(collezione.indexOf("LA BUSTA DA APRIRE"), collezione.indexOf(".buste-riepilogo-carta.doppione"));

  it("ogni serie ha il suo disegno a quadretti, 50 per 70, coi suoi colori", () => {
    const disegni = SERIE.map((s) => new RegExp(`--busta-${s}: url\\("data:image/svg\\+xml,([^"]+)"\\)`).exec(gioco)?.[1] ?? "");
    for (const d of disegni) {
      expect(d).toContain("viewBox='0 0 50 70'");
      expect(d).toContain("shape-rendering='crispEdges'");
    }
    expect(new Set(disegni).size).toBe(3);
    for (const s of SERIE) {
      const mappa = mappaBusta(s);
      expect(mappa).toHaveLength(BUSTA_ALTA);
      for (const riga of mappa) expect(riga).toHaveLength(BUSTA_LARGA);
      expect(corpo(gioco, `.busta-${s}`)).toContain(`--busta-disegno: var(--busta-${s});`);
    }
  });

  it("la busta tiene le misure di prima: cinque per sette, col suo bordo", () => {
    const busta = corpo(gioco, ".busta");
    expect(busta).toMatch(/aspect-ratio: 5 \/ 7;/);
    expect(busta).toMatch(/border: 0\.25em solid transparent;/);
    // Le misure delle bustine nelle altre schermate non si toccano: stanno nei loro fogli.
    expect(corpo(premi, ".premio-busta")).toMatch(/width: 0\.95em;\s*font-size: 0\.95em;\s*border-width: 0\.12em;/);
    expect(corpo(premi, ".bot-busta")).toMatch(/width: 52px;/);
  });

  it("il nome resta testo, a metà della fascia del disegno", () => {
    const html = htmlBusta("abisso", "du-busta");
    expect(html).toContain('class="busta busta-abisso du-busta"');
    expect(html).toContain('<span class="busta-titolo">Abisso</span>');
    expect(html).toContain('<span class="busta-lucido" aria-hidden="true"></span>');
    const meta = Math.round(((FASCIA_BUSTA[0] + FASCIA_BUSTA[1] + 1) / 2 / BUSTA_ALTA) * 100);
    expect(corpo(gioco, ".busta-titolo")).toContain(`top: ${meta}%;`);
    // La fascia del disegno è davvero lì: una riga tutta dello stesso tono, bordo a parte.
    const riga = mappaBusta("abisso")[FASCIA_BUSTA[0] + 3].slice(2, -2);
    expect(new Set(riga).size).toBe(1);
  });

  it("il luccichio passa solo sulla busta da aprire: in Bottega le buste stanno ferme", () => {
    for (const [nome, css] of [["gioco.css", gioco], ["collezione.css", collezione], ["premi.css", premi]] as const) {
      for (const [sel, c] of regole(css)) {
        if (!sel.includes("busta-lucido") || !/animation:\s*(?!\s|none)/.test(c)) continue;
        expect(sel, nome).toBe(".buste-busta .busta-lucido");
      }
    }
    expect(corpo(collezione, ".buste-busta.aperta .busta-lucido")).toMatch(/animation: none;/);
  });

  // La busta, lo strappo, l'aura e le scritte sono a pixel; la CARTA che si gira (il giro, il suo
  // lampo, il saluto) è liscia dal 13/12/2026: «carte fluide, resto a pixel».
  const sullaCarta = (sel: string) => /buste-giro|buste-fronte|\.carta\b/.test(sel);
  it("apertura e rivelazione vanno a scatti, fuori dalla carta che si gira", () => {
    let viste = 0;
    const resto = regole(apertura).filter(([sel]) => !sullaCarta(sel));
    for (const [sel, c] of resto) {
      for (const [, valore] of c.matchAll(/(?:animation|transition):\s*((?!\s*none)[^;]+);/g)) {
        for (const pezzo of valore.split(/,(?![^(]*\))/)) {
          expect(pezzo, sel).toMatch(/steps\(\d+(, start)?\)/);
          viste++;
        }
      }
    }
    expect(viste).toBeGreaterThanOrEqual(15);
    for (const [sel, c] of resto) expect(c, sel).not.toMatch(/ease|linear |cubic-bezier/);
    expect(corpo(collezione, ".buste-giro.girata .buste-fronte::after")).toMatch(/animation: buste-flash [\d.]+s ease-out/);
  });

  it("lo strappo dura quanto dice buste.ts, e il giro pure", () => {
    // Quando finisce ogni pezzo dello strappo: ritardo + durata × ripetizioni. Le carte dopo la
    // prima hanno la stessa animazione e solo un ritardo loro.
    const aperta = regole(collezione).filter(([sel]) => sel.startsWith(".buste-busta.aperta"));
    const fine: number[] = [];
    let esce = 0;
    for (const [, c] of aperta) {
      const anim = /animation: (?!none)([\w-]+) ([^;]+);/.exec(c);
      if (!anim) continue;
      const [durata, dopo = 0] = [...anim[2].matchAll(/([\d.]+)s/g)].map((m) => Number(m[1]));
      const volte = Number(/\) (\d+)$/.exec(anim[2])?.[1] ?? 1);
      fine.push(dopo + durata * volte);
      if (anim[1] === "buste-esce") esce = durata;
    }
    expect(esce).toBeGreaterThan(0);
    for (const [, c] of aperta) {
      const ritardo = /animation-delay: ([\d.]+)s;/.exec(c)?.[1];
      if (ritardo) fine.push(Number(ritardo) + esce);
    }
    // Scossa, cima, corpo, lampo e le tre carte.
    expect(fine).toHaveLength(7);
    const strappo = Number(/const STRAPPO_MS = (\d+);/.exec(busteTs)?.[1]);
    expect(Math.round(Math.max(...fine) * 1000)).toBe(strappo);
    const giro = Number(/const GIRO_MS = (\d+);/.exec(busteTs)?.[1]);
    // Dal 13/12/2026 il giro è fluido (la carta è l'unica cosa liscia), ma dura sempre GIRO_MS.
    expect(corpo(collezione, ".buste-giro")).toMatch(new RegExp(`transition: transform ${giro / 1000}s cubic-bezier\\(`));
  });

  it("dalla busta escono tre carte coperte, dietro il corpo e solo per bellezza", () => {
    const uscita = /<span class="buste-uscita" aria-hidden="true">(.+)<\/span>\s*<span class="buste-pezzo buste-corpo">/.exec(busteTs)?.[1] ?? "";
    expect(uscita.match(/htmlDorso\(\)/g)).toHaveLength(3);
    expect(corpo(collezione, ".buste-uscita")).toMatch(/pointer-events: none;/);
    // A riposo non si vedono: compaiono con l'animazione, che senza movimento salta alla fine.
    expect(corpo(collezione, ".buste-uscita .carta-dorso")).toMatch(/opacity: 0;/);
  });
});

describe("i disegni nei fogli sono quelli della sorgente", () => {
  it("ogni variabile di veste-pixel.ts sta nel suo foglio, uguale (sennò: node scripts/veste-pixel.ts)", () => {
    const fogli = { "gioco.css": gioco, "collezione.css": collezione };
    const voci = variabiliVeste();
    expect(voci.length).toBeGreaterThanOrEqual(19);
    for (const v of voci) expect(fogli[v.foglio].includes(`${v.nome}: ${v.valore};`), `${v.foglio} ${v.nome}`).toBe(true);
  });
});
