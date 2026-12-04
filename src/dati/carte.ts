import type { Tipo } from "../motore/tipi.ts";

/**
 * Gli effetti sono DATI, non codice: il motore li esegue in ordine e l'interfaccia ne ricava il
 * testo della carta (`descrivi`). Così il testo non può mai dire una cosa diversa da quella che la
 * carta fa davvero.
 */
export type Effetto =
  | { tipo: "danno"; valore: number }
  | { tipo: "blocco"; valore: number }
  | { tipo: "cura"; valore: number }
  | { tipo: "pesca"; valore: number }
  | { tipo: "cattura" };

/** `elemento: "neutro"` = nessun vantaggio né svantaggio di tipo. */
export interface Carta {
  id: string;
  nome: string;
  costo: number;
  elemento: Tipo | "neutro";
  effetti: Effetto[];
}

const elenco: Carta[] = [
  // ── Carte base: le ha ogni mazzo iniziale ──
  { id: "colpo", nome: "Colpo", costo: 1, elemento: "neutro", effetti: [{ tipo: "danno", valore: 6 }] },
  { id: "difesa", nome: "Difesa", costo: 1, elemento: "neutro", effetti: [{ tipo: "blocco", valore: 5 }] },
  { id: "cattura", nome: "Cattura", costo: 1, elemento: "neutro", effetti: [{ tipo: "cattura" }] },

  // ── Favillo (brace): danno alto, poca difesa ──
  { id: "fiammata", nome: "Fiammata", costo: 1, elemento: "brace", effetti: [{ tipo: "danno", valore: 9 }] },
  { id: "brace-viva", nome: "Brace viva", costo: 2, elemento: "brace", effetti: [{ tipo: "danno", valore: 15 }] },
  { id: "fumo", nome: "Fumo", costo: 1, elemento: "brace", effetti: [{ tipo: "blocco", valore: 4 }, { tipo: "pesca", valore: 1 }] },

  // ── Muschietto (germoglio): resiste e si cura ──
  { id: "frusta-di-rovi", nome: "Frusta di rovi", costo: 1, elemento: "germoglio", effetti: [{ tipo: "danno", valore: 7 }] },
  { id: "radici", nome: "Radici", costo: 1, elemento: "germoglio", effetti: [{ tipo: "blocco", valore: 8 }] },
  { id: "linfa", nome: "Linfa", costo: 1, elemento: "germoglio", effetti: [{ tipo: "cura", valore: 6 }] },

  // ── Grevo (pietra): lento, molto solido ──
  { id: "spallata", nome: "Spallata", costo: 1, elemento: "pietra", effetti: [{ tipo: "danno", valore: 6 }, { tipo: "blocco", valore: 4 }] },
  { id: "muro", nome: "Muro", costo: 2, elemento: "pietra", effetti: [{ tipo: "blocco", valore: 14 }] },
  { id: "frana", nome: "Frana", costo: 2, elemento: "pietra", effetti: [{ tipo: "danno", valore: 13 }] },

  // ── Scattino (tuono): carte veloci, pesca molto ──
  { id: "scarica", nome: "Scarica", costo: 0, elemento: "tuono", effetti: [{ tipo: "danno", valore: 4 }] },
  { id: "lampo", nome: "Lampo", costo: 1, elemento: "tuono", effetti: [{ tipo: "danno", valore: 7 }, { tipo: "pesca", valore: 1 }] },
  { id: "tuono", nome: "Tuono", costo: 2, elemento: "tuono", effetti: [{ tipo: "danno", valore: 16 }] },

  // ── Ondina (marea): equilibrata ──
  { id: "getto", nome: "Getto", costo: 1, elemento: "marea", effetti: [{ tipo: "danno", valore: 8 }] },
  { id: "bolla", nome: "Bolla", costo: 1, elemento: "marea", effetti: [{ tipo: "blocco", valore: 6 }] },
  { id: "risacca", nome: "Risacca", costo: 2, elemento: "marea", effetti: [{ tipo: "danno", valore: 10 }, { tipo: "blocco", valore: 6 }] },

  // ── Fosco (ombra): colpi forti e sfuggenti ──
  { id: "morso-oscuro", nome: "Morso oscuro", costo: 1, elemento: "ombra", effetti: [{ tipo: "danno", valore: 8 }] },
  { id: "svanire", nome: "Svanire", costo: 1, elemento: "ombra", effetti: [{ tipo: "blocco", valore: 7 }] },
  { id: "incubo", nome: "Incubo", costo: 2, elemento: "ombra", effetti: [{ tipo: "danno", valore: 12 }, { tipo: "pesca", valore: 1 }] },

  // ── Tizzone (brace): colpi piccoli e veloci, poi una grande fiammata ──
  { id: "carbonella", nome: "Carbonella", costo: 1, elemento: "brace", effetti: [{ tipo: "danno", valore: 5 }, { tipo: "blocco", valore: 3 }] },
  { id: "rogo", nome: "Rogo", costo: 2, elemento: "brace", effetti: [{ tipo: "danno", valore: 17 }] },
  { id: "scintille", nome: "Scintille", costo: 0, elemento: "brace", effetti: [{ tipo: "danno", valore: 3 }, { tipo: "pesca", valore: 1 }] },

  // ── Felcina (germoglio): pesca e si cura ──
  { id: "foglia-lama", nome: "Foglia lama", costo: 1, elemento: "germoglio", effetti: [{ tipo: "danno", valore: 9 }] },
  { id: "spore", nome: "Spore", costo: 1, elemento: "germoglio", effetti: [{ tipo: "danno", valore: 4 }, { tipo: "pesca", valore: 2 }] },
  { id: "fotosintesi", nome: "Fotosintesi", costo: 2, elemento: "germoglio", effetti: [{ tipo: "cura", valore: 11 }] },

  // ── Basaltino (pietra): corazza e un colpo enorme ma caro ──
  { id: "scheggia", nome: "Scheggia", costo: 1, elemento: "pietra", effetti: [{ tipo: "danno", valore: 8 }] },
  { id: "corazza", nome: "Corazza", costo: 1, elemento: "pietra", effetti: [{ tipo: "blocco", valore: 9 }] },
  { id: "terremoto", nome: "Terremoto", costo: 3, elemento: "pietra", effetti: [{ tipo: "danno", valore: 24 }] },

  // ── Volticchio (tuono): si prepara e poi scarica ──
  { id: "statico", nome: "Statico", costo: 1, elemento: "tuono", effetti: [{ tipo: "blocco", valore: 5 }, { tipo: "pesca", valore: 1 }] },
  { id: "folgore", nome: "Folgore", costo: 1, elemento: "tuono", effetti: [{ tipo: "danno", valore: 10 }] },
  { id: "sfera-elettrica", nome: "Sfera elettrica", costo: 2, elemento: "tuono", effetti: [{ tipo: "danno", valore: 12 }, { tipo: "blocco", valore: 4 }] },

  // ── Corallina (marea): la più difensiva ──
  { id: "schiuma", nome: "Schiuma", costo: 1, elemento: "marea", effetti: [{ tipo: "danno", valore: 6 }, { tipo: "blocco", valore: 3 }] },
  { id: "barriera-corallina", nome: "Barriera corallina", costo: 2, elemento: "marea", effetti: [{ tipo: "blocco", valore: 16 }] },
  { id: "marea-montante", nome: "Marea montante", costo: 1, elemento: "marea", effetti: [{ tipo: "cura", valore: 4 }, { tipo: "blocco", valore: 4 }] },

  // ── Nebbiolo (ombra): sfugge e colpisce ──
  { id: "foschia", nome: "Foschia", costo: 1, elemento: "ombra", effetti: [{ tipo: "blocco", valore: 6 }, { tipo: "pesca", valore: 1 }] },
  { id: "artiglio-d-ombra", nome: "Artiglio d'ombra", costo: 1, elemento: "ombra", effetti: [{ tipo: "danno", valore: 9 }] },
  { id: "eclissi", nome: "Eclissi", costo: 2, elemento: "ombra", effetti: [{ tipo: "danno", valore: 10 }, { tipo: "blocco", valore: 6 }] },
];

export const CARTE: Record<string, Carta> = Object.fromEntries(elenco.map((c) => [c.id, c]));

/** Lancia se l'id non esiste: una carta sconosciuta è un errore nei dati, non un caso da gestire. */
export function carta(id: string): Carta {
  const c = CARTE[id];
  if (!c) throw new Error(`Carta sconosciuta: ${id}`);
  return c;
}

/** Il testo della carta, ricavato dagli effetti. */
export function descrivi(c: Carta): string {
  return c.effetti
    .map((e) => {
      switch (e.tipo) {
        case "danno":
          return `Infligge ${e.valore} danni.`;
        case "blocco":
          return `Ottieni ${e.valore} di blocco.`;
        case "cura":
          return `Recuperi ${e.valore} PV.`;
        case "pesca":
          return e.valore === 1 ? "Peschi 1 carta." : `Peschi ${e.valore} carte.`;
        case "cattura":
          return "Cattura la creatura selvatica se ha al massimo il 25% dei PV.";
      }
    })
    .join(" ");
}
