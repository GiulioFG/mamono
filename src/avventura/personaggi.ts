/**
 * Chi si vede nei duelli: tu e gli sfidanti. Qui solo chi sono e come sono vestiti; come duellano
 * è in `avventura/avversari.ts` (stesso id).
 *
 * `aspetto` serve al ritratto disegnato dal codice (`grafica/ritratto-personaggio.ts`): bastano
 * quattro colori per avere trenta volti diversi dallo stesso modello. Chi mette un suo ritratto in
 * `asset/ritratti/<id>.png` scavalca tutto questo.
 *
 * Fino al 06/12/2026 qui c'erano anche la professoressa Iride, Teo, il mercante Baldo e gli
 * abitanti dei circoli: parlavano nel mondo a caselle, e se ne sono andati con lui.
 *
 * Nico ha un id di duello suo («nico-faro», in cima al Faro) ma il ritratto è «nico».
 */

export interface Aspetto {
  pelle: string;
  capelli: string;
  maglia: string;
  pantaloni: string;
  /** Capelli lunghi fino alle spalle. */
  lunghi?: boolean;
  /** Un cappello o una fascia, di questo colore. */
  cappello?: string;
}

export interface Personaggio {
  id: string;
  nome: string;
  descrizione: string;
  aspetto: Aspetto;
}

const P = (id: string, nome: string, descrizione: string, aspetto: Aspetto): Personaggio => ({ id, nome, descrizione, aspetto });

const PELLE = ["#f3c9a0", "#e0a878", "#b97a4f", "#8a5636", "#f6d7b8"];

export const PERSONAGGI: Personaggio[] = [
  P("giocatore", "Tu", "Chi gioca.", { pelle: PELLE[0], capelli: "#3a2a20", maglia: "#d8433c", pantaloni: "#2d3a6b", cappello: "#d8433c" }),
  P("nico", "Nico", "Il tuo rivale: ti aspetta in cima al Faro.", { pelle: PELLE[0], capelli: "#2b6fd6", maglia: "#262a3a", pantaloni: "#5b5f75" }),

  P("rocco", "Rocco", "Membro della Fucina.", { pelle: PELLE[2], capelli: "#1d1a18", maglia: "#b5562c", pantaloni: "#3b2f2a" }),
  P("lia", "Lia", "Membro della Fucina.", { pelle: PELLE[0], capelli: "#b8321f", maglia: "#f08a3c", pantaloni: "#4a3a30", lunghi: true }),
  P("brunilde", "Brunilde", "Maestra della Fucina.", { pelle: PELLE[1], capelli: "#e0662a", maglia: "#7a1f1f", pantaloni: "#2a2222", lunghi: true, cappello: "#ffb040" }),

  P("gemma", "Gemma", "Membro della Serra.", { pelle: PELLE[4], capelli: "#d8a838", maglia: "#6cbf5a", pantaloni: "#3d5a32", lunghi: true }),
  P("ugo", "Ugo", "Membro della Serra.", { pelle: PELLE[3], capelli: "#1a1a1a", maglia: "#9ccf6a", pantaloni: "#5a4632", cappello: "#e8d08a" }),
  P("silvano", "Silvano", "Maestro della Serra.", { pelle: PELLE[1], capelli: "#e8e8e0", maglia: "#2f7a3a", pantaloni: "#4b3a28", cappello: "#7aa040" }),

  P("dante", "Dante", "Membro della Cava.", { pelle: PELLE[2], capelli: "#4a3a2a", maglia: "#a08a6a", pantaloni: "#4a4a4a", cappello: "#e8c030" }),
  P("olga", "Olga", "Membro della Cava.", { pelle: PELLE[0], capelli: "#8a5a30", maglia: "#8a7058", pantaloni: "#3a3a40", lunghi: true }),
  P("ardesio", "Ardesio", "Maestro della Cava.", { pelle: PELLE[3], capelli: "#5a5a5a", maglia: "#5a5048", pantaloni: "#2a2a2a" }),

  P("zeno", "Zeno", "Membro della Torre dei Venti.", { pelle: PELLE[4], capelli: "#e8d830", maglia: "#3aa8b0", pantaloni: "#2a3a48" }),
  P("vera", "Vera", "Membro della Torre dei Venti.", { pelle: PELLE[1], capelli: "#5a3a7a", maglia: "#58d0d0", pantaloni: "#303a4a", lunghi: true }),
  P("folco", "Folco", "Maestro della Torre dei Venti.", { pelle: PELLE[0], capelli: "#f0f0f0", maglia: "#1f6a8a", pantaloni: "#1a2a38", cappello: "#5fe0d8" }),

  P("nadia", "Nadia", "Membro del Porto.", { pelle: PELLE[2], capelli: "#1a2a4a", maglia: "#3f8cf0", pantaloni: "#e8e0c8", lunghi: true }),
  P("remo", "Remo", "Membro del Porto.", { pelle: PELLE[1], capelli: "#8a6a3a", maglia: "#f0f0f0", pantaloni: "#2a4a7a", cappello: "#2a4a7a" }),
  P("marina", "Marina", "Maestra del Porto.", { pelle: PELLE[4], capelli: "#2ab0b8", maglia: "#1a4ab0", pantaloni: "#1a2a5a", lunghi: true }),

  P("ettore", "Ettore", "Membro della Biblioteca.", { pelle: PELLE[0], capelli: "#2a2a2a", maglia: "#6a4a8a", pantaloni: "#2a2238" }),
  P("nives", "Nives", "Membro della Biblioteca.", { pelle: PELLE[4], capelli: "#f0f0f8", maglia: "#3a3050", pantaloni: "#1a1828", lunghi: true }),
  P("corvina", "Corvina", "Maestra della Biblioteca.", { pelle: PELLE[2], capelli: "#140f20", maglia: "#a079f2", pantaloni: "#1a1428", lunghi: true, cappello: "#3a2a5a" }),

  // Le creature delle descrizioni sono forme che il loro mazzo prende davvero, nella via del loro
  // piano (`avversari.ts`): Marosone e Selvarbo, che c'erano prima, sono sparite con la fase 2 del
  // brief del gameplay nuovo (`carte/forme-sparite.ts`).
  P("aurelio", "Aurelio", "Campione di una regione: gioca Medusalta.", { pelle: PELLE[1], capelli: "#d0c090", maglia: "#e8c84a", pantaloni: "#3a3020" }),
  P("selene", "Selene", "Campionessa di una regione: gioca Quercione.", { pelle: PELLE[4], capelli: "#b0b8e8", maglia: "#c8d0f0", pantaloni: "#4a4a70", lunghi: true }),
  P("gaspare", "Gaspare", "Campione di una regione: gioca Fiammagno.", { pelle: PELLE[3], capelli: "#6a6a6a", maglia: "#8a2a2a", pantaloni: "#2a2a2a", cappello: "#2a2a2a" }),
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
