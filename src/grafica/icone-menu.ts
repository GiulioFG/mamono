/**
 * Le icone a pixel dei menu (12/12/2026, il giro quasi finale): ogni voce che prima era solo una
 * parola ha il suo disegno, 12×12 quadretti. Sono scritte a lettere, una riga di testo per riga
 * di quadretti, così si correggono a occhio; `svgIconaMenu` le trasforma in un SVG a spigoli vivi
 * (`shape-rendering="crispEdges"`), che resta netto a qualunque misura senza un file per icona.
 *
 * La tavolozza è quella dei riquadri (`gioco.css`): contorno scuro, luce in alto a sinistra.
 * Un'icona nuova = una voce in `DISEGNI`; il test controlla che ogni riga sia lunga 12 e che ogni
 * lettera sia nella tavolozza.
 */

export const LATO_ICONA = 12;

/** Le lettere dei disegni. Il punto è il vuoto. */
export const TAVOLOZZA_ICONE: Record<string, string> = {
  k: "#0a061e", // contorno
  w: "#fff0f5", // chiaro
  r: "#f4a3c0", // rosa
  R: "#b9688c", // rosa in ombra
  o: "#f2c94c", // oro
  O: "#a8791a", // oro in ombra
  y: "#fff0a8", // oro in luce
  v: "#9684cc", // viola in luce
  V: "#5a4a8a", // viola in ombra
  b: "#6ab0f0", // blu
  B: "#3a6ab0", // blu in ombra
  g: "#7fe08a", // verde
  G: "#3f9a5a", // verde in ombra
  n: "#a8703e", // cuoio
  N: "#6a4226", // cuoio in ombra
  c: "#f4ecd6", // carta
  C: "#cfc19c", // carta in ombra
  f: "#ff8a5a", // fiamma
};

const DISEGNI = {
  // Due carte, una dietro l'altra.
  mazzi: [
    "....kkkkkkk.",
    "....kvvvvVk.",
    "..kkkkkkkVk.",
    "..kccccCkVk.",
    "..kcrrcCkVk.",
    "..kcrrcCkVk.",
    "..kccccCkVk.",
    "..kcccrCkVk.",
    "..kcccrCkkk.",
    "..kccccCk...",
    "..kkkkkkk...",
    "............",
  ],
  // Un libro chiuso col fregio d'oro.
  album: [
    "............",
    ".kkkkkkkkkk.",
    ".kRrrrrrrrk.",
    ".kRryyyyrrk.",
    ".kRryrryrrk.",
    ".kRryyyyrrk.",
    ".kRrrrrrrrk.",
    ".kRrrrrrrrk.",
    ".kRkkkkkkkk.",
    ".kcccccccCk.",
    ".kkkkkkkkkk.",
    "............",
  ],
  // Il sacchetto delle Monetine.
  bottega: [
    "............",
    "....kkkk....",
    "...knnnnk...",
    "....kNNk....",
    "...knnnnk...",
    "..knnyonnk..",
    ".knnyoooNNk.",
    ".knnoooOnNk.",
    ".knnoooOnNk.",
    ".knnnoOnNNk.",
    "..kNNNNNNk..",
    "...kkkkkk...",
  ],
  // Una spada: la sfida.
  sfide: [
    ".........kk.",
    "........kwwk",
    ".......kwwk.",
    "......kwwk..",
    ".....kwwk...",
    ".k..kwwk....",
    "kokkwwk.....",
    ".kookk......",
    ".kNkook.....",
    "kNk.kok.....",
    "kk...k......",
    "............",
  ],
  // La coppa.
  obiettivi: [
    "............",
    ".kkkkkkkkkk.",
    ".koyooooOOk.",
    "kkoyooooOOkk",
    "kokyooooOkok",
    "kkkoyoooOkkk",
    "..koyoooOk..",
    "...kooOOk...",
    "....koOk....",
    "....koOk....",
    "..kkoooOkk..",
    "..kkkkkkkk..",
  ],
  // L'ingranaggio.
  opzioni: [
    "....kkkk....",
    ".kk.kvvk.kk.",
    "kvvkkvvkkvVk",
    "kvvvvvvvvvVk",
    ".kvvkkkkvVk.",
    "kkvvk..kvVkk",
    "kvvvk..kvVVk",
    "kkvvk..kvVkk",
    ".kvvkkkkvVk.",
    "kvvvVVVVVVVk",
    "kvVkkVVkkVVk",
    ".kk.kkkk.kk.",
  ],
  // La montagna con la bandierina in cima: la Scalata.
  scalata: [
    ".....kk.....",
    ".....krrk...",
    ".....krk....",
    ".....kk.....",
    "....kwwk....",
    "...kwwvvk...",
    "...kwvvVk...",
    "..kvvvvVVk..",
    "..kvvvVVVk..",
    ".kvvvVVVVVk.",
    "kvvvVVVVVVVk",
    "kkkkkkkkkkkk",
  ],
  // La barca a vela: la Seconda traversata.
  traversata: [
    ".....k......",
    ".....kk.....",
    ".....kwk....",
    ".....kwwk...",
    ".....kwwCk..",
    ".....kwCCCk.",
    ".....kkkkkk.",
    ".....k......",
    "kkkkkkkkkkkk",
    ".knnnnnnnNk.",
    "..kNNNNNNk..",
    "bBbbBbbBbbBb",
  ],
  // Il sole: la Scalata del giorno.
  giorno: [
    ".....oo.....",
    ".o...oo...o.",
    "..o.kkkk.o..",
    "...kyyook...",
    "..kyyooook..",
    "o.kyoooOOk.o",
    "o.kyoooOOk.o",
    "..kooooOOk..",
    "...kooOOk...",
    "..o.kkkk.o..",
    ".o...oo...o.",
    ".....oo.....",
  ],
  // La pergamena: il diario.
  diario: [
    "............",
    ".kkkkkkkkk..",
    "kcCkcccccCk.",
    "kcCkcNNNcCk.",
    ".kkkcccccCk.",
    "...kcNNNNCk.",
    "...kcccccCk.",
    "...kcNNNcCkk",
    "...kcccckcCk",
    "...kkkkkkcCk",
    "....kCCCCCCk",
    ".....kkkkkk.",
  ],
  // Le isole viste dal mare: la scelta della regione.
  isole: [
    "............",
    "......kk....",
    ".....kggk...",
    "....kgggGk..",
    "..kkkgGGGk..",
    ".kggkkkkkkk.",
    "kgggGkoooOk.",
    "kkkkkkkkkkkk",
    "bBbbbbBbbbbB",
    "bbbBbbbbbBbb",
    "BbbbbBbbbbbB",
    "............",
  ],
  // Il lucchetto.
  lucchetto: [
    "............",
    "....kkkk....",
    "...kvvvVk...",
    "..kvk..kVk..",
    "..kvk..kVk..",
    ".kkkkkkkkkk.",
    ".koyooooOOk.",
    ".koookkoOOk.",
    ".koookkoOOk.",
    ".koooooOOOk.",
    ".kkkkkkkkkk.",
    "............",
  ],
  // La stella.
  stella: [
    ".....kk.....",
    "....kyyk....",
    "....kyok....",
    "kkkkkyokkkkk",
    "kyyyyooooOOk",
    ".kyooooooOk.",
    "..kyoooOOk..",
    "..kyooooOk..",
    ".kyookkoOOk.",
    ".kyokk.kkOk.",
    "kkkk....kkkk",
    "............",
  ],
  // Il dorso di una carta: viola col sigillo d'oro al centro.
  dorsi: [
    "............",
    "..kkkkkkkk..",
    "..kvvvvvVk..",
    "..kvVVVVVk..",
    "..kvVyyVVk..",
    "..kvyooOVk..",
    "..kvyooOVk..",
    "..kvVOOVVk..",
    "..kvVVVVVk..",
    "..kVVVVVVk..",
    "..kkkkkkkk..",
    "............",
  ],
  // La fiamma del faro.
  faro: [
    ".....kk.....",
    "....kyyk....",
    "...kyyffk...",
    "...kkkkkk...",
    "....kwwk....",
    "....krRk....",
    "....kwCk....",
    "...kwwCCk...",
    "...krrRRk...",
    "..kwwwCCCk..",
    "..kkkkkkkk..",
    ".kkkkkkkkkk.",
  ],
  // Le tappe della Scalata. Due lame incrociate: il duello.
  duello: [
    "kk........kk",
    "kwk......kwk",
    ".kwk....kwk.",
    "..kwk..kwk..",
    "...kwkkwk...",
    "....kwwk....",
    "....kwwk....",
    "...kwkkwk...",
    ".kkwk..kwkk.",
    "kokk....kkok",
    "koOk....kOok",
    ".kk......kk.",
  ],
  // Uno scudo: il miniboss.
  miniboss: [
    "............",
    ".kkkkkkkkkk.",
    ".kbbbbbBBBk.",
    ".kbwbbbBBBk.",
    ".kbbyooBBBk.",
    ".kbbyooOBBk.",
    ".kbbooOOBBk.",
    ".kbbbbBBBBk.",
    "..kbbbBBBk..",
    "...kbbBBk...",
    "....kkkk....",
    "............",
  ],
  // La corona: il boss dell'isola.
  boss: [
    "............",
    ".k...kk...k.",
    "kok.kyyk.kok",
    "kok.kyok.kok",
    "kyokkyokkyOk",
    "kyooyyoooOOk",
    "kyoooooooOOk",
    "kyofooboorOk",
    "kyoooooooOOk",
    "kkkkkkkkkkkk",
    "kOOOOOOOOOOk",
    "kkkkkkkkkkkk",
  ],
  // Il punto di domanda: la sorpresa.
  sorpresa: [
    "...kkkkkk...",
    "..kyyyyook..",
    ".kyokkkkoOk.",
    ".kkk...koOk.",
    "......kyoOk.",
    ".....kyoOk..",
    "....kyoOk...",
    "....kkkkk...",
    "....kyoOk...",
    "....kyoOk...",
    "....kkkkk...",
    "............",
  ],
  // Il manubrio: l'allenamento (la tappa del 12/12/2026), i pesi chiari e la sbarra di legno.
  allenamento: [
    "............",
    "............",
    ".kk......kk.",
    "kcCk....kcCk",
    "kcCkkkkkkcCk",
    "kwcnnnnnncCk",
    "kcCNNNNNNcCk",
    "kcCkkkkkkcCk",
    "kcCk....kcCk",
    ".kk......kk.",
    "............",
    "............",
  ],
  // La bandiera della partenza.
  partenza: [
    "............",
    "..kk........",
    "..kwkkkkkk..",
    "..kwgggggGk.",
    "..kwggggGk..",
    "..kwgggggGk.",
    "..kwkkkkkk..",
    "..kwk.......",
    "..kwk.......",
    "..kwk.......",
    ".kkCkk......",
    ".kkkkk......",
  ],
} as const satisfies Record<string, readonly string[]>;

export type IconaMenu = keyof typeof DISEGNI;

/** I nomi delle icone che ci sono. */
export const ICONE_MENU = Object.keys(DISEGNI) as IconaMenu[];

/** Le righe a lettere di un'icona: per il test, e per chi vuole ridisegnarla altrove. */
export function disegnoIcona(nome: IconaMenu): readonly string[] {
  return DISEGNI[nome];
}

const FATTE = new Map<IconaMenu, string>();

/**
 * L'icona come SVG: un rettangolo per ogni fila di quadretti dello stesso colore (non uno per
 * quadretto: un'icona viene 40–60 rettangoli invece di 144).
 */
export function svgIconaMenu(nome: IconaMenu): string {
  const nota = FATTE.get(nome);
  if (nota) return nota;
  const pezzi: string[] = [];
  DISEGNI[nome].forEach((riga, y) => {
    let x = 0;
    while (x < riga.length) {
      const lettera = riga[x];
      let fine = x + 1;
      while (fine < riga.length && riga[fine] === lettera) fine++;
      if (lettera !== ".") pezzi.push(`<rect x="${x}" y="${y}" width="${fine - x}" height="1" fill="${TAVOLOZZA_ICONE[lettera]}"/>`);
      x = fine;
    }
  });
  const svg = `<svg viewBox="0 0 ${LATO_ICONA} ${LATO_ICONA}" shape-rendering="crispEdges" aria-hidden="true" focusable="false">${pezzi.join("")}</svg>`;
  FATTE.set(nome, svg);
  return svg;
}

/** L'icona dentro il suo riquadro in linea: prende la misura dal testo intorno (`.icona-menu`). */
export function htmlIconaMenu(nome: IconaMenu, classe = ""): string {
  return `<span class="icona-menu${classe ? ` ${classe}` : ""}">${svgIconaMenu(nome)}</span>`;
}
