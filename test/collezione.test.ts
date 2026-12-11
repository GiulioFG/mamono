import { describe, expect, it } from "vitest";
import { catalogo } from "../src/asset/catalogo.ts";
import { BUSTE, carteDellaBusta, type SerieBusta } from "../src/carte/buste.ts";
import { CARTE, ID_CARTE, eBase } from "../src/carte/carte.ts";
import { ID_FORME, ID_RISVEGLIATE, RISVEGLIATE, formeDellaLinea, idRisveglio } from "../src/carte/forme.ts";
import { ID_DI_PRIMA } from "../src/carte/id-di-prima.ts";
import { CARTE_PER_MAZZO, MAZZI_INIZIALI } from "../src/carte/mazzi.ts";
import {
  BUSTE_IN_UN_COLPO,
  baseDellaVoce,
  basiPerTipo,
  busteInsieme,
  cartaDiVoce,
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
  gruppoDelRisveglio,
  mancantiBusta,
  normalizza,
  ordineRiepilogo,
  passaIlFiltro,
  percorsoAsset,
  proporzioniGiuste,
  puoAggiungere,
  quanteComprare,
  raggruppaMazzo,
  segnaNuove,
  statoAlbum,
  stesseCarte,
  titoloGruppo,
  tipiPresenti,
  togliUna,
  vociDaRidisegnare,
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

describe("Bottega: più buste in un colpo", () => {
  it("1 sempre; 5 e 10 solo se le Conchiglie bastano per tutte", () => {
    expect(BUSTE_IN_UN_COLPO).toEqual([1, 5, 10]);
    expect(quanteComprare(0, 100)).toEqual([1]);
    expect(quanteComprare(499, 100)).toEqual([1]);
    expect(quanteComprare(500, 100)).toEqual([1, 5]);
    expect(quanteComprare(999, 100)).toEqual([1, 5]);
    expect(quanteComprare(1000, 100)).toEqual([1, 5, 10]);
    expect(quanteComprare(99999, 300)).toEqual([1, 5, 10]);
  });

  it("il riepilogo di più buste mette in cima cromatiche, poi nuove, poi rare", () => {
    const rara = ID_CARTE.find((id) => CARTE[id].rarita === "rara")!;
    const comune = ID_CARTE.find((id) => CARTE[id].rarita === "comune")!;
    const b = {
      carte: [comune, rara, comune, comune, rara, comune],
      nuove: [false, false, true, false, false, false],
      aspetti: [null, null, null, null, null, { cromatico: true }],
    };
    // cromatica (5), nuova (2), rare (1, 4), il resto nell'ordine di uscita (0, 3)
    expect(ordineRiepilogo(b)).toEqual([5, 2, 1, 4, 0, 3]);
    // tutte uguali: l'ordine in cui sono uscite
    expect(ordineRiepilogo({ carte: [comune, comune, comune], nuove: [false, false, false], aspetti: [null, null, null] })).toEqual([0, 1, 2]);
  });

  it("cosa c'era fra le buste aperte insieme, serie per serie e nell'ordine in cui arrivano", () => {
    expect(busteInsieme(["sorgente", "abisso", "sorgente"])).toBe(`2 ${BUSTE.sorgente.nome} · 1 ${BUSTE.abisso.nome}`);
    expect(busteInsieme(["corona"])).toBe(`1 ${BUSTE.corona.nome}`);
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

  it("un disegno di una forma sparita: l'Officina dice perché, e non propone un altro nome", () => {
    // Prima della fase 4 «cenerino-aggro-2» diventava «cenerino-aggro-1» e «tizzonante» «tizzone»:
    // un'altra carta, che il disegno non è.
    for (const f of ["carte/tizzonante.png", "carte/cenerino-aggro-2.png", "carte/Grevo-Control-2-cromatico.webp", "carte/tizzone-aggro-1.png"]) {
      const d = diagnosi(f, voci);
      expect(d.suggerimento, f).toBeNull();
      expect(d.problema, f).toContain("non c'è più dall'08/12/2026");
    }
    expect(diagnosi("carte/tizzonante.png", voci).problema).toContain("la sua riga in nomi.txt resta buona");
    expect(diagnosi("carte/cenerino-aggro-2.png", voci).problema).not.toContain("nomi.txt");
    // Un refuso di una forma che c'è resta un refuso, col suo suggerimento.
    expect(diagnosi("carte/cenerino-agro-1.png", voci).suggerimento).toBe("asset/carte/cenerino-aggro-1.png");
    // E il disegno della risvegliata è una voce: niente diagnosi, se non per il formato.
    expect(diagnosi("carte/tizzone-risveglio.mp3", voci).suggerimento).toBe("asset/carte/tizzone-risveglio.png");
  });

  it("una forma sparita in una cartella che voleva dire carte/: il perché anche lì, e nessun altro nome", () => {
    // Prima di questa correzione il controllo valeva solo in «carte»: «carta/cenerino-aggro-2»
    // diventava «carte/cenerino-aggro-1» e «Carte/tizzonante» «carte/tizzone».
    for (const f of ["asset/carta/cenerino-aggro-2.png", "asset/Carte/tizzonante.png", "cartee/Grevo-Control-2-cromatico.webp"]) {
      const d = diagnosi(f, voci);
      expect(d.suggerimento, f).toBeNull();
      expect(d.problema, f).toContain("non esiste, ma spostarlo in carte/ non serve");
      expect(d.problema, f).toContain("non c'è più dall'08/12/2026");
    }
    expect(diagnosi("asset/carta/cenerino-aggro-2.png", voci).problema).toMatch(/^la cartella «carta» non esiste/);
    // Una forma che c'è, nella cartella sbagliata, riceve ancora il suo posto; e fuori dalle
    // cartelle vicine a carte/ una forma sparita non vuol dire niente.
    expect(diagnosi("asset/carta/cenerino-aggro-1.png", voci).suggerimento).toBe("asset/carte/cenerino-aggro-1.png");
    expect(diagnosi("ritratti/tizzonante.png", voci).problema).not.toContain("non c'è più");
  });

  it("una forma col nome di prima in una cartella che voleva dire carte/: il nome giusto, non un'altra forma", () => {
    // Prima il controllo valeva solo in «carte», e il più vicino fra tutti gli id sbagliava forma
    // per 10 delle 13: «carta/cenerino-utility-1» → «carte/scattino-utility-1».
    expect(diagnosi("asset/carta/cenerino-utility-1.png", voci).suggerimento).toBe("asset/carte/ceneraccio.png");
    expect(diagnosi("asset/carta/ghiandino-control-1.png", voci).suggerimento).toBe("asset/carte/quercione.png");
    expect(diagnosi("asset/carta/nebbiolo-utility-1.png", voci).suggerimento).toBe("asset/carte/caligine.png");
    const ids = new Set(voci.map((a) => a.id));
    const restate = Object.entries(ID_DI_PRIMA).filter(([, vero]) => ids.has(`carte/${vero}`));
    expect(restate).toHaveLength(13);
    for (const [schema, vero] of restate) {
      const d = diagnosi(`asset/carta/${schema}.png`, voci);
      expect(d.suggerimento, schema).toBe(`asset/carte/${vero}.png`);
      expect(d.problema, schema).toBe(`la cartella «carta» non esiste, e questa forma ha tenuto il nome di prima: il file si chiama «${vero}»`);
    }
    // Con le maiuscole, cromatica, e col formato che la voce non accetta.
    expect(diagnosi("Carte/Nebbiolo-Utility-1-cromatico.mp3", voci).suggerimento).toBe("asset/carte/caligine-cromatico.png");
    // I casi di controllo restano com'erano: in carte/ il testo di prima, e fuori dalle cartelle
    // vicine a carte/ nessuna forma.
    expect(diagnosi("carte/cenerino-utility-1.png", voci)).toEqual({
      percorso: "carte/cenerino-utility-1.png",
      problema: "questa forma ha tenuto il nome di prima: il file si chiama «ceneraccio»",
      suggerimento: "asset/carte/ceneraccio.png",
    });
    expect(diagnosi("ritratti/cenerino-utility-1.png", voci).problema).not.toContain("nome di prima");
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
    // Delle 182 voci delle carte, «Da fare» (senza niente di tuo) ne mostra 101: carte, forme e risvegliate.
    const carte = voci.filter((a) => a.cartella === "carte");
    expect(carte).toHaveLength(182);
    expect(carte.filter((a) => passaIlFiltro(a, false, "da-fare"))).toHaveLength(ID_CARTE.length + ID_FORME.length + ID_RISVEGLIATE.length);
    expect(ID_CARTE.length + ID_FORME.length + ID_RISVEGLIATE.length).toBe(101);
    expect(passaIlFiltro(voce("carte/tizzone-risveglio"), false, "da-fare")).toBe(true);
    expect(passaIlFiltro(voce("carte/tizzone-risveglio-cromatico"), false, "da-fare")).toBe(false);
  });

  it("proporzioni ed estensioni", () => {
    // Le carte sono 5:7 (750×1050, o 63×88 mm a 300 dpi: 744×1039 sta nel 4%).
    expect(proporzioniGiuste(voce("carte/favillo"), 750, 1050)).toBe(true);
    expect(proporzioniGiuste(voce("carte/favillo-cromatico"), 744, 1039)).toBe(true);
    expect(proporzioniGiuste(voce("carte/favillo"), 256, 256)).toBe(false);
    expect(proporzioniGiuste(voce("regioni/ardenti"), 1280, 720)).toBe(true);
    expect(proporzioniGiuste(voce("regioni/ardenti"), 1200, 900)).toBe(false);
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

  it("le 182 voci delle carte diventano 62 voci (41 carte, 21 cromatiche) e 18 gruppi, da 12, da 6 o da 2, ognuno subito dopo la sua base", () => {
    expect(carte).toHaveLength(182);
    const fuori = vociInGruppi(carte);
    const gruppi = fuori.filter((x) => "linea" in x);
    expect(fuori.length - gruppi.length).toBe(62);
    // Un gruppo per umanoide (6 forme, 12 voci), per spirito (3 forme, 6 voci) e, dalla fase 4, per
    // bestia: la sua risvegliata con la cromatica, 2 voci. Le leggendarie restano voci sole.
    expect(gruppi).toHaveLength(18);
    expect(gruppi.map((g) => ("linea" in g ? g.voci.length : 0)).sort()).toEqual(
      [...Array(6).fill(12), ...Array(6).fill(6), ...Array(6).fill(2)].sort(),
    );
    fuori.forEach((x, i) => {
      if (!("linea" in x)) return;
      const risveglio = RISVEGLIATE[idRisveglio(x.linea)] ? 1 : 0;
      expect(x.voci, x.linea).toHaveLength((formeDellaLinea(x.linea).length + risveglio) * 2);
      // Prima del gruppo c'è la base, o la sua cromatica: mai la voce di un'altra creatura.
      const prima = fuori[i - 1];
      expect(prima && !("linea" in prima) && [x.linea, `${x.linea}-cromatico`].includes(prima.nome), x.linea).toBe(true);
    });
    // Niente si perde e niente cambia ordine: aperti tutti i gruppi, è il catalogo di prima.
    expect(fuori.flatMap((x) => ("linea" in x ? x.voci : [x]))).toEqual(carte);
    const dentro = gruppi.flatMap((g) => ("linea" in g ? g.voci.map((a) => a.nome) : []));
    expect(dentro.filter((n) => !n.endsWith("-cromatico")).sort()).toEqual([...ID_FORME, ...ID_RISVEGLIATE].sort());
  });

  it("la risvegliata e la sua cromatica stanno nel gruppo della bestia, che si chiama come lei ed è d'ambra", () => {
    expect(baseDellaVoce(voce("carte/tizzone-risveglio"))).toBe("tizzone");
    expect(baseDellaVoce(voce("carte/tizzone-risveglio-cromatico"))).toBe("tizzone");
    const gruppi = vociInGruppi(carte).filter((x) => "linea" in x);
    const tizzone = gruppi.find((g) => g.linea === "tizzone")!;
    expect(tizzone.voci.map((a) => a.nome)).toEqual(["tizzone-risveglio", "tizzone-risveglio-cromatico"]);
    expect(titoloGruppo(tizzone, "<b>Tizzone</b>")).toBe("La forma risvegliata di <b>Tizzone</b>, con la sua cromatica");
    expect(gruppoDelRisveglio(tizzone)).toBe(true);
    // Gli altri gruppi contano le forme che hanno dentro, e non sono d'ambra.
    const favillo = gruppi.find((g) => g.linea === "favillo")!;
    expect(titoloGruppo(favillo, "favillo")).toBe("Le 6 forme evolute di favillo, con le loro cromatiche");
    expect(titoloGruppo(gruppi.find((g) => g.linea === "cenerino")!, "cenerino")).toBe("Le 3 forme evolute di cenerino, con le loro cromatiche");
    expect(gruppoDelRisveglio(favillo)).toBe(false);
    expect(gruppi.filter(gruppoDelRisveglio).map((g) => g.linea)).toEqual(ID_RISVEGLIATE.map((id) => RISVEGLIATE[id].linea));
    // Se un giorno una base avesse forme e risvegliata insieme, il titolo le direbbe tutte e due.
    const misto = { linea: "favillo", voci: [...favillo.voci, ...tizzone.voci] };
    expect(titoloGruppo(misto, "favillo")).toBe("Le 6 forme evolute e la forma risvegliata di favillo, con le loro cromatiche");
    // La ricerca la trova per «risveglio» e per la bestia, come le forme per via e per base.
    expect(corrisponde(voce("carte/tizzone-risveglio"), "risveglio")).toBe(true);
    expect(corrisponde(voce("carte/tizzone-risveglio-cromatico"), "tizzone risveglio")).toBe(true);
    expect(carte.filter((a) => corrisponde(a, "risveglio")).map((a) => a.nome).filter((n) => !n.endsWith("-cromatico"))).toEqual(ID_RISVEGLIATE);
  });

  it("«risvegliata» e «forma risvegliata», anche al plurale, trovano le 6 risvegliate, anche con «Da fare»", () => {
    // Prima trovavano solo le cromatiche («tizzone risvegliata — cromatica»), che «Da fare» lascia
    // fuori: «Nessuna voce corrisponde», con sei disegni da fare. Il plurale, come lo scrivono
    // LEGGIMI e VALORI («forme risvegliate»), dava 0 voci anche con «Tutte».
    const tutte = ID_RISVEGLIATE.flatMap((id) => [id, `${id}-cromatico`]);
    for (const cerca of ["risvegliata", "forma risvegliata", "RISVEGLIATA", "risvegliate", "forme risvegliate"]) {
      expect(carte.filter((a) => corrisponde(a, cerca)).map((a) => a.nome), cerca).toEqual(tutte);
      expect(carte.filter((a) => corrisponde(a, cerca) && passaIlFiltro(a, false, "da-fare")).map((a) => a.nome), cerca).toEqual(ID_RISVEGLIATE);
    }
    expect(carte.filter((a) => corrisponde(a, "tizzone risvegliata")).map((a) => a.nome)).toEqual(["tizzone-risveglio", "tizzone-risveglio-cromatico"]);
    // Le forme con una via non sono risvegliate.
    expect(corrisponde(voce("carte/favillo-control-1"), "risvegliata")).toBe(false);
  });

  it("l'anteprima di una cromatica usa l'aspetto della base: della bestia per la risvegliata, della base per le forme", () => {
    // Prima si vedeva solo a video: con l'id della forma l'anteprima cercava
    // `tizzone-risveglio-cromatico` come aspetto, e ricolorava la bestia anche con la cromatica disegnata.
    expect(cartaDiVoce("tizzone-risveglio-cromatico")).toEqual({ id: "tizzone-risveglio", aspetto: { carta: "tizzone", cromatico: true } });
    expect(cartaDiVoce("favillo-control-1-cromatico")).toEqual({ id: "favillo-control-1", aspetto: { carta: "favillo", cromatico: true } });
    expect(cartaDiVoce("fiammardo-cromatico")).toEqual({ id: "fiammardo", aspetto: { carta: "favillo", cromatico: true } });
    expect(cartaDiVoce("favillo-cromatico")).toEqual({ id: "favillo", aspetto: { carta: "favillo", cromatico: true } });
    // Una voce che non è una cromatica si disegna com'è, senza aspetto.
    expect(cartaDiVoce("tizzone-risveglio")).toEqual({ id: "tizzone-risveglio", aspetto: null });
    expect(cartaDiVoce("lente")).toEqual({ id: "lente", aspetto: null });
    // Ogni cromatica delle carte, nel catalogo: l'aspetto è sempre quello di una carta, mai di una forma.
    for (const a of carte.filter(eCromatica)) {
      const v = cartaDiVoce(a.nome);
      expect(v.aspetto?.carta, a.nome).toBe(baseDellaVoce(a) ?? v.id);
      expect(ID_CARTE, a.nome).toContain(v.aspetto!.carta);
    }
  });

  it("una prova sulla bestia ridisegna anche la risvegliata, che ne ritaglia il disegno; le altre voci solo sé e la cromatica", () => {
    const perId = new Map(catalogo().map((a) => [a.id, a]));
    const da = (id: string) => vociDaRidisegnare(perId.get(id)!, perId);
    const risveglio = ["carte/tizzone-risveglio", "carte/tizzone-risveglio-cromatico"];
    expect(da("carte/tizzone")).toEqual(["carte/tizzone", "carte/tizzone-cromatico", ...risveglio]);
    expect(da("carte/tizzone-cromatico")).toEqual(["carte/tizzone-cromatico", ...risveglio]);
    expect(da("carte/tizzone-risveglio")).toEqual(risveglio);
    expect(da("carte/tizzone-risveglio-cromatico")).toEqual(["carte/tizzone-risveglio-cromatico"]);
    // Una base con le vie, un aiuto e una voce fuori dalle carte: come prima della fase 4.
    expect(da("carte/favillo")).toEqual(["carte/favillo", "carte/favillo-cromatico"]);
    expect(da("carte/favillo-control-1")).toEqual(["carte/favillo-control-1", "carte/favillo-control-1-cromatico"]);
    expect(da("carte/lente")).toEqual(["carte/lente"]);
    expect(da("ritratti/rocco")).toEqual(["ritratti/rocco"]);
    // Tutte e sei le bestie.
    for (const id of ID_RISVEGLIATE) expect(da(`carte/${RISVEGLIATE[id].linea}`), id).toContain(`carte/${id}`);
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
