import { describe, expect, it } from "vitest";
import { leggiSalvataggio, nuovaPartita, scegliMazzoIniziale } from "../src/avventura/partita.ts";
import { carta } from "../src/carte/carte.ts";
import { MAZZI_INIZIALI, TIPI_BASE, mazzoIniziale, nomeDiOggi } from "../src/carte/mazzi.ts";
import { copertinaMazzo } from "../src/schermi/collezione-calcoli.ts";

/**
 * Nome e copertina dei tre mazzi iniziali (12/12/2026, deciso da Giulio): sono quelli dell'umano
 * a due evoluzioni dell'elemento base del mazzo: Cinerio per la brace, Viren per il germoglio,
 * Neris per la marea. Prima i mazzi si chiamavano «di Favillo», «di Muschietto» e «di Ondina»,
 * nomi che nel gioco non ci sono più, e due copertine su tre mostravano una bestia e uno spirito.
 */

describe("i mazzi iniziali portano il nome e il volto del loro umano", () => {
  it("in copertina c'è l'umano a due evoluzioni del primo tipo del mazzo, e sta nel mazzo", () => {
    expect(MAZZI_INIZIALI.map((m) => m.copertina)).toEqual(["favillo", "felcina", "medusella"]);
    expect(TIPI_BASE).toEqual(["brace", "germoglio", "marea"]);
    for (const m of MAZZI_INIZIALI) {
      const c = carta(m.copertina);
      if (c.genere !== "creatura") throw new Error(`${m.copertina} non è una creatura`);
      expect(c.ruolo, m.id).toBe("due-evoluzioni");
      expect(c.tipo, m.id).toBe(m.tipi[0]);
      expect(m.carte, m.id).toContain(m.copertina);
    }
  });

  it("il mazzo si chiama come lei: il nome è quello della carta, non quello di una volta", () => {
    for (const m of MAZZI_INIZIALI) {
      expect(m.nome).toBe(`Mazzo di ${carta(m.copertina).nome}`);
      expect(m.nome).not.toMatch(/Favillo|Muschietto|Ondina/);
    }
    expect(new Set(MAZZI_INIZIALI.map((m) => m.nome)).size).toBe(3);
  });

  it("gli id dei mazzi non cambiano: stanno nei salvataggi", () => {
    expect(MAZZI_INIZIALI.map((m) => m.id)).toEqual(["favillo", "muschietto", "ondina"]);
  });

  it("lo schermo dei mazzi mette in copertina la stessa creatura della scelta del primo mazzo", () => {
    for (const m of MAZZI_INIZIALI) expect(copertinaMazzo(m.carte), m.id).toBe(m.copertina);
  });

  it("una leggendaria passa davanti all'umano, e più copie passano davanti a tutto", () => {
    expect(copertinaMazzo(["favillo", "fornace"])).toBe("fornace");
    expect(copertinaMazzo(["favillo", "muschietto", "muschietto"])).toBe("muschietto");
    // Fra due umani vince quello di un elemento base, anche se nell'album viene dopo.
    expect(copertinaMazzo(["ciottolo", "medusella"])).toBe("medusella");
  });
});

describe("i salvataggi di prima prendono il nome nuovo", () => {
  it("chi sceglie oggi un mazzo lo trova col nome nuovo", () => {
    for (const m of MAZZI_INIZIALI) {
      const p = scegliMazzoIniziale(nuovaPartita(1), m.id);
      expect(p.mazzi[0].nome).toBe(m.nome);
    }
  });

  it("un mazzo che porta ancora il nome dato dal gioco prende quello di oggi, con le stesse carte", () => {
    const vecchi = { favillo: "Mazzo di Favillo", muschietto: "Mazzo di Muschietto", ondina: "Mazzo di Ondina" };
    for (const [id, vecchio] of Object.entries(vecchi)) {
      expect(nomeDiOggi(vecchio)).toBe(mazzoIniziale(id).nome);
      const p = scegliMazzoIniziale(nuovaPartita(1), id);
      p.mazzi[0] = { nome: vecchio, carte: [...p.mazzi[0].carte] };
      const letto = leggiSalvataggio(JSON.parse(JSON.stringify(p))).partita;
      expect(letto.mazzi[0].nome).toBe(mazzoIniziale(id).nome);
      expect(letto.mazzi[0].carte).toEqual(p.mazzi[0].carte);
    }
  });

  it("un nome scritto da chi gioca non si tocca", () => {
    for (const nome of ["Il mio mazzo", "mazzo di favillo", "Mazzo di Favillo 2", ""]) expect(nomeDiOggi(nome)).toBe(nome);
    const p = scegliMazzoIniziale(nuovaPartita(1), "favillo");
    p.mazzi[0] = { nome: "Fuoco e fulmini", carte: [...p.mazzi[0].carte] };
    expect(leggiSalvataggio(JSON.parse(JSON.stringify(p))).partita.mazzi[0].nome).toBe("Fuoco e fulmini");
  });
});
