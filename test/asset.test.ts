import { describe, expect, it } from "vitest";
import { CARTELLE, catalogo, idDaPercorso, piuVicino } from "../src/asset/catalogo.ts";
import { analizza, leggimi, riepilogo } from "../src/asset/controllo.ts";
import { ID_AIUTI, ID_CREATURE_CARTE } from "../src/carte/carte.ts";
import { PERSONAGGI } from "../src/avventura/personaggi.ts";
import { LUOGHI } from "../src/avventura/avversari.ts";
import { TILE } from "../src/grafica/tile-elenco.ts";
import { MUSICHE, SUONI } from "../src/audio/elenco.ts";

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

  it("tutto quello che il gioco disegna ha un posto dove essere sostituito", () => {
    for (const id of ID_CREATURE_CARTE) expect(ids.has(`creature/${id}`), id).toBe(true);
    for (const id of ID_AIUTI) expect(ids.has(`aiuti/${id}`), id).toBe(true);
    for (const p of PERSONAGGI) {
      expect(ids.has(`personaggi/${p.id}`), p.id).toBe(true);
      expect(ids.has(`ritratti/${p.id}`), p.id).toBe(true);
    }
    for (const t of TILE) expect(ids.has(`tile/${t.id}`), t.id).toBe(true);
    for (const l of LUOGHI) expect(ids.has(`mondo/${l.id}`), l.id).toBe(true);
    for (const s of Object.keys(SUONI)) expect(ids.has(`suoni/${s}`), s).toBe(true);
    for (const m of Object.keys(MUSICHE)) expect(ids.has(`musica/${m}`), m).toBe(true);
  });

  it("dal percorso all'id", () => {
    expect(idDaPercorso("creature/favillo.png")).toEqual({ id: "creature/favillo", estensione: "png" });
    expect(idDaPercorso("/asset/musica/duello.MP3")).toEqual({ id: "musica/duello", estensione: "mp3" });
    expect(idDaPercorso(String.raw`asset\tile\erba.png`)).toEqual({ id: "tile/erba", estensione: "png" });
    expect(idDaPercorso("favillo.png")).toBeNull();
    expect(idDaPercorso("creature/sotto/favillo.png")).toBeNull();
  });

  it("suggerisce il nome giusto solo se è vicino", () => {
    const tutti = [...ids];
    expect(piuVicino("creature/favilo", tutti)).toBe("creature/favillo");
    expect(piuVicino("creature/drago-gigante", tutti)).toBeNull();
  });
});

describe("controllo della cartella", () => {
  it("riconosce i file buoni e spiega perché gli altri non servono", () => {
    const esito = analizza([
      "LEGGIMI.md",
      "CREDITI.md",
      "creature/.gitkeep",
      "creature/favillo.png",
      "creature/favillo.webp",
      "creature/Tizzone.png",
      "creature/favilo.png",
      "creature/sotto/ondina.png",
      "creature/ondina.mp3",
      "musica/duello.ogg",
      "mostri/grevo.png",
      "ondina.png",
      "creature/ondina",
    ]);
    expect(esito.usati.get("creature/favillo")).toBe("creature/favillo.png");
    expect(esito.usati.get("musica/duello")).toBe("musica/duello.ogg");
    expect(esito.usati.size).toBe(2);
    expect(esito.doppioni).toEqual([{ id: "creature/favillo", usato: "creature/favillo.png", ignorati: ["creature/favillo.webp"] }]);
    const per = Object.fromEntries(esito.problemi.map((p) => [p.percorso, p]));
    expect(per["creature/Tizzone.png"].prova).toBe("creature/tizzone.png");
    expect(per["creature/favilo.png"].prova).toBe("creature/favillo.png");
    expect(per["creature/sotto/ondina.png"].perche).toMatch(/sottocartella/);
    expect(per["creature/ondina.mp3"].perche).toMatch(/\.png/);
    expect(per["ondina.png"].prova).toBe("creature/ondina.png");
    expect(per["creature/ondina"].perche).toMatch(/estensione/);
    expect(per["mostri/grevo.png"].perche).toMatch(/non esiste/);
    expect(esito.problemi).toHaveLength(7);
  });

  it("il LEGGIMI elenca ogni voce e il conto torna", () => {
    const esito = analizza(["creature/favillo.png", "tile/erba.png"]);
    const testo = leggimi(esito);
    for (const a of catalogo()) expect(testo, a.id).toContain(`${a.id}.`);
    expect(testo).toContain(`2 su ${catalogo().length}`);
    expect(riepilogo(esito).find((c) => c.cartella === "creature")?.tuoi).toBe(1);
    expect(testo).not.toContain("Da sistemare");
  });
});
