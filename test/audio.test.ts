import { describe, expect, it } from "vitest";
import { BRANI } from "../src/audio/brani.ts";
import { MUSICHE } from "../src/audio/elenco.ts";
import { battute, frequenza, leggiRiga } from "../src/audio/note.ts";

describe("musiche di ripiego", () => {
  it("le note diventano frequenze", () => {
    expect(frequenza("A4")).toBe(440);
    expect(frequenza("A5")).toBe(880);
    expect(frequenza("C4")).toBeCloseTo(261.63, 1);
    expect(frequenza("F#4")).toBeCloseTo(frequenza("Gb4"), 6);
    expect(() => frequenza("H4")).toThrow();
  });

  it("«-» tiene la nota, «.» è silenzio", () => {
    const { eventi, lunghezza } = leggiRiga("C5 - - . E5 | . - G5");
    expect(lunghezza).toBe(8);
    expect(eventi).toEqual([
      { inizio: 0, durata: 3, nota: "C5" },
      { inizio: 4, durata: 1, nota: "E5" },
      { inizio: 7, durata: 1, nota: "G5" },
    ]);
  });

  it("ogni musica ha il suo brano, battute da 8 e voci che vanno insieme", () => {
    expect(Object.keys(BRANI).sort()).toEqual(Object.keys(MUSICHE).sort());
    for (const [id, b] of Object.entries(BRANI)) {
      const voci = [b.melodia, b.basso, ...(b.controcanto ? [b.controcanto] : [])];
      const lunghezze = voci.map((v) => {
        for (const [i, battuta] of battute(v).entries()) expect(battuta.length, `${id}, battuta ${i + 1}`).toBe(8);
        return leggiRiga(v).lunghezza;
      });
      expect(new Set(lunghezze).size, id).toBe(1);
      if (b.ritmo) expect(b.ritmo.split(/\s+/).every((c) => ["k", "s", "h", "."].includes(c)), id).toBe(true);
    }
  });
});
