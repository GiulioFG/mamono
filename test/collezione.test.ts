import { describe, expect, it } from "vitest";
import { catalogo } from "../src/asset/catalogo.ts";
import { BUSTE, carteDellaBusta, type SerieBusta } from "../src/carte/buste.ts";
import { CARTE, ID_CARTE, eBase } from "../src/carte/carte.ts";
import { ID_FORME, formeDellaLinea } from "../src/carte/forme.ts";
import { CARTE_PER_MAZZO, MAZZI_INIZIALI } from "../src/carte/mazzi.ts";
import {
  baseDellaVoce,
  basiPerTipo,
  carteDellaCollezione,
  copertinaMazzo,
  copieLibere,
  corrisponde,
  dentroBusta,
  diagnosi,
  eCromatica,
  estensioneAccettata,
  filtraCarte,
  gruppiAlbum,
  gruppiApertiDaSoli,
  mancantiBusta,
  normalizza,
  passaIlFiltro,
  percorsoAsset,
  proporzioniGiuste,
  puoAggiungere,
  raggruppaMazzo,
  segnaNuove,
  statoAlbum,
  stesseCarte,
  tipiPresenti,
  togliUna,
  vociInGruppi,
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
    expect(tipiPresenti(m.carte)).toEqual(["germoglio", "ombra"]);
    expect(copertinaMazzo(m.carte)).not.toBeNull();
    expect(copertinaMazzo(["taccuino"])).toBeNull();
    expect(copertinaMazzo([])).toBeNull();
  });

  it("basi per tipo: solo le basi (non le leggendarie né gli aiuti), nell'ordine dei tipi", () => {
    expect(basiPerTipo(["muschietto", "favillo", "favillo", "fornace", "taccuino", "carta-che-non-esiste-piu"])).toEqual([
      { tipo: "brace", n: 2 },
      { tipo: "germoglio", n: 1 },
    ]);
    expect(basiPerTipo([])).toEqual([]);
    // Un mazzo iniziale: i conti tornano con le basi che ha.
    const m = MAZZI_INIZIALI[1].carte;
    expect(basiPerTipo(m).map((x) => x.tipo)).toEqual(tipiPresenti(m));
    expect(basiPerTipo(m).reduce((s, x) => s + x.n, 0)).toBe(m.filter(eBase).length);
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

describe("Bottega: cosa c'è in una busta e quante te ne mancano", () => {
  const SERIE = Object.keys(BUSTE) as SerieBusta[];
  // Rifatto qui a mano dalle liste, senza passare da `carteDellaBusta`: è il conto da controllare.
  const dalleListe = (s: SerieBusta) => {
    const b = BUSTE[s];
    return new Set([...b.comuni, ...b.noncomuni, ...b.rare, ...(b.leggendarie?.carte ?? [])]);
  };

  it("i conti per genere vengono dalle liste della busta, senza forme evolute", () => {
    for (const s of SERIE) {
      const ids = [...dalleListe(s)];
      const c = (id: string) => CARTE[id];
      const leggendaria = (id: string) => {
        const x = c(id);
        return x.genere === "creatura" && x.leggendaria === true;
      };
      const basi = ids.filter((id) => c(id).genere === "creatura" && !leggendaria(id)).length;
      const leggendarie = ids.filter(leggendaria).length;
      const d = dentroBusta(s);
      expect([d.basi, d.leggendarie, d.aiuti], s).toEqual([basi, leggendarie, ids.length - basi - leggendarie]);
      expect(new Set(carteDellaBusta(s)), s).toEqual(dalleListe(s));
      expect(carteDellaBusta(s).every((id) => ID_CARTE.includes(id)), s).toBe(true);
      // Un posto «sempre aiuti» non ha davvero nessuna creatura nella sua lista.
      for (const posto of d.soloAiuti) expect(BUSTE[s][posto].some((id) => c(id).genere === "creatura"), `${s} ${posto}`).toBe(false);
      expect(d.testo, s).toMatch(/\.$/);
    }
  });

  it("la frase dice i numeri giusti, e della Corona che le leggendarie prendono il posto di una rara", () => {
    const sorgente = dentroBusta("sorgente");
    expect(sorgente.testo).toBe(`${sorgente.basi} basi e ${sorgente.aiuti} aiuti; la non comune e la rara sono sempre aiuti.`);
    const corona = dentroBusta("corona");
    expect(corona.leggendarie).toBe(3);
    expect(corona.soloAiuti).not.toContain("rare");
    expect(corona.testo).toContain(`${corona.basi} basi, 3 leggendarie e ${corona.aiuti} aiuti`);
    expect(corona.testo).toContain("le leggendarie escono solo al posto di una rara");
  });

  it("quante ne mancano: tutte a collezione vuota, nessuna a collezione piena, i doppioni non contano", () => {
    for (const s of SERIE) {
      const totale = dalleListe(s).size;
      expect(mancantiBusta(s, {}), s).toEqual({ mancano: totale, totale });
      const piena = Object.fromEntries(ID_CARTE.map((id) => [id, 3]));
      expect(mancantiBusta(s, piena), s).toEqual({ mancano: 0, totale });
    }
    // Col primo mazzo di Favillo: mancano le carte della busta che non sono nel mazzo. Una carta a
    // zero copie manca, come nell'album (`statoAlbum`).
    const primo = MAZZI_INIZIALI[0].carte;
    const coll: Record<string, number> = Object.fromEntries(primo.map((id) => [id, 1]));
    for (const s of SERIE) {
      const attese = [...dalleListe(s)].filter((id) => !primo.includes(id)).length;
      expect(mancantiBusta(s, coll).mancano, s).toBe(attese);
    }
    const unaDentro = [...dalleListe("sorgente")].find((id) => primo.includes(id))!;
    expect(mancantiBusta("sorgente", { ...coll, [unaDentro]: 0 }).mancano).toBe(mancantiBusta("sorgente", coll).mancano + 1);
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

  it("un disegno con l'id a schema di una forma che ha tenuto quello di prima: il nome giusto, non il più vicino", () => {
    const ciottolo = diagnosi("carte/ciottolo-aggro-1.png", voci);
    expect(ciottolo.suggerimento).toBe("asset/carte/macigno.png");
    expect(ciottolo.problema).toBe("questa forma ha tenuto il nome di prima: il file si chiama «macigno»");
    expect(diagnosi("carte/favillo-aggro-1.svg", voci).suggerimento).toBe("asset/carte/fiammardo.svg");
    expect(diagnosi("carte/ondina-aggro-1.png", voci).suggerimento).toBe("asset/carte/ondalta.png");
    expect(diagnosi("carte/penombra-control-1.png", voci).suggerimento).toBe("asset/carte/tenebrone.png");
    expect(diagnosi("carte/basaltino-utility-1-cromatico.png", voci).suggerimento).toBe("asset/carte/basaltone-cromatico.png");
    // Con le maiuscole e un formato che le carte non prendono: il nome giusto, col formato giusto.
    expect(diagnosi("carte/Cenerino-Utility-1.mp3", voci).suggerimento).toBe("asset/carte/ceneraccio.png");
    // Le forme a schema vere restano al più vicino.
    expect(diagnosi("carte/ciottolo-agro-2.png", voci).suggerimento).toBe("asset/carte/ciottolo-aggro-2.png");
    // Una delle 8 sparite con i ruoli (brief del gameplay nuovo, §4.5): il nome di prima non è una
    // voce, quindi non lo si propone.
    const sparita = diagnosi("carte/tizzone-aggro-1.png", voci);
    expect(sparita.problema).not.toMatch(/nome di prima/);
    expect(sparita.suggerimento ?? "").not.toContain("tizzonante");
  });

  it("«Da fare» lascia fuori le cromatiche, che sono facoltative; «Tutte» e «Personalizzate» no", () => {
    expect(eCromatica(voce("carte/favillo-cromatico"))).toBe(true);
    expect(eCromatica(voce("carte/fiammardo-cromatico"))).toBe(true);
    expect(eCromatica(voce("carte/favillo"))).toBe(false);
    expect(eCromatica(voce("regioni/verdi"))).toBe(false);
    const cromatica = voce("carte/favillo-control-1-cromatico");
    const forma = voce("carte/favillo-control-1");
    expect(passaIlFiltro(cromatica, false, "da-fare")).toBe(false);
    expect(passaIlFiltro(forma, false, "da-fare")).toBe(true);
    expect(passaIlFiltro(forma, true, "da-fare")).toBe(false);
    expect(passaIlFiltro(cromatica, false, "tutte")).toBe(true);
    expect(passaIlFiltro(cromatica, true, "personalizzate")).toBe(true);
    expect(passaIlFiltro(cromatica, false, "personalizzate")).toBe(false);
    // Delle 170 voci delle carte, «Da fare» (senza niente di tuo) ne mostra 95: carte e forme.
    const carte = voci.filter((a) => a.cartella === "carte");
    expect(carte.filter((a) => passaIlFiltro(a, false, "da-fare"))).toHaveLength(ID_CARTE.length + ID_FORME.length);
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

describe("officina: le forme evolute raccolte sotto la loro base", () => {
  const voci = catalogo();
  const voce = (id: string) => voci.find((a) => a.id === id)!;
  const carte = voci.filter((a) => a.cartella === "carte");

  it("ogni forma e la sua cromatica sanno di quale base sono, le carte no", () => {
    expect(baseDellaVoce(voce("carte/fiammardo"))).toBe("favillo");
    expect(baseDellaVoce(voce("carte/fiammardo-cromatico"))).toBe("favillo");
    expect(baseDellaVoce(voce("carte/ciottolo-control-1"))).toBe("ciottolo");
    expect(baseDellaVoce(voce("carte/ciottolo-control-1-cromatico"))).toBe("ciottolo");
    expect(baseDellaVoce(voce("carte/favillo"))).toBeNull();
    expect(baseDellaVoce(voce("carte/favillo-cromatico"))).toBeNull();
    expect(baseDellaVoce(voce("regioni/verdi"))).toBeNull();
  });

  it("le 170 voci delle carte diventano 62 voci (41 carte, 21 cromatiche) e 12 gruppi, da 12 o da 6, ognuno subito dopo la sua base", () => {
    expect(carte).toHaveLength(170);
    const fuori = vociInGruppi(carte);
    const gruppi = fuori.filter((x) => "linea" in x);
    expect(fuori.length - gruppi.length).toBe(62);
    // Un gruppo per umanoide (6 forme, 12 voci) e per spirito (3 forme, 6 voci); la bestia, senza
    // forme (brief del gameplay nuovo, §4.2), resta una voce sola come le leggendarie.
    expect(gruppi).toHaveLength(12);
    expect(gruppi.map((g) => ("linea" in g ? g.voci.length : 0)).sort()).toEqual([...Array(6).fill(12), ...Array(6).fill(6)].sort());
    fuori.forEach((x, i) => {
      if (!("linea" in x)) return;
      expect(x.voci, x.linea).toHaveLength(formeDellaLinea(x.linea).length * 2);
      // Prima del gruppo c'è la base, o la sua cromatica: mai la voce di un'altra creatura.
      const prima = fuori[i - 1];
      expect(prima && !("linea" in prima) && [x.linea, `${x.linea}-cromatico`].includes(prima.nome), x.linea).toBe(true);
    });
    // Niente si perde e niente cambia ordine: aperti tutti i gruppi, è il catalogo di prima.
    expect(fuori.flatMap((x) => ("linea" in x ? x.voci : [x]))).toEqual(carte);
    const dentro = gruppi.flatMap((g) => ("linea" in g ? g.voci.map((a) => a.nome) : []));
    expect(dentro.filter((n) => !n.endsWith("-cromatico")).sort()).toEqual([...ID_FORME].sort());
  });

  it("nelle altre cartelle non c'è nessun gruppo", () => {
    const altre = voci.filter((a) => a.cartella !== "carte");
    expect(vociInGruppi(altre)).toEqual(altre);
  });

  it("i gruppi si aprono da soli quando si cerca o si guardano le personalizzate, non con «Da fare»", () => {
    expect(gruppiApertiDaSoli("", "tutte")).toBe(false);
    expect(gruppiApertiDaSoli("   ", "tutte")).toBe(false);
    expect(gruppiApertiDaSoli("", "da-fare")).toBe(false);
    expect(gruppiApertiDaSoli("control", "tutte")).toBe(true);
    expect(gruppiApertiDaSoli("control", "da-fare")).toBe(true);
    expect(gruppiApertiDaSoli("", "personalizzate")).toBe(true);
  });

  it("la ricerca trova le forme per via, per id di prima e per la base da cui nascono", () => {
    expect(corrisponde(voce("carte/ciottolo-control-1"), "control")).toBe(true);
    expect(corrisponde(voce("carte/ciottolo-control-1"), "ciottolo control 1")).toBe(true);
    expect(corrisponde(voce("carte/fiammardo"), "fiammardo")).toBe(true);
    expect(corrisponde(voce("carte/fiammardo"), "aggro")).toBe(true);
    // Cercando la base escono anche le sue forme, comprese quelle con l'id di prima.
    const perFavillo = carte.filter((a) => corrisponde(a, "favillo")).map((a) => a.nome);
    for (const f of formeDellaLinea("favillo")) expect(perFavillo, f).toContain(f);
    expect(perFavillo).toContain("fiammardo");
    expect(perFavillo).toHaveLength(14);
    // Anche la cromatica di un'evoluta di prima, che nell'id non dice né la base né la via.
    expect(corrisponde(voce("carte/quercione-cromatico"), "ghiandino control")).toBe(true);
    expect(corrisponde(voce("carte/quercione-cromatico"), "ghiandino aggro")).toBe(false);
    expect(corrisponde(voce("carte/ciottolo-control-1"), "favillo")).toBe(false);
  });
});
