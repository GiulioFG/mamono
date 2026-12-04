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
  | { tipo: "energia"; valore: number }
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

  // ── Le seconde sei (fase 2): una per tipo, abitano dal secondo atto ──
  // Cenerino (brace): si scalda, poi esplode
  { id: "ceneri", nome: "Ceneri", costo: 1, elemento: "brace", effetti: [{ tipo: "danno", valore: 4 }, { tipo: "blocco", valore: 4 }] },
  { id: "attizzare", nome: "Attizzare", costo: 1, elemento: "brace", effetti: [{ tipo: "energia", valore: 2 }] },
  { id: "vampa", nome: "Vampa", costo: 2, elemento: "brace", effetti: [{ tipo: "danno", valore: 13 }, { tipo: "pesca", valore: 1 }] },

  // Ghiandino (germoglio): legno duro
  { id: "ghianda", nome: "Ghianda", costo: 1, elemento: "germoglio", effetti: [{ tipo: "danno", valore: 6 }, { tipo: "pesca", valore: 1 }] },
  { id: "corteccia", nome: "Corteccia", costo: 1, elemento: "germoglio", effetti: [{ tipo: "blocco", valore: 7 }, { tipo: "cura", valore: 2 }] },
  { id: "rami-intrecciati", nome: "Rami intrecciati", costo: 2, elemento: "germoglio", effetti: [{ tipo: "danno", valore: 8 }, { tipo: "blocco", valore: 8 }] },

  // Ciottolo (pietra): piccoli sassi, poi la valanga
  { id: "sassata", nome: "Sassata", costo: 0, elemento: "pietra", effetti: [{ tipo: "danno", valore: 5 }] },
  { id: "granito", nome: "Granito", costo: 1, elemento: "pietra", effetti: [{ tipo: "blocco", valore: 10 }] },
  { id: "valanga", nome: "Valanga", costo: 3, elemento: "pietra", effetti: [{ tipo: "danno", valore: 20 }, { tipo: "blocco", valore: 8 }] },

  // Nembino (tuono): energia e pioggia di colpi
  { id: "pioggia-elettrica", nome: "Pioggia elettrica", costo: 1, elemento: "tuono", effetti: [{ tipo: "danno", valore: 5 }, { tipo: "pesca", valore: 2 }] },
  { id: "baleno", nome: "Baleno", costo: 1, elemento: "tuono", effetti: [{ tipo: "danno", valore: 6 }, { tipo: "energia", valore: 1 }] },
  { id: "temporale", nome: "Temporale", costo: 2, elemento: "tuono", effetti: [{ tipo: "danno", valore: 18 }] },

  // Medusella (marea): punge e si rigenera
  { id: "tentacolo", nome: "Tentacolo", costo: 1, elemento: "marea", effetti: [{ tipo: "danno", valore: 7 }] },
  { id: "puntura", nome: "Puntura", costo: 1, elemento: "marea", effetti: [{ tipo: "danno", valore: 4 }, { tipo: "cura", valore: 3 }] },
  { id: "luce-abissale", nome: "Luce abissale", costo: 2, elemento: "marea", effetti: [{ tipo: "blocco", valore: 10 }, { tipo: "cura", valore: 5 }] },

  // Penombra (ombra): sussurra, poi cancella
  { id: "ombra-lunga", nome: "Ombra lunga", costo: 1, elemento: "ombra", effetti: [{ tipo: "danno", valore: 6 }, { tipo: "blocco", valore: 4 }] },
  { id: "sussurro", nome: "Sussurro", costo: 1, elemento: "ombra", effetti: [{ tipo: "pesca", valore: 3 }] },
  { id: "oblio", nome: "Oblio", costo: 2, elemento: "ombra", effetti: [{ tipo: "danno", valore: 16 }] },
];

/**
 * Ogni carta ha una versione POTENZIATA, con «+» in fondo all'id e al nome: la portano le creature
 * evolute, la danno certi eventi. Non si scrive a mano: si ricava con una regola sola, così 57
 * carte in più non possono contraddirsi. Danni, blocco e cure crescono di un terzo (almeno 3, 3 e
 * 2); pesca ed energia restano uguali; Cattura+ costa 0. Una carta «+» non si potenzia di nuovo.
 */
function versionePotenziata(c: Carta): Carta {
  const sale = (v: number, minimo: number) => v + Math.max(minimo, Math.round(v / 3));
  return {
    id: `${c.id}+`,
    nome: `${c.nome}+`,
    costo: c.id === "cattura" ? 0 : c.costo,
    elemento: c.elemento,
    effetti: c.effetti.map((e) => {
      switch (e.tipo) {
        case "danno":
        case "blocco":
          return { ...e, valore: sale(e.valore, 3) };
        case "cura":
          return { ...e, valore: sale(e.valore, 2) };
        default:
          return e;
      }
    }),
  };
}

const tutte = [...elenco, ...elenco.map(versionePotenziata)];

export const CARTE: Record<string, Carta> = Object.fromEntries(tutte.map((c) => [c.id, c]));

/** L'id della versione potenziata, o null se la carta lo è già. */
export function potenziata(id: string): string | null {
  return id.endsWith("+") ? null : `${id}+`;
}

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
        case "energia":
          return `+${e.valore} di energia.`;
        case "cattura":
          return "Cattura la creatura selvatica se i suoi PV sono sotto la tacca della barra.";
      }
    })
    .join(" ");
}
