import { describe, expect, it } from "vitest";
import { catalogo } from "../src/asset/catalogo.ts";
import { ID_CARTE } from "../src/carte/carte.ts";
import { CARTE_PER_MAZZO, MAZZI_INIZIALI } from "../src/carte/mazzi.ts";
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
  segnaNuove,
  statoAlbum,
  stesseCarte,
  tipiPresenti,
  togliUna,
} from "../src/schermi/collezione-calcoli.ts";

const volte = (id: string, n: number) => Array.from({ length: n }, () => id);

describe("editor dei mazzi", () => {
  it("le copie libere sono possedute meno usate", () => {
    const coll = { favillo: 3 };
    expect(copieLibere("favillo", coll, ["favillo"])).toBe(2);
    expect(copieLibere("favillo", coll, volte("favillo", 3))).toBe(0);
    expect(copieLibere("grevo", coll, [])).toBe(0);
  });

  it("una copia sola per carta, solo quelle che hai, mai oltre le 20 carte", () => {
    const coll = { favillo: 5, grevo: 1 };
    expect(puoAggiungere("favillo", coll, []).si).toBe(true);
    const due = puoAggiungere("favillo", coll, ["favillo"]);
    expect(due.si).toBe(false);
    if (!due.si) expect(due.perche).toMatch(/una copia sola/);
    const finite = puoAggiungere("muschietto", coll, []);
    expect(finite.si).toBe(false);
    if (!finite.si) expect(finite.perche).toMatch(/non ce l'hai ancora/);
    const troppe = puoAggiungere("grevo", coll, MAZZI_INIZIALI[1].carte);
    expect(troppe.si).toBe(false);
    if (!troppe.si) expect(troppe.perche).toMatch(/pieno/);
  });

  it("togliUna toglie una copia sola", () => {
    expect(togliUna(["a", "b", "a"], "a")).toEqual(["a", "b"]);
    expect(togliUna(["a"], "z")).toEqual(["a"]);
  });

  it("raggruppa creature e aiuti nell'ordine dell'album", () => {
    const g = raggruppaMazzo(MAZZI_INIZIALI[0].carte);
    expect(g.map((x) => x.genere)).toEqual(["creatura", "aiuto"]);
    expect(g.reduce((s, x) => s + x.totale, 0)).toBe(CARTE_PER_MAZZO);
    for (const grp of g) {
      const pos = grp.righe.map((r) => ID_CARTE.indexOf(r.id));
      expect([...pos].sort((a, b) => a - b)).toEqual(pos);
    }
  });

  it("tipi presenti e copertina", () => {
    const m = MAZZI_INIZIALI[1];
    expect(tipiPresenti(m.carte)).toEqual(["germoglio", "tuono"]);
    expect(copertinaMazzo(m.carte)).not.toBeNull();
    expect(copertinaMazzo(["taccuino"])).toBeNull();
    expect(copertinaMazzo([])).toBeNull();
  });

  it("la collezione mostra le possedute e le carte nel mazzo", () => {
    const ids = carteDellaCollezione({ favillo: 1 }, ["grevo"]);
    expect(ids).toEqual(["favillo", "grevo"].sort((a, b) => ID_CARTE.indexOf(a) - ID_CARTE.indexOf(b)));
    expect(ids).not.toContain("muschietto");
  });

  it("i filtri: con un tipo scelto spariscono gli aiuti", () => {
    const tutte = carteDellaCollezione({ favillo: 1, taccuino: 1, grevo: 1 }, []);
    expect(filtraCarte(tutte, "aiuto", null)).toEqual(["taccuino"]);
    expect(filtraCarte(tutte, "tutte", "brace")).toEqual(["favillo"]);
    expect(filtraCarte(tutte, "creatura", "pietra")).toEqual(["grevo"]);
  });

  it("stesseCarte ignora l'ordine", () => {
    expect(stesseCarte(["a", "b", "a"], ["b", "a", "a"])).toBe(true);
    expect(stesseCarte(["a", "b"], ["a", "a"])).toBe(false);
    expect(stesseCarte([], [])).toBe(true);
  });
});

describe("album e buste", () => {
  it("le tre serie coprono tutte le carte, una volta sola", () => {
    const g = gruppiAlbum();
    expect(g.map((x) => x.titolo)).toEqual(["Sorgente", "Abisso", "Corona"]);
    const tutte = g.flatMap((x) => x.ids);
    expect(tutte).toHaveLength(ID_CARTE.length);
    expect(new Set(tutte).size).toBe(ID_CARTE.length);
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
    expect(corrisponde(voce("carte/favillo"), "FAV")).toBe(true);
    expect(corrisponde(voce("regioni/verdi"), "regioni isole verdi")).toBe(true);
    expect(corrisponde(voce("regioni/verdi"), "regioni ardenti")).toBe(false);
    expect(corrisponde(voce("regioni/verdi"), "   ")).toBe(true);
  });

  it("il percorso usa l'estensione consigliata del formato", () => {
    expect(percorsoAsset(voce("carte/favillo"))).toBe("asset/carte/favillo.png");
    expect(percorsoAsset(voce("carte/favillo-cromatico"))).toBe("asset/carte/favillo-cromatico.png");
    expect(percorsoAsset(voce("suoni/busta"))).toBe("asset/suoni/busta.wav");
    expect(percorsoAsset(voce("musica/titolo"))).toBe("asset/musica/titolo.mp3");
    expect(percorsoAsset(voce("font/testo"))).toBe("asset/font/testo.woff2");
  });

  it("la diagnosi dei file sconosciuti suggerisce il nome giusto", () => {
    const sbagliato = diagnosi("carte/favilo.png", voci);
    expect(sbagliato.suggerimento).toBe("asset/carte/favillo.png");
    const formato = diagnosi("regioni/verdi.mp3", voci);
    expect(formato.problema).toMatch(/formato/);
    expect(formato.suggerimento).toBe("asset/regioni/verdi.png");
    expect(diagnosi("foto.png", voci).suggerimento).toBeNull();
    expect(diagnosi("carte/sottocartella/favillo.png", voci).suggerimento).toBeNull();
    expect(diagnosi("carte/zzzzzzzzzz.png", voci).suggerimento).toBeNull();
    // Un suono con l'estensione di un'immagine: si propone quella giusta per i suoni.
    expect(diagnosi("suoni/bustaa.png", voci).suggerimento).toBe("asset/suoni/busta.wav");
  });

  it("proporzioni ed estensioni", () => {
    // Le carte sono 5:7 (750×1050, o 63×88 mm a 300 dpi: 744×1039 sta nel 4%).
    expect(proporzioniGiuste(voce("carte/favillo"), 750, 1050)).toBe(true);
    expect(proporzioniGiuste(voce("carte/favillo-cromatico"), 744, 1039)).toBe(true);
    expect(proporzioniGiuste(voce("carte/favillo"), 256, 256)).toBe(false);
    expect(proporzioniGiuste(voce("regioni/ardenti"), 1200, 900)).toBe(true);
    expect(proporzioniGiuste(voce("regioni/ardenti"), 1280, 720)).toBe(false);
    expect(proporzioniGiuste(voce("ritratti/nico"), 128, 128)).toBe(true);
    expect(proporzioniGiuste(voce("interfaccia/titolo"), 999, 10)).toBe(true);
    expect(estensioneAccettata("Disegno.PNG", "immagine")).toBe(true);
    expect(estensioneAccettata("disegno.png", "suono")).toBe(false);
    expect(estensioneAccettata("senza-estensione", "immagine")).toBe(false);
  });
});
