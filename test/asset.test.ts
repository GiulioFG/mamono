import { describe, expect, it } from "vitest";
import { CARTELLE, catalogo, idDaPercorso, piuVicino } from "../src/asset/catalogo.ts";
import { analizza, leggimi, riepilogo } from "../src/asset/controllo.ts";
import { ID_AIUTI, ID_CARTE, ID_CREATURE_CARTE, carta } from "../src/carte/carte.ts";
import { PERSONAGGI } from "../src/avventura/personaggi.ts";
import { REGIONI } from "../src/avventura/regioni.ts";
import { MUSICHE, SUONI } from "../src/audio/elenco.ts";
import { NOME_LUNGO, leggiNomi, modelloNomi } from "../src/asset/nomi.ts";
import { CREATURE } from "../src/dati/creature.ts";
import { FORME, ID_FORME } from "../src/carte/forme.ts";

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
    // Le carte, le cromatiche delle creature, e ogni forma evoluta con la sua cromatica.
    expect(voci.filter((a) => a.cartella === "carte")).toHaveLength(ID_CARTE.length + ID_CREATURE_CARTE.length + 2 * ID_FORME.length);
    // Nessun id di carta finisce in «-cromatico»: l'Officina e lo script lo tolgono per sapere di che carta è.
    for (const id of ID_CARTE) expect(id.endsWith("-cromatico"), id).toBe(false);
  });

  it("ogni forma evoluta ha la sua immagine e la sua cromatica, dopo la sua base", () => {
    expect(ID_FORME).toHaveLength(108);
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
    expect(esito.usati.get("carte/favillo")).toBe("carte/favillo.png");
    expect(esito.usati.get("carte/favillo-cromatico")).toBe("carte/favillo-cromatico.png");
    expect(esito.usati.get("musica/duello")).toBe("musica/duello.ogg");
    expect(esito.usati.size).toBe(3);
    expect(esito.doppioni).toEqual([{ id: "carte/favillo", usato: "carte/favillo.png", ignorati: ["carte/favillo.webp"] }]);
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
    expect(testo).not.toContain("Da sistemare");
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
    expect(testo).toContain("| `carte/favillo.png` | **Brucio** · favillo — ");
    expect(testo).toContain("| `carte/favillo-cromatico.png` | **Brucio** · ");
    expect(testo).toContain("- riga 3: prova.");
    expect(testo).toContain(`Nomi scritti: **1** su ${ID_CARTE.length}`);
  });
});
