/**
 * Chi si vede nei duelli: tu e gli sfidanti. Qui solo chi sono e come sono fatti; come duellano
 * è in `avventura/avversari.ts` (stesso id).
 *
 * `aspetto` serve al ritratto disegnato dal codice (`grafica/ritratto-personaggio.ts`). Fino al
 * 12/12/2026 mattina erano mezzi busti «occidentali»: testa piccola, occhi di tre quadretti,
 * cappelli da lavoro (elmetto, paglia, berretto di lana). Lo stesso giorno Giulio ha chiesto i
 * personaggi da battere «più stile anime fantasy»: restano pixel art disegnati dal codice, ma
 * l'inquadratura è stretta sul viso, gli occhi sono grandi, i capelli a ciocche, e ognuno è
 * vestito secondo il suo posto nel mondo — il fabbro della Fucina, il minatore con l'elmo e la
 * gemma, il druido della Serra, il mago del vento, la capitana del Porto, la maga col cappuccio.
 * La regola è che ognuno si riconosca dalla sagoma anche a 32 pixel: i membri più semplici, i sei
 * maestri col segno del loro mestiere, i campioni e Nico i più curati. Chi mette un suo ritratto
 * in `asset/ritratti/<id>.png` scavalca tutto questo.
 *
 * Sono personaggi ORIGINALI: nessun costume, acconciatura o copricapo preso da anime, videogiochi
 * o marchi esistenti (vale la regola del progetto sulle creature).
 *
 * Fino al 06/12/2026 qui c'erano anche la professoressa Iride, Teo, il mercante Baldo e gli
 * abitanti dei circoli: parlavano nel mondo a caselle, e se ne sono andati con lui.
 *
 * Nico ha un id di duello suo («nico-faro», in cima al Faro) ma il ritratto è «nico».
 */

/** La massa dei capelli: è lei a dare la sagoma, più della frangia. */
export type Acconciatura =
  | "corti"
  | "spettinati"
  | "punte"
  | "rasato"
  | "indietro"
  | "ciuffo"
  | "lato"
  | "caschetto"
  | "lunghi"
  | "onde"
  | "coda"
  | "codini"
  | "crocchia"
  | "trecce"
  | "spalla"
  | "vento"
  | "criniera";

/** Come i capelli scendono sulla fronte. Ogni acconciatura ha la sua, se non si dice altro. */
export type Frangia = "punte" | "centro" | "dritta" | "riga" | "lato" | "aperta" | "ciocca" | "ciuffo" | "corta";

export type TipoCappello =
  | "fascia"
  | "bandana"
  | "elmo"
  | "elmo-corna"
  | "corona-foglie"
  | "cerchietto"
  | "diadema"
  | "alloro"
  | "corona"
  | "tricorno"
  | "cappuccio"
  | "occhialoni";

export type Veste = "tunica" | "grembiule" | "sciarpa" | "sciarpa-vento" | "sciarpa-alta" | "mantello" | "collo-alto" | "marinaio" | "ammiraglia" | "bavero";

/** Il motivo in tono sullo sfondo: uno per tipo, più i raggi del Faro e le stelle dei campioni. */
export type Motivo = "fiammelle" | "foglie" | "cristalli" | "vento" | "gocce" | "lune" | "stelle" | "raggi" | "petali";

export interface Aspetto {
  pelle: string;
  capelli: string;
  /** La stoffa della veste. */
  maglia: string;
  /** Il secondo colore della veste: bordo, sciarpa, righe, grembiule, mantello. */
  dettaglio: string;
  /** La tinta dello sfondo: il tipo della palestra, la regione del campione. */
  fondo: string;
  motivo: Motivo;
  acconciatura: Acconciatura;
  frangia?: Frangia;
  /** La forma della mascella: tonda se non si dice. Tutte finiscono a punta, da anime. */
  viso?: "tondo" | "squadrato" | "fine";
  /** Le spalle: strette se non si dice (è un primo piano: si vedono appena). */
  corporatura?: "minuta" | "robusta";
  /** Il copricapo, per tipo: cambia la sagoma. `fregio` è il colore di gemma, nastro o piuma. */
  cappello?: { tipo: TipoCappello; colore: string; fregio?: string };
  /** Il colore dell'iride: castano se non si dice. */
  occhi?: string;
  /**
   * Il taglio degli occhi, che dice il carattere: tondi e aperti (giovani, allegri), allungati e
   * taglienti (severi, campioni), socchiusi (stanchi, sornioni), dolci con l'angolo che scende.
   */
  sguardo?: "tondi" | "taglienti" | "socchiusi" | "dolci";
  /** Il ciglio che sale all'angolo di fuori. */
  ciglia?: true;
  /** «allegro» è il sorriso a bocca aperta. */
  espressione?: "serio" | "deciso" | "sorriso" | "allegro" | "ghigno" | "calmo";
  /** Sopracciglia spesse due quadretti. */
  folte?: true;
  veste?: Veste;
  /** Gli spallacci: uno di ferro (chi lavora) o due d'oro (i campioni). */
  spallacci?: "ferro" | "oro";
  /** Il colore della gemma del fermaglio (mantello, collo alto) o del fazzoletto del marinaio. */
  fermaglio?: string;
  barba?: "baffi" | "pizzetto" | "barba" | "barba-lunga" | "ispida";
  /** La montatura: scura, o d'oro dove pelle e cappuccio sono già scuri di loro. */
  occhiali?: "scuri" | "oro";
  orecchie?: "punta";
  /** Tutti e due, o uno solo (quello a destra di chi guarda). */
  orecchini?: true | "uno";
  /** Un segno fra i capelli: il germoglio a due foglie, la mezzaluna d'oro. */
  ornamento?: "germoglio" | "mezzaluna";
  /** Un ciuffo ribelle in cima alla testa. */
  ribelle?: true;
  /** Le rughe: borse sotto gli occhi, pieghe ai lati del naso. Resta anziano anche con gli occhi da anime. */
  anziano?: true;
  cicatrice?: true;
  lentiggini?: true;
  /** Le guance più rosse del solito (un tocco di rosa ce l'hanno quasi tutti). */
  guance?: true;
  /** La fuliggine della fucina sul viso. */
  fuliggine?: true;
}

export interface Personaggio {
  id: string;
  nome: string;
  descrizione: string;
  aspetto: Aspetto;
}

const P = (id: string, nome: string, descrizione: string, aspetto: Aspetto): Personaggio => ({ id, nome, descrizione, aspetto });

const PELLE = ["#f6cfa6", "#e3ab7c", "#bd7d52", "#8e5a3a", "#fbe0c4"];

/**
 * Gli sfondi: i sei tipi (gli stessi colori dei sigilli, `ui/ritratto.ts`) col loro motivo, uno
 * per regione per i campioni, il rosa di Mamono per te e il blu del Faro, coi suoi raggi, per Nico.
 */
const FONDO = {
  brace: { fondo: "#ff7a3d", motivo: "fiammelle" },
  germoglio: { fondo: "#5cc46b", motivo: "foglie" },
  pietra: { fondo: "#b89b6c", motivo: "cristalli" },
  tuono: { fondo: "#5fe0d8", motivo: "vento" },
  marea: { fondo: "#3f8cf0", motivo: "gocce" },
  ombra: { fondo: "#a079f2", motivo: "lune" },
  ardenti: { fondo: "#e0503a", motivo: "stelle" },
  verdi: { fondo: "#3fb89a", motivo: "stelle" },
  scure: { fondo: "#6a5ae0", motivo: "stelle" },
  faro: { fondo: "#3a5ad8", motivo: "raggi" },
  tu: { fondo: "#f4a3c0", motivo: "petali" },
} as const;

export const PERSONAGGI: Personaggio[] = [
  // Tu: chi parte per il viaggio. Capelli castani spettinati col ciuffo ribelle, sciarpa rossa.
  P("giocatore", "Tu", "Chi gioca.", {
    pelle: PELLE[0], capelli: "#7a4a2a", maglia: "#f4ead2", dettaglio: "#d8433c", ...FONDO.tu,
    acconciatura: "spettinati", ribelle: true, occhi: "#3a78c0", sguardo: "tondi", espressione: "sorriso", veste: "sciarpa", guance: true,
  }),
  // Nico: il principe del Faro. Il ciuffo blu gli copre un occhio, l'altro è d'oro; in testa la
  // corona con la gemma che brilla come la lanterna, dietro i raggi.
  P("nico", "Nico", "Il tuo rivale: ti aspetta in cima al Faro.", {
    pelle: PELLE[0], capelli: "#2b6fd6", maglia: "#232a52", dettaglio: "#f2c94c", ...FONDO.faro,
    acconciatura: "lato", viso: "fine", cappello: { tipo: "corona", colore: "#f2c94c", fregio: "#fff3a8" }, occhi: "#e0a82a", sguardo: "taglienti",
    espressione: "ghigno", veste: "collo-alto", fermaglio: "#fff3a8", orecchini: "uno",
  }),

  // La Fucina: grembiule di cuoio, ferro sulle spalle, capelli del colore della brace.
  P("rocco", "Rocco", "Membro della Fucina.", {
    pelle: PELLE[2], capelli: "#2a1c1a", maglia: "#c0582e", dettaglio: "#6a3a22", ...FONDO.brace,
    acconciatura: "rasato", viso: "squadrato", corporatura: "robusta", cappello: { tipo: "fascia", colore: "#e8e0d0" }, occhi: "#6a3a1a", sguardo: "taglienti",
    espressione: "deciso", folte: true, veste: "grembiule", barba: "ispida", fuliggine: true,
  }),
  P("lia", "Lia", "Membro della Fucina.", {
    pelle: PELLE[0], capelli: "#d8402a", maglia: "#f4c27a", dettaglio: "#7a4426", ...FONDO.brace,
    acconciatura: "coda", frangia: "punte", viso: "tondo", corporatura: "minuta", cappello: { tipo: "occhialoni", colore: "#4a3026", fregio: "#e8a83a" },
    occhi: "#3f9a52", sguardo: "tondi", ciglia: true, espressione: "allegro", veste: "grembiule", lentiggini: true, guance: true,
  }),
  P("brunilde", "Brunilde", "Maestra della Fucina.", {
    pelle: PELLE[1], capelli: "#f0642a", maglia: "#7a1f1f", dettaglio: "#6a3a22", ...FONDO.brace,
    acconciatura: "criniera", frangia: "ciocca", occhi: "#f2a02a", sguardo: "taglienti", espressione: "deciso",
    veste: "grembiule", spallacci: "ferro", fuliggine: true, orecchini: true,
  }),

  // La Serra: verde, foglie fra i capelli, qualcuno del popolo dei boschi.
  P("gemma", "Gemma", "Membro della Serra.", {
    pelle: PELLE[4], capelli: "#f0c448", maglia: "#5fb85a", dettaglio: "#f4f0d8", ...FONDO.germoglio,
    acconciatura: "trecce", frangia: "centro", viso: "fine", corporatura: "minuta", cappello: { tipo: "corona-foglie", colore: "#58b85c", fregio: "#ff8ab0" },
    occhi: "#3f9a52", sguardo: "tondi", ciglia: true, espressione: "sorriso", veste: "tunica", orecchie: "punta", guance: true,
  }),
  P("ugo", "Ugo", "Membro della Serra.", {
    pelle: PELLE[3], capelli: "#1f1a24", maglia: "#f0ead8", dettaglio: "#3f8a4a", ...FONDO.germoglio,
    acconciatura: "ciuffo", occhi: "#58b85c", sguardo: "tondi", espressione: "sorriso", veste: "mantello", fermaglio: "#b8e86a", ornamento: "germoglio",
  }),
  P("silvano", "Silvano", "Maestro della Serra.", {
    pelle: PELLE[1], capelli: "#f0f0e6", maglia: "#f0ead8", dettaglio: "#2f7a3a", ...FONDO.germoglio,
    acconciatura: "lunghi", frangia: "aperta", cappello: { tipo: "corona-foglie", colore: "#3f9a4a" }, occhi: "#3f8a4a", sguardo: "socchiusi",
    espressione: "calmo", folte: true, anziano: true, veste: "mantello", fermaglio: "#b8e86a", barba: "barba-lunga", orecchie: "punta",
  }),

  // La Cava: l'elmo con la gemma che fa luce in galleria, la sciarpa contro la polvere.
  P("dante", "Dante", "Membro della Cava.", {
    pelle: PELLE[2], capelli: "#5a3a26", maglia: "#a08a6a", dettaglio: "#d8c8a0", ...FONDO.pietra,
    acconciatura: "corti", frangia: "punte", cappello: { tipo: "elmo", colore: "#c89a4a", fregio: "#6ae0f0" }, occhi: "#8a5a2a", sguardo: "tondi",
    espressione: "allegro", veste: "tunica",
  }),
  P("olga", "Olga", "Membro della Cava.", {
    pelle: PELLE[0], capelli: "#9a5a30", maglia: "#6a5848", dettaglio: "#c4604a", ...FONDO.pietra,
    acconciatura: "crocchia", frangia: "riga", viso: "fine", occhi: "#8a6a3a", sguardo: "taglienti", espressione: "serio", veste: "sciarpa-alta",
  }),
  P("ardesio", "Ardesio", "Maestro della Cava.", {
    pelle: PELLE[3], capelli: "#9a9aa4", maglia: "#5a5048", dettaglio: "#3a3440", ...FONDO.pietra,
    acconciatura: "indietro", viso: "squadrato", corporatura: "robusta", cappello: { tipo: "elmo-corna", colore: "#7a8090", fregio: "#ffe27a" },
    occhi: "#c8a04a", sguardo: "taglienti", espressione: "deciso", folte: true, anziano: true, veste: "mantello", fermaglio: "#ffe27a", barba: "barba", cicatrice: true,
  }),

  // La Torre dei Venti: maghi del vento, sciarpe che volano, il cerchietto sulla fronte.
  P("zeno", "Zeno", "Membro della Torre dei Venti.", {
    pelle: PELLE[4], capelli: "#f2dc3a", maglia: "#2a8a98", dettaglio: "#f4f4f0", ...FONDO.tuono,
    acconciatura: "punte", frangia: "corta", corporatura: "minuta", occhi: "#2aa0b0", sguardo: "tondi", espressione: "ghigno", veste: "sciarpa-vento",
    lentiggini: true,
  }),
  P("vera", "Vera", "Membro della Torre dei Venti.", {
    pelle: PELLE[1], capelli: "#8a52c0", maglia: "#58c8d0", dettaglio: "#ffdf8e", ...FONDO.tuono,
    acconciatura: "codini", frangia: "dritta", viso: "fine", cappello: { tipo: "cerchietto", colore: "#f2c94c", fregio: "#5fe0d8" }, occhi: "#a06ae0",
    sguardo: "tondi", ciglia: true, espressione: "sorriso", veste: "tunica", orecchini: true,
  }),
  P("folco", "Folco", "Maestro della Torre dei Venti.", {
    pelle: PELLE[0], capelli: "#f2f2f6", maglia: "#1f6a8a", dettaglio: "#5fe0d8", ...FONDO.tuono,
    acconciatura: "vento", cappello: { tipo: "cerchietto", colore: "#f2c94c", fregio: "#ffa63d" }, occhi: "#2a9aaa", sguardo: "socchiusi", espressione: "ghigno",
    anziano: true, veste: "sciarpa-vento", barba: "baffi",
  }),

  // Il Porto: gente di mare, orecchino d'oro, la capitana col tricorno.
  P("nadia", "Nadia", "Membro del Porto.", {
    pelle: PELLE[2], capelli: "#23386a", maglia: "#f4f4f8", dettaglio: "#3f6ad0", ...FONDO.marea,
    acconciatura: "lunghi", frangia: "centro", viso: "fine", occhi: "#5aa0e8", sguardo: "dolci", ciglia: true, espressione: "calmo", veste: "marinaio",
    fermaglio: "#e8503a", orecchini: "uno",
  }),
  P("remo", "Remo", "Membro del Porto.", {
    pelle: PELLE[1], capelli: "#8a5a2a", maglia: "#f4f4f8", dettaglio: "#2a4a8a", ...FONDO.marea,
    acconciatura: "corti", frangia: "punte", viso: "squadrato", corporatura: "robusta", cappello: { tipo: "bandana", colore: "#d8433c", fregio: "#f4f4f8" },
    occhi: "#4a7a3a", sguardo: "taglienti", espressione: "allegro", veste: "marinaio", fermaglio: "#2a4a8a", barba: "ispida", orecchini: "uno",
  }),
  P("marina", "Marina", "Maestra del Porto.", {
    pelle: PELLE[4], capelli: "#2ab8c0", maglia: "#1a3a90", dettaglio: "#f2c94c", ...FONDO.marea,
    acconciatura: "spalla", viso: "fine", corporatura: "minuta", cappello: { tipo: "tricorno", colore: "#1f2a5a", fregio: "#f4f4f8" }, occhi: "#1a7ac8", sguardo: "taglienti",
    espressione: "deciso", veste: "ammiraglia", orecchini: true,
  }),

  // La Biblioteca: collo alto col fermaglio, occhiali che brillano, la maga col cappuccio.
  P("ettore", "Ettore", "Membro della Biblioteca.", {
    pelle: PELLE[0], capelli: "#2a2440", maglia: "#5a4088", dettaglio: "#e8e0f0", ...FONDO.ombra,
    acconciatura: "corti", frangia: "riga", occhi: "#6a5ac0", sguardo: "socchiusi", espressione: "serio", veste: "collo-alto", fermaglio: "#c0a0ff", occhiali: "scuri",
  }),
  P("nives", "Nives", "Membro della Biblioteca.", {
    pelle: PELLE[4], capelli: "#eef0fa", maglia: "#3a3058", dettaglio: "#8a7ab0", ...FONDO.ombra,
    acconciatura: "caschetto", frangia: "dritta", viso: "fine", occhi: "#8a9ae8", sguardo: "dolci", ciglia: true, espressione: "calmo", veste: "collo-alto",
    fermaglio: "#9ad0ff", ornamento: "mezzaluna",
  }),
  P("corvina", "Corvina", "Maestra della Biblioteca.", {
    pelle: PELLE[2], capelli: "#1a1430", maglia: "#2a2040", dettaglio: "#7a2f52", ...FONDO.ombra,
    acconciatura: "caschetto", frangia: "centro", viso: "fine", corporatura: "minuta", cappello: { tipo: "cappuccio", colore: "#7a2f52", fregio: "#f2c94c" }, occhi: "#b088ff", sguardo: "taglienti",
    espressione: "serio", veste: "mantello", fermaglio: "#b088ff", occhiali: "oro",
  }),

  // Le creature delle descrizioni sono forme che il loro mazzo prende davvero, nella via del loro
  // piano (`avversari.ts`): Marosone e Selvarbo, che c'erano prima, sono sparite con la fase 2 del
  // brief del gameplay nuovo (`carte/forme-sparite.ts`).
  // I campioni: mantello, spallacci d'oro, e un segno di rango ciascuno.
  P("aurelio", "Aurelio", "Campione di una regione: gioca Medusalta.", {
    pelle: PELLE[1], capelli: "#f0cc5a", maglia: "#f4ead8", dettaglio: "#4a3ab8", ...FONDO.scure,
    acconciatura: "ciuffo", cappello: { tipo: "alloro", colore: "#2f9a6a" }, occhi: "#3a78c0", sguardo: "taglienti", espressione: "ghigno",
    veste: "mantello", spallacci: "oro", fermaglio: "#6ac8ff", barba: "pizzetto",
  }),
  P("selene", "Selene", "Campionessa di una regione: gioca Quercione.", {
    pelle: PELLE[4], capelli: "#b8bef0", maglia: "#e8ecff", dettaglio: "#2f8a78", ...FONDO.verdi,
    acconciatura: "onde", frangia: "centro", viso: "fine", corporatura: "minuta", cappello: { tipo: "diadema", colore: "#f2c94c", fregio: "#6ae8a0" }, occhi: "#6a7ae0", sguardo: "dolci",
    ciglia: true, espressione: "calmo", veste: "mantello", spallacci: "oro", fermaglio: "#6ae8a0", orecchini: true,
  }),
  P("gaspare", "Gaspare", "Campione di una regione: gioca Fiammagno.", {
    pelle: PELLE[3], capelli: "#a0a0a8", maglia: "#a02a2a", dettaglio: "#2a2430", ...FONDO.ardenti,
    acconciatura: "indietro", viso: "squadrato", corporatura: "robusta", occhi: "#e86a2a", sguardo: "taglienti", espressione: "deciso", folte: true,
    anziano: true, veste: "bavero", spallacci: "oro", fermaglio: "#ff8a3a", barba: "barba", cicatrice: true,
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
