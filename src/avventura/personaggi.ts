/**
 * Chi si vede nei duelli: tu e gli sfidanti. Qui solo chi sono e come sono fatti; come duellano
 * è in `avventura/avversari.ts` (stesso id).
 *
 * `aspetto` serve al ritratto disegnato dal codice (`grafica/ritratto-personaggio.ts`). Fino al
 * 12/12/2026 erano quattro colori sullo stesso modello: trenta volti diversi solo per tinta. Col
 * «giro quasi finale» («rifare i volti dei personaggi da sfidare») ognuno ha i suoi TRATTI:
 * acconciatura, forma del viso, cappello per tipo, barba, veste, segni particolari. La regola è
 * che ognuno si riconosca dalla sagoma anche a 32 pixel: i membri più semplici, i sei maestri col
 * segno del loro mestiere, i campioni e Nico i più curati. Chi mette un suo ritratto in
 * `asset/ritratti/<id>.png` scavalca tutto questo.
 *
 * Fino al 06/12/2026 qui c'erano anche la professoressa Iride, Teo, il mercante Baldo e gli
 * abitanti dei circoli: parlavano nel mondo a caselle, e se ne sono andati con lui.
 *
 * Nico ha un id di duello suo («nico-faro», in cima al Faro) ma il ritratto è «nico».
 */

export type Acconciatura =
  | "corti"
  | "riga"
  | "rasato"
  | "stempiato"
  | "punte"
  | "ciuffo"
  | "lato"
  | "vento"
  | "ricci"
  | "lunghi"
  | "onde"
  | "caschetto"
  | "coda"
  | "codini"
  | "crocchia"
  | "trecce";

export type TipoCappello = "lana" | "fascia" | "elmetto" | "paglia" | "tesa" | "cappuccio" | "diadema" | "marinaio" | "capitano" | "occhialoni" | "lampada";

export interface Aspetto {
  pelle: string;
  capelli: string;
  /** La stoffa della veste. */
  maglia: string;
  /** Il secondo colore della veste: colletto, sciarpa, righe, grembiule, mantello. */
  dettaglio: string;
  /** La tinta dello sfondo: il tipo della palestra, la regione del campione. */
  fondo: string;
  acconciatura: Acconciatura;
  /** La forma della mascella: tonda se non si dice. */
  viso?: "tondo" | "squadrato" | "fine";
  /** Il cappello, per tipo: cambia la sagoma. `fregio` è il colore di nastro, pompon o gemma. */
  cappello?: { tipo: TipoCappello; colore: string; fregio?: string };
  /** Il colore dell'iride: castano se non si dice. */
  occhi?: string;
  espressione?: "serio" | "deciso" | "sorriso" | "ghigno" | "calmo";
  veste?: "girocollo" | "colletto" | "alto" | "sciarpa" | "righe" | "bretelle" | "spalline" | "mantello";
  barba?: "baffi" | "pizzetto" | "barba" | "ispida";
  /** La montatura: scura, o d'oro dove pelle e cappuccio sono già scuri di loro. */
  occhiali?: "scuri" | "oro";
  orecchini?: true;
  cicatrice?: true;
  lentiggini?: true;
  /** Le guance arrossate anche senza sorridere. */
  guance?: true;
  /** La fuliggine della fucina sul viso. */
  fuliggine?: true;
  cerotto?: true;
  /** Un fiore fra i capelli, del colore del `fregio` del cappello (o giallo). */
  fiore?: true;
  /** Punti di luce nello sfondo: i campioni e Nico. */
  scintille?: true;
}

export interface Personaggio {
  id: string;
  nome: string;
  descrizione: string;
  aspetto: Aspetto;
}

const P = (id: string, nome: string, descrizione: string, aspetto: Aspetto): Personaggio => ({ id, nome, descrizione, aspetto });

const PELLE = ["#f3c9a0", "#e0a878", "#b97a4f", "#8a5636", "#f6d7b8"];

/**
 * Le tinte degli sfondi: i sei tipi (gli stessi colori dei sigilli, `ui/ritratto.ts`), una per
 * regione per i campioni, il rosa di Mamono per te e il blu del Faro per Nico.
 */
const FONDO = {
  brace: "#ff7a3d",
  germoglio: "#5cc46b",
  pietra: "#b89b6c",
  tuono: "#5fe0d8",
  marea: "#3f8cf0",
  ombra: "#a079f2",
  ardenti: "#e0503a",
  verdi: "#3fb89a",
  scure: "#6a5ae0",
  faro: "#3a5ad8",
  tu: "#f4a3c0",
};

export const PERSONAGGI: Personaggio[] = [
  P("giocatore", "Tu", "Chi gioca.", {
    pelle: PELLE[0], capelli: "#6a4428", maglia: "#d8433c", dettaglio: "#fff0f5", fondo: FONDO.tu,
    acconciatura: "corti", cappello: { tipo: "lana", colore: "#d8433c", fregio: "#fff0f5" }, occhi: "#3a6ea8", espressione: "sorriso",
  }),
  P("nico", "Nico", "Il tuo rivale: ti aspetta in cima al Faro.", {
    pelle: PELLE[0], capelli: "#2b6fd6", maglia: "#262a3a", dettaglio: "#5b5f75", fondo: FONDO.faro,
    acconciatura: "lato", viso: "fine", occhi: "#d6a02b", espressione: "ghigno", veste: "alto", cerotto: true, scintille: true,
  }),

  P("rocco", "Rocco", "Membro della Fucina.", {
    pelle: PELLE[2], capelli: "#1d1a18", maglia: "#b5562c", dettaglio: "#e8a05a", fondo: FONDO.brace,
    acconciatura: "rasato", viso: "squadrato", espressione: "deciso", barba: "ispida",
  }),
  P("lia", "Lia", "Membro della Fucina.", {
    pelle: PELLE[0], capelli: "#b8321f", maglia: "#f08a3c", dettaglio: "#ffd27a", fondo: FONDO.brace,
    acconciatura: "coda", viso: "fine", occhi: "#3f8a4a", espressione: "sorriso", lentiggini: true,
  }),
  P("brunilde", "Brunilde", "Maestra della Fucina.", {
    pelle: PELLE[1], capelli: "#e0662a", maglia: "#7a1f1f", dettaglio: "#6a3a22", fondo: FONDO.brace,
    acconciatura: "ricci", viso: "squadrato", cappello: { tipo: "fascia", colore: "#ffb040" }, occhi: "#6a3a1a", espressione: "deciso",
    veste: "bretelle", fuliggine: true, orecchini: true,
  }),

  P("gemma", "Gemma", "Membro della Serra.", {
    pelle: PELLE[4], capelli: "#d8a838", maglia: "#6cbf5a", dettaglio: "#f4f0d8", fondo: FONDO.germoglio,
    acconciatura: "trecce", viso: "fine", occhi: "#3f8a4a", espressione: "sorriso", fiore: true,
  }),
  P("ugo", "Ugo", "Membro della Serra.", {
    pelle: PELLE[3], capelli: "#1a1a1a", maglia: "#9ccf6a", dettaglio: "#e8d08a", fondo: FONDO.germoglio,
    acconciatura: "ciuffo", espressione: "sorriso", veste: "colletto",
  }),
  P("silvano", "Silvano", "Maestro della Serra.", {
    pelle: PELLE[1], capelli: "#e8e8e0", maglia: "#f0ead8", dettaglio: "#2f7a3a", fondo: FONDO.germoglio,
    acconciatura: "stempiato", cappello: { tipo: "paglia", colore: "#e8d08a", fregio: "#2f7a3a" }, espressione: "calmo", veste: "bretelle", barba: "barba",
  }),

  P("dante", "Dante", "Membro della Cava.", {
    pelle: PELLE[2], capelli: "#4a3a2a", maglia: "#a08a6a", dettaglio: "#5a4a3a", fondo: FONDO.pietra,
    acconciatura: "corti", cappello: { tipo: "elmetto", colore: "#e8c030" }, espressione: "sorriso",
  }),
  P("olga", "Olga", "Membro della Cava.", {
    pelle: PELLE[0], capelli: "#8a5a30", maglia: "#8a7058", dettaglio: "#c8503a", fondo: FONDO.pietra,
    acconciatura: "crocchia", viso: "fine", espressione: "serio", veste: "sciarpa",
  }),
  P("ardesio", "Ardesio", "Maestro della Cava.", {
    pelle: PELLE[3], capelli: "#8a8a90", maglia: "#5a5048", dettaglio: "#8a7a68", fondo: FONDO.pietra,
    acconciatura: "stempiato", viso: "squadrato", cappello: { tipo: "lampada", colore: "#3a3440", fregio: "#ffe27a" }, espressione: "deciso",
    barba: "barba", cicatrice: true,
  }),

  P("zeno", "Zeno", "Membro della Torre dei Venti.", {
    pelle: PELLE[4], capelli: "#e8d830", maglia: "#3aa8b0", dettaglio: "#f0f0f0", fondo: FONDO.tuono,
    acconciatura: "punte", espressione: "ghigno", lentiggini: true,
  }),
  P("vera", "Vera", "Membro della Torre dei Venti.", {
    pelle: PELLE[1], capelli: "#7a4aa8", maglia: "#58d0d0", dettaglio: "#ffdf8e", fondo: FONDO.tuono,
    acconciatura: "codini", viso: "fine", occhi: "#7a4aa8", espressione: "sorriso", orecchini: true,
  }),
  P("folco", "Folco", "Maestro della Torre dei Venti.", {
    pelle: PELLE[0], capelli: "#f0f0f0", maglia: "#1f6a8a", dettaglio: "#5fe0d8", fondo: FONDO.tuono,
    acconciatura: "vento", cappello: { tipo: "occhialoni", colore: "#ffa63d", fregio: "#6b4a2e" }, occhi: "#2a8a9a", espressione: "ghigno", veste: "sciarpa", barba: "baffi",
  }),

  P("nadia", "Nadia", "Membro del Porto.", {
    pelle: PELLE[2], capelli: "#1a2a4a", maglia: "#f0f0f0", dettaglio: "#3f8cf0", fondo: FONDO.marea,
    acconciatura: "lunghi", viso: "fine", espressione: "calmo", veste: "righe",
  }),
  P("remo", "Remo", "Membro del Porto.", {
    pelle: PELLE[1], capelli: "#8a6a3a", maglia: "#f0f0f0", dettaglio: "#2a4a7a", fondo: FONDO.marea,
    acconciatura: "corti", cappello: { tipo: "marinaio", colore: "#f4f4f8", fregio: "#2a4a7a" }, espressione: "sorriso", veste: "colletto", barba: "ispida",
  }),
  P("marina", "Marina", "Maestra del Porto.", {
    pelle: PELLE[4], capelli: "#2ab0b8", maglia: "#1a4ab0", dettaglio: "#f2c94c", fondo: FONDO.marea,
    acconciatura: "lunghi", viso: "fine", cappello: { tipo: "capitano", colore: "#f4f4f8" }, occhi: "#1a6ab0", espressione: "deciso", veste: "colletto", orecchini: true,
  }),

  P("ettore", "Ettore", "Membro della Biblioteca.", {
    pelle: PELLE[0], capelli: "#2a2a2a", maglia: "#6a4a8a", dettaglio: "#e8e0f0", fondo: FONDO.ombra,
    acconciatura: "riga", espressione: "serio", veste: "colletto", occhiali: "scuri",
  }),
  P("nives", "Nives", "Membro della Biblioteca.", {
    pelle: PELLE[4], capelli: "#f0f0f8", maglia: "#3a3050", dettaglio: "#8a7ab0", fondo: FONDO.ombra,
    acconciatura: "caschetto", viso: "fine", occhi: "#8a9ad8", espressione: "calmo", veste: "alto",
  }),
  P("corvina", "Corvina", "Maestra della Biblioteca.", {
    pelle: PELLE[2], capelli: "#140f20", maglia: "#2a2040", dettaglio: "#8c3a5e", fondo: FONDO.ombra,
    acconciatura: "lunghi", viso: "fine", cappello: { tipo: "cappuccio", colore: "#7a2f52" }, occhi: "#a079f2", espressione: "serio", veste: "mantello", occhiali: "oro",
  }),

  // Le creature delle descrizioni sono forme che il loro mazzo prende davvero, nella via del loro
  // piano (`avversari.ts`): Marosone e Selvarbo, che c'erano prima, sono sparite con la fase 2 del
  // brief del gameplay nuovo (`carte/forme-sparite.ts`).
  P("aurelio", "Aurelio", "Campione di una regione: gioca Medusalta.", {
    pelle: PELLE[1], capelli: "#e8c060", maglia: "#f0ead8", dettaglio: "#e8c84a", fondo: FONDO.scure,
    acconciatura: "ciuffo", occhi: "#3a6ea8", espressione: "ghigno", veste: "spalline", barba: "pizzetto", scintille: true,
  }),
  P("selene", "Selene", "Campionessa di una regione: gioca Quercione.", {
    pelle: PELLE[4], capelli: "#b0b8e8", maglia: "#c8d0f0", dettaglio: "#4a4a90", fondo: FONDO.verdi,
    acconciatura: "onde", viso: "fine", cappello: { tipo: "diadema", colore: "#f2c94c", fregio: "#5cc46b" }, occhi: "#6a7ad8", espressione: "calmo",
    veste: "mantello", orecchini: true, scintille: true,
  }),
  P("gaspare", "Gaspare", "Campione di una regione: gioca Fiammagno.", {
    pelle: PELLE[3], capelli: "#8a8a8a", maglia: "#8a2a2a", dettaglio: "#2a2a30", fondo: FONDO.ardenti,
    acconciatura: "corti", viso: "squadrato", cappello: { tipo: "tesa", colore: "#2a2a30", fregio: "#c83a2a" }, espressione: "deciso", veste: "spalline",
    barba: "barba", cicatrice: true, scintille: true,
  }),
];

export function personaggio(id: string): Personaggio {
  const p = PERSONAGGI.find((x) => x.id === id);
  if (!p) throw new Error(`Personaggio sconosciuto: ${id}`);
  return p;
}

/** Il personaggio di un avversario: «nico-faro» è «nico». */
export function spriteDi(id: string): string {
  return id === "nico-faro" ? "nico" : id;
}
