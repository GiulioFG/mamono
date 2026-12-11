import { describe, expect, it } from "vitest";
import { CARTELLE, catalogo, idDaPercorso, piuVicino } from "../src/asset/catalogo.ts";
import { analizza, gruppiDeiNomi, leggimi, riepilogo } from "../src/asset/controllo.ts";
import { ID_AIUTI, ID_CARTE, ID_CREATURE_CARTE, carta, cartaCreatura } from "../src/carte/carte.ts";
import { PERSONAGGI } from "../src/avventura/personaggi.ts";
import { REGIONI } from "../src/avventura/regioni.ts";
import { MUSICHE, SUONI } from "../src/audio/elenco.ts";
import { NOME_LUNGO, leggiNomi, modelloNomi, righeMancanti } from "../src/asset/nomi.ts";
import { CREATURE, ID_CREATURE } from "../src/dati/creature.ts";
import { FORME, ID_DI_PRIMA, ID_FORME, ID_RISVEGLIATE, RISVEGLIATE, formeDellaLinea, idRisveglio } from "../src/carte/forme.ts";
import { idDiPrima } from "../src/carte/id-di-prima.ts";

describe("catalogo degli asset", () => {
  const voci = catalogo();
  const ids = new Set(voci.map((a) => a.id));

  it("ogni voce ha un id unico e una cartella esistente", () => {
    expect(ids.size).toBe(voci.length);
    const cartelle = new Set(CARTELLE.map((c) => c.id));
    for (const a of voci) {
      expect(cartelle.has(a.cartella), a.id).toBe(true);
      expect(a.id, a.id).toMatch(/^[a-z]+\/[a-z0-9-]+$/);
    }
  });

  it("ogni carta ha la sua immagine; la cromatica solo le creature", () => {
    for (const id of ID_CARTE) expect(ids.has(`carte/${id}`), id).toBe(true);
    for (const id of ID_CREATURE_CARTE) expect(ids.has(`carte/${id}-cromatico`), id).toBe(true);
    for (const id of ID_AIUTI) expect(ids.has(`carte/${id}-cromatico`), id).toBe(false);
    // Le carte, le cromatiche delle creature, e ogni forma evoluta e risvegliata con la sua cromatica.
    expect(voci.filter((a) => a.cartella === "carte")).toHaveLength(
      ID_CARTE.length + ID_CREATURE_CARTE.length + 2 * ID_FORME.length + 2 * ID_RISVEGLIATE.length,
    );
    // Nessun id di carta finisce in «-cromatico»: l'Officina e lo script lo tolgono per sapere di che carta è.
    for (const id of ID_CARTE) expect(id.endsWith("-cromatico"), id).toBe(false);
  });

  it("ogni forma evoluta ha la sua immagine e la sua cromatica, dopo la sua base", () => {
    expect(ID_FORME).toHaveLength(54);
    const ordine = voci.map((a) => a.id);
    for (const f of ID_FORME) {
      expect(ids.has(`carte/${f}`), f).toBe(true);
      expect(ids.has(`carte/${f}-cromatico`), f).toBe(true);
      expect(ordine.indexOf(`carte/${f}`), f).toBeGreaterThan(ordine.indexOf(`carte/${FORME[f].linea}`));
      expect(voci.find((a) => a.id === `carte/${f}`)!.etichetta, f).toMatch(/— (Aggro|Control|Utility) [12], da /);
    }
    // Le evolute di prima tengono il loro id: il disegno già fatto con quel nome vale.
    expect(ids.has("carte/fiammardo")).toBe(true);
    expect(ids.has("carte/favillo-control-1")).toBe(true);
  });

  it("le vecchie cartelle non ci sono più", () => {
    for (const vecchia of ["creature", "aspetti", "aiuti", "energie", "cornici"]) {
      expect(CARTELLE.some((c) => c.id === vecchia), vecchia).toBe(false);
    }
  });

  it("tutto il resto che il gioco disegna ha un posto dove essere sostituito", () => {
    for (const p of PERSONAGGI) expect(ids.has(`ritratti/${p.id}`), p.id).toBe(true);
    for (const r of REGIONI) expect(ids.has(`regioni/${r.id}`), r.id).toBe(true);
    for (const s of Object.keys(SUONI)) expect(ids.has(`suoni/${s}`), s).toBe(true);
    for (const m of Object.keys(MUSICHE)) expect(ids.has(`musica/${m}`), m).toBe(true);
  });

  it("dal percorso all'id", () => {
    expect(idDaPercorso("carte/favillo.png")).toEqual({ id: "carte/favillo", estensione: "png" });
    expect(idDaPercorso("carte/favillo-cromatico.webp")).toEqual({ id: "carte/favillo-cromatico", estensione: "webp" });
    expect(idDaPercorso("/asset/musica/duello.MP3")).toEqual({ id: "musica/duello", estensione: "mp3" });
    expect(idDaPercorso(String.raw`asset\regioni\verdi.png`)).toEqual({ id: "regioni/verdi", estensione: "png" });
    expect(idDaPercorso("favillo.png")).toBeNull();
    expect(idDaPercorso("carte/sotto/favillo.png")).toBeNull();
  });

  it("suggerisce il nome giusto solo se è vicino", () => {
    const tutti = [...ids];
    expect(piuVicino("carte/favilo", tutti)).toBe("carte/favillo");
    expect(piuVicino("carte/drago-gigante", tutti)).toBeNull();
  });
});

describe("controllo della cartella", () => {
  it("il disegno di una forma evoluta si usa, anche in .svg, e non finisce fra i file sconosciuti", () => {
    const esito = analizza(["carte/fiammardo.svg", "carte/favillo-control-1.png", "carte/favillo-control-1-cromatico.webp"]);
    expect(esito.usati.get("carte/fiammardo")).toBe("carte/fiammardo.svg");
    expect(esito.usati.get("carte/favillo-control-1")).toBe("carte/favillo-control-1.png");
    expect(esito.usati.get("carte/favillo-control-1-cromatico")).toBe("carte/favillo-control-1-cromatico.webp");
    expect(esito.problemi).toEqual([]);
  });

  it("riconosce i file buoni e spiega perché gli altri non servono", () => {
    const esito = analizza([
      "LEGGIMI.md",
      "CREDITI.md",
      "VALORI.md",
      "carte/.gitkeep",
      "carte/favillo.png",
      "carte/favillo.webp",
      "carte/favillo-cromatico.png",
      "carte/Tizzone.png",
      "carte/favilo.png",
      "carte/sotto/ondina.png",
      "carte/ondina.mp3",
      "musica/duello.ogg",
      "mostri/grevo.png",
      "ondina.png",
      "carte/ondina",
    ]);
    // Il WebP vince sul PNG: è quello che va nel repo e sul sito (`npm run webp`).
    expect(esito.usati.get("carte/favillo")).toBe("carte/favillo.webp");
    expect(esito.usati.get("carte/favillo-cromatico")).toBe("carte/favillo-cromatico.png");
    expect(esito.usati.get("musica/duello")).toBe("musica/duello.ogg");
    expect(esito.usati.size).toBe(3);
    expect(esito.doppioni).toEqual([{ id: "carte/favillo", usato: "carte/favillo.webp", ignorati: ["carte/favillo.png"] }]);
    const per = Object.fromEntries(esito.problemi.map((p) => [p.percorso, p]));
    expect(per["carte/Tizzone.png"].prova).toBe("carte/tizzone.png");
    expect(per["carte/favilo.png"].prova).toBe("carte/favillo.png");
    expect(per["carte/sotto/ondina.png"].perche).toMatch(/sottocartella/);
    expect(per["carte/ondina.mp3"].perche).toMatch(/\.png/);
    expect(per["ondina.png"].prova).toBe("carte/ondina.png");
    expect(per["carte/ondina"].perche).toMatch(/estensione/);
    expect(per["mostri/grevo.png"].perche).toMatch(/non esiste/);
    expect(esito.problemi).toHaveLength(7);
  });

  it("i file delle cartelle di prima restano dove sono: un avviso per cartella, non per file", () => {
    const esito = analizza([
      "creature/favillo.png",
      "creature/vecchio.png",
      "aiuti/bussola.png",
      "aspetti.txt",
      "carte.css",
      "modelli/carta-vuota.png",
      "modelli/carta-vuota-guide.png",
      "carte/favillo.png",
    ]);
    expect([...esito.usati.keys()]).toEqual(["carte/favillo"]);
    const per = Object.fromEntries(esito.problemi.map((p) => [p.percorso, p.perche]));
    expect(Object.keys(per).sort()).toEqual(["aiuti/", "aspetti.txt", "carte.css", "creature/"]);
    expect(per["creature/"]).toMatch(/ci sono 2 file.*non si usa più.*carte\//);
    expect(per["aiuti/"]).toMatch(/c'è un file/);
    // Una cartella che si chiama come una chiave degli oggetti non è «di prima».
    const strana = analizza(["constructor/favillo.png"]).problemi.map((p) => p.perche).join(" ");
    expect(strana).not.toMatch(/non si usa più|native code/);
    expect(per["carte.css"]).toMatch(/non serve più/);
  });

  it("il LEGGIMI elenca ogni voce e il conto torna", () => {
    const esito = analizza(["carte/favillo.png", "regioni/verdi.png"]);
    const testo = leggimi(esito);
    for (const a of catalogo()) expect(testo, a.id).toContain(`${a.id}.`);
    expect(testo).toContain(`2 su ${catalogo().length}`);
    expect(riepilogo(esito).find((c) => c.cartella === "carte")?.tuoi).toBe(1);
    expect(testo).toContain("| `carte/favillo.png` | favillo — ");
    expect(testo).toMatch(/\| `carte\/tizzone\.png` \| .* \| · provvisoria \|/);
    // Né la sezione né la riga dei nomi; il nome «Da sistemare» citato nel testo delle forme
    // sparite (dove te le segnala `npm run asset`) non è una sezione.
    expect(testo).not.toMatch(/^(### )?Da sistemare/m);
  });
});

describe("i nomi delle carte (asset/nomi.txt)", () => {
  it("il file creato la prima volta ha una riga vuota per carta, e non dà problemi", () => {
    const testo = modelloNomi([{ titolo: "Tutte", ids: ID_CARTE }]);
    for (const id of ID_CARTE) expect(testo, id).toContain(`\n${id} =\n`);
    const { nomi, problemi } = leggiNomi(testo, ID_CARTE);
    expect(problemi).toEqual([]);
    expect(nomi.size).toBe(0);
  });

  it("legge «id = Nome», salta commenti e righe vuote, tiene le altre righe anche se una è sbagliata", () => {
    const testo = ["﻿# commento", "", "  Favillo   =  Brucio  ", "ondina=Goccia", "riga senza uguale", "favilo = Scintilla", "grevo ="].join("\r\n");
    const { nomi, problemi } = leggiNomi(testo, ID_CARTE);
    expect([...nomi]).toEqual([
      ["favillo", "Brucio"],
      ["ondina", "Goccia"],
    ]);
    // «grevo =» non è un errore: è il punto di partenza.
    expect(problemi.map((p) => p.riga)).toEqual([5, 6]);
    expect(problemi[0].perche).toMatch(/manca «=»/);
    expect(problemi[1].perche).toMatch(/forse «favillo»/);
  });

  it("senza l'elenco delle carte legge e basta (è come lo legge il gioco)", () => {
    const { nomi, problemi } = leggiNomi("sconosciuto = Chissà\nfavillo = Brucio\nondina =");
    expect([...nomi]).toEqual([
      ["sconosciuto", "Chissà"],
      ["favillo", "Brucio"],
    ]);
    expect(problemi).toEqual([]);
  });

  it("avvisa dei nomi troppo lunghi, delle righe doppie e di due carte con lo stesso nome", () => {
    const lungo = "X".repeat(NOME_LUNGO + 1);
    const { nomi, problemi } = leggiNomi(`favillo = ${lungo}\nfavillo = Brucio\ntizzone = brucio\nondina = Muschietto`, ID_CARTE);
    // Il nome lungo vale lo stesso (si vede tagliato, non è un errore); la riga doppia vince l'ultima.
    expect(nomi.get("favillo")).toBe("Brucio");
    const testi = problemi.map((p) => `${p.riga}: ${p.perche}`).join("\n");
    expect(testi).toMatch(/1: .*ha 13 lettere/);
    expect(testi).toMatch(/2: «favillo» compare anche alla riga 1/);
    expect(testi).toMatch(/«favillo» e «tizzone» si chiamerebbero tutti e due/);
    // Anche con chi non ha ancora un nome: muschietto si chiama col suo id.
    expect(testi).toMatch(/«muschietto» e «ondina» si chiamerebbero tutti e due «Muschietto»/);
  });

  it("rifiuta i segni che romperebbero la pagina o le battute, e tiene gli apostrofi", () => {
    const { nomi, problemi } = leggiNomi(`favillo = <b>Brucio\nondina = Goccia "blu"\ngrevo = {nome}\ntizzone = Dell'Arso`, ID_CARTE);
    expect([...nomi]).toEqual([["tizzone", "Dell'Arso"]]);
    expect(problemi.map((p) => p.riga)).toEqual([1, 2, 3]);
    expect(problemi[0].perche).toMatch(/«<» «>».*resta «favillo»/);
    expect(problemi[2].perche).toMatch(/«\{» «\}»/);
  });

  it("nei test asset/nomi.txt non si legge: le carte si chiamano col loro id, la Spedizione coi nomi del codice", () => {
    expect(carta("favillo").nome).toBe("favillo");
    expect(carta("bussola").nome).toBe("bussola");
    expect(CREATURE.favillo.nome).toBe("Favillo");
  });

  it("nomi.txt, VALORI.md e i modelli stanno nella cartella senza essere file fuori posto, e il LEGGIMI mostra i nomi", () => {
    const esito = analizza(["nomi.txt", "LEGGIMI.md", "VALORI.md", "modelli/carta-vuota.png"]);
    expect(esito.problemi).toEqual([]);
    const testo = leggimi(esito, { scritti: new Map([["favillo", "Brucio"]]), problemi: [{ riga: 3, perche: "prova" }] });
    // Col nome scritto il file da fare si chiama col nome della creatura (`nomiDeiFile`), forme comprese.
    expect(testo).toContain("| `carte/Brucio.png` | **Brucio** · favillo — ");
    expect(testo).toContain("| `carte/Brucio-cromatico.png` | **Brucio** · ");
    expect(testo).toContain("| `carte/Brucio-control-1.png` | ");
    expect(testo).toContain("| `carte/tizzone.png` | ");
    expect(testo).toContain("- riga 3: prova.");
    expect(testo).toContain(`Nomi scritti: **1** su ${ID_CARTE.length}`);
  });
});

describe("le righe di nomi.txt per le forme", () => {
  const gruppi = gruppiDeiNomi();
  const basi = ID_CREATURE_CARTE.filter((id) => !cartaCreatura(id).leggendaria);

  it("i gruppi: ogni base con le sue forme (6, 3 o la risvegliata), poi le leggendarie e gli aiuti; ogni carta e ogni forma una volta sola", () => {
    expect(gruppi).toHaveLength(basi.length + 2);
    for (const [k, base] of basi.entries()) {
      // Una bestia non ha forme evolute ma ha la sua risvegliata, che sta nel suo gruppo come le
      // forme stanno in quello della loro base.
      const risveglio = RISVEGLIATE[idRisveglio(base)] ? [idRisveglio(base)] : [];
      expect(gruppi[k].ids, base).toEqual([base, ...formeDellaLinea(base), ...risveglio]);
      expect(gruppi[k].titolo, base).toContain(base);
      expect(gruppi[k].titolo, base).toContain(risveglio.length ? "la sua forma risvegliata" : "le sue forme");
    }
    expect(gruppi.at(-2)).toEqual({ titolo: "Leggendarie", ids: ID_CREATURE_CARTE.filter((id) => cartaCreatura(id).leggendaria) });
    expect(gruppi.at(-1)).toEqual({ titolo: "Aiuti", ids: ID_AIUTI });
    const tutti = gruppi.flatMap((g) => g.ids);
    expect(new Set(tutti).size).toBe(tutti.length);
    expect([...tutti].sort()).toEqual([...ID_CARTE, ...ID_FORME, ...ID_RISVEGLIATE].sort());
  });

  it("le righe ci sono anche vuote o col nome da sistemare; quelle di un id che non esiste no", () => {
    const { righe, nomi } = leggiNomi("favillo =\nfiammardo = Fiammardo\nfavillo-control-1 = <b>\nfavilo = Sbagliato\n# tizzone =", [...ID_CARTE, ...ID_FORME]);
    expect([...righe].sort()).toEqual(["favillo", "favillo-control-1", "fiammardo"]);
    expect([...nomi.keys()]).toEqual(["fiammardo"]);
  });

  it("da copiare solo le righe che mancano, a gruppi per creatura: chi ha già scritto un nome non la rivede", () => {
    // Un file di prima delle vie: le 41 carte di allora, con qualche nome, più le evolute di prima.
    const testo = ["favillo = Brucio", "fiammardo = Fiammardo", "fiammagno =", "tizzone =", "taccuino = Quaderno"].join("\n");
    const { righe } = leggiNomi(testo, [...ID_CARTE, ...ID_FORME]);
    const mancanti = righeMancanti(gruppi, righe);
    const primo = mancanti[0];
    expect(primo.titolo).toContain("favillo");
    // favillo e le due evolute di prima hanno la riga: restano le altre 4 forme.
    expect(primo.ids).toEqual(formeDellaLinea("favillo").filter((id) => id !== "fiammardo" && id !== "fiammagno"));
    // tizzone ha la sua riga e, bestia, nessuna forma evoluta (brief del gameplay nuovo, §4.2): del
    // suo gruppo resta solo la riga della risvegliata (fase 4), sotto il titolo della bestia. Il
    // prossimo è cenerino, intero.
    expect(formeDellaLinea("tizzone")).toEqual([]);
    expect(mancanti[1].titolo).toBe("tizzone (Brace) e la sua forma risvegliata");
    expect(mancanti[1].ids).toEqual(["tizzone-risveglio"]);
    expect(mancanti[2].ids).toEqual(["cenerino", ...formeDellaLinea("cenerino")]);
    for (const id of ["favillo", "fiammardo", "fiammagno", "tizzone", "taccuino"]) {
      expect(mancanti.some((g) => g.ids.includes(id)), id).toBe(false);
    }
    // Con tutte le righe non manca niente, e i gruppi vuoti spariscono.
    expect(righeMancanti(gruppi, new Set([...ID_CARTE, ...ID_FORME, ...ID_RISVEGLIATE]))).toEqual([]);
    expect(righeMancanti(gruppi, new Set([...ID_CARTE, ...ID_FORME])).flatMap((g) => g.ids)).toEqual(ID_RISVEGLIATE);
  });

  it("il file nuovo ha una riga per carta e per forma, a gruppi per creatura, e non lascia niente da copiare", () => {
    const testo = modelloNomi(gruppi);
    for (const id of [...ID_CARTE, ...ID_FORME, ...ID_RISVEGLIATE]) expect(testo, id).toContain(`\n${id} =\n`);
    expect(testo.indexOf("\nfavillo =\n")).toBeLessThan(testo.indexOf("\nfavillo-control-1 =\n"));
    expect(testo.indexOf("\nfavillo-utility-2 =\n")).toBeLessThan(testo.indexOf("\ntizzone =\n"));
    expect(testo.indexOf("\ntizzone =\n")).toBeLessThan(testo.indexOf("\ntizzone-risveglio =\n"));
    expect(testo.indexOf("\ntizzone-risveglio =\n")).toBeLessThan(testo.indexOf("\ncenerino =\n"));
    const letti = leggiNomi(testo, [...ID_CARTE, ...ID_FORME, ...ID_RISVEGLIATE]);
    expect(letti.problemi).toEqual([]);
    expect(letti.nomi.size).toBe(0);
    expect(righeMancanti(gruppi, letti.righe)).toEqual([]);
  });

  it("il LEGGIMI conta carte e forme a parte, ed elenca da copiare solo le righe che mancano", () => {
    const tutti = [...ID_CARTE, ...ID_FORME, ...ID_RISVEGLIATE];
    const { nomi, righe, problemi } = leggiNomi(
      ["favillo = Brucio", "fiammardo = Fiammardo", "ciottolo-aggro-2 =", "grevo-risveglio = Grevissimo"].join("\n"),
      tutti,
    );
    const testo = leggimi(analizza([]), { scritti: nomi, problemi, righe });
    expect(testo).toContain(
      `Nomi scritti: **1** su ${ID_CARTE.length} carte, **1** su ${ID_FORME.length} forme evolute e **1** su ${ID_RISVEGLIATE.length} forme risvegliate.`,
    );
    const blocco = /### Le righe da aggiungere: (\d+)[\s\S]*?```text\n([\s\S]*?)```/.exec(testo)!;
    expect(Number(blocco[1])).toBe(tutti.length - 4);
    const daCopiare = blocco[2].split("\n").filter((r) => r && !r.startsWith("#"));
    expect(daCopiare).toHaveLength(tutti.length - 4);
    for (const r of daCopiare) expect(r).toMatch(/^[a-z0-9-]+ =$/);
    for (const id of ["favillo", "fiammardo", "ciottolo-aggro-2", "grevo-risveglio"]) expect(daCopiare, id).not.toContain(`${id} =`);
    expect(daCopiare).toContain("favillo-control-1 =");
    // Le righe delle risvegliate sono da aggiungere, ognuna subito sotto la sua bestia.
    for (const r of ID_RISVEGLIATE.filter((id) => id !== "grevo-risveglio")) {
      expect(daCopiare.indexOf(`${r} =`), r).toBe(daCopiare.indexOf(`${RISVEGLIATE[r].linea} =`) + 1);
    }
    expect(blocco[2]).toContain("# ── tizzone (Brace) e la sua forma risvegliata ──\ntizzone =\ntizzone-risveglio =\n");
    // Il blocco si incolla così com'è: letto da solo, è un nomi.txt buono.
    expect(leggiNomi(blocco[2], tutti).problemi).toEqual([]);
    // Il nome di una forma si vede anche nella tabella delle voci.
    // fiammardo è la Aggro 1 di favillo: il suo file prende il nome della base e la coda a schema.
    // grevo un nome non ce l'ha, quindi la sua risvegliata resta all'id.
    expect(testo).toContain("| `carte/Brucio-aggro-1.png` | **Fiammardo** · fiammardo — Aggro 1, da favillo |");
    expect(testo).toContain("| `carte/grevo-risveglio.png` | **Grevissimo** · ");
    // Con tutte le righe, niente da copiare.
    const pieno = leggimi(analizza([]), { scritti: new Map(), problemi: [], righe: new Set(tutti) });
    expect(pieno).toContain("### Le righe da aggiungere: 0");
    expect(pieno).not.toContain("```text");
  });
});

describe("le forme che hanno tenuto il nome di prima, scritte a schema", () => {
  const tutti = [...ID_CARTE, ...ID_FORME];
  // Le 8 che con i ruoli non ci sono più (brief del gameplay nuovo, §4.5).
  const SPARITE = ["tizzonante", "muschione", "selvarbo", "grevone", "nembone", "marosone", "scogliera", "foscuro"];

  it("l'id vero di un id a schema, anche cromatico; null per tutto il resto", () => {
    // Le chiavi restano 21: servono ai salvataggi di prima, anche per le forme sparite.
    expect(Object.keys(ID_DI_PRIMA)).toHaveLength(21);
    expect(idDiPrima("ciottolo-aggro-1")).toBe("macigno");
    expect(idDiPrima("basaltino-utility-1-cromatico")).toBe("basaltone-cromatico");
    expect(idDiPrima("ciottolo-aggro-2")).toBeNull();
    expect(idDiPrima("macigno")).toBeNull();
    expect(idDiPrima("constructor")).toBeNull();
    // Gli id veri sono forme, tranne le 8 sparite; quelli a schema mai: nessuno dei due nomi può
    // confondersi con l'altro.
    for (const [schema, vero] of Object.entries(ID_DI_PRIMA)) {
      if (SPARITE.includes(vero)) expect(ID_FORME, vero).not.toContain(vero);
      else expect(ID_FORME, vero).toContain(vero);
      expect(ID_FORME, schema).not.toContain(schema);
    }
    expect(Object.values(ID_DI_PRIMA).filter((id) => ID_FORME.includes(id))).toHaveLength(13);
  });

  it("un disegno col nome a schema: si dice il nome giusto, non il più vicino, e il file non si usa", () => {
    const esito = analizza([
      "carte/ciottolo-aggro-1.png",
      "carte/favillo-aggro-1.png",
      "carte/ondina-aggro-1.svg",
      "carte/penombra-control-1.webp",
      "carte/basaltino-utility-1-cromatico.png",
      "carte/Cenerino-Utility-1.PNG",
    ]);
    expect(esito.usati.size).toBe(0);
    const per = Object.fromEntries(esito.problemi.map((p) => [p.percorso, p]));
    expect(per["carte/ciottolo-aggro-1.png"].prova).toBe("carte/macigno.png");
    expect(per["carte/ciottolo-aggro-1.png"].perche).toMatch(/ha tenuto il nome di prima: il file si chiama «macigno»/);
    expect(per["carte/favillo-aggro-1.png"].prova).toBe("carte/fiammardo.png");
    expect(per["carte/ondina-aggro-1.svg"].prova).toBe("carte/ondalta.svg");
    expect(per["carte/penombra-control-1.webp"].prova).toBe("carte/tenebrone.webp");
    expect(per["carte/basaltino-utility-1-cromatico.png"].prova).toBe("carte/basaltone-cromatico.png");
    expect(per["carte/Cenerino-Utility-1.PNG"].prova).toBe("carte/ceneraccio.png");
    expect(esito.problemi).toHaveLength(6);
    // Una forma a schema vera resta quella che è, e un refuso vicino a un id a schema va al più vicino.
    expect(analizza(["carte/ciottolo-aggro-2.png"]).usati.get("carte/ciottolo-aggro-2")).toBe("carte/ciottolo-aggro-2.png");
    expect(analizza(["carte/ciottolo-agro-2.png"]).problemi[0].prova).toBe("carte/ciottolo-aggro-2.png");
    // Fuori da carte/ non c'è nessuna forma.
    expect(analizza(["regioni/ciottolo-aggro-1.png"]).problemi[0].perche).not.toMatch(/nome di prima/);
    // Una delle 8 sparite: il nome di prima non è più una voce, quindi non lo si propone.
    for (const f of ["carte/tizzone-aggro-1.png", "carte/tizzonante.png"]) {
      const [problema] = analizza([f]).problemi;
      expect(problema.perche, f).not.toMatch(/nome di prima/);
      expect(problema.prova ?? "", f).not.toContain("tizzonante");
    }
  });

  it("in nomi.txt la riga a schema vale per l'id vero, nel controllo e nel gioco, con un avviso", () => {
    const controllo = leggiNomi("ciottolo-aggro-1 = Rocciaccio\ncenerino-utility-1 =\nciottolo-utility-2 = Ghiaia", tutti);
    expect([...controllo.nomi]).toEqual([
      ["macigno", "Rocciaccio"],
      ["ciottolo-utility-2", "Ghiaia"],
    ]);
    expect([...controllo.righe]).toEqual(["macigno", "ceneraccio", "ciottolo-utility-2"]);
    expect(controllo.problemi.map((p) => p.riga)).toEqual([1, 2]);
    expect(controllo.problemi[0].perche).toBe("«ciottolo-aggro-1» va bene, ma questa forma ha tenuto il nome di prima: l'id vero è «macigno», e il nome vale per lei");
    expect(controllo.problemi[1].perche).toMatch(/l'id vero è «ceneraccio»/);
    // Il gioco legge senza l'elenco degli id: il nome arriva lo stesso alla forma giusta.
    const gioco = leggiNomi("ciottolo-aggro-1 = Rocciaccio");
    expect(gioco.nomi.get("macigno")).toBe("Rocciaccio");
    expect(gioco.nomi.has("ciottolo-aggro-1")).toBe(false);
    // E il LEGGIMI non chiede più di aggiungere la riga di macigno.
    const testo = leggimi(analizza([]), { scritti: controllo.nomi, problemi: controllo.problemi, righe: controllo.righe });
    expect(testo).not.toContain("\nmacigno =\n");
    expect(testo).toContain("- riga 1: «ciottolo-aggro-1» va bene");
    // La spiegazione conta le forme che restano e non porta ad esempio una sparita. Le sparite le
    // nomina solo la sezione che dice cosa non disegnare più (fase 4), non quella dei nomi.
    expect(testo).toContain("Le 13 forme che hanno tenuto il nome di prima");
    expect(testo).toContain("Se scrivi `ciottolo-aggro-1 =`, la riga vale lo stesso per `macigno`");
    const sezioneNomi = testo.slice(testo.indexOf("## I nomi"), testo.indexOf("## La cromatica"));
    expect(sezioneNomi.length).toBeGreaterThan(0);
    for (const id of SPARITE) expect(sezioneNomi, id).not.toContain(`\`${id}\``);
  });

  it("senza gli id della Spedizione, la riga a schema di una forma sparita non si converte: è un id che non c'è, scritto com'è", () => {
    const { nomi, righe, problemi } = leggiNomi("tizzone-aggro-1 = Rocciaccio", tutti);
    expect(nomi.size).toBe(0);
    expect(righe.size).toBe(0);
    expect(problemi).toHaveLength(1);
    expect(problemi[0].perche).toMatch(/^«tizzone-aggro-1» non è né una carta né una forma/);
  });

  it("un id della Spedizione in nomi.txt non è un errore e non riceve suggerimenti: il LEGGIMI dice di lasciarlo", () => {
    // Le sparite sono esattamente le creature della Spedizione che non sono più carte.
    expect(ID_CREATURE.filter((id) => !tutti.includes(id)).sort()).toEqual([...SPARITE].sort());
    const testo = SPARITE.map((id, k) => `${id} = Nome${String.fromCharCode(65 + k)}`).join("\n");
    const letti = leggiNomi(testo, tutti, ID_CREATURE);
    expect(letti.problemi).toEqual([]);
    expect([...letti.righe]).toEqual(SPARITE);
    expect(letti.nomi.get("grevone")).toBe("NomeD");
    // La riga a schema arriva all'id vero, come nel gioco, e anche lei senza avvisi.
    const schema = leggiNomi("tizzone-aggro-1 = Rocciaccio", tutti, ID_CREATURE);
    expect(schema.problemi).toEqual([]);
    expect(schema.nomi.get("tizzonante")).toBe("Rocciaccio");
    // Un id sbagliato resta sbagliato, e il suggerimento non propone mai una creatura solo della Spedizione.
    const sbagliato = leggiNomi("grevonee = Boh", tutti, ID_CREATURE);
    expect(sbagliato.problemi).toHaveLength(1);
    for (const id of SPARITE) expect(sbagliato.problemi[0].perche, id).not.toContain(`«${id}»`);
    const leggi = leggimi(analizza([]), { scritti: letti.nomi, problemi: letti.problemi, righe: letti.righe });
    expect(leggi).toContain("Queste righe vanno bene così, anche se non sono più carte dell'avventura");
    for (const id of SPARITE) expect(leggi, id).toContain(`\`${id}\``);
    expect(leggi).not.toContain("Da sistemare in `nomi.txt`");
    expect(leggi).not.toContain("forse");
    // Le loro righe non sono da aggiungere né contano fra le carte o le forme scritte.
    expect(leggi).toContain(
      `Nomi scritti: **0** su ${ID_CARTE.length} carte, **0** su ${ID_FORME.length} forme evolute e **0** su ${ID_RISVEGLIATE.length} forme risvegliate.`,
    );
  });

  it("se ci sono tutte e due le righe vince quella con l'id vero, prima o dopo che stia", () => {
    const dopo = leggiNomi("macigno = Rocciaccio\nciottolo-aggro-1 = Sassone", tutti);
    expect(dopo.nomi.get("macigno")).toBe("Rocciaccio");
    expect(dopo.problemi.map((p) => `${p.riga}: ${p.perche}`)).toContain("2: «macigno» ha già il nome «Rocciaccio» alla riga 1: vale quello, perché è scritto con l'id vero");
    const prima = leggiNomi("ciottolo-aggro-1 = Sassone\nmacigno = Rocciaccio", tutti);
    expect(prima.nomi.get("macigno")).toBe("Rocciaccio");
    expect(prima.problemi.map((p) => `${p.riga}: ${p.perche}`)).toContain(
      "2: alla riga 1 la stessa forma, scritta a schema, si chiama «Sassone»: vale questa, perché è scritta con l'id vero",
    );
    // Lo stesso nome nelle due righe: nessun conflitto da segnalare, solo l'avviso della riga a schema.
    const uguali = leggiNomi("macigno = Rocciaccio\nciottolo-aggro-1 = Rocciaccio", tutti);
    expect(uguali.nomi.get("macigno")).toBe("Rocciaccio");
    expect(uguali.problemi).toHaveLength(1);
    // Due righe a schema: come due righe uguali, vale l'ultima.
    const doppie = leggiNomi("ciottolo-aggro-1 = Sassone\nciottolo-aggro-1 = Rocciaccio", tutti);
    expect(doppie.nomi.get("macigno")).toBe("Rocciaccio");
    expect(doppie.problemi.at(-1)?.perche).toBe("«ciottolo-aggro-1» compare anche alla riga 1: vale questa");
  });

  it("un id che non esiste non è «né una carta né una forma»", () => {
    const { problemi } = leggiNomi("ciottolo-aggro-9 = Boh", tutti);
    expect(problemi[0].perche).toMatch(/^«ciottolo-aggro-9» non è né una carta né una forma: forse «ciottolo-aggro-2»\?/);
  });
});
