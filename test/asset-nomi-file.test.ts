import { describe, expect, it } from "vitest";
import { catalogo, chiaveFile, fileColNome, nomiDeiFile, type Asset } from "../src/asset/catalogo.ts";
import { analizza } from "../src/asset/controllo.ts";
import { diagnosi, percorsoAsset } from "../src/schermi/collezione-calcoli.ts";

/**
 * I disegni col nome della creatura (11/12/2026): «Neris.webp» è il file di medusella. I nomi qui
 * sono scritti a mano, perché nei test `nomi.txt` non si legge (le carte si chiamano col loro id).
 */
const NOMI = new Map([
  ["medusella", "Neris"],
  ["felcina", "Viren"],
  ["favillo", "Cinerio"],
  ["tizzone", "Varkhân"],
]);
const nomeDi = (id: string) => NOMI.get(id);
const voci = catalogo();
const voce = (id: string) => voci.find((a) => a.id === id)!;

describe("il file di una carta col nome della sua creatura", () => {
  it("prende il nome della base e la coda dell'id a schema, cromatica compresa", () => {
    expect(fileColNome(voce("carte/medusella"), nomeDi)).toBe("carte/Neris");
    expect(fileColNome(voce("carte/medusella-aggro-1"), nomeDi)).toBe("carte/Neris-aggro-1");
    expect(fileColNome(voce("carte/medusella-cromatico"), nomeDi)).toBe("carte/Neris-cromatico");
    // medusalta è la utility 1 di medusella col nome di prima: il file dice la via e la fase.
    expect(fileColNome(voce("carte/medusalta"), nomeDi)).toBe("carte/Neris-utility-1");
    expect(fileColNome(voce("carte/fiammagno"), nomeDi)).toBe("carte/Cinerio-aggro-2");
    // Il nome del file è senza accenti: Varkhân ha i file «Varkhan…».
    expect(fileColNome(voce("carte/tizzone-risveglio"), nomeDi)).toBe("carte/Varkhan-risveglio");
    expect(fileColNome(voce("carte/tizzone-risveglio-cromatico"), nomeDi)).toBe("carte/Varkhan-risveglio-cromatico");
  });

  it("senza nome scritto, o con un segno che Windows non vuole, resta l'id; fuori da carte/ niente", () => {
    expect(fileColNome(voce("carte/ondina"), nomeDi)).toBeNull();
    expect(fileColNome(voce("carte/ondina"), () => "Onda: la prima")).toBeNull();
    expect(fileColNome(voce("carte/ondina"), () => "   ")).toBeNull();
    const ritratto = voci.find((a) => a.cartella === "ritratti")!;
    expect(fileColNome(ritratto, () => "Rocco")).toBeNull();
  });

  it("maiuscole e accenti non contano", () => {
    expect(chiaveFile("carte/Varkhân-Risveglio")).toBe("carte/varkhan-risveglio");
    const nf = nomiDeiFile(voci, nomeDi);
    for (const f of ["carte/Varkhan", "carte/varkhân", "carte/VARKHAN", "carte/Varkhân"]) expect(nf.voce(f)?.id, f).toBe("carte/tizzone");
    expect(nf.voce("carte/Varkhan-risveglio")?.id).toBe("carte/tizzone-risveglio");
    expect(nf.voce("carte/neris-UTILITY-1")?.id).toBe("carte/medusalta");
  });

  it("l'id vale sempre, e il nome da dare al file è quello col nome solo se c'è", () => {
    const nf = nomiDeiFile(voci, nomeDi);
    expect(nf.voce("carte/medusella")?.id).toBe("carte/medusella");
    expect(nf.voce("carte/medusalta")?.id).toBe("carte/medusalta");
    expect(nf.nome(voce("carte/felcina-aggro-2"))).toBe("carte/Viren-aggro-2");
    expect(nf.nome(voce("carte/ondina"))).toBe("carte/ondina");
    expect(nf.nome(voci.find((a) => a.cartella === "suoni")!)).toMatch(/^suoni\//);
    expect(nf.colNome).toContain("carte/Neris-utility-1");
    expect(nf.voce("carte/Nessuno")).toBeUndefined();
  });

  it("un nome che è l'id di un'altra voce non le ruba il file, e due basi con lo stesso nome non ne hanno", () => {
    // favillo chiamato come la sua forma fiammardo: «carte/Fiammardo» resta il file della forma.
    const ruba = nomiDeiFile(voci, (id) => (id === "favillo" ? "Fiammardo" : undefined));
    expect(ruba.voce("carte/fiammardo")?.id).toBe("carte/fiammardo");
    // Scritto con la maiuscola è l'id della forma col nome sbagliato (va in minuscolo, lo dice
    // `npm run asset`), non il disegno di favillo.
    expect(ruba.voce("carte/Fiammardo")).toBeUndefined();
    expect(ruba.nome(voce("carte/favillo"))).toBe("carte/favillo");
    expect(ruba.nome(voce("carte/favillo-control-1"))).toBe("carte/Fiammardo-control-1");
    // Due basi con lo stesso nome: il gioco non saprebbe a chi dare il disegno, quindi a nessuna.
    const doppio = nomiDeiFile(voci, (id) => (id === "ondina" || id === "fosco" ? "Ombra" : undefined));
    expect(doppio.voce("carte/Ombra")).toBeUndefined();
    expect(doppio.nome(voce("carte/ondina"))).toBe("carte/ondina");
    // Un nome uguale all'id non cambia niente.
    const uguale = nomiDeiFile(voci, (id) => (id === "grevo" ? "grevo" : undefined));
    expect(uguale.nome(voce("carte/grevo"))).toBe("carte/grevo");
  });
});

describe("npm run asset e l'Archivio coi file col nome della creatura", () => {
  it("il controllo li usa come il gioco, e senza i nomi li segnala", () => {
    const file = ["carte/Neris.webp", "carte/Neris-utility-1.webp", "carte/Varkhan-risveglio.webp", "carte/felcina.webp"];
    const esito = analizza(file, nomeDi);
    expect(esito.problemi).toEqual([]);
    expect(esito.usati.get("carte/medusella")).toBe("carte/Neris.webp");
    expect(esito.usati.get("carte/medusalta")).toBe("carte/Neris-utility-1.webp");
    expect(esito.usati.get("carte/tizzone-risveglio")).toBe("carte/Varkhan-risveglio.webp");
    expect(esito.usati.get("carte/felcina")).toBe("carte/felcina.webp");
    // Senza nomi, «Neris» non è niente: è quello che succede se il nome in nomi.txt cambia.
    expect(analizza(file).problemi.map((p) => p.percorso)).toEqual(["carte/Neris-utility-1.webp", "carte/Neris.webp", "carte/Varkhan-risveglio.webp"]);
  });

  it("un nome scritto male propone quello col nome; l'estensione va in minuscolo; due file per la stessa voce si dicono", () => {
    const esito = analizza(["carte/Nerys-aggro-1.webp", "carte/Viren.PNG", "carte/Cinerio.webp", "carte/favillo.png"], nomeDi);
    expect(esito.problemi).toEqual([
      { percorso: "carte/Nerys-aggro-1.webp", perche: "il nome non corrisponde a nessuna voce", prova: "carte/Neris-aggro-1.webp" },
      { percorso: "carte/Viren.PNG", perche: "l'estensione va in minuscolo", prova: "carte/Viren.png" },
    ]);
    expect(esito.doppioni).toEqual([{ id: "carte/favillo", usato: "carte/Cinerio.webp", ignorati: ["carte/favillo.png"] }]);
  });

  it("l'Archivio mostra il percorso col nome e dà gli stessi suggerimenti", () => {
    const nf = nomiDeiFile(voci, nomeDi);
    const a: Asset = voce("carte/medusella-control-2");
    expect(percorsoAsset(a, nf.nome(a))).toBe("asset/carte/Neris-control-2.png");
    expect(percorsoAsset(a)).toBe("asset/carte/medusella-control-2.png");
    expect(diagnosi("carte/Nerys-control-2.png", voci, nf).suggerimento).toBe("asset/carte/Neris-control-2.png");
    expect(diagnosi("carte/Neris.txt", voci, nf)).toEqual({
      percorso: "carte/Neris.txt",
      problema: "il formato .txt non va per questa voce (vanno: png, webp, gif, jpg, jpeg, svg, avif)",
      suggerimento: "asset/carte/Neris.png",
    });
  });
});
