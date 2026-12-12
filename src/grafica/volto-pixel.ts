import type { Acconciatura, Aspetto, Frangia, Motivo } from "../avventura/personaggi.ts";

/**
 * Il volto a pixel di un personaggio, come celle di colore: la parte PURA del ritratto (niente
 * canvas, niente file del gioco), che `ritratto-personaggio.ts` mette poi in pagina. Sta in un file
 * suo perché quello importa le risorse del gioco, che fuori da Vite non si caricano: così la prova
 * un test e la disegna uno script con Node (il foglio di contatto dei volti).
 *
 * Dal 12/12/2026 pomeriggio i ritratti sono in stile «anime fantasy» (Giulio: «le immagini dei
 * personaggi da battere più stile anime fantasy»). La griglia resta 32×32, perché le misure a
 * schermo sono suoi multipli, ma cambia tutto il resto rispetto al mezzo busto della mattina:
 *  - l'inquadratura è stretta: la testa coi capelli è larga 22 quadretti, le spalle si vedono
 *    appena; il viso finisce a punta, il naso è un quadretto d'ombra, la bocca due o tre;
 *  - gli OCCHI sono grandi (quattro quadretti per cinque): ciglio scuro sopra, iride a due toni,
 *    pupilla, riflesso bianco in alto a sinistra. Il taglio cambia col carattere (`sguardo`);
 *  - i CAPELLI sono a ciocche: ogni acconciatura è un profilo di cima e una frangia a punte, con la
 *    fascia di luce a gradini e l'ombra sul lato destro di ogni ciocca;
 *  - copricapi e vesti sono quelli di un mondo fantasy (elmo con la gemma, corona di foglie,
 *    tricorno, cappuccio, spallacci, mantello col fermaglio), uno per posto nel mondo;
 *  - lo sfondo è «da scheda»: fasce a gradini col retino e un motivo in tono per tipo.
 * Restano le regole del pixel art: bordi netti, tre toni per materiale, luce dall'alto a sinistra,
 * contorno scuro attorno alla figura.
 *
 * Il disegno è a strati, dal fondo in su: capelli dietro, collo, busto, testa, tratti del viso,
 * barba, capelli davanti, sopracciglia, copricapo, accessori; poi il contorno e lo sfondo. La
 * figura non può riempire più di due terzi del riquadro (lo prova un test): per questo chiome,
 * cappucci e spallacci sono tagliati stretti, e chi porta molto addosso ha le spalle minute. Ogni colore esce da
 * `tinteRitratto`, così nessuna cella può avere una tinta che non è della tavolozza del personaggio.
 */

/** Il lato della griglia del ritratto, in celle. */
export const LATO_GRIGLIA = 32;
const N = LATO_GRIGLIA;
/** Il contorno: quasi nero, ma viola (il nero puro «sporca» il pixel art sui colori saturi). */
const INCHIOSTRO = "#0a061e";

/**
 * Dove stanno gli occhi, uguale per tutti: la riga del ciglio (un quadretto più giù per chi li
 * ha socchiusi), le righe e le colonne che un occhio può occupare. Lo usa il test: se un giorno
 * si sposta il viso, la prova si sposta con lui invece di guardare nel punto sbagliato.
 */
export const OCCHI = { ciglio: 13, alto: 12, basso: 17, sinistro: [8, 12], destro: [19, 23] } as const;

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
  const gemma = a.fermaglio ?? fregio;
  const iride = a.occhi ?? "#7a4a26";
  const notte = "#140e2c";
  // Sui capelli scuri la luce è appena accennata: schiarirli quanto i biondi li ingrigiva a chiazze.
  const chiarezza = rgb(a.capelli).reduce((s, v) => s + v, 0) / 765;
  return {
    inchiostro: INCHIOSTRO,
    pelle: a.pelle,
    pelleOmbra: ombra(a.pelle, 0.22),
    pelleScura: ombra(a.pelle, 0.42),
    guancia: verso(a.pelle, "#f0506e", 0.34),
    bocca: verso(a.pelle, "#7a1c34", 0.66),
    lingua: verso(a.pelle, "#e8506a", 0.7),
    ciglio: verso(a.pelle, INCHIOSTRO, 0.9),
    lentiggine: verso(a.pelle, "#8a3a1e", 0.45),
    cicatrice: verso(a.pelle, "#f6c8c0", 0.55),
    fuliggine: verso(a.pelle, "#2a2028", 0.5),
    // Barba appena accennata e capelli rasati: a metà fra la pelle e i capelli.
    ispida: verso(a.pelle, a.capelli, 0.4),
    rasato: verso(a.capelli, a.pelle, 0.3),
    rasatoOmbra: verso(a.capelli, a.pelle, 0.12),
    capelli: a.capelli,
    capelliOmbra: ombra(a.capelli, 0.34),
    capelliScuri: ombra(a.capelli, 0.6),
    capelliLuce: luce(a.capelli, 0.2 + 0.4 * chiarezza),
    sclera: "#f6f2ff",
    scleraOmbra: "#c9c0e4",
    iride,
    irideScura: ombra(iride, 0.45),
    irideLuce: luce(iride, 0.5),
    pupilla: verso(iride, INCHIOSTRO, 0.78),
    veste: a.maglia,
    vesteOmbra: ombra(a.maglia, 0.3),
    vesteScura: ombra(a.maglia, 0.55),
    vesteLuce: luce(a.maglia, 0.32),
    dettaglio: a.dettaglio,
    dettaglioOmbra: ombra(a.dettaglio, 0.32),
    dettaglioScuro: ombra(a.dettaglio, 0.58),
    dettaglioLuce: luce(a.dettaglio, 0.35),
    cappello,
    cappelloOmbra: ombra(cappello, 0.32),
    cappelloScuro: ombra(cappello, 0.58),
    cappelloLuce: luce(cappello, 0.4),
    fregio,
    fregioOmbra: ombra(fregio, 0.35),
    fregioLuce: luce(fregio, 0.55),
    gemma,
    gemmaOmbra: ombra(gemma, 0.4),
    oro: "#f2c94c",
    oroOmbra: "#b07a1e",
    oroLuce: "#ffeeb0",
    // La montatura degli occhiali: scura, oppure d'oro dove il viso è già scuro di suo.
    montatura: a.occhiali === "oro" ? "#f2c94c" : verso(a.pelle, INCHIOSTRO, 0.86),
    lente: "#d4f2ff",
    metallo: "#8f98b0",
    metalloScuro: "#565c78",
    metalloLuce: "#e4e9f5",
    foglia: "#58b85c",
    fogliaOmbra: "#2f7a48",
    fogliaLuce: "#b4e87a",
    corno: "#eadfc4",
    cornoOmbra: "#a8977e",
    bianco: "#ffffff",
    fondoLuce: verso(a.fondo, notte, 0.16),
    fondo: verso(a.fondo, notte, 0.38),
    fondoOmbra: verso(a.fondo, notte, 0.58),
    motivo: verso(a.fondo, "#ffffff", 0.18),
    scintilla: luce(a.fondo, 0.7),
  };
}

type Tinte = Record<string, string>;
/**
 * Di che cosa è fatta una cella, per i passaggi che vengono dopo: l'ombra dei capelli cade solo
 * sulla pelle, lo stacco scurisce solo capelli di dietro e stoffa, il contorno gira attorno a
 * tutto quello che non è vuoto.
 */
type Materia = "pelle" | "tratto" | "capelli" | "dietro" | "cappello" | "veste" | "cosa";
type Tratti = Array<[number, number, number]>;
type Punti = Array<[number, number]>;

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
  punti(celle: Punti, c: string, m: Materia): void {
    for (const [x, y] of celle) this.metti(x, y, c, m);
  }
  che(x: number, y: number): Materia | null {
    return x < 0 || y < 0 || x >= N || y >= N ? null : this.materia[y * N + x];
  }
  tinta(x: number, y: number): string | null {
    return x < 0 || y < 0 || x >= N || y >= N ? null : this.colore[y * N + x];
  }
}

/** Lo stesso disegno dall'altra parte del viso: l'asse passa fra le colonne 15 e 16. */
const specchio = (celle: Punti): Punti => celle.map(([x, y]) => [N - 1 - x, y]);
const specchioTratti = (tratti: Tratti): Tratti => tratti.map(([y, x0, x1]) => [y, N - 1 - x1, N - 1 - x0]);
/** Le righe da `y0` a `y1`, tutte da `x0` a `x1`. */
const fascio = (y0: number, y1: number, x0: number, x1: number): Tratti => Array.from({ length: y1 - y0 + 1 }, (_, i) => [y0 + i, x0, x1]);

/**
 * Un profilo scritto come testo: una cifra in base 36 per colonna a partire da `x0` («b» = 11),
 * «-» dove non c'è niente. È il modo più corto di scrivere «in questa colonna i capelli arrivano
 * fin qui», e ritoccare una ciocca è cambiare una lettera. `colonne` è quante lettere ci devono
 * essere: una in più o in meno sposterebbe mezza chioma di un quadretto senza dare errore, e così
 * invece si rompe subito (e lo vede il test, che disegna tutti).
 */
function profilo(x0: number, testo: string, colonne: number): number[] {
  if (testo.length !== colonne) throw new Error(`Profilo di ${testo.length} colonne invece di ${colonne}: «${testo}»`);
  const p = new Array<number>(N).fill(-1);
  [...testo].forEach((c, i) => {
    if (c !== "-") p[x0 + i] = parseInt(c, 36);
  });
  return p;
}

// ── La testa ─────────────────────────────────────────────────────────────────────────────────

/**
 * La testa, riga per riga: larga diciotto quadretti, dalla calotta (righe 3-9, che i capelli
 * coprono quasi sempre) al mento. Le tre forme cambiano solo dalla guancia in giù, e finiscono
 * tutte a punta: stretta e lunga la «fine», morbida la tonda, larga quella squadrata degli uomini
 * grossi.
 */
const CRANIO: Tratti = [[3, 11, 20], [4, 9, 22], [5, 8, 23], ...fascio(6, 17, 7, 24)];
const MASCELLA: Record<NonNullable<Aspetto["viso"]>, Tratti> = {
  tondo: [
    [18, 7, 24],
    [19, 8, 23],
    [20, 9, 22],
    [21, 10, 21],
    [22, 12, 19],
    [23, 14, 17],
  ],
  squadrato: [
    [18, 7, 24],
    [19, 7, 24],
    [20, 8, 23],
    [21, 9, 22],
    [22, 10, 21],
    [23, 12, 19],
  ],
  fine: [
    [18, 8, 23],
    [19, 9, 22],
    [20, 10, 21],
    [21, 11, 20],
    [22, 13, 18],
    [23, 14, 17],
  ],
};

function testa(t: Tela, a: Aspetto, T: Tinte): void {
  const forma = [...CRANIO, ...MASCELLA[a.viso ?? "tondo"]];
  // La luce viene dall'alto a sinistra: l'ultima colonna a destra di ogni riga è in ombra, e dalla
  // guancia in giù l'ombra si allarga di una colonna. Niente luci sul viso: a tinte piatte, da anime.
  for (const [y, x0, x1] of forma) t.riga(y, x0, x1, (x) => (x === x1 || (y >= 19 && x === x1 - 1) ? T.pelleOmbra : T.pelle), "pelle");
  // Le orecchie, una colonna fuori dal viso (quasi sempre sotto i capelli): quella a destra in ombra.
  for (const y of [14, 15, 16]) {
    t.metti(6, y, y === 16 ? T.pelleOmbra : T.pelle, "pelle");
    t.metti(25, y, T.pelleOmbra, "pelle");
  }
}

/** Il collo, tutto nell'ombra del mento: più scuro in cima e sul lato destro. */
function collo(t: Tela, a: Aspetto, T: Tinte): void {
  const [x0, x1] = a.corporatura === "robusta" ? [12, 19] : [13, 18];
  for (let y = 22; y <= 27; y++) t.riga(y, x0, x1, (x) => (y <= 24 || x >= x1 - 1 ? T.pelleScura : T.pelleOmbra), "pelle");
}

// ── Il viso ──────────────────────────────────────────────────────────────────────────────────

/**
 * I quattro tagli d'occhio, come si vedono a sinistra (le righe da 12 a 17, le colonne da 8 a 12;
 * l'angolo di fuori è la prima colonna). L'occhio di destra è lo stesso allo specchio, ma col
 * riflesso che resta in alto a sinistra dell'iride: la luce è una sola.
 *   C ciglio · s bianco in ombra · S bianco · W riflesso · D iride scura · P pupilla · I iride
 *   L iride chiara · o palpebra · «.» pelle
 */
const TAGLI: Record<NonNullable<Aspetto["sguardo"]>, string[]> = {
  tondi: [".....", "CCCCC", "sWDDs", "SDPDS", "SIIIS", ".LLL."],
  taglienti: ["C....", "CCCCC", ".sWDs", ".SPPS", "..II.", "....."],
  socchiusi: [".....", ".oooo", "CCCCC", ".sWDs", "..II.", "....."],
  dolci: [".....", ".CCCC", "CWDDs", "CDPDS", "SIIIS", ".LLL."],
};

function occhio(t: Tela, T: Tinte, taglio: string[], destro: boolean): void {
  const tinta: Record<string, string> = { C: T.ciglio, s: T.scleraOmbra, S: T.sclera, W: T.bianco, D: T.irideScura, P: T.pupilla, I: T.iride, L: T.irideLuce, o: T.pelleOmbra };
  taglio.forEach((riga, r) => {
    const testo = destro ? [...riga].reverse().join("").replace("DDW", "WDD").replace("DW", "WD") : riga;
    [...testo].forEach((c, i) => {
      if (c !== ".") t.metti((destro ? OCCHI.destro[0] : OCCHI.sinistro[0]) + i, OCCHI.alto + r, tinta[c], "tratto");
    });
  });
}

/**
 * Occhi, guance, naso e bocca. Le sopracciglia no: si disegnano dopo i capelli (`sopracciglia`),
 * perché negli anime si vedono anche attraverso la frangia e sono loro a dare l'espressione.
 */
function viso(t: Tela, a: Aspetto, T: Tinte): void {
  const e = a.espressione ?? "serio";
  const taglio = TAGLI[a.sguardo ?? "tondi"];
  occhio(t, T, taglio, false);
  occhio(t, T, taglio, true);
  if (a.ciglia) t.punti([[OCCHI.sinistro[0], OCCHI.alto], [OCCHI.destro[1], OCCHI.alto]], T.ciglio, "tratto");

  // Il tocco di rosa sotto gli occhi: due quadretti, tre per chi arrossisce. Chi ha la barba piena no.
  if (a.barba !== "barba" && a.barba !== "barba-lunga") {
    const largo = a.guance ? 3 : 2;
    t.riga(19, 9, 8 + largo, T.guancia, "pelle");
    t.riga(19, 23 - largo, 22, T.guancia, "pelle");
  }

  // Il naso: un quadretto d'ombra sul lato lontano dalla luce, due per i visi squadrati.
  t.metti(16, 19, T.pelleOmbra, "tratto");
  if (a.viso === "squadrato") t.metti(16, 18, T.pelleOmbra, "tratto");

  // La bocca, piccola: due o tre quadretti, e la piega la fa un angolo.
  if (e === "allegro") {
    // Aperta: la riga scura sopra e la lingua sotto.
    t.riga(21, 14, 17, T.bocca, "tratto");
    t.riga(22, 15, 16, T.lingua, "tratto");
  } else if (e === "sorriso") {
    // Chiusa, con gli angoli in su.
    t.riga(21, 15, 16, T.bocca, "tratto");
    t.punti([[14, 20], [17, 20]], T.bocca, "tratto");
  } else if (e === "ghigno") {
    t.riga(21, 14, 16, T.bocca, "tratto");
    t.metti(17, 20, T.bocca, "tratto");
  } else if (e === "deciso") {
    t.riga(21, 14, 16, T.bocca, "tratto");
    t.metti(17, 21, T.pelleScura, "tratto");
  } else if (e === "calmo") {
    t.riga(21, 15, 16, T.bocca, "tratto");
    t.punti([[14, 20], [17, 20]], T.pelleOmbra, "tratto");
  } else {
    t.riga(21, 15, 16, T.bocca, "tratto");
  }
}

/**
 * Le sopracciglia, due righe sopra il ciglio: piatte (serio), inclinate verso il naso (deciso),
 * ad arco (sorriso), una bassa e una alzata (ghigno), corte (calmo). Vanno sopra i capelli.
 */
function sopracciglia(t: Tela, a: Aspetto, T: Tinte): void {
  const e = a.espressione ?? "serio";
  // Il tono più scuro dei capelli, che si legge sia sulla pelle sia sulla frangia. Per chi li ha
  // bianchi o quasi basta l'ombra: più scure sembrerebbero dipinte.
  const tinta = rgb(a.capelli).every((v) => v > 190) ? T.capelliOmbra : T.capelliScuri;
  const inclinato: Punti = [[9, 10], [10, 10], [11, 11], [12, 11]];
  const forme: Record<string, [Punti, Punti]> = {
    serio: [[[9, 11], [10, 11], [11, 11]], specchio([[9, 11], [10, 11], [11, 11]])],
    deciso: [inclinato, specchio(inclinato)],
    sorriso: [[[9, 11], [10, 10], [11, 10]], specchio([[9, 11], [10, 10], [11, 10]])],
    allegro: [[[9, 11], [10, 10], [11, 10]], specchio([[9, 11], [10, 10], [11, 10]])],
    ghigno: [inclinato, [[20, 10], [21, 9], [22, 9], [23, 10]]],
    calmo: [[[9, 12], [10, 11], [11, 11], [12, 11]], specchio([[9, 12], [10, 11], [11, 11], [12, 11]])],
  };
  // Chi ha gli occhi socchiusi ha il ciglio una riga più giù: le sopracciglia lo seguono.
  const giu = a.sguardo === "socchiusi" && !a.occhiali ? 1 : 0;
  for (const lato of forme[e]) {
    for (const [x, y] of lato) {
      t.metti(x, y + giu, tinta, "tratto");
      if (a.folte) t.metti(x, y + giu - 1, tinta, "tratto");
    }
  }
}

/** I segni sul viso: le rughe di chi è anziano, lentiggini, cicatrice, fuliggine. */
function segni(t: Tela, a: Aspetto, T: Tinte): void {
  if (a.anziano) {
    // Le borse sotto gli occhi, le pieghe ai lati del naso e una riga sulla fronte.
    t.riga(17, 9, 11, T.pelleOmbra, "tratto");
    t.riga(17, 20, 22, T.pelleOmbra, "tratto");
    t.punti([[13, 20], [18, 20], [12, 19], [19, 19]], T.pelleOmbra, "tratto");
    t.riga(8, 12, 14, T.pelleOmbra, "tratto");
    t.riga(8, 17, 19, T.pelleOmbra, "tratto");
  }
  if (a.lentiggini) t.punti([[9, 18], [11, 18], [10, 19], [20, 18], [22, 18], [21, 19], [14, 18], [17, 18]], T.lentiggine, "tratto");
  // La cicatrice passa sull'occhio di destra senza toccarlo: un pezzo sopra il sopracciglio, uno
  // sulla guancia.
  if (a.cicatrice) t.punti([[22, 9], [22, 10], [22, 18], [21, 19], [21, 20], [20, 21]], T.cicatrice, "tratto");
  if (a.fuliggine) {
    t.punti([[21, 20], [22, 20], [22, 21], [9, 21]], T.fuliggine, "tratto");
    t.punti([[10, 21], [23, 19]], T.pelleScura, "tratto");
  }
}

/** Barba e baffi, sopra il viso. La barba lunga scende sul petto a punta, da vecchio saggio. */
function barba(t: Tela, a: Aspetto, T: Tinte): void {
  if (!a.barba) return;
  const mascella = MASCELLA[a.viso ?? "tondo"];
  const pelo = (x: number, y: number) => (x >= 21 ? T.capelliOmbra : (x + y) % 5 === 0 ? T.capelliOmbra : T.capelli);
  if (a.barba === "ispida") {
    // Solo il retino lungo la mascella: non è una barba, è non essersi rasati.
    for (const [y, x0, x1] of mascella) {
      for (let x = x0; x <= x1; x++) {
        const bordo = x <= x0 + 2 || x >= x1 - 2 || y >= 22;
        if (y >= 19 && bordo && (x + y) % 2 === 0 && t.che(x, y) === "pelle") t.metti(x, y, T.ispida, "pelle");
      }
    }
    return;
  }
  if (a.barba === "baffi") {
    // A manubrio: due ciuffi che partono dal naso e girano in su alle punte.
    t.riga(20, 11, 20, (x) => (x === 15 || x === 16 ? T.capelliOmbra : T.capelli), "capelli");
    t.punti([[10, 19], [21, 19], [10, 20], [21, 20]], T.capelli, "capelli");
    t.riga(21, 11, 14, T.capelliOmbra, "capelli");
    t.riga(21, 17, 20, T.capelliOmbra, "capelli");
    t.punti([[9, 18], [22, 18]], T.capelliOmbra, "capelli");
    t.riga(21, 15, 16, T.pelleOmbra, "tratto");
    t.riga(22, 15, 16, T.bocca, "tratto");
    return;
  }
  if (a.barba === "pizzetto") {
    t.riga(22, 14, 17, T.capelli, "capelli");
    t.riga(23, 14, 17, T.capelliOmbra, "capelli");
    t.riga(24, 15, 16, T.capelliOmbra, "capelli");
    return;
  }
  // La barba piena: le basette lungo le guance, tutta la mascella, i baffi; resta libera la bocca.
  for (const [y, x0, x1] of [...fascio(16, 17, 7, 24), ...mascella]) {
    for (let x = x0; x <= x1; x++) {
      const guancia = x <= x0 + (y <= 18 ? 0 : 1) || x >= x1 - (y <= 18 ? 0 : 1);
      const sotto = y >= 22 || (y === 20 && x >= 12 && x <= 19);
      const bocca = y === 21 && x >= 14 && x <= 17;
      if ((guancia || sotto || (y === 21 && (x <= 12 || x >= 19))) && !bocca) t.metti(x, y, pelo(x, y), "capelli");
    }
  }
  // L'ombra del labbro e i due angoli dei baffi: senza, la bocca si perde nel pelo.
  t.riga(22, 14, 17, T.capelliOmbra, "capelli");
  t.punti([[13, 21], [18, 21]], T.capelliOmbra, "capelli");
  t.riga(20, 12, 19, (x) => (x >= 15 ? T.capelliOmbra : T.capelli), "capelli");
  const ultima = mascella[mascella.length - 1];
  t.riga(24, ultima[1] - 1, ultima[2] + 1, (x) => pelo(x, 24), "capelli");
  t.riga(25, ultima[1] + 1, ultima[2] - 1, T.capelliOmbra, "capelli");
  if (a.barba === "barba-lunga") {
    t.righe([[25, 10, 21], [26, 10, 21], [27, 11, 20], [28, 12, 19], [29, 13, 18], [30, 14, 17], [31, 15, 16]], pelo, "capelli");
    // Le ciocche: tre righe scure che scendono verso la punta.
    for (let y = 25; y <= 30; y++) t.punti([[13, y], [18, y]], T.capelliOmbra, "capelli");
    for (let y = 26; y <= 31; y++) t.metti(16, y, T.capelliScuri, "capelli");
  }
}

// ── I capelli ────────────────────────────────────────────────────────────────────────────────

/**
 * Le frange: fin dove scendono i capelli sulla fronte, colonna per colonna, dalla 8 alla 23. Il
 * ciglio è alla riga 13 («d»): solo le punte fra un occhio e l'altro, o ai lati, ci arrivano; sopra
 * gli occhi la frangia si ferma prima. Quella «lato» è la sola che copre un occhio.
 */
const FRANGE: Record<Frangia, string> = {
  punte: "cbababcdcbaababc",
  centro: "dcbaa987789aabcd",
  dritta: "bbbbbbabbbbabbbb",
  riga: "ba989aabbcbcbccd",
  lato: "a99aabcdfghiihih",
  aperta: "8766666666666678",
  ciocca: "a98889acdb98889a",
  ciuffo: "ccbbaa999888899a",
  corta: "a9a9a9abba9a9a9a",
};

/**
 * Un'acconciatura: il profilo della cima (da che riga partono i capelli, colonna per colonna dalla
 * 2 alla 29), fin dove scendono le tre colonne ai lati del viso (la 5, la 6 e la 7; a destra le
 * loro gemelle, diverse solo se lo dice `latiDx`), la frangia che porta di suo e fin dove scendono
 * le colonne più in fuori, quando la cima è più larga della testa.
 */
interface Chioma {
  cima: string;
  lati: [number, number, number];
  latiDx?: [number, number, number];
  frangia: Frangia;
  largo?: number;
}
// Le due cime più comuni: la calotta liscia, alta due righe sopra il cranio, e quella con più volume.
const LISCIA = "---7432211111111111122347---";
const VOLUME = "--853211000000000000112358--";
const CHIOME: Record<Exclude<Acconciatura, "rasato">, Chioma> = {
  corti: { cima: LISCIA, lati: [11, 12, 11], frangia: "punte" },
  spettinati: { cima: "---8542321221223212232458---", lati: [12, 14, 12], frangia: "punte" },
  punte: { cima: "--964231021002100120132469--", lati: [10, 12, 11], frangia: "corta", largo: 11 },
  indietro: { cima: LISCIA, lati: [12, 13, 11], frangia: "aperta" },
  ciuffo: { cima: "--852100000001111111122358--", lati: [11, 13, 11], frangia: "ciuffo", largo: 10 },
  lato: { cima: VOLUME, lati: [12, 14, 12], latiDx: [18, 20, 19], frangia: "lato", largo: 11 },
  caschetto: { cima: VOLUME, lati: [20, 21, 20], frangia: "dritta", largo: 19 },
  lunghi: { cima: LISCIA, lati: [22, 25, 19], frangia: "centro" },
  onde: { cima: LISCIA, lati: [21, 24, 18], frangia: "centro" },
  coda: { cima: LISCIA, lati: [12, 15, 13], frangia: "punte" },
  codini: { cima: LISCIA, lati: [12, 15, 14], frangia: "dritta" },
  crocchia: { cima: "---8543322222222222233458---", lati: [12, 15, 13], frangia: "riga" },
  trecce: { cima: LISCIA, lati: [13, 13, 12], frangia: "centro" },
  spalla: { cima: LISCIA, lati: [20, 21, 19], latiDx: [13, 14, 12], frangia: "riga" },
  vento: { cima: "---7432211111100000000001235", lati: [11, 13, 11], latiDx: [13, 14, 12], frangia: "ciuffo", largo: 9 },
  criniera: { cima: "-96421010010000100101012469-", lati: [18, 20, 16], frangia: "ciocca", largo: 17 },
};

/** Un codino: legato alto, si gonfia in fuori e finisce a punta sulla spalla. */
const CODINO: Tratti = [[5, 2, 4], ...fascio(6, 8, 1, 4), ...fascio(9, 14, 0, 4), ...fascio(15, 17, 0, 3), [18, 1, 3], [19, 1, 2], [20, 2, 3], [21, 3, 3]];

/** I capelli che stanno DIETRO a testa e spalle: la chioma lunga, le code, le punte che sporgono. */
function capelliDietro(t: Tela, a: Aspetto, T: Tinte): void {
  // Dietro i capelli sono in ombra. La colonna di fuori a sinistra prende la luce, quella di fuori
  // a destra è la più scura; in mezzo, ogni quattro colonne, una ciocca: chiara a sinistra e scura
  // a destra, interrotta ogni tanto perché non sembri una riga tirata.
  const massa = (tratti: Tratti) => {
    for (const [y, x0, x1] of tratti) {
      t.riga(y, x0, x1, (x) => {
        if (x === x0 && x < 16) return T.capelli;
        if (x === x1 && x >= 16) return T.capelliScuri;
        if (x % 4 === 2 && (y + x) % 7 !== 0) return x < 16 ? T.capelli : T.capelliScuri;
        return T.capelliOmbra;
      }, "dietro");
    }
  };
  // Una coda in primo piano: tinta piena, la striscia di luce a sinistra e l'ombra a destra.
  const coda = (tratti: Tratti) => {
    for (const [y, x0, x1] of tratti) t.riga(y, x0, x1, (x) => (x === x1 && x1 > x0 ? T.capelliOmbra : x === x0 + 1 && y % 4 !== 0 ? T.capelliLuce : T.capelli), "dietro");
  };
  switch (a.acconciatura) {
    case "lunghi":
      massa(fascio(8, 26, 5, 26));
      break;
    case "onde":
      // Il bordo va e viene ogni due righe: è l'onda.
      for (let y = 8; y <= 25; y++) massa([[y, 5 - (y >= 16 ? (y >> 1) & 1 : 0), 26 + (y >= 16 ? ((y + 1) >> 1) & 1 : 0)]]);
      break;
    case "caschetto":
      massa(fascio(8, 20, 5, 26));
      break;
    case "coda":
      // Alta, legata in cima a destra: sale, gira e ricade lungo il viso fino alla spalla.
      coda([[0, 23, 26], [1, 23, 28], [2, 24, 29], [3, 26, 30], ...fascio(4, 13, 27, 30), [14, 27, 29], [15, 28, 29], [16, 28, 29], [17, 29, 29]]);
      break;
    case "codini":
      coda(CODINO);
      coda(specchioTratti(CODINO));
      break;
    case "vento":
      // Le ciocche che il vento porta via verso destra, a scalini.
      coda([[2, 28, 30], [3, 28, 31], [5, 28, 31], [6, 28, 30], [8, 27, 31], [9, 27, 30], [11, 27, 29], [12, 27, 31], [13, 28, 30]]);
      break;
    case "criniera":
      // Larga e a fiamme: il bordo a denti, e in fondo le punte che si aprono sulle spalle.
      for (let y = 5; y <= 18; y++) massa([[y, 3 + (y % 3 === 0 ? 1 : 0), 28 - (y % 3 !== 2 ? 1 : 0)]]);
      massa([[19, 3, 7], [19, 24, 28], [20, 3, 5], [20, 26, 28], [21, 4, 4], [21, 27, 27]]);
      break;
    case "punte":
      // Le punte che sporgono ai lati, due per parte.
      massa([[6, 3, 4], [7, 2, 4], [8, 3, 4], [10, 3, 4], [11, 2, 4], [12, 3, 4]]);
      massa(specchioTratti([[5, 3, 4], [6, 2, 4], [7, 3, 4], [9, 3, 4], [10, 2, 4], [11, 3, 4]]));
      break;
    case "spettinati":
      massa([[9, 4, 4], [10, 3, 4], [13, 4, 4], [8, 27, 27], [9, 27, 28], [12, 27, 27]]);
      break;
    default:
      break;
  }
}

/** Di quanto scende, colonna per colonna dalla 8 alla 17, il bordo di sotto della luce sui capelli. */
const GRADINI = [0, 1, 0, 2, 1, 0, 1, 2, 0, 0];

/**
 * I capelli davanti: la calotta, la frangia e le ciocche ai lati del viso. Per ogni colonna si
 * riempie dalla cima fin dove dice il profilo; poi la tinta di ogni cella la decide la luce:
 *  - la fascia di luce a gradini, tre righe sotto la cima, solo sul lato che guarda la lampada;
 *  - l'ombra sul bordo destro di ogni ciocca (dove la colonna accanto è già finita) e sul lato
 *    destro della testa;
 *  - il tono più scuro nelle gole fra una ciocca e l'altra.
 */
function capelliDavanti(t: Tela, a: Aspetto, T: Tinte): void {
  if (a.acconciatura === "rasato") {
    // Rasato: segue il cranio senza volume, e l'attaccatura è un retino.
    t.righe(CRANIO.slice(0, 5), (x, y) => (x >= 20 || y === 3 ? T.rasatoOmbra : T.rasato), "capelli");
    t.riga(8, 7, 24, (x) => (x % 2 === 0 ? T.rasato : T.pelle), "pelle");
    for (const y of [8, 9, 10, 11]) t.punti([[7, y], [24, y]], T.rasatoOmbra, "capelli");
    return;
  }
  const c = CHIOME[a.acconciatura];
  const cima = profilo(2, c.cima, 28);
  const giu = profilo(8, FRANGE[a.frangia ?? c.frangia], 16);
  const dx = c.latiDx ?? c.lati;
  [giu[5], giu[6], giu[7]] = c.lati;
  [giu[26], giu[25], giu[24]] = dx;
  for (let x = 0; x < N; x++) if (cima[x] >= 0 && giu[x] < 0) giu[x] = c.largo ?? 12;
  const alto = Math.min(...cima.slice(10, 22));

  for (let x = 0; x < N; x++) {
    if (cima[x] < 0) continue;
    for (let y = cima[x]; y <= giu[x]; y++) {
      // La luce sui capelli è una macchia, non una riga: larga dalla tempia a oltre la metà, alta
      // due o tre quadretti, col bordo di sotto a gradini (`GRADINI`). Segue la curva della testa,
      // non le punte. È la «fascia di luce» dei capelli da anime: a 32 pixel una riga sottile
      // sembra una cucitura, una macchia sembra un riflesso.
      const fascia = alto + 2 + (x < 9 ? 1 : 0);
      const inLuce = x >= 8 && x <= 17 && y > cima[x] && y >= fascia + (x === 8 || x === 17 ? 1 : 0) && y <= fascia + 1 + GRADINI[x - 8];
      let tinta = T.capelli;
      if (x >= 24 || (x >= 21 && y <= cima[x] + 1)) tinta = T.capelliOmbra;
      else if (x < N - 1 && y > cima[x] + 2 && giu[x + 1] < y) tinta = T.capelliOmbra;
      else if (inLuce) tinta = T.capelliLuce;
      // La gola fra due ciocche della frangia: la colonna che finisce prima delle sue vicine.
      if (x >= 8 && x <= 23 && y === giu[x] && y >= 9 && giu[x - 1] > y && giu[x + 1] > y) tinta = T.capelliScuri;
      t.metti(x, y, tinta, "capelli");
    }
  }

  if (a.ribelle) {
    // Il ciuffo ribelle: sale dalla cima e piega a uncino.
    t.punti([[15, 1], [15, 0], [16, 0], [17, 0], [18, 1]], T.capelli, "capelli");
    t.punti([[16, 0], [17, 0]], T.capelliLuce, "capelli");
    t.metti(18, 1, T.capelliOmbra, "capelli");
  }
  if (a.acconciatura === "crocchia") {
    // Il nodo in cima, con lo spillone che lo tiene.
    t.righe([[0, 22, 26], [1, 21, 27], [2, 21, 28], [3, 21, 28], [4, 22, 27]], (x, y) => (x >= 26 || y === 4 ? T.capelliOmbra : y <= 1 && x <= 24 ? T.capelliLuce : T.capelli), "capelli");
    t.punti([[21, 4], [22, 5], [23, 5]], T.capelliScuri, "capelli");
    // Lo spillone che lo attraversa.
    t.punti([[19, 0], [20, 1], [29, 4], [30, 5]], T.metalloLuce, "cosa");
    t.metti(18, 0, T.fregio, "cosa");
  }
  if (a.acconciatura === "spalla") {
    // La chioma raccolta sulla spalla sinistra, stretta da un anello d'oro: scende a punta.
    const ciocca: Tratti = [...fascio(21, 26, 3, 7), [27, 3, 6], [28, 4, 6], [29, 4, 5], [30, 5, 5]];
    t.righe(ciocca, (x, y) => (x === 7 || y >= 29 ? T.capelliOmbra : x === 4 && y % 3 !== 0 ? T.capelliLuce : T.capelli), "capelli");
    t.riga(22, 3, 7, (x) => (x >= 6 ? T.oroOmbra : x === 4 ? T.oroLuce : T.oro), "cosa");
  }
  if (a.acconciatura === "coda") t.punti([[23, 2], [24, 2], [24, 3], [25, 3]], T.fregio, "cosa");
  if (a.acconciatura === "codini") {
    t.punti([[4, 6], [5, 6], [4, 7], [5, 7]], T.fregio, "cosa");
    t.punti(specchio([[4, 6], [5, 6], [4, 7], [5, 7]]), T.fregioOmbra, "cosa");
  }
  if (a.acconciatura === "trecce") {
    // Due trecce davanti alle spalle: gli anelli sono un tono chiaro e uno scuro in diagonale.
    for (const lato of [0, 1]) {
      const x0 = lato === 0 ? 3 : 26;
      for (let y = 13; y <= 26; y++) {
        for (let x = x0; x <= x0 + 2; x++) {
          const passo = (x - x0 + y) % 3;
          t.metti(x, y, passo === 0 ? T.capelliOmbra : passo === 1 && lato === 0 ? T.capelliLuce : T.capelli, "capelli");
        }
      }
      t.riga(27, x0, x0 + 2, T.fregio, "cosa");
      t.riga(28, x0, x0 + 2, T.capelli, "capelli");
      t.metti(x0 + 1, 29, T.capelliOmbra, "capelli");
    }
  }
}

// ── Collo e busto ────────────────────────────────────────────────────────────────────────────

/** Le spalle: è un primo piano, se ne vede l'attacco. Strette di solito, larghe per chi è grosso. */
const SPALLE: Record<"minuta" | "media" | "robusta", Tratti> = {
  minuta: [[27, 10, 21], [28, 8, 23], [29, 7, 24], [30, 6, 25], [31, 6, 25]],
  media: [[26, 11, 20], [27, 8, 23], [28, 6, 25], [29, 5, 26], [30, 4, 27], [31, 4, 27]],
  robusta: [[26, 10, 21], [27, 7, 24], [28, 4, 27], [29, 3, 28], [30, 2, 29], [31, 2, 29]],
};

/**
 * Il busto: la veste, che dice il posto nel mondo. Ogni tipo lascia scoperto il suo scollo (lì si
 * vede il collo, già dipinto) e ci mette sopra i suoi segni: grembiule, sciarpa, mantello col
 * fermaglio, collo alto, righe da marinaio, giubba d'ammiraglia, bavero.
 */
function busto(t: Tela, a: Aspetto, T: Tinte): void {
  const veste = a.veste ?? "tunica";
  const mantello = veste === "mantello" || veste === "bavero";
  const forma = SPALLE[a.corporatura ?? "media"];
  const dentro = (x: number, y: number) => forma.some(([fy, x0, x1]) => fy === y && x >= x0 && x <= x1);
  const scolli: Record<string, Tratti> = {
    tunica: [[26, 13, 18], [27, 14, 17], [28, 15, 16]],
    grembiule: [[26, 13, 18], [27, 14, 17]],
    marinaio: [[26, 12, 19], [27, 13, 18], [28, 15, 16]],
    mantello: [[26, 13, 18]],
    bavero: [[26, 13, 18]],
    "collo-alto": [[26, 14, 17]],
    ammiraglia: [],
    sciarpa: [],
    "sciarpa-vento": [],
    "sciarpa-alta": [],
  };
  const scollo = scolli[veste];
  const aperto = (x: number, y: number) => scollo.some(([sy, x0, x1]) => sy === y && x >= x0 && x <= x1);
  const stoffa = mantello ? [T.dettaglio, T.dettaglioOmbra, T.dettaglioScuro, T.dettaglioLuce] : [T.veste, T.vesteOmbra, T.vesteScura, T.vesteLuce];
  for (const [y, x0, x1] of forma) {
    for (let x = x0; x <= x1; x++) {
      if (aperto(x, y)) continue;
      // La luce batte sulla spalla sinistra (la prima riga piena di ogni colonna); a destra l'ombra.
      const spalla = !dentro(x, y - 1);
      let tinta = stoffa[0];
      if (x >= x1 - 2) tinta = y >= 30 ? stoffa[2] : stoffa[1];
      else if (spalla && x < 14) tinta = stoffa[3];
      else if (x > 17 && y >= 30) tinta = stoffa[1];
      t.metti(x, y, tinta, "veste");
    }
  }
  // Il bordo dello scollo: ogni cella di stoffa che lo tocca.
  const bordo = (tinta: string) => {
    for (const [y, x0, x1] of forma) {
      for (let x = x0; x <= x1; x++) {
        if (!aperto(x, y) && (aperto(x - 1, y) || aperto(x + 1, y) || aperto(x, y - 1))) t.metti(x, y, tinta, "veste");
      }
    }
  };
  const soloSuStoffa = (celle: Punti, tinta: string) => {
    for (const [x, y] of celle) if (t.che(x, y) === "veste") t.metti(x, y, tinta, "veste");
  };

  if (veste === "tunica") bordo(T.dettaglio);
  if (veste === "grembiule") {
    // Le bretelle di cuoio dalle spalle alla pettorina, con le borchie dove si attaccano.
    const bretella: Punti = [[11, 26], [11, 27], [12, 27], [12, 28]];
    soloSuStoffa(bretella, T.dettaglio);
    soloSuStoffa(specchio(bretella), T.dettaglioOmbra);
    for (let y = 29; y <= 31; y++) t.riga(y, 11, 20, (x) => (y === 29 ? T.dettaglioLuce : x >= 18 ? T.dettaglioOmbra : T.dettaglio), "veste");
    t.punti([[12, 29], [19, 29]], T.oro, "cosa");
  }
  if (veste === "marinaio") {
    // Le righe, e il fazzoletto annodato sotto lo scollo.
    for (const y of [29, 31]) for (const [fy, x0, x1] of forma) if (fy === y) t.riga(y, x0, x1, (x) => (x >= x1 - 2 ? T.dettaglioOmbra : T.dettaglio), "veste");
    bordo(T.gemma);
    t.punti([[15, 29], [16, 29]], T.gemma, "veste");
    t.punti([[14, 30], [17, 30], [15, 30], [16, 30]], T.gemmaOmbra, "veste");
  }
  if (veste === "sciarpa" || veste === "sciarpa-vento" || veste === "sciarpa-alta") {
    // Avvolta due giri: copre il collo e sale fin sotto il mento. Le pieghe sono righe d'ombra.
    // Quella alta, da polvere di cava, gira un'altra volta e nasconde il mento.
    const giri: Tratti = [[23, 10, 21], [24, 9, 22], [25, 8, 23], [26, 8, 23], [27, 9, 22]];
    if (veste === "sciarpa-alta") giri.unshift([21, 10, 12], [21, 19, 21], [22, 9, 22]);
    for (const [y, x0, x1] of giri) {
      t.riga(y, x0, x1, (x) => (x >= x1 - 1 || y === 27 ? T.dettaglioOmbra : y === 23 && x < 16 ? T.dettaglioLuce : y === 25 && x % 4 !== 1 ? T.dettaglioOmbra : T.dettaglio), "veste");
    }
    if (veste !== "sciarpa-vento") {
      // Il capo che pende sul petto.
      t.righe([[28, 10, 12], [29, 10, 12], [30, 10, 12]], (x) => (x === 12 ? T.dettaglioOmbra : T.dettaglio), "veste");
      t.riga(31, 10, 12, (x) => (x % 2 === 0 ? T.dettaglioLuce : T.dettaglioOmbra), "veste");
    } else {
      // I due capi che volano via a destra, uno più su e uno più giù.
      t.righe([[20, 28, 29], [21, 25, 31], [22, 24, 30], [23, 24, 27]], (x, y) => (y === 20 || (y === 21 && x >= 27) ? T.dettaglioLuce : y === 23 ? T.dettaglioOmbra : T.dettaglio), "veste");
      t.righe([[25, 24, 28], [26, 24, 31], [27, 28, 31]], (x, y) => (y >= 27 ? T.dettaglioOmbra : y === 25 ? T.dettaglio : x % 3 === 0 ? T.dettaglioOmbra : T.dettaglio), "veste");
    }
  }
  if (veste === "collo-alto") {
    // Il collo rigido che sale ai lati del mento, col bordo chiaro, e il fermaglio che lo chiude.
    const falda: Tratti = [[21, 9, 10], [22, 9, 11], [23, 9, 12], [24, 9, 13], [25, 10, 13], [26, 10, 13]];
    t.righe(falda, (x, y) => (y === 21 || x === 9 ? T.dettaglio : T.veste), "veste");
    t.righe(specchioTratti(falda), (x, y) => (y === 21 || x === 22 ? T.dettaglioOmbra : T.vesteOmbra), "veste");
    bordo(T.dettaglio);
    t.riga(27, 14, 17, T.oro, "cosa");
    t.punti([[15, 27], [16, 27]], T.gemma, "cosa");
    t.punti([[15, 28], [16, 28]], T.oroOmbra, "cosa");
    for (let y = 29; y <= 31; y++) t.punti([[15, y]], T.dettaglio, "veste");
    for (let y = 29; y <= 31; y++) t.punti([[16, y]], T.dettaglioOmbra, "veste");
  }
  if (mantello) {
    // Il mantello chiuso dal fermaglio: sotto si apre e lascia vedere la veste, col risvolto chiaro.
    for (let y = 28; y <= 31; y++) {
      const mezzo = y - 27;
      t.riga(y, 15 - mezzo + 1, 16 + mezzo - 1, (x) => (x >= 17 ? T.vesteOmbra : T.veste), "veste");
      t.metti(15 - mezzo, y, T.dettaglioLuce, "veste");
      t.metti(16 + mezzo, y, T.dettaglioScuro, "veste");
    }
    t.riga(26, 9, 12, T.dettaglioLuce, "veste");
    t.riga(26, 19, 22, T.dettaglioOmbra, "veste");
    t.riga(27, 13, 18, T.oro, "cosa");
    t.punti([[13, 27], [18, 27]], T.oroOmbra, "cosa");
    t.punti([[15, 27], [16, 27]], T.gemma, "cosa");
    t.metti(15, 27, T.bianco, "cosa");
  }
  if (veste === "bavero") {
    // Il bavero alto del mantello, che sale ai lati del viso: fuori scuro, dentro la fodera.
    const falda: Tratti = [[19, 4, 5], [20, 3, 6], [21, 3, 7], [22, 4, 8], [23, 4, 9], [24, 5, 10], [25, 5, 11], [26, 6, 9]];
    t.righe(falda, (x, y) => (x <= (y <= 21 ? 3 : 4) ? T.dettaglio : y === 19 ? T.dettaglioLuce : T.veste), "veste");
    t.righe(specchioTratti(falda), (x, y) => (x >= (y <= 21 ? 28 : 27) ? T.dettaglioScuro : T.vesteOmbra), "veste");
  }
  if (veste === "ammiraglia") {
    // La giubba: il fiocco bianco al collo, i risvolti orlati d'oro, i bottoni, le spalline a frangia.
    t.righe([[25, 13, 18], [26, 13, 18], [27, 14, 17], [28, 15, 16]], (x, y) => (x >= 17 || y === 28 ? T.scleraOmbra : T.bianco), "veste");
    t.punti([[12, 26], [12, 27], [13, 28], [14, 29], [14, 30], [14, 31]], T.dettaglio, "veste");
    t.punti(specchio([[12, 26], [12, 27], [13, 28], [14, 29], [14, 30], [14, 31]]), T.oroOmbra, "veste");
    t.punti([[12, 30], [19, 30]], T.oroLuce, "cosa");
    const spallina: Tratti = [[26, 6, 10], [27, 5, 9]];
    t.righe(spallina, (_x, y) => (y === 26 ? T.oroLuce : T.oro), "cosa");
    t.righe(specchioTratti(spallina), (_x, y) => (y === 26 ? T.oro : T.oroOmbra), "cosa");
    for (const x of [5, 7, 9]) t.metti(x, 28, T.oroOmbra, "cosa");
    for (const x of [22, 24, 26]) t.metti(x, 28, T.oroOmbra, "cosa");
  }

  if (a.spallacci) {
    // Gli spallacci: una calotta bombata con l'orlo scuro e una borchia. Di ferro uno solo, a
    // sinistra (il braccio che regge il martello è l'altro); d'oro tutti e due, e più alti.
    const oro = a.spallacci === "oro";
    const [base, scuro, chiaro] = oro ? [T.oro, T.oroOmbra, T.oroLuce] : [T.metallo, T.metalloScuro, T.metalloLuce];
    const calotta: Tratti = oro ? [[24, 5, 7], [25, 4, 8], [26, 3, 9], [27, 3, 9], [28, 3, 9], [29, 4, 9]] : [[25, 5, 7], [26, 4, 8], [27, 3, 9], [28, 3, 9], [29, 4, 9]];
    const alto = calotta[0][0];
    // Due piastre: quella di sopra con la luce, la riga scura dell'orlo, e quella di sotto.
    const dipingi = (tratti: Tratti, inOmbra: boolean) => {
      for (const [y, x0, x1] of tratti) {
        t.riga(y, x0, x1, (x) => {
          if (y === alto + 3) return scuro;
          if (inOmbra) return y === alto ? base : x <= x0 + 1 || y > alto + 3 ? scuro : base;
          if (y <= alto + 1 && x <= x0 + 3) return chiaro;
          return x >= x1 - 1 && y > alto + 3 ? scuro : base;
        }, "cosa");
      }
    };
    // Una riga d'inchiostro verso il petto: lo spallaccio è un pezzo a sé, non una macchia.
    const orlo = calotta.filter(([y]) => y >= 26).map(([y, , x1]): [number, number] => [x1 + 1, y]);
    dipingi(calotta, false);
    t.punti(orlo, T.inchiostro, "cosa");
    t.metti(6, alto + 2, oro ? T.gemma : scuro, "cosa");
    if (!oro) t.punti([[4, alto + 4], [7, alto + 4], [8, alto + 2]], chiaro, "cosa");
    if (oro) {
      dipingi(specchioTratti(calotta), true);
      t.punti(specchio(orlo), T.inchiostro, "cosa");
      t.metti(25, alto + 2, T.gemmaOmbra, "cosa");
    }
  }
}

// ── I copricapi ──────────────────────────────────────────────────────────────────────────────

/** La calotta di un elmo: più larga della testa di una colonna, con l'orlo (le ultime due righe). */
const ELMO: Tratti = [[0, 11, 20], [1, 8, 23], [2, 6, 25], [3, 5, 26], ...fascio(4, 7, 4, 27), [8, 4, 27], [9, 4, 27]];
const TRICORNO: Tratti = [
  [0, 11, 20],
  [1, 9, 22],
  [2, 8, 23],
  [3, 8, 23],
  [4, 8, 23],
  // La tesa: i due corni rialzati ai lati e la punta che scende in mezzo alla fronte.
  [2, 3, 4],
  [2, 27, 28],
  [3, 2, 5],
  [3, 26, 29],
  [4, 2, 7],
  [4, 24, 29],
  [5, 3, 28],
  [6, 3, 28],
  [7, 5, 26],
  [8, 8, 23],
  [9, 12, 19],
];
// Il cappuccio: largo attorno alla testa, più stretto sulle guance, e sotto si chiude attorno al
// collo. L'apertura è dove si vedono viso e frangia; in fondo, dove non c'è niente, il suo buio.
const CAPPUCCIO_FUORI: Tratti = [[0, 15, 19], [1, 12, 21], [2, 9, 23], [3, 7, 25], [4, 5, 26], [5, 5, 26], ...fascio(6, 14, 4, 27), ...fascio(15, 19, 5, 26), [20, 6, 25], ...fascio(21, 25, 7, 24)];
const CAPPUCCIO_DENTRO: Tratti = [[5, 12, 19], [6, 9, 22], [7, 8, 23], ...fascio(8, 20, 7, 24), ...fascio(21, 25, 8, 23)];

/** Il copricapo, sopra capelli e fronte. */
function cappello(t: Tela, a: Aspetto, T: Tinte): void {
  if (!a.cappello) return;
  const tipo = a.cappello.tipo;
  const gemma = (x: number, y: number) => {
    t.punti([[x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]], T.fregio, "cosa");
    t.metti(x, y, T.fregioLuce, "cosa");
    t.metti(x + 1, y + 1, T.fregioOmbra, "cosa");
  };

  if (tipo === "fascia") {
    // Una fascia di stoffa annodata dietro: i due capi escono a destra.
    t.riga(8, 5, 26, (x) => (x <= 9 ? T.cappelloLuce : x >= 23 ? T.cappelloOmbra : T.cappello), "cappello");
    t.riga(9, 5, 26, T.cappelloOmbra, "cappello");
    t.punti([[27, 9], [28, 9], [29, 10], [30, 10], [30, 11]], T.cappello, "cappello");
    t.punti([[27, 10], [27, 11], [28, 12], [28, 13]], T.cappelloOmbra, "cappello");
    if (a.cappello.fregio) gemma(15, 8);
  }

  if (tipo === "bandana") {
    // Il fazzoletto legato in testa: copre i capelli fino alla fronte, col nodo e i capi a destra.
    const cima = profilo(2, LISCIA, 28);
    for (let x = 5; x <= 26; x++) {
      for (let y = cima[x]; y <= 8; y++) {
        const pois = (x * 3 + y * 5) % 11 === 0;
        t.metti(x, y, y === 8 ? T.cappelloOmbra : pois ? T.fregio : x >= 22 ? T.cappelloOmbra : y <= cima[x] + 1 && x <= 13 ? T.cappelloLuce : T.cappello, "cappello");
      }
    }
    t.punti([[26, 9], [27, 9], [27, 8], [28, 8], [28, 9]], T.cappello, "cappello");
    t.punti([[28, 10], [29, 10], [29, 11], [30, 12], [27, 10], [27, 11], [28, 12], [28, 13]], T.cappelloOmbra, "cappello");
  }

  if (tipo === "elmo" || tipo === "elmo-corna") {
    // La calotta di metallo: la luce in alto a sinistra, la cresta al centro, l'orlo scuro.
    t.righe(ELMO, (x, y) => {
      if (y === 9) return T.cappelloScuro;
      if (y === 8) return x < 16 ? T.cappelloLuce : T.cappello;
      if (x === 15) return T.cappelloLuce;
      if (x === 16 || x >= 22) return T.cappelloOmbra;
      if ((y >= 1 && y <= 3 && x >= 8 && x <= 11) || (y >= 3 && y <= 5 && x >= 6 && x <= 8)) return T.cappelloLuce;
      return T.cappello;
    }, "cappello");
    // I paraguance, lungo le tempie.
    const paraguance: Tratti = [...fascio(10, 13, 4, 6), [14, 5, 6]];
    t.righe(paraguance, (x, y) => (x === 4 ? T.cappelloLuce : y >= 13 ? T.cappelloOmbra : T.cappello), "cappello");
    t.righe(specchioTratti(paraguance), (x) => (x === 27 ? T.cappelloScuro : T.cappelloOmbra), "cappello");
    for (const x of [6, 10, 21, 25]) t.metti(x, 8, T.cappelloScuro, "cappello");
    // La gemma in fronte, che in galleria fa luce.
    gemma(15, 8);
    t.punti([[15, 7], [16, 7]], T.fregioLuce, "cosa");
    if (tipo === "elmo-corna") {
      // Due corna d'osso che salgono dall'orlo e piegano in dentro.
      const corno: Tratti = [[7, 2, 3], [6, 1, 3], [5, 0, 2], [4, 0, 1], [3, 0, 1], [2, 0, 2], [1, 1, 3], [0, 2, 4]];
      t.righe(corno, (x, y) => (y >= 7 || x === Math.max(...corno.filter((c) => c[0] === y).map((c) => c[2])) ? T.cornoOmbra : T.corno), "cappello");
      t.righe(specchioTratti(corno), (_x, y) => (y <= 1 ? T.corno : T.cornoOmbra), "cappello");
    }
  }

  if (tipo === "corona-foglie") {
    // Un tralcio attorno alla testa, più alto in mezzo: le foglie a coppie sopra, due che sporgono
    // ai lati. Col `fregio` ci sono tre fiori.
    const arco = (x: number) => (x <= 6 || x >= 25 ? 8 : x <= 9 || x >= 22 ? 7 : 6);
    for (let x = 5; x <= 26; x++) t.metti(x, arco(x), T.cappelloOmbra, "cappello");
    for (let x = 5; x <= 26; x += 3) {
      const y = arco(x);
      t.metti(x, y - 1, T.cappello, "cappello");
      t.metti(x + 1, y - 1, T.cappelloLuce, "cappello");
      t.metti(x + 1, y - 2, x >= 20 ? T.cappelloOmbra : T.cappello, "cappello");
    }
    t.punti([[4, 8], [4, 7], [3, 7], [3, 6]], T.cappello, "cappello");
    t.punti([[27, 8], [27, 7], [28, 7], [28, 6]], T.cappelloOmbra, "cappello");
    if (a.cappello.fregio) {
      for (const x of [9, 15, 21]) {
        const y = arco(x);
        t.punti([[x, y - 1], [x + 1, y - 1], [x, y], [x + 1, y]], T.fregio, "cosa");
        t.metti(x, y - 1, T.fregioLuce, "cosa");
        t.metti(x + 1, y, T.oro, "cosa");
      }
    }
  }

  if (tipo === "cerchietto") {
    // Un filo d'oro sulla fronte, con la gemma al centro e due borchie alle tempie.
    t.riga(9, 6, 25, (x) => (x >= 20 ? T.oroOmbra : x <= 9 ? T.oroLuce : T.oro), "cappello");
    t.punti([[11, 9], [20, 9]], T.oroLuce, "cosa");
    gemma(15, 9);
  }

  if (tipo === "diadema") {
    // Tre punte d'oro sopra la frangia, la più alta al centro, con le gemme.
    t.riga(6, 8, 23, (x) => (x >= 19 ? T.oroOmbra : T.oro), "cappello");
    t.righe([[5, 9, 11], [5, 14, 17], [5, 20, 22]], (x) => (x >= 19 ? T.oro : T.oroLuce), "cappello");
    t.punti([[10, 4], [15, 4], [16, 4], [21, 4], [15, 3], [16, 3]], T.oroLuce, "cappello");
    t.punti([[15, 5], [16, 5]], T.fregio, "cosa");
    t.metti(15, 4, T.fregioLuce, "cosa");
    t.punti([[10, 6], [21, 6]], T.fregio, "cosa");
  }

  if (tipo === "alloro") {
    // Due rami d'alloro che salgono dalle tempie e si fermano prima di toccarsi in fronte: il
    // tralcio scuro, le foglie a coppie rivolte verso il centro, due che sporgono ai lati, e una
    // bacca d'oro per parte. Le foglie hanno il colore del copricapo, non l'oro: d'oro, sui
    // capelli biondi di chi lo porta, la corona spariva.
    const ramo: Tratti = [[9, 5, 6], [8, 6, 7], [7, 7, 9], [6, 9, 12]];
    const foglie: Punti = [[4, 8], [5, 7], [6, 6], [7, 5], [8, 5], [10, 4], [11, 4], [12, 5]];
    const chiare: Punti = [[5, 8], [6, 7], [8, 6], [10, 5], [11, 5]];
    t.righe(ramo, T.cappelloScuro, "cappello");
    t.punti(foglie, T.cappello, "cappello");
    t.punti(chiare, T.cappelloLuce, "cappello");
    t.righe(specchioTratti(ramo), T.cappelloScuro, "cappello");
    t.punti(specchio(foglie), T.cappelloOmbra, "cappello");
    t.punti(specchio(chiare), T.cappello, "cappello");
    t.punti([[13, 6], [18, 6]], T.oro, "cosa");
  }

  if (tipo === "corona") {
    // Una corona piccola, portata un po' di traverso: tre punte e la gemma che brilla.
    t.riga(5, 12, 23, T.oroOmbra, "cappello");
    t.riga(4, 12, 23, (x) => (x <= 15 ? T.oroLuce : x >= 21 ? T.oroOmbra : T.oro), "cappello");
    t.riga(3, 12, 23, (x) => (x <= 14 ? T.oroLuce : x >= 21 ? T.oroOmbra : T.oro), "cappello");
    for (const [x, tinta] of [[12, T.oroLuce], [17, T.oro], [22, T.oro]] as Array<[number, string]>) {
      t.punti([[x, 2], [x + 1, 2], [x, 1], [x + 1, 1]], tinta, "cappello");
      t.metti(x + (x === 12 ? 0 : 1), 0, tinta, "cappello");
    }
    t.punti([[15, 2], [20, 2]], T.oroOmbra, "cappello");
    // La gemma al centro: è la lanterna del Faro.
    t.punti([[17, 3], [18, 3], [17, 4], [18, 4]], T.fregio, "cosa");
    t.metti(17, 3, T.bianco, "cosa");
    t.punti([[14, 4], [21, 4]], T.fregioOmbra, "cosa");
  }

  if (tipo === "tricorno") {
    const piena = new Set<number>();
    for (const [y, x0, x1] of TRICORNO) for (let x = x0; x <= x1; x++) piena.add(y * N + x);
    const dentro = (x: number, y: number) => piena.has(y * N + x);
    t.righe(TRICORNO, (x, y) => {
      // L'orlo d'oro corre lungo tutto il bordo di sotto della tesa e sulle punte rialzate.
      if (!dentro(x, y + 1)) return x >= 17 ? T.oroOmbra : T.oro;
      if (y === 4 && x >= 8 && x <= 23) return T.cappelloScuro;
      if (x >= 22) return T.cappelloOmbra;
      if (y <= 1 && x >= 10 && x <= 13) return T.cappelloLuce;
      if (y >= 5 && y <= 6 && x <= 12 && dentro(x, y + 2)) return T.cappelloLuce;
      return T.cappello;
    }, "cappello");
    t.punti([[3, 2], [4, 2], [2, 3]], T.oro, "cappello");
    t.punti([[27, 2], [28, 2], [29, 3]], T.oroOmbra, "cappello");
    // La piuma: parte dalla calotta, sale e ricade a destra.
    t.righe([[0, 20, 25], [1, 21, 27], [2, 24, 26]], (x, y) => (y === 2 ? T.fregioOmbra : (x + y) % 3 === 0 ? T.fregioOmbra : y === 0 ? T.fregioLuce : T.fregio), "cosa");
    // Il fregio d'oro in fronte.
    t.punti([[15, 1], [16, 1], [15, 2], [16, 2], [14, 2], [17, 2]], T.oro, "cosa");
    t.punti([[15, 1], [14, 2]], T.oroLuce, "cosa");
  }

  if (tipo === "cappuccio") {
    const dentro = new Set<number>();
    for (const [y, x0, x1] of CAPPUCCIO_DENTRO) for (let x = x0; x <= x1; x++) dentro.add(y * N + x);
    const aperto = (x: number, y: number) => dentro.has(y * N + x);
    const orlo = a.cappello.fregio ? T.fregio : T.cappelloLuce;
    for (const [y, x0, x1] of CAPPUCCIO_FUORI) {
      for (let x = x0; x <= x1; x++) {
        if (aperto(x, y)) {
          // Dentro, in cima, l'ombra del cappuccio cade sui capelli; dove non c'è niente è buio.
          if (y <= 8 && t.che(x, y) === "capelli") t.metti(x, y, y <= 7 ? T.capelliScuri : T.capelliOmbra, "capelli");
          if (t.che(x, y) === null) t.metti(x, y, T.cappelloScuro, "cappello");
          continue;
        }
        const bordo = aperto(x + 1, y) || aperto(x - 1, y) || aperto(x, y + 1);
        let tinta = T.cappello;
        if (bordo) tinta = x >= 16 && a.cappello.fregio ? T.fregioOmbra : orlo;
        else if (x >= 25 || (x >= 20 && y <= 4)) tinta = T.cappelloOmbra;
        else if ((x === 4 && y >= 6 && y <= 13) || (y <= 3 && x <= 14)) tinta = T.cappelloLuce;
        t.metti(x, y, tinta, "cappello");
      }
    }
  }

  if (tipo === "occhialoni") {
    // Gli occhialoni da fucina tirati su fra i capelli: la cinghia e due lenti tonde che brillano.
    t.riga(5, 5, 26, (x) => (x >= 22 ? T.cappelloOmbra : T.cappello), "cappello");
    t.riga(6, 5, 26, T.cappelloOmbra, "cappello");
    for (const x0 of [8, 18]) {
      t.righe([[4, x0 + 1, x0 + 4], [5, x0, x0 + 5], [6, x0, x0 + 5], [7, x0 + 1, x0 + 4]], (x, y) => (y === 7 || x === x0 + 5 ? T.fregioOmbra : T.fregio), "cosa");
      t.righe([[5, x0 + 1, x0 + 4], [6, x0 + 1, x0 + 4]], (x, y) => (y === 5 && x <= x0 + 2 ? T.bianco : y === 6 && x === x0 + 4 ? T.metallo : T.lente), "cosa");
    }
  }
}

// ── Accessori, ombre, stacco, contorno, sfondo ───────────────────────────────────────────────

/** Orecchie a punta, occhiali, orecchini e i segni fra i capelli: sopra tutto il resto. */
function accessori(t: Tela, a: Aspetto, T: Tinte): void {
  if (a.orecchie === "punta") {
    // Lunghe, in fuori e in su, sopra i capelli: è la sagoma del popolo dei boschi.
    const orecchio: Punti = [[6, 15], [6, 14], [5, 14], [5, 13], [4, 13], [4, 12], [3, 12], [3, 11], [2, 11]];
    t.punti(orecchio, T.pelle, "pelle");
    t.punti([[6, 15], [5, 14], [4, 13]], T.pelleOmbra, "pelle");
    t.punti(specchio(orecchio), T.pelleOmbra, "pelle");
    t.punti(specchio([[6, 15], [5, 14], [4, 13]]), T.pelleScura, "pelle");
  }
  if (a.occhiali) {
    // Due lenti squadrate attorno agli occhi, il ponte sul naso, e il lampo di luce nell'angolo
    // di fuori, in basso: sono «gli occhiali che brillano». Il lampo sta dove l'occhio non arriva
    // (messo dalla stessa parte su tutte e due le lenti, ne mangiava mezzo a destra).
    const [s0, s1] = OCCHI.sinistro;
    const [d0, d1] = OCCHI.destro;
    for (const [x0, x1] of [[s0, s1], [d0, d1]]) {
      t.riga(12, x0, x1, T.montatura, "cosa");
      t.riga(17, x0, x1, T.montatura, "cosa");
      for (let y = 13; y <= 16; y++) {
        t.metti(x0 - 1, y, T.montatura, "cosa");
        t.metti(x1 + 1, y, T.montatura, "cosa");
      }
    }
    const lampo: Punti = [[s0, 15], [s0, 16], [s0 + 1, 16]];
    t.punti(lampo, T.lente, "cosa");
    t.punti(specchio(lampo), T.lente, "cosa");
    t.riga(14, s1 + 2, d0 - 2, T.montatura, "cosa");
  }
  if (a.orecchini) {
    const pendente: Punti = [[25, 17], [25, 18]];
    t.metti(25, 17, T.oroLuce, "cosa");
    t.metti(25, 18, T.oro, "cosa");
    t.metti(26, 18, T.oroOmbra, "cosa");
    if (a.orecchini === true) {
      t.punti(specchio(pendente), T.oro, "cosa");
      t.metti(5, 18, T.oroLuce, "cosa");
    }
  }
  if (a.ornamento === "mezzaluna") {
    t.punti([[8, 5], [7, 6], [6, 7], [6, 8], [7, 9], [8, 10]], T.oro, "cosa");
    t.punti([[8, 5], [7, 6]], T.oroLuce, "cosa");
    t.punti([[8, 10]], T.oroOmbra, "cosa");
  }
  if (a.ornamento === "germoglio") {
    // Due foglioline su uno stelo, in cima alla testa.
    t.punti([[15, 3], [15, 2], [16, 3]], T.fogliaOmbra, "cosa");
    t.punti([[11, 0], [12, 0], [12, 1], [13, 1], [13, 2], [14, 2], [14, 1]], T.foglia, "cosa");
    t.punti([[11, 0], [12, 0], [13, 1]], T.fogliaLuce, "cosa");
    t.punti([[16, 2], [17, 2], [17, 1], [18, 1], [18, 0], [19, 0], [16, 1]], T.foglia, "cosa");
    t.punti([[18, 1], [19, 0], [17, 2]], T.fogliaOmbra, "cosa");
  }
}

/**
 * L'ombra che capelli e copricapo lasciano sulla pelle: la cella di pelle subito sotto una ciocca
 * o un orlo è in ombra. È quello che «appoggia» la frangia sulla fronte invece di lasciarla
 * incollata sopra.
 */
function ombre(t: Tela, T: Tinte): void {
  for (let y = 4; y <= 23; y++) {
    for (let x = 6; x <= 25; x++) {
      if (t.che(x, y) !== "pelle" || t.tinta(x, y) !== T.pelle) continue;
      const sopra = t.che(x, y - 1);
      if (sopra === "capelli" || sopra === "cappello") t.metti(x, y, T.pelleOmbra, "pelle");
    }
  }
}

/**
 * Lo stacco: dove i capelli di dietro o la stoffa toccano il viso, prendono il loro tono più scuro.
 * È il contorno «di dentro»: senza, la guancia si perde nella chioma o nel colletto.
 */
function stacco(t: Tela, T: Tinte): void {
  const scuro = new Map<string, string>([
    [T.capelli, T.capelliScuri],
    [T.capelliOmbra, T.capelliScuri],
    [T.capelliLuce, T.capelliOmbra],
    [T.veste, T.vesteScura],
    [T.vesteOmbra, T.vesteScura],
    [T.vesteLuce, T.vesteOmbra],
    [T.dettaglio, T.dettaglioScuro],
    [T.dettaglioOmbra, T.dettaglioScuro],
    [T.dettaglioLuce, T.dettaglioOmbra],
  ]);
  const viso = (x: number, y: number) => y <= 23 && (t.che(x, y) === "pelle" || t.che(x, y) === "tratto");
  const cambi: Array<[number, number, string]> = [];
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const m = t.che(x, y);
      if (m !== "dietro" && m !== "veste") continue;
      if (!(viso(x - 1, y) || viso(x + 1, y) || viso(x, y - 1))) continue;
      const piu = scuro.get(t.tinta(x, y) ?? "");
      if (piu) cambi.push([x, y, piu]);
    }
  }
  for (const [x, y, c] of cambi) t.colore[y * N + x] = c;
}

/** Il contorno: ogni cella vuota che tocca di lato la figura diventa inchiostro. */
function contorno(t: Tela, T: Tinte): void {
  const piena = (x: number, y: number) => t.che(x, y) !== null;
  const bordo: Punti = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!piena(x, y) && (piena(x - 1, y) || piena(x + 1, y) || piena(x, y - 1) || piena(x, y + 1))) bordo.push([x, y]);
  for (const [x, y] of bordo) t.colore[y * N + x] = T.inchiostro;
}

/**
 * I motivi dello sfondo, uno per tipo: un disegnino di tre o quattro quadretti («a» nel tono del
 * motivo, «b» una scintilla), ripetuto negli angoli dove la figura di solito non arriva.
 */
const GLIFI: Record<Exclude<Motivo, "raggi">, string[][]> = {
  fiammelle: [[".a.", "aa.", "aba", ".a."], [".a", "ab", ".a"]],
  foglie: [["..a", ".ab", "aba", "aa."], ["a.", "ab"]],
  cristalli: [[".a.", "aba", "aaa", ".a."], [".a.", "aba", ".a."]],
  vento: [["aaaa.", "....a", "..aa."], ["aaa.", "...a"]],
  gocce: [[".a.", ".a.", "aba", "aaa"], [".a.", "a.a", ".a."]],
  lune: [[".aa", "a..", "a..", ".aa"], [".b.", "bab", ".b."]],
  stelle: [[".a.", ".b.", "aba", ".b.", ".a."], [".a.", "aba", ".a."]],
  petali: [["a.", "ab", ".a"], [".a", "aa"]],
};
const ANCORE: Punti = [[1, 2], [27, 0], [0, 13], [28, 11], [1, 23], [28, 21]];

/**
 * Lo sfondo, dove non c'è né figura né contorno: «da scheda di anime». Tre fasce della tinta del
 * personaggio che scendono a gradini di quattro colonne (la luce in alto a sinistra, il buio in
 * basso a destra), col retino fra una e l'altra; sopra, il motivo del tipo, sempre più tenue del
 * volto. Per Nico i raggi del Faro, che partono dalla gemma della corona.
 */
function sfondo(t: Tela, a: Aspetto, T: Tinte): void {
  const disegno = new Map<number, string>();
  if (a.motivo !== "raggi") {
    const glifi = GLIFI[a.motivo];
    ANCORE.forEach(([ox, oy], k) => {
      glifi[k % 2 === 0 ? 0 : 1].forEach((riga, dy) => {
        [...riga].forEach((c, dx) => {
          if (c !== ".") disegno.set((oy + dy) * N + ox + dx, c === "a" ? T.motivo : T.scintilla);
        });
      });
    });
    for (const [x, y] of [[5, 8], [25, 7], [3, 18], [30, 17], [6, 1], [22, 1]]) disegno.set(y * N + x, T.scintilla);
  }
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      if (t.colore[y * N + x] !== null) continue;
      const d = Math.floor(x / 4) * 4 + y * 2;
      const scacco = (x + y) % 2 === 0;
      let c = T.fondo;
      if (d < 20 || (d < 26 && scacco)) c = T.fondoLuce;
      else if (d > 62 || (d > 56 && scacco)) c = T.fondoOmbra;
      if (a.motivo === "raggi") {
        // Otto spicchi attorno alla gemma: uno sì e uno no è luce.
        const spicchio = Math.floor((Math.atan2(y - 2, x - 17.5) + Math.PI) / (Math.PI / 8));
        const lontano = Math.abs(x - 17.5) + Math.abs(y - 2);
        if (spicchio % 2 === 0) c = lontano > 22 && scacco ? T.fondo : T.fondoLuce;
        else c = lontano > 22 ? T.fondoOmbra : T.fondo;
        if ((x === 3 && y === 5) || (x === 28 && y === 14) || (x === 2 && y === 19) || (x === 29 && y === 3)) c = T.scintilla;
      }
      t.colore[y * N + x] = disegno.get(y * N + x) ?? c;
    }
  }
}

/** La figura di `a`, senza contorno né sfondo: tutti gli strati, dal fondo in su. */
function figura(a: Aspetto, T: Tinte): Tela {
  const t = new Tela();
  capelliDietro(t, a, T);
  collo(t, a, T);
  busto(t, a, T);
  testa(t, a, T);
  viso(t, a, T);
  segni(t, a, T);
  barba(t, a, T);
  capelliDavanti(t, a, T);
  sopracciglia(t, a, T);
  cappello(t, a, T);
  ombre(t, T);
  accessori(t, a, T);
  stacco(t, T);
  return t;
}

/**
 * Il ritratto di chi ha l'aspetto `a`: 32×32 colori «#rrggbb», riga per riga, nessuna cella vuota.
 * Pura (niente canvas): la prova un test, e uno script può farne un foglio di contatto.
 */
export function celleRitratto(a: Aspetto): string[] {
  const T = tinteRitratto(a);
  const t = figura(a, T);
  contorno(t, T);
  sfondo(t, a, T);
  return t.colore as string[];
}

/** Dove sta la figura (senza contorno né sfondo) nel ritratto di `a`: serve ai test. */
export function sagomaRitratto(a: Aspetto): boolean[] {
  return figura(a, tinteRitratto(a)).materia.map((m) => m !== null);
}
