import { describe, expect, it, vi } from "vitest";

/*
 * La ricerca dell'Officina quando una base ha un nome in `asset/nomi.txt`. Nei test il file non
 * si legge (vedi `dati/nomi-tuoi.ts`), quindi il nome lo dà questa finta: favillo si chiama
 * «Brucio», come se l'avessi scritto tu. In un file a parte perché il finto vale per tutto il file.
 * Lo stesso per le etichette delle risvegliate: la risvegliata di tizzone ha un nome suo, «Rogo»;
 * grevo ne ha uno, «Greve», e la sua risvegliata no.
 */
vi.mock("../src/dati/nomi-tuoi.ts", async (originale) => ({
  ...(await originale<typeof import("../src/dati/nomi-tuoi.ts")>()),
  // Dentro la finta e non in una costante del file: `vi.mock` sale sopra tutto, costanti comprese.
  nomeTuo: (id: string) => new Map([["favillo", "Brucio"], ["tizzone-risveglio", "Rogo"], ["grevo", "Greve"]]).get(id),
}));

import { catalogo } from "../src/asset/catalogo.ts";
import { carta } from "../src/carte/carte.ts";
import { formeDellaLinea } from "../src/carte/forme.ts";
import { corrisponde } from "../src/schermi/collezione-calcoli.ts";

describe("officina: cercare una base col nome che le hai dato", () => {
  const carte = catalogo().filter((a) => a.cartella === "carte");

  it("«Brucio» trova le stesse quattordici voci di «favillo», cromatiche delle forme comprese", () => {
    expect(carta("favillo").nome).toBe("Brucio");
    const perId = carte.filter((a) => corrisponde(a, "favillo")).map((a) => a.nome);
    const perNome = carte.filter((a) => corrisponde(a, "brucio")).map((a) => a.nome);
    expect(perNome).toEqual(perId);
    expect(perNome).toHaveLength(14);
    for (const f of formeDellaLinea("favillo")) {
      expect(perNome, f).toContain(f);
      expect(perNome, `${f}-cromatico`).toContain(`${f}-cromatico`);
    }
    // Il nome si combina con la via, come l'id.
    expect(carte.filter((a) => corrisponde(a, "brucio control")).map((a) => a.nome)).toEqual([
      "favillo-control-1",
      "favillo-control-1-cromatico",
      "favillo-control-2",
      "favillo-control-2-cromatico",
    ]);
    // Le forme delle altre basi no.
    expect(carte.filter((a) => corrisponde(a, "brucio")).every((a) => a.nome.startsWith("favillo") || a.nome.startsWith("fiamma"))).toBe(true);
  });

  it("la risvegliata col nome suo si chiama così, anche la cromatica; senza, «risvegliata» dopo quello della bestia", () => {
    const etichetta = (id: string) => carte.find((a) => a.id === `carte/${id}`)!.etichetta;
    expect(etichetta("tizzone-risveglio")).toBe("Rogo — Risveglio, da tizzone");
    expect(etichetta("tizzone-risveglio-cromatico")).toBe("Rogo — cromatica");
    expect(etichetta("grevo-risveglio")).toBe("Greve risvegliata — Risveglio, da Greve");
    expect(etichetta("grevo-risveglio-cromatico")).toBe("Greve risvegliata — cromatica");
    expect(etichetta("grevo-cromatico")).toBe("Greve — cromatica");
    // Col nome suo l'etichetta non dice più «risvegliata», ma la ricerca la trova lo stesso.
    expect(carte.filter((a) => corrisponde(a, "forma risvegliata") && a.nome.startsWith("tizzone")).map((a) => a.nome)).toEqual(["tizzone-risveglio", "tizzone-risveglio-cromatico"]);
    expect(carte.filter((a) => corrisponde(a, "rogo")).map((a) => a.nome)).toEqual(["tizzone-risveglio", "tizzone-risveglio-cromatico"]);
  });
});
