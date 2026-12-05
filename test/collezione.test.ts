import { describe, expect, it } from "vitest";
import { catalogo } from "../src/asset/catalogo.ts";
import { CARTE, ID_CARTE } from "../src/carte/carte.ts";
import { CARTE_PER_MAZZO, MAZZI_INIZIALI, problemiMazzo } from "../src/carte/mazzi.ts";
import {
  carteDellaCollezione,
  copertinaMazzo,
  copieLibere,
  corrisponde,
  diagnosi,
  estensioneAccettata,
  filtraCarte,
  gruppiAlbum,
  normalizza,
  percorsoAsset,
  proporzioniGiuste,
  puoAggiungere,
  raggruppaMazzo,
  riempiConEnergie,
  segnaNuove,
  statoAlbum,
  stesseCarte,
  tipiPresenti,
  togliUna,
} from "../src/schermi/collezione-calcoli.ts";

const volte = (id: string, n: number) => Array.from({ length: n }, () => id);
const conta = (carte: string[], id: string) => carte.filter((x) => x === id).length;

describe("editor dei mazzi", () => {
  it("le copie libere sono possedute meno usate; le energie sono infinite", () => {
    const coll = { favillo: 3, "energia-brace": 0 };
    expect(copieLibere("favillo", coll, ["favillo"])).toBe(2);
    expect(copieLibere("favillo", coll, volte("favillo", 3))).toBe(0);
    expect(copieLibere("grevo", coll, [])).toBe(0);
    expect(copieLibere("energia-brace", coll, volte("energia-brace", 30))).toBe(Infinity);
  });

  it("non si aggiunge oltre le 3 copie, oltre il posseduto o oltre le 40 carte", () => {
    const coll = { favillo: 5, grevo: 1 };
    expect(puoAggiungere("favillo", coll, volte("favillo", 2)).si).toBe(true);
    const tre = puoAggiungere("favillo", coll, volte("favillo", 3));
    expect(tre.si).toBe(false);
    if (!tre.si) expect(tre.perche).toMatch(/3 copie/);
    const finite = puoAggiungere("grevo", coll, ["grevo"]);
    expect(finite.si).toBe(false);
    if (!finite.si) expect(finite.perche).toMatch(/altre copie/);
    expect(puoAggiungere("energia-marea", {}, volte("energia-marea", 39)).si).toBe(true);
    expect(puoAggiungere("energia-marea", {}, volte("energia-marea", 40)).si).toBe(false);
  });

  it("togliUna toglie una copia sola", () => {
    expect(togliUna(["a", "b", "a"], "a")).toEqual(["a", "b"]);
    expect(togliUna(["a"], "z")).toEqual(["a"]);
  });

  it("riempie con energie proporzionali ai tipi delle creature, fino a 40", () => {
    const mazzo = [...volte("favillo", 3), ...volte("tizzone", 3), ...volte("muschietto", 3), "taccuino"];
    const pieno = riempiConEnergie(mazzo);
    expect(pieno).toHaveLength(CARTE_PER_MAZZO);
    // 6 creature brace e 3 germoglio: 30 posti divisi 2 a 1.
    expect(conta(pieno, "energia-brace")).toBe(20);
    expect(conta(pieno, "energia-germoglio")).toBe(10);
    expect(pieno.slice(0, mazzo.length)).toEqual(mazzo);
    expect(problemiMazzo(pieno, { favillo: 3, tizzone: 3, muschietto: 3, taccuino: 1 })).toEqual([]);
  });

  it("tiene conto delle energie già presenti (si punta alla distribuzione finale)", () => {
    const mazzo = [...volte("favillo", 3), ...volte("muschietto", 3), ...volte("energia-brace", 10)];
    const pieno = riempiConEnergie(mazzo);
    expect(pieno).toHaveLength(CARTE_PER_MAZZO);
    // Finale 34 energie divise a metà: 17 e 17.
    expect(conta(pieno, "energia-brace")).toBe(17);
    expect(conta(pieno, "energia-germoglio")).toBe(17);
  });

  it("senza creature, o col mazzo pieno, non aggiunge niente", () => {
    expect(riempiConEnergie(["taccuino"])).toEqual(["taccuino"]);
    const pieno = MAZZI_INIZIALI[0].carte;
    expect(riempiConEnergie(pieno)).toBe(pieno);
  });

  it("i resti vanno ai tipi giusti e il totale torna sempre 40", () => {
    for (const m of MAZZI_INIZIALI) {
      const senzaEnergie = m.carte.filter((id) => CARTE[id].genere !== "energia");
      const pieno = riempiConEnergie(senzaEnergie);
      expect(pieno).toHaveLength(CARTE_PER_MAZZO);
      expect(problemiMazzo(pieno)).toEqual([]);
    }
  });

  it("raggruppa creature, aiuti ed energie nell'ordine dell'album", () => {
    const g = raggruppaMazzo(MAZZI_INIZIALI[0].carte);
    expect(g.map((x) => x.genere)).toEqual(["creatura", "aiuto", "energia"]);
    expect(g.reduce((s, x) => s + x.totale, 0)).toBe(CARTE_PER_MAZZO);
    const ordine = g.flatMap((x) => x.righe.map((r) => ID_CARTE.indexOf(r.id)));
    for (const grp of g) {
      const pos = grp.righe.map((r) => ID_CARTE.indexOf(r.id));
      expect([...pos].sort((a, b) => a - b)).toEqual(pos);
    }
    expect(ordine.length).toBeGreaterThan(0);
  });

  it("tipi presenti e copertina", () => {
    const m = MAZZI_INIZIALI[1];
    expect(tipiPresenti(m.carte)).toEqual(["pietra", "tuono"]);
    expect(copertinaMazzo(m.carte)).toBe("grevo");
    expect(copertinaMazzo(["taccuino", "energia-brace"])).toBeNull();
    expect(copertinaMazzo([])).toBeNull();
  });

  it("la collezione mostra possedute, carte nel mazzo e tutte le energie", () => {
    const ids = carteDellaCollezione({ favillo: 1 }, ["grevo"]);
    expect(ids).toContain("favillo");
    expect(ids).toContain("grevo");
    expect(ids.filter((id) => CARTE[id].genere === "energia")).toHaveLength(6);
    expect(ids).not.toContain("muschietto");
  });

  it("i filtri: con un tipo scelto spariscono gli aiuti", () => {
    const tutte = carteDellaCollezione({ favillo: 1, taccuino: 1, grevo: 1 }, []);
    expect(filtraCarte(tutte, "aiuto", null)).toEqual(["taccuino"]);
    expect(filtraCarte(tutte, "tutte", "brace")).toEqual(["favillo", "energia-brace"]);
    expect(filtraCarte(tutte, "creatura", "pietra")).toEqual(["grevo"]);
  });

  it("stesseCarte ignora l'ordine", () => {
    expect(stesseCarte(["a", "b", "a"], ["b", "a", "a"])).toBe(true);
    expect(stesseCarte(["a", "b"], ["a", "a"])).toBe(false);
    expect(stesseCarte([], [])).toBe(true);
  });
});

describe("album e buste", () => {
  it("le quattro serie coprono tutte le 56 carte, una volta sola", () => {
    const g = gruppiAlbum();
    expect(g.map((x) => x.titolo)).toEqual(["Sorgente", "Abisso", "Corona", "Energie"]);
    const tutte = g.flatMap((x) => x.ids);
    expect(tutte).toHaveLength(ID_CARTE.length);
    expect(new Set(tutte).size).toBe(ID_CARTE.length);
    expect(g[3].ids).toHaveLength(6);
  });

  it("lo stato di una carta nell'album", () => {
    expect(statoAlbum("favillo", { favillo: 2 }, {})).toBe("posseduta");
    expect(statoAlbum("favillo", { favillo: 0 }, { favillo: true })).toBe("vista");
    expect(statoAlbum("favillo", {}, undefined)).toBe("ignota");
  });

  it("nuova! solo per le carte che non avevi, e solo la prima copia", () => {
    expect(segnaNuove(["favillo", "grevo", "favillo", "ondina"], { grevo: 1, ondina: 0 })).toEqual([true, false, false, true]);
  });
});

describe("officina", () => {
  const voci = catalogo();
  const voce = (id: string) => voci.find((a) => a.id === id)!;

  it("normalizza e cerca senza accenti, con tutte le parole", () => {
    expect(normalizza("Città È")).toBe("citta e");
    expect(corrisponde(voce("creature/favillo"), "FAV")).toBe(true);
    expect(corrisponde(voce("tile/muro"), "tile muro")).toBe(true);
    expect(corrisponde(voce("tile/muro"), "tile acqua")).toBe(false);
    expect(corrisponde(voce("tile/muro"), "   ")).toBe(true);
  });

  it("il percorso usa l'estensione consigliata del formato", () => {
    expect(percorsoAsset(voce("creature/favillo"))).toBe("asset/creature/favillo.png");
    expect(percorsoAsset(voce("suoni/busta"))).toBe("asset/suoni/busta.wav");
    expect(percorsoAsset(voce("musica/titolo"))).toBe("asset/musica/titolo.mp3");
    expect(percorsoAsset(voce("font/testo"))).toBe("asset/font/testo.woff2");
  });

  it("la diagnosi dei file sconosciuti suggerisce il nome giusto", () => {
    const sbagliato = diagnosi("creature/favilo.png", voci);
    expect(sbagliato.suggerimento).toBe("asset/creature/favillo.png");
    const formato = diagnosi("personaggi/giocatore.jpg", voci);
    expect(formato.problema).toMatch(/formato/);
    expect(formato.suggerimento).toBe("asset/personaggi/giocatore.png");
    expect(diagnosi("foto.png", voci).suggerimento).toBeNull();
    expect(diagnosi("creature/sottocartella/favillo.png", voci).suggerimento).toBeNull();
    expect(diagnosi("creature/zzzzzzzzzz.png", voci).suggerimento).toBeNull();
    // Un suono con l'estensione di un'immagine: si propone quella giusta per i suoni.
    expect(diagnosi("suoni/bustaa.png", voci).suggerimento).toBe("asset/suoni/busta.wav");
  });

  it("proporzioni ed estensioni", () => {
    expect(proporzioniGiuste(voce("creature/favillo"), 256, 256)).toBe(true);
    expect(proporzioniGiuste(voce("creature/favillo"), 300, 200)).toBe(false);
    expect(proporzioniGiuste(voce("personaggi/giocatore"), 32, 64)).toBe(true);
    expect(proporzioniGiuste(voce("personaggi/giocatore"), 64, 64)).toBe(false);
    expect(proporzioniGiuste(voce("mondo/mappa"), 640, 480)).toBe(true);
    expect(proporzioniGiuste(voce("interfaccia/titolo"), 999, 10)).toBe(true);
    expect(estensioneAccettata("Disegno.PNG", "immagine")).toBe(true);
    expect(estensioneAccettata("disegno.png", "suono")).toBe(false);
    expect(estensioneAccettata("senza-estensione", "immagine")).toBe(false);
  });
});
