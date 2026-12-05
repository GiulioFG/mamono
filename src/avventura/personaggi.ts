/**
 * Tutti i personaggi che si vedono nel mondo: tu, la professoressa, i duellanti e qualche
 * abitante che dà consigli. Qui solo chi sono e come sono vestiti; dove stanno e cosa dicono è in
 * `avventura/luoghi.ts`, come duellano in `avventura/avversari.ts` (stesso id).
 *
 * `aspetto` serve allo sprite disegnato dal codice (`grafica/sprite.ts`): bastano quattro colori
 * per avere trenta personaggi diversi dallo stesso modello. Chi mette un suo sprite in
 * `asset/personaggi/<id>.png` scavalca tutto questo.
 *
 * Nico ha due id di duello (all'Osservatorio e in cima al Faro) ma uno sprite solo: «nico».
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
  P("giocatore", "Tu", "Il personaggio che guidi.", { pelle: PELLE[0], capelli: "#3a2a20", maglia: "#d8433c", pantaloni: "#2d3a6b", cappello: "#d8433c" }),
  P("iride", "Prof. Iride", "La professoressa dell'Osservatorio.", { pelle: PELLE[4], capelli: "#c9c9d6", maglia: "#f2f2f2", pantaloni: "#4a4f6a", lunghi: true }),
  P("teo", "Teo", "L'assistente della professoressa.", { pelle: PELLE[1], capelli: "#6b4a2a", maglia: "#5aa0d8", pantaloni: "#384058" }),
  P("nico", "Nico", "Il tuo rivale.", { pelle: PELLE[0], capelli: "#2b6fd6", maglia: "#262a3a", pantaloni: "#5b5f75" }),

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

  P("aurelio", "Aurelio", "Primo guardiano del Faro.", { pelle: PELLE[1], capelli: "#d0c090", maglia: "#e8c84a", pantaloni: "#3a3020" }),
  P("selene", "Selene", "Seconda guardiana del Faro.", { pelle: PELLE[4], capelli: "#b0b8e8", maglia: "#c8d0f0", pantaloni: "#4a4a70", lunghi: true }),
  P("gaspare", "Gaspare", "Terzo guardiano del Faro.", { pelle: PELLE[3], capelli: "#6a6a6a", maglia: "#8a2a2a", pantaloni: "#2a2a2a", cappello: "#2a2a2a" }),

  // Chi tiene bottega all'Osservatorio: vende buste in cambio di Conchiglie e tiene quelle da aprire.
  P("baldo", "Baldo", "Il mercante di buste dell'Osservatorio.", { pelle: PELLE[3], capelli: "#2a1c14", maglia: "#2f8f7a", pantaloni: "#5a3a22", cappello: "#e0a030" }),

  // Abitanti che non duellano: uno per circolo, danno consigli.
  P("fabbro", "Fabbro", "Lavora alla Fucina.", { pelle: PELLE[2], capelli: "#3a2a1a", maglia: "#5a4a3a", pantaloni: "#2a2a2a", cappello: "#8a8a8a" }),
  P("giardiniera", "Giardiniera", "Cura le piante della Serra.", { pelle: PELLE[0], capelli: "#7a4a2a", maglia: "#e8a0b0", pantaloni: "#5a7a3a", cappello: "#e8d08a" }),
  P("minatore", "Minatore", "Scava alla Cava da quando era bambino.", { pelle: PELLE[1], capelli: "#2a2a2a", maglia: "#6a5a4a", pantaloni: "#3a3a3a", cappello: "#e8c030" }),
  P("custode", "Custode", "Tiene in ordine la Torre dei Venti.", { pelle: PELLE[4], capelli: "#9a9a9a", maglia: "#4a6a7a", pantaloni: "#2a3a4a" }),
  P("pescatore", "Pescatore", "Non ha mai preso un pesce, ma racconta bene.", { pelle: PELLE[2], capelli: "#d8d8d8", maglia: "#e8c84a", pantaloni: "#2a4a6a", cappello: "#e8c84a" }),
  P("lettrice", "Lettrice", "Passa le giornate in Biblioteca.", { pelle: PELLE[3], capelli: "#1a1a2a", maglia: "#5a6ab0", pantaloni: "#2a2a3a", lunghi: true }),
];

export function personaggio(id: string): Personaggio {
  const p = PERSONAGGI.find((x) => x.id === id);
  if (!p) throw new Error(`Personaggio sconosciuto: ${id}`);
  return p;
}

/** Lo sprite di un avversario: «nico-faro» usa quello di «nico». */
export function spriteDi(id: string): string {
  return id === "nico-faro" ? "nico" : id;
}
