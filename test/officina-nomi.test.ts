import { describe, expect, it, vi } from "vitest";

/*
 * La ricerca dell'Officina quando una base ha un nome in `asset/nomi.txt`. Nei test il file non
 * si legge (vedi `dati/nomi-tuoi.ts`), quindi il nome lo dà questa finta: favillo si chiama
 * «Brucio», come se l'avessi scritto tu. In un file a parte perché il finto vale per tutto il file.
 */
vi.mock("../src/dati/nomi-tuoi.ts", async (originale) => ({
  ...(await originale<typeof import("../src/dati/nomi-tuoi.ts")>()),
  nomeTuo: (id: string) => (id === "favillo" ? "Brucio" : undefined),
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
});
