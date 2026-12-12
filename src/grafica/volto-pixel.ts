import type { Aspetto } from "../avventura/personaggi.ts";

/**
 * Il volto a pixel di un personaggio, come celle di colore: la parte PURA del ritratto (niente
 * canvas, niente file del gioco), che `ritratto-personaggio.ts` mette poi in pagina. Sta in un file
 * suo perché quello importa le risorse del gioco, che fuori da Vite non si caricano: così la prova
 * un test e la disegna uno script con Node (il foglio di contatto dei volti).
 *
 * Dal 12/12/2026 (il «giro quasi finale»: «rifare i volti dei personaggi da sfidare», stile «pixel
 * art, ma più ricca») il mezzo busto è su una griglia 32×32 e non è più lo stesso modello ricolorato
 * per tutti. Prima era la figura di fronte degli sprite che camminavano nel mondo, 12×12 a tinte
 * piatte: quattro colori bastavano per trenta volti, ma si distinguevano solo dal colore, e grandi
 * sembravano un segnaposto. Adesso ognuno ha la SUA sagoma (acconciatura, cappello, barba, veste)
 * e il volto è sfumato: pelle, capelli e stoffa a tre toni, occhi col bianco e l'iride, la luce
 * dall'alto a sinistra uguale per tutti, il contorno viola notte attorno alla figura e uno sfondo
 * tinto del tipo della palestra.
 *
 * Il disegno è a strati, dal fondo in su: capelli dietro, busto, collo, testa, tratti del viso,
 * capelli davanti, cappello, accessori; poi il contorno e lo sfondo. Ogni colore esce da
 * `tinteRitratto`, così nessuna cella può avere una tinta che non è della tavolozza del personaggio.
 */

/** Il lato della griglia del ritratto, in celle. */
export const LATO_GRIGLIA = 32;
const N = LATO_GRIGLIA;
/** Il contorno: viola notte, non nero (su colori saturi il nero «sporca» il pixel art). */
const INCHIOSTRO = "#1b1430";

function rgb(colore: string): [number, number, number] {
  const n = parseInt(colore.slice(1, 7), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Il colore a metà strada verso `b` (t = 0 → a, t = 1 → b). Solo «#rrggbb». */
function verso(a: string, b: string, t: number): string {
  const x = rgb(a);
  const y = rgb(b);
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("")}`;
}
// Le ombre virano al viola e le luci al giallo caldo: è lo spostamento di tinta che fa sembrare
// «dipinto» un pixel art, invece dello stesso colore più scuro e più chiaro.
const ombra = (c: string, t: number) => verso(c, "#24163f", t);
const luce = (c: string, t: number) => verso(c, "#fff1cf", t);

/**
 * Tutti i colori che il ritratto di `a` può usare, per nome. Il disegno prende i colori solo da
 * qui: è la «tavolozza prevista» che il test controlla cella per cella.
 */
export function tinteRitratto(a: Aspetto): Record<string, string> {
  const cappello = a.cappello?.colore ?? a.capelli;
  const fregio = a.cappello?.fregio ?? "#f2c94c";
  const iride = a.occhi ?? "#4a2f22";
  const notte = "#140e2c";
  return {
    inchiostro: INCHIOSTRO,
    pelle: a.pelle,
    pelleOmbra: ombra(a.pelle, 0.24),
    pelleScura: ombra(a.pelle, 0.42),
    pelleLuce: luce(a.pelle, 0.38),
    guancia: verso(a.pelle, "#e8506e", 0.3),
    bocca: verso(a.pelle, "#7a1c34", 0.6),
    ciglio: verso(a.pelle, INCHIOSTRO, 0.82),
    // Barba appena accennata e capelli rasati: a metà fra la pelle e i capelli.
    ispida: verso(a.pelle, a.capelli, 0.4),
    rasato: verso(a.capelli, a.pelle, 0.32),
    capelli: a.capelli,
    capelliOmbra: ombra(a.capelli, 0.34),
    capelliScuri: ombra(a.capelli, 0.58),
    // Sui capelli scuri la luce è appena accennata: schiarirli quanto i biondi li ingrigiva a chiazze.
    capelliLuce: luce(a.capelli, 0.18 + 0.26 * (rgb(a.capelli).reduce((s, v) => s + v, 0) / 765)),
    sclera: "#f6f2ff",
    scleraOmbra: "#cfc6e6",
    iride,
    irideScura: ombra(iride, 0.5),
    veste: a.maglia,
    vesteOmbra: ombra(a.maglia, 0.3),
    vesteScura: ombra(a.maglia, 0.52),
    vesteLuce: luce(a.maglia, 0.32),
    dettaglio: a.dettaglio,
    dettaglioOmbra: ombra(a.dettaglio, 0.32),
    dettaglioLuce: luce(a.dettaglio, 0.35),
    cappello,
    cappelloOmbra: ombra(cappello, 0.32),
    cappelloScuro: ombra(cappello, 0.55),
    cappelloLuce: luce(cappello, 0.38),
    fregio,
    fregioOmbra: ombra(fregio, 0.35),
    fregioLuce: luce(fregio, 0.5),
    oro: "#f2c94c",
    oroOmbra: "#b07a1e",
    oroLuce: "#ffeeb0",
    // La montatura degli occhiali: scura, oppure d'oro dove il viso è già scuro di suo.
    montatura: a.occhiali === "oro" ? "#f2c94c" : verso(a.pelle, INCHIOSTRO, 0.82),
    metallo: "#8f98b0",
    metalloLuce: "#e4e9f5",
    bianco: "#ffffff",
    fondoLuce: verso(a.fondo, notte, 0.22),
    fondo: verso(a.fondo, notte, 0.42),
    fondoOmbra: verso(a.fondo, notte, 0.62),
    scintilla: luce(a.fondo, 0.6),
  };
}

type Tinte = Record<string, string>;
/**
 * Di che cosa è fatta una cella, per i passaggi che vengono dopo: l'ombra dei capelli cade solo
 * sulla pelle, il contorno gira attorno a tutto quello che non è vuoto.
 */
type Materia = "pelle" | "tratto" | "capelli" | "cappello" | "veste" | "cosa";
type Tratti = Array<[number, number, number]>;

/** La tela 32×32 su cui si dipinge a strati: chi arriva dopo copre chi c'era. */
class Tela {
  colore: Array<string | null> = new Array(N * N).fill(null);
  materia: Array<Materia | null> = new Array(N * N).fill(null);

  metti(x: number, y: number, c: string, m: Materia): void {
    if (x < 0 || y < 0 || x >= N || y >= N) return;
    this.colore[y * N + x] = c;
    this.materia[y * N + x] = m;
  }
  /** Una riga piena da `x0` a `x1` compresi; il colore può dipendere dalla cella. */
  riga(y: number, x0: number, x1: number, c: string | ((x: number, y: number) => string), m: Materia): void {
    for (let x = x0; x <= x1; x++) this.metti(x, y, typeof c === "string" ? c : c(x, y), m);
  }
  /** Tante righe insieme: `[y, x0, x1]` ciascuna. */
  righe(tratti: Tratti, c: string | ((x: number, y: number) => string), m: Materia): void {
    for (const [y, x0, x1] of tratti) this.riga(y, x0, x1, c, m);
  }
  punti(celle: Array<[number, number]>, c: string, m: Materia): void {
    for (const [x, y] of celle) this.metti(x, y, c, m);
  }
  che(x: number, y: number): Materia | null {
    return x < 0 || y < 0 || x >= N || y >= N ? null : this.materia[y * N + x];
  }
}

// ── La testa ─────────────────────────────────────────────────────────────────────────────────

/**
 * La testa, riga per riga: dalla calotta (righe 5-8, che i capelli coprono quasi sempre) al mento.
 * Le tre forme cambiano solo la mascella: è quanto basta perché due volti con gli stessi capelli
 * non abbiano la stessa sagoma.
 */
const CRANIO: Tratti = [
  [5, 13, 18],
  [6, 11, 20],
  [7, 10, 21],
  [8, 10, 21],
  [9, 10, 21],
  [10, 10, 21],
  [11, 10, 21],
  [12, 10, 21],
  [13, 10, 21],
  [14, 10, 21],
  [15, 10, 21],
  [16, 10, 21],
];
const MASCELLA: Record<NonNullable<Aspetto["viso"]>, Tratti> = {
  tondo: [
    [17, 10, 21],
    [18, 11, 20],
    [19, 12, 19],
    [20, 13, 18],
  ],
  squadrato: [
    [17, 10, 21],
    [18, 10, 21],
    [19, 11, 20],
    [20, 12, 19],
  ],
  fine: [
    [17, 11, 20],
    [18, 12, 19],
    [19, 13, 18],
    [20, 14, 17],
  ],
};

function testa(t: Tela, a: Aspetto, T: Tinte): void {
  const forma = [...CRANIO, ...MASCELLA[a.viso ?? "tondo"]];
  // La luce viene dall'alto a sinistra: l'ultima colonna a destra di ogni riga è in ombra.
  // Dalla mascella in giù l'ombra si allarga di una colonna: è quello che dà il tondo alla guancia.
  for (const [y, x0, x1] of forma) t.riga(y, x0, x1, (x) => (x === x1 || (y >= 17 && x === x1 - 1) ? T.pelleOmbra : T.pelle), "pelle");
  // Le orecchie, una colonna fuori dal viso: quella a destra in ombra.
  for (const y of [13, 14, 15]) {
    t.metti(9, y, y === 15 ? T.pelleOmbra : T.pelle, "pelle");
    t.metti(22, y, T.pelleOmbra, "pelle");
  }
  // La luce sulla tempia di sinistra, una colonna sola: sul viso niente celle chiare isolate, che a
  // schermo diventano macchie.
  for (const y of [11, 12, 13, 14]) t.metti(10, y, T.pelleLuce, "pelle");
}

/** Il collo, con l'ombra del mento in cima e sul lato destro. */
function collo(t: Tela, T: Tinte): void {
  for (const y of [21, 22, 23]) t.riga(y, 13, 18, (x) => (y === 21 || x >= 17 ? T.pelleOmbra : T.pelle), "pelle");
  t.riga(21, 14, 17, T.pelleScura, "pelle");
}

// ── Il viso ──────────────────────────────────────────────────────────────────────────────────

/**
 * Occhi, sopracciglia, naso e bocca. Gli occhi sono tre celle per due: il bianco ai lati e l'iride
 * al centro, col pixel di luce in alto; sopra, la riga delle ciglia che dà la forma. L'espressione
 * sposta le sopracciglia e cambia la bocca: a 32 pixel sono le uniche due cose che si leggono.
 */
function viso(t: Tela, a: Aspetto, T: Tinte): void {
  const e = a.espressione ?? "serio";
  // Su capelli molto chiari (bianchi, biondo platino) il tono più scuro sarebbe ancora grigio
  // chiaro: lì le sopracciglia prendono l'ombra dei capelli, che sulla pelle si legge lo stesso.
  const sopracciglio = rgb(a.capelli).every((v) => v > 190) ? T.capelliOmbra : T.capelliScuri;
  // Le sopracciglia: piatte, oppure inclinate verso il naso (deciso), oppure una alzata (ghigno).
  const sx: Array<[number, number]> = e === "deciso" ? [[12, 10], [13, 10], [14, 11]] : [[12, 10], [13, 10], [14, 10]];
  const dx: Array<[number, number]> =
    e === "deciso" ? [[17, 11], [18, 10], [19, 10]] : e === "ghigno" ? [[17, 9], [18, 9], [19, 10]] : [[17, 10], [18, 10], [19, 10]];
  t.punti([...sx, ...dx], sopracciglio, "tratto");

  // Gli occhi. Il bianco sta sul lato di fuori e l'iride, larga due celle, verso il naso: con
  // un'iride di una cella sola (la prima stesura) a 32 pixel l'occhio era un puntino.
  for (const sinistro of [true, false]) {
    const bianco = sinistro ? 12 : 19;
    const iride = sinistro ? 13 : 17;
    const x0 = sinistro ? 12 : 17;
    if (e === "calmo") {
      // Occhi socchiusi: la palpebra scende di una riga, dell'occhio resta la metà di sotto.
      t.riga(13, x0, x0 + 2, T.ciglio, "tratto");
      t.metti(bianco, 14, T.scleraOmbra, "tratto");
      t.riga(14, iride, iride + 1, T.iride, "tratto");
      continue;
    }
    // Con gli occhiali la riga delle ciglia non c'è: la fa già la montatura, e due righe scure una
    // sull'altra chiudevano l'occhio in una banda nera.
    if (!a.occhiali) t.riga(12, x0, x0 + 2, T.ciglio, "tratto");
    t.metti(bianco, 13, T.sclera, "tratto");
    t.metti(bianco, 14, T.scleraOmbra, "tratto");
    t.riga(13, iride, iride + 1, T.irideScura, "tratto");
    t.riga(14, iride, iride + 1, T.iride, "tratto");
    // Il pixel di luce sta nella cella dell'iride più lontana dal bianco: accanto al bianco si
    // fondeva con lui, e l'occhio sembrava guardare verso il naso.
    t.metti(sinistro ? iride + 1 : iride, 13, T.bianco, "tratto");
  }

  // Il naso: solo la sua ombra, a destra della punta.
  t.punti([[16, 15], [16, 16]], T.pelleOmbra, "tratto");

  // La bocca.
  const bocca: Record<NonNullable<Aspetto["espressione"]>, Array<[number, number]>> = {
    serio: [[14, 18], [15, 18], [16, 18], [17, 18]],
    deciso: [[14, 18], [15, 18], [16, 18], [17, 18], [13, 19]],
    sorriso: [[13, 17], [14, 18], [15, 18], [16, 18], [17, 18], [18, 17]],
    ghigno: [[14, 18], [15, 18], [16, 18], [17, 18], [18, 17]],
    calmo: [[14, 17], [15, 18], [16, 18], [17, 17]],
  };
  t.punti(bocca[e], T.bocca, "tratto");
  if (e === "sorriso" || e === "calmo" || a.guance) t.punti([[11, 16], [12, 16], [19, 16], [20, 16]], T.guancia, "pelle");
}

/** I segni particolari, sopra il viso. */
function segni(t: Tela, a: Aspetto, T: Tinte): void {
  if (a.lentiggini) t.punti([[11, 15], [13, 15], [18, 15], [20, 15]], T.pelleOmbra, "tratto");
  // La cicatrice taglia il sopracciglio di destra e riprende sotto l'occhio: una riga sola.
  if (a.cicatrice) t.punti([[20, 9], [20, 10], [20, 11], [20, 15], [20, 16]], T.pelleScura, "tratto");
  // La fuliggine: una macchia sola sulla guancia, non punti sparsi (a schermo erano rumore).
  if (a.fuliggine) t.punti([[19, 16], [20, 16], [20, 17]], T.pelleScura, "tratto");
  // Il cerotto sulla guancia di sinistra (quella che il ciuffo di Nico lascia scoperta).
  if (a.cerotto) {
    t.riga(16, 11, 13, T.sclera, "tratto");
    t.metti(12, 16, T.scleraOmbra, "tratto");
  }
}

/** Baffi, pizzetto, barba piena o barba appena accennata. */
function barba(t: Tela, a: Aspetto, T: Tinte): void {
  if (!a.barba) return;
  const mascella = MASCELLA[a.viso ?? "tondo"];
  // Baffi e pizzetto sono poche celle in mezzo alla pelle: se i capelli hanno la sua stessa
  // chiarezza (il bianco di Folco, il biondo di Aurelio) scendono di un tono, o non si staccano.
  const chiarezza = (c: string) => rgb(c).reduce((s, v) => s + v, 0) / 765;
  const confusi = Math.abs(chiarezza(a.capelli) - chiarezza(a.pelle)) < 0.2;
  const pelo = confusi ? T.capelliOmbra : T.capelli;
  const peloOmbra = confusi ? T.capelliScuri : T.capelliOmbra;
  if (a.barba === "ispida") {
    for (const [y, x0, x1] of mascella) t.riga(y, x0, x1, (x) => (t.che(x, y) === "tratto" ? T.bocca : x === x1 ? T.pelleOmbra : T.ispida), "pelle");
    t.punti([[10, 16], [21, 16]], T.ispida, "pelle");
    return;
  }
  if (a.barba === "baffi") {
    // Baffi a manubrio: due ali che scendono oltre gli angoli della bocca, divise sotto il naso.
    // La bocca scende di una riga: subito sotto i baffi chiari sembrava una fila di denti.
    t.riga(18, 13, 18, T.pelle, "pelle");
    t.riga(17, 12, 19, (x) => (x === 15 || x === 16 ? T.pelleOmbra : x >= 17 ? peloOmbra : pelo), "capelli");
    t.punti([[11, 18], [12, 18]], pelo, "capelli");
    t.punti([[19, 18], [20, 18]], peloOmbra, "capelli");
    t.punti([[11, 19], [20, 19]], peloOmbra, "capelli");
    t.punti([[15, 19], [16, 19]], T.bocca, "tratto");
    return;
  }
  if (a.barba === "pizzetto") {
    t.riga(17, 14, 17, pelo, "capelli");
    t.punti([[13, 18], [18, 18]], pelo, "capelli");
    t.riga(19, 14, 17, (x) => (x >= 17 ? peloOmbra : pelo), "capelli");
    t.riga(20, 14, 17, peloOmbra, "capelli");
    t.riga(21, 15, 16, T.capelliScuri, "capelli");
    return;
  }
  // La barba piena: copre la mascella, scende sotto il mento e lascia libera la bocca.
  const tono = (x: number, y: number) => (x >= 19 ? T.capelliOmbra : (x + y) % 5 === 0 ? T.capelliLuce : T.capelli);
  t.punti([[10, 15], [10, 16], [21, 15], [21, 16]], T.capelliOmbra, "capelli");
  t.riga(16, 13, 18, tono, "capelli");
  for (const [y, x0, x1] of mascella) t.riga(y, x0, x1, tono, "capelli");
  t.riga(21, 12, 19, T.capelliOmbra, "capelli");
  t.riga(22, 13, 18, T.capelliOmbra, "capelli");
  t.riga(23, 14, 17, T.capelliScuri, "capelli");
  t.riga(18, 14, 17, T.bocca, "tratto");
}

// ── I capelli ────────────────────────────────────────────────────────────────────────────────

/** La calotta dei capelli: copre il cranio dalla riga 3 alla 8, una cella più larga del viso. */
const CALOTTA: Tratti = [
  [3, 13, 18],
  [4, 11, 20],
  [5, 10, 21],
  [6, 9, 22],
  [7, 9, 22],
  [8, 9, 22],
];
/** Dove la calotta prende la luce (in alto a sinistra) e dove le ciocche fanno ombra. */
const LUCE_CALOTTA = new Set(["13,4", "14,4", "15,4", "11,5", "12,5", "13,5", "10,6", "11,6", "16,5"]);
const CIOCCHE = new Set(["14,7", "14,8", "18,6", "18,7", "12,8"]);

/** Il tono di una cella di capelli: luce in alto a sinistra, ombra a destra e fra le ciocche. */
function tonoCapelli(T: Tinte): (x: number, y: number) => string {
  return (x, y) => {
    const k = `${x},${y}`;
    if (LUCE_CALOTTA.has(k)) return T.capelliLuce;
    if (x >= 21 || CIOCCHE.has(k)) return T.capelliOmbra;
    return T.capelli;
  };
}

/**
 * I capelli che stanno DIETRO a testa e busto: si dipingono per primi, e quello che spunta di lato
 * è ciò che ne resta visibile.
 */
function capelliDietro(t: Tela, a: Aspetto, T: Tinte): void {
  const tono = (x: number) => (x >= 16 ? T.capelliScuri : T.capelliOmbra);
  if (a.acconciatura === "lunghi") {
    for (let y = 6; y <= 27; y++) t.riga(y, y > 25 ? 8 : 7, y > 25 ? 23 : 24, tono, "capelli");
  } else if (a.acconciatura === "onde") {
    // Come i lunghi, ma dalle orecchie in giù si allargano a onde (tre righe larghe, tre strette):
    // è il bordo a festoni che li distingue dai capelli lisci anche solo dalla sagoma.
    for (let y = 6; y <= 27; y++) {
      const onda = y < 12 ? 0 : Math.floor((y - 12) / 3) % 2 === 0 ? 2 : 1;
      t.riga(y, 7 - onda, 24 + onda, (x) => (x <= 6 ? T.capelliOmbra : tono(x)), "capelli");
    }
    t.punti([[5, 12], [5, 18], [5, 24], [6, 15], [6, 21]], T.capelli, "capelli");
  } else if (a.acconciatura === "caschetto") {
    for (let y = 6; y <= 19; y++) t.riga(y, y > 18 ? 9 : 8, y > 18 ? 22 : 23, tono, "capelli");
  } else if (a.acconciatura === "vento") {
    for (let y = 8; y <= 20; y++) t.riga(y, 20, y > 16 ? 23 : 25, tono, "capelli");
  }
}

/** I capelli davanti: la calotta, la frangia e quello che ogni acconciatura ha di suo. */
function capelliDavanti(t: Tela, a: Aspetto, T: Tinte): void {
  const tono = tonoCapelli(T);
  const m: Materia = "capelli";
  const calotta = () => t.righe(CALOTTA, tono, m);
  /** Le basette: `fino` è l'ultima riga. */
  const basette = (fino: number) => {
    for (let y = 9; y <= fino; y++) {
      t.metti(9, y, T.capelli, m);
      t.metti(10, y, y === fino ? T.capelliOmbra : T.capelli, m);
      t.metti(21, y, T.capelliOmbra, m);
      t.metti(22, y, T.capelliOmbra, m);
    }
  };
  switch (a.acconciatura) {
    case "rasato": {
      // Niente volume: un velo sul cranio, più chiaro verso la fronte.
      t.righe(
        [
          [4, 13, 18],
          [5, 11, 20],
          [6, 10, 21],
          [7, 10, 21],
        ],
        (x, y) => (x >= 20 ? T.capelliOmbra : y <= 5 && x <= 15 ? T.rasato : T.capelli),
        m,
      );
      t.riga(8, 10, 21, (x) => (x <= 11 || x >= 20 ? T.capelli : T.rasato), m);
      break;
    }
    case "stempiato": {
      // La testa lucida: i capelli restano solo ai lati.
      for (let y = 8; y <= 13; y++) {
        t.riga(y, 9, y <= 10 ? 11 : 10, T.capelli, m);
        t.riga(y, y <= 10 ? 20 : 21, 22, T.capelliOmbra, m);
      }
      t.punti([[13, 6], [14, 6], [12, 7]], T.pelleLuce, "pelle");
      break;
    }
    case "corti": {
      calotta();
      basette(11);
      t.riga(9, 10, 14, tono, m);
      t.riga(9, 18, 21, tono, m);
      t.punti([[11, 10], [20, 10]], T.capelliOmbra, m);
      break;
    }
    case "riga": {
      // La riga da una parte, i capelli pettinati verso destra.
      calotta();
      basette(12);
      t.riga(9, 10, 11, tono, m);
      t.riga(9, 14, 21, tono, m);
      t.riga(10, 18, 21, T.capelliOmbra, m);
      t.punti([[13, 4], [13, 5], [13, 6], [13, 7], [13, 8]], T.capelliScuri, m);
      break;
    }
    case "punte": {
      t.righe(
        [
          [1, 10, 10],
          [1, 14, 16],
          [1, 20, 21],
          [2, 9, 11],
          [2, 13, 17],
          [2, 19, 21],
          [3, 9, 22],
          [4, 8, 22],
          [5, 8, 23],
        ],
        (x, y) => (x >= 20 ? T.capelliOmbra : y <= 2 && x <= 15 ? T.capelliLuce : tono(x, y)),
        m,
      );
      t.righe(CALOTTA.slice(3), tono, m);
      t.punti([[8, 7], [23, 7], [8, 9], [23, 9]], T.capelliOmbra, m);
      basette(11);
      t.punti([[10, 9], [11, 9], [13, 9], [14, 9], [16, 9], [17, 9], [19, 9], [20, 9], [21, 9], [11, 10], [14, 10], [17, 10], [20, 10]], T.capelli, m);
      break;
    }
    case "ciuffo": {
      // Un ciuffo alto pettinato all'indietro, più alto a sinistra.
      t.righe(
        [
          [1, 11, 16],
          [2, 9, 19],
          [3, 9, 21],
          [4, 9, 22],
        ],
        (x, y) => (x >= 20 ? T.capelliOmbra : y <= 2 && x <= 14 ? T.capelliLuce : y === 3 && x >= 16 && x <= 18 ? T.capelliOmbra : T.capelli),
        m,
      );
      t.righe(CALOTTA.slice(2), tono, m);
      basette(12);
      t.riga(9, 10, 17, tono, m);
      t.riga(10, 10, 12, T.capelliOmbra, m);
      break;
    }
    case "vento": {
      // I capelli tirati dal vento verso destra, a ciocche.
      calotta();
      t.righe(
        [
          [2, 14, 22],
          [3, 13, 25],
          [4, 11, 27],
          [5, 21, 26],
          [6, 22, 28],
          [7, 22, 25],
        ],
        (x, y) => (y % 2 === 0 && x >= 20 ? T.capelliLuce : x >= 23 ? T.capelliOmbra : tono(x, y)),
        m,
      );
      basette(11);
      t.riga(9, 13, 21, tono, m);
      t.riga(10, 17, 21, T.capelliOmbra, m);
      break;
    }
    case "ricci": {
      // Una chioma larga e tonda, a ricci: il retino a tre toni fa la grana.
      // Ogni riccio è un archetto di quattro celle (luce sopra, ombra sotto), sfalsato a file
      // alterne: il retino a punti della prima stesura a schermo sembrava un berretto a pois.
      const riccio = (x: number, y: number) => {
        const u = (x + (Math.floor(y / 4) % 2) * 2) % 4;
        const v = y % 4;
        const chiaro = x <= 16 && y <= 6 && ((v === 0 && (u === 1 || u === 2)) || (v === 1 && u === 0));
        const scuro = (v === 3 && (u === 1 || u === 2)) || (v === 2 && u === 3);
        if (x >= 21) return scuro ? T.capelliScuri : T.capelliOmbra;
        return chiaro ? T.capelliLuce : scuro ? T.capelliOmbra : T.capelli;
      };
      t.righe(
        [
          [1, 11, 13],
          [1, 17, 19],
          [2, 10, 21],
          [3, 8, 23],
          [4, 7, 24],
          [5, 6, 25],
          [6, 6, 25],
          [7, 6, 25],
          [8, 6, 25],
          [9, 6, 10],
          [9, 21, 25],
          [10, 7, 9],
          [10, 22, 24],
          [11, 6, 9],
          [11, 22, 25],
          [12, 6, 9],
          [12, 22, 25],
          [13, 7, 8],
          [13, 23, 24],
        ],
        riccio,
        m,
      );
      // La frangia a riccioli sulla fronte.
      t.punti([[11, 9], [12, 9], [14, 9], [15, 9], [18, 9], [19, 9], [20, 9]], T.capelli, m);
      break;
    }
    case "onde":
    case "lunghi": {
      calotta();
      // Le ciocche che scendono davanti alle spalle.
      for (let y = 9; y <= 26; y++) {
        t.riga(y, 8, 9, (x) => (x === 8 ? T.capelli : T.capelliOmbra), m);
        t.riga(y, 22, 23, T.capelliOmbra, m);
      }
      t.metti(10, 9, T.capelli, m);
      t.metti(21, 9, T.capelliOmbra, m);
      t.punti([[8, 13], [8, 14], [8, 20], [8, 21]], T.capelliLuce, m);
      t.riga(9, 10, 13, tono, m);
      t.riga(9, 19, 21, tono, m);
      t.punti([[10, 10], [11, 10], [21, 10]], T.capelliOmbra, m);
      break;
    }
    case "caschetto": {
      calotta();
      // La frangia dritta e i lati fino alla mascella.
      t.riga(9, 10, 21, tono, m);
      t.riga(10, 10, 21, (x) => (x % 3 === 0 ? T.capelliOmbra : x >= 20 ? T.capelliOmbra : T.capelli), m);
      for (let y = 9; y <= 18; y++) {
        t.riga(y, 8, 10, (x) => (x === 10 ? T.capelliOmbra : x === 8 && y % 4 === 1 ? T.capelliLuce : T.capelli), m);
        t.riga(y, 21, 23, T.capelliOmbra, m);
      }
      t.punti([[9, 19], [10, 19], [21, 19], [22, 19]], T.capelliScuri, m);
      break;
    }
    case "coda": {
      calotta();
      basette(10);
      t.riga(9, 10, 12, tono, m);
      t.riga(9, 19, 21, tono, m);
      // La coda alta, a destra, col suo laccio.
      t.righe(
        [
          [2, 24, 26],
          [3, 23, 27],
          [4, 23, 28],
          [5, 24, 28],
          [6, 24, 28],
          [7, 24, 28],
          [8, 25, 28],
          [9, 25, 28],
          [10, 25, 28],
          [11, 25, 27],
          [12, 26, 27],
          [13, 26, 26],
        ],
        (x, y) => (x >= 27 ? T.capelliOmbra : x === 25 && y >= 3 && y <= 7 ? T.capelliLuce : T.capelli),
        m,
      );
      t.punti([[22, 4], [22, 5], [23, 5]], T.dettaglio, "cosa");
      break;
    }
    case "crocchia": {
      calotta();
      basette(10);
      t.riga(9, 10, 11, tono, m);
      t.riga(9, 20, 21, tono, m);
      // Lo chignon in cima alla testa.
      t.righe(
        [
          [1, 14, 17],
          [2, 13, 18],
          [3, 13, 18],
        ],
        (x, y) => (x >= 17 ? T.capelliOmbra : y <= 2 && x <= 15 ? T.capelliLuce : T.capelli),
        m,
      );
      t.riga(4, 13, 18, T.capelliScuri, m);
      break;
    }
    case "codini": {
      calotta();
      basette(10);
      t.riga(9, 10, 14, tono, m);
      t.riga(9, 18, 21, tono, m);
      // Due codini alti che escono ai lati, ognuno col suo laccio.
      for (const [x0, scuro] of [[3, false], [24, true]] as Array<[number, boolean]>) {
        t.righe(
          [
            [3, x0 + 1, x0 + 3],
            [4, x0, x0 + 4],
            [5, x0, x0 + 4],
            [6, x0, x0 + 4],
            [7, x0, x0 + 4],
            [8, x0, x0 + 4],
            [9, x0 + 1, x0 + 4],
            [10, x0 + 1, x0 + 3],
            [11, x0 + 2, x0 + 3],
            [12, x0 + 2, x0 + 2],
          ],
          (x, y) => (scuro || x >= x0 + 3 ? T.capelliOmbra : y <= 5 && x <= x0 + 1 ? T.capelliLuce : T.capelli),
          m,
        );
      }
      t.punti([[8, 6], [8, 7], [23, 6], [23, 7]], T.dettaglio, "cosa");
      break;
    }
    case "lato": {
      // Il ciuffo lungo che scende di traverso e copre l'occhio di destra, fin oltre la guancia;
      // dall'altra parte i capelli sono corti, con due punte in cima. Deve coprire l'occhio PER
      // INTERO: mezzo coperto (la prima stesura) non si capiva che cosa fosse.
      calotta();
      basette(11);
      t.righe(
        [
          [1, 11, 12],
          [2, 10, 15],
          [3, 10, 12],
        ],
        (_x, y) => (y <= 2 ? T.capelliLuce : T.capelli),
        m,
      );
      t.righe(
        [
          [9, 10, 22],
          [10, 13, 22],
          [11, 15, 23],
          [12, 16, 23],
          [13, 16, 23],
          [14, 17, 23],
          [15, 18, 23],
          [16, 20, 23],
          [17, 21, 22],
        ],
        // Una ciocca chiara lungo il taglio, l'ombra verso il fuori.
        (x, y) => (x >= 22 ? T.capelliOmbra : x - y === 5 ? T.capelliLuce : T.capelli),
        m,
      );
      break;
    }
    case "trecce": {
      calotta();
      t.riga(9, 10, 13, tono, m);
      t.riga(9, 18, 21, tono, m);
      t.punti([[10, 10], [21, 10]], T.capelliOmbra, m);
      // Due trecce davanti alle spalle: i nodi alternano luce e ombra, in fondo il laccio.
      for (let y = 9; y <= 26; y++) {
        const nodo = Math.floor((y - 9) / 2) % 2 === 0;
        t.riga(y, 8, 9, (x) => (nodo ? (x === 8 ? T.capelliLuce : T.capelli) : x === 8 ? T.capelli : T.capelliOmbra), m);
        t.riga(y, 22, 23, (x) => (nodo ? (x === 22 ? T.capelli : T.capelliOmbra) : x === 22 ? T.capelliOmbra : T.capelliScuri), m);
      }
      for (const x of [8, 9, 22, 23]) t.metti(x, 25, T.dettaglio, "cosa");
      break;
    }
  }
}

// ── I cappelli ───────────────────────────────────────────────────────────────────────────────

/**
 * Il cappello, per TIPO: ognuno cambia la sagoma, non solo il colore. Si dipinge sopra i capelli,
 * e quelli con la tesa lasciano poi la loro ombra sulla fronte (`ombre`).
 */
function cappello(t: Tela, a: Aspetto, T: Tinte): void {
  if (!a.cappello) return;
  const m: Materia = "cappello";
  const tono = (x: number, y: number, cima: number) => (x >= 20 ? T.cappelloOmbra : y <= cima + 2 && x >= 11 && x <= 15 ? T.cappelloLuce : T.cappello);
  switch (a.cappello.tipo) {
    case "lana": {
      // Il berretto di lana col pompon, una riga chiara e il risvolto a coste. Niente stemma sul
      // davanti: un rombo chiaro di cinque celle su fondo rosso a schermo diventava una croce.
      t.righe(
        [
          [2, 13, 18],
          [3, 11, 20],
          [4, 10, 21],
          [5, 9, 22],
          [6, 9, 22],
          [7, 9, 22],
        ],
        (x, y) => tono(x, y, 2),
        m,
      );
      t.riga(8, 8, 23, (x) => (x % 2 === 0 ? T.cappelloOmbra : T.cappelloScuro), m);
      t.riga(9, 8, 23, (x) => (x % 2 === 0 ? T.cappelloScuro : T.cappelloOmbra), m);
      // Il pompon parte dalla riga 1: sulla riga 0 non avrebbe avuto il contorno sopra.
      t.righe(
        [
          [1, 14, 17],
          [2, 14, 17],
        ],
        (x, y) => (x >= 17 || (y === 2 && x >= 16) ? T.fregioOmbra : x === 14 && y === 1 ? T.fregioLuce : T.fregio),
        "cosa",
      );
      t.riga(5, 9, 22, (x) => (x >= 20 ? T.fregioOmbra : T.fregio), "cosa");
      break;
    }
    case "fascia": {
      // Una fascia sulla fronte, annodata a destra.
      t.riga(7, 9, 22, (x) => (x >= 20 ? T.cappelloOmbra : x <= 13 ? T.cappelloLuce : T.cappello), m);
      t.riga(8, 9, 22, (x) => (x >= 20 ? T.cappelloScuro : T.cappelloOmbra), m);
      t.punti([[23, 7], [24, 8], [23, 9], [24, 10], [25, 9], [25, 11]], T.cappello, m);
      t.punti([[24, 9], [25, 10]], T.cappelloOmbra, m);
      break;
    }
    case "elmetto": {
      // L'elmetto da cava: la calotta dura con la costola al centro e la tesa corta.
      t.righe(
        [
          [2, 12, 19],
          [3, 10, 21],
          [4, 9, 22],
          [5, 8, 23],
          [6, 8, 23],
          [7, 8, 23],
        ],
        (x, y) => (x === 15 || x === 16 ? T.cappelloLuce : tono(x, y, 2)),
        m,
      );
      // La tesa sporge tutt'attorno: è lei che fa l'elmetto e non un berretto.
      t.riga(8, 5, 26, (x) => (x >= 20 ? T.cappelloOmbra : x <= 12 ? T.cappelloLuce : T.cappello), m);
      t.riga(9, 7, 24, T.cappelloScuro, m);
      break;
    }
    case "paglia": {
      // Il cappello di paglia a tesa larga, col nastro.
      const paglia = (x: number, y: number) => (x >= 21 ? T.cappelloOmbra : (x + y) % 3 === 0 ? T.cappelloLuce : T.cappello);
      t.righe(
        [
          [1, 13, 18],
          [2, 11, 20],
          [3, 11, 20],
          [4, 11, 20],
        ],
        paglia,
        m,
      );
      t.riga(5, 11, 20, (x) => (x >= 18 ? T.fregioOmbra : T.fregio), "cosa");
      t.riga(6, 6, 25, paglia, m);
      t.riga(7, 3, 28, paglia, m);
      t.riga(8, 2, 29, (x) => (x <= 5 || x >= 26 ? T.cappelloOmbra : T.cappello), m);
      t.riga(9, 5, 26, T.cappelloScuro, m);
      break;
    }
    case "tesa": {
      // Il cappello di feltro a tesa larga, con la cima schiacciata.
      t.righe(
        [
          [2, 11, 14],
          [2, 17, 20],
          [3, 11, 20],
          [4, 11, 20],
          [5, 11, 20],
        ],
        (x, y) => tono(x, y, 2),
        m,
      );
      t.riga(6, 11, 20, (x) => (x >= 18 ? T.fregioOmbra : T.fregio), "cosa");
      t.riga(7, 5, 26, (x) => (x >= 20 ? T.cappelloOmbra : x <= 12 ? T.cappelloLuce : T.cappello), m);
      t.riga(8, 3, 28, (x) => (x >= 20 ? T.cappelloOmbra : T.cappello), m);
      t.riga(9, 6, 25, T.cappelloScuro, m);
      break;
    }
    case "cappuccio": {
      // Il cappuccio: l'orlo gira attorno al viso e lascia fuori la frangia.
      t.righe(
        [
          [1, 12, 19],
          [2, 10, 21],
          [3, 8, 23],
          [4, 7, 24],
          [5, 7, 24],
        ],
        (x, y) => (x >= 20 ? T.cappelloOmbra : y === 2 && x >= 11 && x <= 14 ? T.cappelloLuce : y === 3 && x >= 9 && x <= 10 ? T.cappelloLuce : T.cappello),
        m,
      );
      for (let y = 6; y <= 21; y++) {
        t.riga(y, 6, y <= 7 ? 9 : 8, (x) => (x === 6 && y % 5 === 0 ? T.cappelloLuce : T.cappello), m);
        t.riga(y, y <= 7 ? 22 : 23, 25, T.cappelloOmbra, m);
      }
      t.riga(6, 10, 21, T.cappelloScuro, m);
      for (let y = 7; y <= 20; y++) {
        t.metti(y <= 7 ? 10 : 9, y, T.cappelloScuro, m);
        t.metti(y <= 7 ? 21 : 22, y, T.cappelloScuro, m);
      }
      break;
    }
    case "diadema": {
      // Una tiara d'oro: la fascia con la sua ombra sotto (è quella che la stacca dai capelli
      // chiari), tre punte e la gemma al centro.
      t.riga(7, 10, 21, (x) => (x >= 19 ? T.oroOmbra : x <= 12 ? T.oroLuce : T.oro), "cosa");
      t.riga(8, 10, 21, T.oroOmbra, "cosa");
      t.punti([[12, 6], [14, 6], [17, 6], [15, 4], [16, 4], [14, 5]], T.oro, "cosa");
      t.punti([[19, 6], [17, 5]], T.oroOmbra, "cosa");
      t.punti([[15, 5], [16, 5], [15, 6], [16, 6]], T.fregio, "cosa");
      t.metti(15, 5, T.fregioLuce, "cosa");
      t.metti(16, 6, T.fregioOmbra, "cosa");
      break;
    }
    case "marinaio": {
      // Il berretto piatto da marinaio, bianco con la fascia.
      t.righe(
        [
          [3, 11, 20],
          [4, 9, 22],
          [5, 8, 23],
          [6, 8, 23],
        ],
        (x, y) => (x >= 21 ? T.cappelloOmbra : y === 3 || (y === 4 && x <= 14) ? T.cappelloLuce : T.cappello),
        m,
      );
      t.riga(7, 9, 22, (x) => (x >= 20 ? T.fregioOmbra : T.fregio), "cosa");
      t.punti([[23, 7], [24, 8], [24, 9]], T.fregio, "cosa");
      break;
    }
    case "capitano": {
      // Il berretto da capitano: la cupola larga, lo stemma d'oro, la visiera lucida.
      t.righe(
        [
          [1, 11, 20],
          [2, 9, 22],
          [3, 8, 23],
          [4, 8, 23],
        ],
        (x, y) => (x >= 21 ? T.cappelloOmbra : y === 1 || (y === 2 && x <= 14) ? T.cappelloLuce : T.cappello),
        m,
      );
      t.riga(5, 9, 22, T.cappelloScuro, m);
      t.riga(6, 9, 22, T.cappelloScuro, m);
      t.punti([[15, 4], [16, 4], [14, 5], [15, 5], [16, 5], [17, 5], [15, 6], [16, 6]], T.oro, "cosa");
      t.punti([[15, 5]], T.fregioLuce, "cosa");
      t.punti([[17, 5], [16, 6]], T.oroOmbra, "cosa");
      t.riga(7, 8, 23, (x) => (x <= 13 ? T.metallo : T.inchiostro), m);
      t.riga(8, 9, 22, T.inchiostro, m);
      break;
    }
    case "occhialoni": {
      // Gli occhialoni da vento alzati sulla fronte: la cinghia di cuoio (il `fregio`), due lenti
      // grosse cerchiate d'ottone col riflesso in alto a sinistra.
      t.riga(6, 9, 22, (x) => (x >= 20 ? T.fregioOmbra : T.fregio), m);
      t.riga(7, 9, 22, T.fregioOmbra, m);
      for (const x0 of [10, 17]) {
        t.riga(4, x0 + 1, x0 + 3, T.oro, "cosa");
        t.riga(8, x0 + 1, x0 + 3, T.oroOmbra, "cosa");
        for (const y of [5, 6, 7]) {
          t.metti(x0, y, T.oro, "cosa");
          t.metti(x0 + 4, y, T.oroOmbra, "cosa");
          t.riga(y, x0 + 1, x0 + 3, (x) => (y === 7 || x === x0 + 3 ? T.cappelloOmbra : T.cappello), "cosa");
        }
        t.metti(x0 + 1, 5, T.cappelloLuce, "cosa");
      }
      t.punti([[15, 6], [16, 6]], T.oroOmbra, "cosa");
      break;
    }
    case "lampada": {
      // La lampada frontale: la cinghia e il faro acceso in mezzo alla fronte.
      t.riga(8, 9, 22, (x) => (x >= 20 ? T.cappelloScuro : T.cappelloOmbra), m);
      t.righe(
        [
          [6, 15, 16],
          [7, 14, 17],
          [8, 14, 17],
          [9, 15, 16],
        ],
        T.metallo,
        "cosa",
      );
      t.punti([[15, 7], [16, 7], [15, 8], [16, 8]], T.fregio, "cosa");
      t.metti(15, 7, T.bianco, "cosa");
      break;
    }
  }
}

// ── Il busto ─────────────────────────────────────────────────────────────────────────────────

/** Le spalle, riga per riga, dalla base del collo al bordo in basso. */
const SPALLE: Tratti = [
  [24, 9, 22],
  [25, 7, 24],
  [26, 5, 26],
  [27, 4, 27],
  [28, 4, 27],
  [29, 4, 27],
  [30, 4, 27],
  [31, 4, 27],
];

/**
 * Il busto con la sua veste: la stoffa a tre toni (luce sulla spalla sinistra, ombra a destra e
 * sotto le braccia) e poi il dettaglio che la distingue: colletto, sciarpa, righe, grembiule…
 */
function busto(t: Tela, a: Aspetto, T: Tinte): void {
  const stoffa = (x: number, y: number) => {
    if (x >= 23) return T.vesteOmbra;
    if ((y === 24 && x <= 12) || (y === 25 && x <= 10) || (y === 26 && x <= 7)) return T.vesteLuce;
    if ((x === 8 || x === 23) && y >= 28) return T.vesteScura;
    return T.veste;
  };
  t.righe(SPALLE, stoffa, "veste");
  const v: Materia = "veste";
  switch (a.veste ?? "girocollo") {
    case "girocollo": {
      // Lo scollo tondo, col bordino.
      t.riga(24, 13, 18, T.pelle, "pelle");
      t.punti([[17, 24], [18, 24]], T.pelleOmbra, "pelle");
      t.punti([[12, 24], [19, 24], [13, 25], [14, 25], [15, 25], [16, 25], [17, 25], [18, 25]], T.dettaglio, v);
      t.punti([[18, 25], [19, 24]], T.dettaglioOmbra, v);
      break;
    }
    case "colletto": {
      // Il colletto a punte, aperto sul collo.
      t.riga(24, 14, 17, T.pelle, "pelle");
      t.riga(25, 15, 16, T.pelleOmbra, "pelle");
      t.punti([[11, 23], [12, 23], [11, 24], [12, 24], [13, 24], [12, 25], [13, 25], [14, 25], [14, 26]], T.dettaglio, v);
      t.punti([[19, 23], [20, 23], [18, 24], [19, 24], [20, 24], [17, 25], [18, 25], [19, 25], [17, 26]], T.dettaglioOmbra, v);
      t.punti([[11, 23], [11, 24]], T.dettaglioLuce, v);
      t.punti([[15, 27], [15, 29], [15, 31]], T.dettaglio, v);
      break;
    }
    case "alto": {
      // Il collo alto, che copre il collo fino al mento.
      t.righe(
        [
          [21, 13, 18],
          [22, 12, 19],
          [23, 12, 19],
        ],
        (x, y) => (x >= 18 ? T.dettaglioOmbra : y === 21 ? T.dettaglioOmbra : x <= 13 ? T.dettaglioLuce : T.dettaglio),
        v,
      );
      t.punti([[15, 24], [16, 24], [15, 26], [15, 28], [15, 30]], T.vesteScura, v);
      break;
    }
    case "sciarpa": {
      // La sciarpa girata attorno al collo, col capo che scende a destra.
      t.righe(
        [
          [21, 12, 19],
          [22, 10, 21],
          [23, 10, 21],
          [24, 11, 20],
        ],
        (x, y) => (x >= 19 ? T.dettaglioOmbra : y === 22 && x <= 14 ? T.dettaglioLuce : (x + y) % 4 === 0 ? T.dettaglioOmbra : T.dettaglio),
        v,
      );
      for (let y = 25; y <= 30; y++) t.riga(y, 19, 21, (x) => (x === 21 ? T.dettaglioOmbra : y % 3 === 0 ? T.dettaglioLuce : T.dettaglio), v);
      t.punti([[19, 31], [21, 31]], T.dettaglioOmbra, v);
      break;
    }
    case "righe": {
      // La maglia a righe, con lo scollo tondo.
      t.riga(24, 13, 18, T.pelle, "pelle");
      t.punti([[17, 24], [18, 24]], T.pelleOmbra, "pelle");
      for (const y of [26, 28, 30]) for (const [yy, x0, x1] of SPALLE) if (yy === y) t.riga(y, x0, x1, (x) => (x >= 23 ? T.dettaglioOmbra : T.dettaglio), v);
      t.riga(25, 13, 18, T.dettaglio, v);
      break;
    }
    case "bretelle": {
      // Il grembiule da lavoro: la pettorina e le due cinghie sulle spalle.
      t.riga(24, 13, 18, T.pelle, "pelle");
      t.punti([[17, 24], [18, 24]], T.pelleOmbra, "pelle");
      for (let y = 26; y <= 31; y++) t.riga(y, 11, 20, (x) => (x >= 19 ? T.dettaglioOmbra : y === 26 ? T.dettaglioLuce : T.dettaglio), v);
      for (const y of [24, 25]) {
        t.riga(y, 11, 12, T.dettaglio, v);
        t.riga(y, 19, 20, T.dettaglioOmbra, v);
      }
      t.punti([[12, 27], [19, 27]], T.oro, "cosa");
      break;
    }
    case "spalline": {
      // La giubba del campione: collo alto, bottoni e spalline d'oro.
      t.righe(
        [
          [22, 12, 19],
          [23, 12, 19],
        ],
        (x) => (x >= 18 ? T.dettaglioOmbra : x <= 13 ? T.dettaglioLuce : T.dettaglio),
        v,
      );
      t.punti([[15, 23], [16, 23]], T.vesteScura, v);
      // Le spalline sporgono dalla spalla, più alte e più larghe: è la sagoma del campione.
      t.righe(
        [
          [24, 6, 10],
          [25, 4, 10],
          [26, 4, 9],
        ],
        (_x, y) => (y === 24 ? T.oroLuce : T.oro),
        "cosa",
      );
      t.righe(
        [
          [24, 21, 25],
          [25, 21, 27],
          [26, 22, 27],
        ],
        (_x, y) => (y === 24 ? T.oro : T.oroOmbra),
        "cosa",
      );
      t.punti([[5, 27], [7, 27], [9, 27], [22, 27], [24, 27], [26, 27]], T.oroOmbra, "cosa");
      t.punti([[15, 25], [15, 27], [15, 29], [15, 31]], T.oro, "cosa");
      t.punti([[16, 24], [16, 26], [16, 28], [16, 30]], T.vesteScura, v);
      break;
    }
    case "mantello": {
      // Il mantello chiuso da un fermaglio: le due falde scendono dalle spalle.
      t.riga(24, 14, 17, T.pelle, "pelle");
      t.punti([[17, 24]], T.pelleOmbra, "pelle");
      for (const [y, x0, x1] of SPALLE) {
        if (y < 25) continue;
        const dentro = Math.min(15, 11 + (y - 25));
        t.riga(y, x0, dentro - (y > 28 ? 2 : 0) - 1, (x) => (x === dentro - (y > 28 ? 2 : 0) - 1 ? T.dettaglioOmbra : y === 25 || x <= x0 + 1 ? T.dettaglioLuce : T.dettaglio), v);
        t.riga(y, 31 - dentro + (y > 28 ? 2 : 0) + 1, x1, T.dettaglioOmbra, v);
      }
      t.punti([[15, 25], [16, 25], [15, 26], [16, 26]], T.fregio, "cosa");
      t.metti(15, 25, T.fregioLuce, "cosa");
      break;
    }
  }
}

// ── Accessori, ombre, contorno, sfondo ───────────────────────────────────────────────────────

/** Occhiali, orecchini e il fiore fra i capelli: sopra tutto il resto. */
function accessori(t: Tela, a: Aspetto, T: Tinte): void {
  if (a.occhiali) {
    // Due lenti squadrate: sopra, sotto e il lato di fuori; verso il naso solo il ponte. Chiuse
    // anche di dentro (la prima stesura) le due montature si toccavano in una sbarra nera.
    for (const x0 of [12, 17]) {
      t.riga(11, x0, x0 + 2, T.montatura, "cosa");
      t.riga(15, x0, x0 + 2, T.montatura, "cosa");
    }
    for (const y of [12, 13, 14]) {
      t.metti(11, y, T.montatura, "cosa");
      t.metti(20, y, T.montatura, "cosa");
    }
    t.punti([[15, 12], [16, 12], [10, 12], [21, 12]], T.montatura, "cosa");
    // Il riflesso sulla lente, sopra l'occhio.
    t.punti([[12, 12], [17, 12]], T.metalloLuce, "cosa");
  }
  if (a.orecchini) {
    t.punti([[9, 16], [22, 16]], T.oro, "cosa");
    t.punti([[9, 17], [22, 17]], T.oroOmbra, "cosa");
  }
  if (a.fiore) {
    t.punti([[10, 5], [9, 6], [11, 6], [10, 7]], T.fregio, "cosa");
    t.metti(10, 6, T.oro, "cosa");
  }
}

/**
 * L'ombra che capelli e cappello lasciano sulla pelle: la cella di pelle subito sotto una ciocca o
 * una tesa è in ombra, e sotto una tesa larga lo è anche quella dopo. È quello che «appoggia» i
 * capelli sulla fronte invece di lasciarli incollati sopra.
 */
function ombre(t: Tela, a: Aspetto, T: Tinte): void {
  const tesa = a.cappello && ["paglia", "tesa", "elmetto", "capitano"].includes(a.cappello.tipo);
  for (let y = 6; y <= 20; y++) {
    for (let x = 9; x <= 22; x++) {
      if (t.che(x, y) !== "pelle") continue;
      const sopra = t.che(x, y - 1);
      const coperto = sopra === "capelli" || sopra === "cappello";
      // Sotto una tesa l'ombra è alta due righe, ma dello stesso tono: col tono più scuro (la
      // prima stesura) le pelli scure diventavano una macchia in cui sparivano le sopracciglia.
      const copertoDaLontano = !!tesa && sopra === "pelle" && t.che(x, y - 2) === "cappello";
      if (coperto || copertoDaLontano) t.metti(x, y, T.pelleOmbra, "pelle");
    }
  }
}

/** Il contorno: ogni cella vuota che tocca di lato la figura diventa inchiostro. */
function contorno(t: Tela, T: Tinte): void {
  const piena = (x: number, y: number) => t.che(x, y) !== null;
  const bordo: Array<[number, number]> = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!piena(x, y) && (piena(x - 1, y) || piena(x + 1, y) || piena(x, y - 1) || piena(x, y + 1))) bordo.push([x, y]);
  for (const [x, y] of bordo) t.colore[y * N + x] = T.inchiostro;
}

/**
 * Lo sfondo, dove non c'è né figura né contorno: tre fasce della tinta del personaggio (la luce in
 * alto a sinistra, il buio in basso), unite da un retino a scacchi invece che da una riga netta.
 * `scintille` aggiunge quattro punti di luce: è lo sfondo dei campioni e di Nico.
 */
function sfondo(t: Tela, a: Aspetto, T: Tinte): void {
  const scintille = new Set(a.scintille ? ["3,4", "27,11", "5,17", "28,3", "26,19"] : []);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      if (t.colore[y * N + x] !== null) continue;
      const d = x + y * 2;
      const scacco = (x + y) % 2 === 0;
      let c = T.fondo;
      if (d < 16 || (d < 22 && scacco)) c = T.fondoLuce;
      else if (d > 62 || (d > 54 && scacco)) c = T.fondoOmbra;
      if (scintille.has(`${x},${y}`)) c = T.scintilla;
      t.colore[y * N + x] = c;
    }
  }
}

/**
 * Il ritratto di chi ha l'aspetto `a`: 32×32 colori «#rrggbb», riga per riga, nessuna cella vuota.
 * Pura (niente canvas): la prova un test, e uno script può farne un foglio di contatto.
 */
export function celleRitratto(a: Aspetto): string[] {
  const T = tinteRitratto(a);
  const t = new Tela();
  capelliDietro(t, a, T);
  busto(t, a, T);
  collo(t, T);
  // Il collo alto, la sciarpa e la giubba coprono il collo: tornano sopra dopo averlo dipinto.
  if (a.veste === "alto" || a.veste === "sciarpa" || a.veste === "spalline") busto(t, a, T);
  testa(t, a, T);
  viso(t, a, T);
  segni(t, a, T);
  barba(t, a, T);
  capelliDavanti(t, a, T);
  cappello(t, a, T);
  ombre(t, a, T);
  accessori(t, a, T);
  contorno(t, T);
  sfondo(t, a, T);
  return t.colore as string[];
}

/** Dove sta la figura (senza contorno né sfondo) nel ritratto di `a`: serve ai test. */
export function sagomaRitratto(a: Aspetto): boolean[] {
  const T = tinteRitratto(a);
  const t = new Tela();
  capelliDietro(t, a, T);
  busto(t, a, T);
  collo(t, T);
  testa(t, a, T);
  barba(t, a, T);
  capelliDavanti(t, a, T);
  cappello(t, a, T);
  accessori(t, a, T);
  return t.materia.map((m) => m !== null);
}
