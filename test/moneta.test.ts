import { describe, expect, it } from "vitest";
import { VALUTA, conchiglie, testoPremio } from "../src/avventura/economia.ts";
import { htmlConchiglie } from "../src/schermi/premi-vista.ts";

/** I pixel di un tracciato fatto di strisce «M x y h n v1 h-n z», come li scrive `premi-vista.ts`. */
function pixel(d: string): [number, number][] {
  const fuori: [number, number][] = [];
  for (const m of d.matchAll(/M(\d+) (\d+)h(\d+)v1h-(\d+)z/g)) {
    const [x, y, n, n2] = m.slice(1).map(Number);
    expect(n2).toBe(n);
    for (let i = 0; i < n; i++) fuori.push([x + i, y]);
  }
  expect(d.replace(/M\d+ \d+h\d+v1h-\d+z/g, "")).toBe("");
  return fuori;
}

describe("la valuta: Monetina, Monetine", () => {
  it("il nome al singolare e al plurale", () => {
    expect(VALUTA).toEqual({ una: "Monetina", tante: "Monetine" });
    expect(conchiglie(1)).toBe("1 Monetina");
    expect(conchiglie(120)).toBe("120 Monetine");
    expect(testoPremio({ conchiglie: 70, buste: ["sorgente"] })).toBe("70 Monetine e una Busta Sorgente");
  });

  it("il saldo disegnato dice il nome giusto a chi legge con la sintesi vocale e nel title", () => {
    const una = htmlConchiglie(1);
    expect(una).toContain('title="1 Monetina"');
    expect(una).toContain('<span class="solo-lettore"> Monetina</span>');
    expect(htmlConchiglie(120)).toContain('title="120 Monetine"');
    // Il testo che si legge, tolti i tag (la classe CSS `conchiglie` resta: è un nome interno).
    expect(htmlConchiglie(120).replace(/<[^>]*>/g, "")).toBe("120 Monetine");
  });

  it("l'icona è una moneta in pixel art: 16×16, bordi netti, nessun pixel dipinto due volte", () => {
    const svg = htmlConchiglie(5);
    expect(svg).toContain('class="moneta-icona"');
    expect(svg).toContain('viewBox="0 0 16 16"');
    expect(svg).toContain('shape-rendering="crispEdges"');
    const tracciati = [...svg.matchAll(/<path fill="(#[0-9a-f]{6})" d="([^"]*)"\/>/g)];
    expect(tracciati.length).toBeGreaterThanOrEqual(5);
    const visti = new Set<string>();
    for (const [, , d] of tracciati) {
      for (const [x, y] of pixel(d)) {
        expect(x).toBeGreaterThanOrEqual(0);
        expect(x).toBeLessThan(16);
        expect(y).toBeGreaterThanOrEqual(0);
        expect(y).toBeLessThan(16);
        const k = `${x},${y}`;
        expect(visti.has(k)).toBe(false);
        visti.add(k);
      }
    }
    // Una moneta tonda riempie più di metà del quadrato, e il centro è pieno.
    expect(visti.size).toBeGreaterThan(128);
    expect(visti.has("7,7") && visti.has("8,8")).toBe(true);
  });
});
