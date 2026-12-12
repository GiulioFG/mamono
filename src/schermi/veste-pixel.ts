import type { SerieBusta } from "../carte/buste.ts";

/**
 * I DISEGNI A PIXEL della veste (12/12/2026): il prisma e le scintille della cromatica, le
 * cornici di metallo della Maestria, le tre buste. Nei fogli di stile sono variabili con dentro
 * un SVG (`--mm-prisma`, `--mae-oro-angolo`, `--busta-corona`, …): lì un disegno è una riga
 * illeggibile, e per spostare un quadretto bisognerebbe rifarla a mano. La SORGENTE sta qui, come
 * mappe di caratteri (una riga di testo = una riga di quadretti) o come poche regole che le
 * disegnano.
 *
 * Dopo aver cambiato un disegno: `node scripts/veste-pixel.ts`, che riscrive le variabili nei
 * fogli. `test/veste-pixel.test.ts` è rosso finché i fogli non dicono quello che dice questo file.
 *
 * Niente del gioco passa di qui a tempo di esecuzione: è un modulo senza importazioni vere (solo un
 * tipo), che gira uguale in Node e nel browser.
 */

/** Il filo scuro di tutti i disegni: il blu notte più profondo dell'interfaccia. */
const FILO = "#0a061e";

/**
 * Una mappa di caratteri come SVG: ogni carattere è un quadretto del colore che `colori` gli dà, il
 * punto è vuoto. Un tracciato per colore, fatto di rettangoli: i quadretti vicini di una riga si
 * uniscono, e il tratto uguale della riga sotto allunga lo stesso rettangolo. Senza, una busta
 * (50×70, con le righe della saldatura e i fianchi tutti di un colore) pesava 22 kB; così sta
 * sotto i 9. `crispEdges` perché ingrandito resti a quadretti.
 */
export function svgDaMappa(righe: readonly string[], colori: Record<string, string>): string {
  const larghezza = righe[0].length;
  /** I rettangoli per colore; `aperti` sono quelli che la riga di prima ha lasciato allungabili, per `x-larghezza`. */
  const rettangoli = new Map<string, Array<{ x: number; y: number; l: number; a: number }>>();
  let aperti = new Map<string, { x: number; y: number; l: number; a: number }>();
  righe.forEach((riga, y) => {
    if (riga.length !== larghezza) throw new Error(`Riga ${y} lunga ${riga.length}, le altre ${larghezza}: «${riga}»`);
    const adesso = new Map<string, { x: number; y: number; l: number; a: number }>();
    for (let x = 0; x < larghezza; ) {
      const c = riga[x];
      let fine = x;
      while (fine < larghezza && riga[fine] === c) fine++;
      if (c !== ".") {
        if (!colori[c]) throw new Error(`Nessun colore per «${c}» (riga ${y})`);
        const chiave = `${c}:${x}:${fine - x}`;
        const sopra = aperti.get(chiave);
        if (sopra) sopra.a++;
        const r = sopra ?? { x, y, l: fine - x, a: 1 };
        if (!sopra) {
          if (!rettangoli.has(c)) rettangoli.set(c, []);
          rettangoli.get(c)!.push(r);
        }
        adesso.set(chiave, r);
      }
      x = fine;
    }
    aperti = adesso;
  });
  const corpo = [...rettangoli].map(([c, rr]) => `<path fill='${colori[c]}' d='${rr.map((r) => `M${r.x} ${r.y}h${r.l}v${r.a}h-${r.l}z`).join("")}'/>`).join("");
  return `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${larghezza} ${righe.length}' shape-rendering='crispEdges'>${corpo}</svg>`;
}

/** Un SVG come valore di una proprietà CSS: `url("data:…")`, con solo i caratteri che vanno protetti. */
export function urlSvg(svg: string): string {
  return `url("data:image/svg+xml,${svg.replace(/%/g, "%25").replace(/#/g, "%23").replace(/</g, "%3C").replace(/>/g, "%3E").replace(/"/g, "'")}")`;
}

/** La stessa mappa girata di un quarto: le righe diventano colonne (il lato di una cornice → il fianco). */
function girata(righe: readonly string[]): string[] {
  return [...righe[0]].map((_, x) => righe.map((r) => r[x]).join(""));
}

// ── La cromatica ────────────────────────────────────────────────────────────────────────────

/** I sei colori del bordo prismatico, nell'ordine in cui scorrono. */
export const COLORI_PRISMA = ["#ff7ab8", "#ffb066", "#ffe87a", "#7dffb0", "#6fd4ff", "#b48cff"] as const;

/** Il prisma: sei colori a scala, uno per diagonale. Si ripete da solo in tutte le direzioni. */
function mappaPrisma(): string[] {
  return COLORI_PRISMA.map((_, y) => COLORI_PRISMA.map((_, x) => String((x + y) % COLORI_PRISMA.length)).join(""));
}

/** La scintilla a quattro punte: il cuore bianco, le punte giallo chiaro, un alone scuro che la stacca dai disegni chiari. */
const SCINTILLA = ["...aaa...", "...aga...", "..aabaa..", "aaabbbaaa", "agbbbbbga", "aaabbbaaa", "..aabaa..", "...aga...", "...aaa..."];

/** I brillantini del velo olografico: due crocette e sei punti sparsi, che si ripetono. */
function mappaBrillantini(): string[] {
  const g = Array.from({ length: 24 }, () => Array<string>(24).fill("."));
  for (const [x, y] of [[4, 5], [17, 15]]) for (const [dx, dy] of [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]]) g[y + dy][x + dx] = "b";
  for (const [x, y] of [[15, 3], [8, 19], [21, 9], [11, 11], [1, 14], [20, 21]]) g[y][x] = "b";
  return g.map((r) => r.join(""));
}

// ── Le cornici della Maestria ───────────────────────────────────────────────────────────────

/** I tre toni di ogni metallo (chiaro, pieno, scuro), il suo riflesso e, per l'oro, la gemma. */
export const METALLI = {
  bronzo: { O: FILO, L: "#f0b070", M: "#c8793a", D: "#8a4a1e" },
  argento: { O: FILO, L: "#f4f8ff", M: "#c9d3e6", D: "#7d879c", W: "#ffffff" },
  oro: { O: FILO, L: "#fff0a8", M: "#f2c94c", D: "#a8791a", W: "#ffffff", p: "#f8bfd3", g: "#f4a3c0", R: "#b0527c" },
} as const;
export type Metallo = keyof typeof METALLI;

/** La borchia dell'angolo, 9×9: liscia con un chiodo (bronzo), a punta di diamante (argento), con la gemma (oro). */
const ANGOLI: Record<Metallo, string[]> = {
  bronzo: ["OOOOOOOOO", "OLLLLLLMO", "OLMMMMMDO", "OLMLLMMDO", "OLMLMDMDO", "OLMMDDMDO", "OLMMMMMDO", "OMDDDDDDO", "OOOOOOOOO"],
  argento: ["OOOOOOOOO", "OWWWWWWLO", "OWLLLLLDO", "OWLMDMLDO", "OWLDWDLDO", "OWLMDMLDO", "OWLLLLLDO", "OLDDDDDDO", "OOOOOOOOO"],
  oro: ["OOOOOOOOO", "OWWWWWWLO", "OWLDDDDDO", "OWDWpgDDO", "OWDpgRDDO", "OWDgRRDDO", "OWDDDDMDO", "OLDDDDDDO", "OOOOOOOOO"],
};
/** Un tratto di lato, 9×6, che si ripete: liscio (bronzo), col ribattino (argento), a cordone (oro). */
const LATI: Record<Metallo, string[]> = {
  bronzo: ["OOOOOOOOO", "LLLLLLLLL", "MMMMMMMMM", "MMMMMMMMM", "DDDDDDDDD", "OOOOOOOOO"],
  argento: ["OOOOOOOOO", "LLLLLLLLL", "MMMMWMMMM", "MMMMDMMMM", "DDDDDDDDD", "OOOOOOOOO"],
  oro: ["OOOOOOOOO", "LLLLLLLLL", "LMMMMDMMM", "MLMMMMDMM", "DDDDDDDDD", "OOOOOOOOO"],
};
/** La medaglia davanti al livello, nella scheda: un disco del metallo con un rombo inciso. */
const MEDAGLIA = ["...OOOOO...", "..OLLLLMO..", ".OLLMMMMDO.", "OLLMMDMMMDO", "OLMMDLDMMDO", "OLMDLLLDMDO", "OLMMDLDMMDO", "OMMMMDMMDDO", ".OMMMMMDDO.", "..OMDDDDO..", "...OOOOO..."];
/** Il rombo d'oro del dorso del livello 4, su un retino del blu della notte. */
const ROMBO_DORSO = [
  "r.r.r.r.r.r.r",
  ".r.r.rOr.r.r.",
  "r.r.rOLOr.r.r",
  ".r.rOLMMOr.r.",
  "r.rOLMWMDOr.r",
  ".rOLMWWWMDOr.",
  "rOLMWWpWWMDOr",
  ".rOMMWWWMDOr.",
  "r.rOMMWMDOr.r",
  ".r.rOMMDOr.r.",
  "r.r.rOMOr.r.r",
  ".r.r.rOr.r.r.",
  "r.r.r.r.r.r.r",
];

// ── Le buste ────────────────────────────────────────────────────────────────────────────────

/** Quanto è grande il disegno di una busta, in quadretti: 5:7 come la carta. */
export const BUSTA_LARGA = 50;
export const BUSTA_ALTA = 70;
/** Le righe della fascia del nome (comprese): `gioco.css` ci mette sopra la scritta, al 72% dell'altezza. */
export const FASCIA_BUSTA = [45, 55] as const;

/**
 * I colori di una busta. La carta metallizzata ha cinque toni (`h` il riflesso, `l`, `m`, `d`, `p`
 * il più profondo); `B` e `b` sono la fascia del nome e il suo filo; `k` e `r` il fondo e l'anello
 * del medaglione; le cifre sono i colori dell'emblema.
 */
const COLORI_BUSTE: Record<SerieBusta, Record<string, string>> = {
  sorgente: { O: FILO, w: "#ffffff", h: "#d8ffd0", l: "#8fe89a", m: "#5cc46b", d: "#2f8a6e", p: "#1f5a5e", B: "#12343c", b: "#d8ffd0", k: "#123a4a", r: "#c2f7c0", 1: "#ffffff", 2: "#bff4ff", 3: "#4fc3d8", 4: "#1f6f86", 5: "#9af08a", 6: "#3a9a4e" },
  abisso: { O: FILO, w: "#ffffff", h: "#c8d8ff", l: "#7f9cf0", m: "#3f5ab0", d: "#2e2f7a", p: "#2a1a50", B: "#150f38", b: "#c8d8ff", k: "#1a1040", r: "#a9bcff", 1: "#ffffff", 2: "#9ff0ff", 3: "#4aa8e8", 4: "#2a5cc0", 5: "#1c2f80" },
  corona: { O: FILO, w: "#ffffff", h: "#fff6c8", l: "#ffe07a", m: "#e8c84a", d: "#d0803a", p: "#b0402a", B: "#6a1a14", b: "#fff6c8", k: "#6a1a2a", r: "#ffe9a0", 1: "#ffffff", 2: "#fff0a8", 3: "#f2c94c", 4: "#a8791a", 5: "#f4a3c0", 6: "#7fe0ff" },
};

/** L'emblema di ogni serie, 16×16: la goccia col germoglio, l'onda, la corona. */
const EMBLEMI: Record<SerieBusta, string[]> = {
  sorgente: [
    "....OO....OO....",
    "...O55O..O55O...",
    "...O565OO565O...",
    "....O565565O....",
    ".....OO56OO.....",
    "......O22O......",
    ".....O2122O.....",
    "....O212223O....",
    "...O21222233O...",
    "...O21222333O...",
    "..O221223333O...",
    "..O222223334O...",
    "..O222233344O...",
    "...O3333344O....",
    "....O33344O.....",
    ".....OOOOO......",
  ],
  abisso: [
    "................",
    ".......OOOO.....",
    ".....OO2222OO...",
    "....O22112223O..",
    "...O2212OOO233O.",
    "..O2212O..OO33O.",
    "..O2222O....OO..",
    ".O2222223O......",
    ".O22223333OO....",
    "O22222333333OOO.",
    "O222233333333334",
    "O333333334444445",
    "O333333444444455",
    ".O33444444455555",
    "..OO44455555OOO.",
    "....OOOOOOOO....",
  ],
  corona: [
    "................",
    "..O....OO....O..",
    ".O2O..O22O..O2O.",
    ".O3O..O23O..O3O.",
    ".O33O.O33O.O33O.",
    ".O333O3333O333O.",
    ".O323333333334O.",
    ".O323333333334O.",
    ".O335336633534O.",
    ".O335336633534O.",
    ".O333333333334O.",
    ".O444444444444O.",
    ".O323333333334O.",
    ".O444444444444O.",
    "..OOOOOOOOOOOO..",
    "................",
  ],
};

/**
 * Una busta chiusa, come mappa: carta metallizzata coi denti e le saldature in alto e in basso, le
 * grinze sotto la saldatura, un medaglione con l'emblema della serie, la fascia del nome (vuota: il
 * nome lo scrive l'HTML, così resta testo) e tre stelline. La luce viene da sinistra: una striscia
 * di riflesso, poi il pieno, poi l'ombra a destra, coi passaggi a retino. Il filo scuro segue la
 * sagoma, denti compresi.
 */
export function mappaBusta(serie: SerieBusta): string[] {
  const g = Array.from({ length: BUSTA_ALTA }, () => Array<string>(BUSTA_LARGA).fill("."));
  const ultimaX = BUSTA_LARGA - 2;
  const ultimaY = BUSTA_ALTA - 2;
  const retino = (x: number, y: number, a: string, b: string) => ((x + y) % 2 ? a : b);
  /** Il tono della carta in una colonna: da sinistra ombra sottile, riflesso, pieno, ombra, fondo. */
  const carta = (x: number, y: number): string => {
    if (x <= 2) return "d";
    if (x <= 5) return "m";
    if (x <= 7) return "l";
    if (x <= 9) return "h";
    if (x <= 12) return "l";
    if (x <= 32) return "m";
    if (x <= 34) return retino(x, y, "m", "d");
    if (x <= 41) return "d";
    if (x <= 43) return retino(x, y, "d", "p");
    return "p";
  };
  for (let y = 1; y <= ultimaY; y++) {
    for (let x = 1; x <= ultimaX; x++) {
      const daSu = y - 1;
      const daGiu = ultimaY - y;
      const bordo = Math.min(daSu, daGiu);
      if (bordo === 0) {
        // I denti: due quadretti sì e due no.
        if ((x - 1) % 4 < 2) g[y][x] = x % 2 ? "l" : "d";
      } else if (bordo <= 5) {
        // La saldatura: righe verticali chiare e scure, più chiare sul filo di sopra.
        g[y][x] = x % 2 ? (bordo === 1 && daSu < daGiu ? "h" : "l") : "d";
      } else if (bordo === 6) {
        g[y][x] = "p";
      } else if (bordo === 7) {
        g[y][x] = daSu < daGiu ? "h" : carta(x, y);
      } else {
        g[y][x] = carta(x, y);
      }
    }
  }
  // Le grinze sotto la saldatura di sopra: una riga chiara e accanto la sua ombra.
  for (const [x, lunga] of [[6, 3], [15, 2], [22, 4], [29, 2], [37, 3], [43, 2]]) {
    for (let y = 9; y < 9 + lunga; y++) {
      g[y][x] = "h";
      g[y][x + 1] = "d";
    }
  }
  // Una scintilla sul lato in ombra.
  for (const [dx, dy] of [[0, -2], [0, -1], [-2, 0], [-1, 0], [1, 0], [2, 0], [0, 1], [0, 2]]) g[15 + dy][41 + dx] = "h";
  g[15][41] = "w";
  // Il medaglione: fondo scuro, anello chiaro, filo; dentro l'emblema.
  const cx = 24.5;
  const cy = 28.5;
  for (let y = 1; y <= ultimaY; y++) {
    for (let x = 1; x <= ultimaX; x++) {
      const dist = Math.hypot(x - cx, y - cy);
      if (dist <= 10.6) g[y][x] = "k";
      else if (dist <= 12.2) g[y][x] = "r";
      else if (dist <= 13.2) g[y][x] = "O";
    }
  }
  EMBLEMI[serie].forEach((riga, dy) => [...riga].forEach((c, dx) => c !== "." && (g[21 + dy][17 + dx] = c)));
  // La fascia del nome, da un fianco all'altro, e le tre stelline sotto.
  const [su, giu] = FASCIA_BUSTA;
  for (let x = 1; x <= ultimaX; x++) {
    for (let y = su; y <= giu; y++) g[y][x] = y === su || y === giu ? "O" : y === su + 1 || y === giu - 1 ? "b" : "B";
  }
  for (const x of [16, 24, 32]) {
    for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) g[59 + dy][x + dx] = "h";
    g[59][x] = "w";
  }
  // Il filo scuro: ogni quadretto vuoto che tocca la busta.
  const pieno = g.map((r) => r.map((c) => c !== "."));
  for (let y = 0; y < BUSTA_ALTA; y++) {
    for (let x = 0; x < BUSTA_LARGA; x++) {
      if (pieno[y][x]) continue;
      if (pieno[y - 1]?.[x] || pieno[y + 1]?.[x] || pieno[y][x - 1] || pieno[y][x + 1]) g[y][x] = "O";
    }
  }
  return g.map((r) => r.join(""));
}

// ── Le variabili dei fogli ──────────────────────────────────────────────────────────────────

/** Una variabile CSS con un disegno: in quale foglio di `src/schermi/` sta, come si chiama, cosa vale. */
export interface VariabileVeste {
  foglio: "gioco.css" | "collezione.css";
  nome: string;
  valore: string;
}

/** Tutti i disegni, come variabili dei fogli: è l'elenco che lo script scrive e che il test confronta. */
export function variabiliVeste(): VariabileVeste[] {
  const prisma = Object.fromEntries(COLORI_PRISMA.map((c, i) => [String(i), c]));
  const voci: VariabileVeste[] = [
    { foglio: "gioco.css", nome: "--mm-prisma", valore: urlSvg(svgDaMappa(mappaPrisma(), prisma)) },
    { foglio: "gioco.css", nome: "--mm-scintilla", valore: urlSvg(svgDaMappa(SCINTILLA, { a: "#0a061e99", g: "#fff3a8", b: "#ffffff" })) },
    { foglio: "gioco.css", nome: "--mm-brillantini", valore: urlSvg(svgDaMappa(mappaBrillantini(), { b: "#ffffff" })) },
  ];
  for (const serie of Object.keys(COLORI_BUSTE) as SerieBusta[]) {
    voci.push({ foglio: "gioco.css", nome: `--busta-${serie}`, valore: urlSvg(svgDaMappa(mappaBusta(serie), COLORI_BUSTE[serie])) });
  }
  for (const m of Object.keys(METALLI) as Metallo[]) {
    const colori = METALLI[m] as Record<string, string>;
    voci.push(
      { foglio: "collezione.css", nome: `--mae-${m}-angolo`, valore: urlSvg(svgDaMappa(ANGOLI[m], colori)) },
      { foglio: "collezione.css", nome: `--mae-${m}-lato`, valore: urlSvg(svgDaMappa(LATI[m], colori)) },
      { foglio: "collezione.css", nome: `--mae-${m}-fianco`, valore: urlSvg(svgDaMappa(girata(LATI[m]), colori)) },
      { foglio: "collezione.css", nome: `--mae-${m}-medaglia`, valore: urlSvg(svgDaMappa(MEDAGLIA, colori)) },
    );
  }
  voci.push({ foglio: "collezione.css", nome: "--mae-dorso", valore: urlSvg(svgDaMappa(ROMBO_DORSO, { ...METALLI.oro, r: "#2a1d58" })) });
  return voci;
}
