import { describe, expect, it } from "vitest";
import { ICONE_MENU, LATO_ICONA, TAVOLOZZA_ICONE, disegnoIcona } from "../src/grafica/icone-menu.ts";
import { ALTEZZA_BOSS, ALTEZZA_ISOLA, ALTEZZA_PARTENZA, COLONNE_TAPPE, LARGHEZZA_ISOLA, TERRE, disegnaIsolaScalata, terraDi, type PennelloIsola } from "../src/grafica/isola-scalata.ts";

/** Un contesto finto: tiene una griglia di colori e segna ogni rettangolo che gli arriva. */
function tela(larga: number, alta: number): { c: PennelloIsola; punti: string[][]; fuori: number } {
  const punti = Array.from({ length: alta }, () => Array<string>(larga).fill(""));
  const stato = { fuori: 0 };
  const c: PennelloIsola = {
    fillStyle: "",
    fillRect(x, y, w, h) {
      if (!Number.isInteger(x) || !Number.isInteger(y) || !Number.isInteger(w) || !Number.isInteger(h)) stato.fuori++;
      for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (punti[j]?.[i] !== undefined) punti[j][i] = String(this.fillStyle);
    },
  };
  return {
    c,
    punti,
    get fuori() {
      return stato.fuori;
    },
  };
}

function disegnata(isola: number, larga = LARGHEZZA_ISOLA, alta = ALTEZZA_ISOLA) {
  const t = tela(larga, alta);
  disegnaIsolaScalata(t.c, isola, larga, alta);
  return t;
}

describe("l'isola della Scalata, a pixel", () => {
  it("copre tutta la tela, senza buchi", () => {
    for (const [larga, alta] of [
      [LARGHEZZA_ISOLA, ALTEZZA_ISOLA],
      [90, 140],
      [84, 105],
    ]) {
      const { punti } = disegnata(0, larga, alta);
      expect(punti.flat().filter((p) => p === "")).toHaveLength(0);
    }
  });

  it("disegna solo su punti interi: mezzo punto sarebbe un quadretto sfumato", () => {
    for (const isola of [0, 1, 2]) {
      expect(disegnata(isola).fuori).toBe(0);
      expect(disegnata(isola, 91, 141).fuori).toBe(0);
    }
  });

  it("è sempre lo stesso disegno: niente dado", () => {
    expect(disegnata(1).punti).toEqual(disegnata(1).punti);
  });

  it("ha tre terre diverse, una per isola, e oltre la terza ricomincia", () => {
    expect(TERRE.map((t) => t.nome)).toEqual(["prato", "autunno", "neve"]);
    expect(terraDi(3)).toBe(TERRE[0]);
    expect(terraDi(-1)).toBe(TERRE[2]);
    const centro = (isola: number) => {
      const { punti } = disegnata(isola);
      // Fra due colonne di tappe e a metà altezza: suolo, alberi o sassi, mai mare.
      return new Set(punti.slice(60, 80).flatMap((r) => r.slice(52, 68)));
    };
    for (const isola of [0, 1, 2]) {
      const t = terraDi(isola);
      const colori = centro(isola);
      expect([...colori].some((c) => t.suolo.includes(c))).toBe(true);
      expect([...colori].some((c) => t.mare.includes(c))).toBe(false);
    }
    expect(disegnata(0).punti).not.toEqual(disegnata(2).punti);
  });

  it("tiene la terra sotto ogni tappa: le tre colonne, lo scoglio del boss e il pontile", () => {
    for (const [larga, alta] of [
      [LARGHEZZA_ISOLA, ALTEZZA_ISOLA],
      [90, 140],
    ]) {
      for (const isola of [0, 1, 2]) {
        const t = terraDi(isola);
        const { punti } = disegnata(isola, larga, alta);
        const acqua = new Set<string>([...t.mare, t.bassofondo, t.schiuma]);
        // Le righe delle tappe vanno dal 28% al 76% dell'altezza (isola da 4 o da 5 righe).
        for (const cx of COLONNE_TAPPE) {
          for (const fy of [0.28, 0.44, 0.52, 0.6, 0.76]) {
            expect(acqua.has(punti[Math.round(alta * fy)][Math.round(larga * cx)]), `isola ${isola} ${larga}×${alta} colonna ${cx} riga ${fy}`).toBe(false);
          }
        }
        expect(acqua.has(punti[Math.round(alta * ALTEZZA_BOSS)][Math.round(larga / 2)])).toBe(false);
        expect(acqua.has(punti[Math.round(alta * ALTEZZA_PARTENZA)][Math.round(larga / 2)])).toBe(false);
      }
    }
  });

  it("lascia il mare negli angoli: è un'isola, non un prato", () => {
    for (const isola of [0, 1, 2]) {
      const t = terraDi(isola);
      const { punti } = disegnata(isola);
      for (const [x, y] of [
        [1, 1],
        [LARGHEZZA_ISOLA - 2, 1],
        [1, ALTEZZA_ISOLA - 2],
        [LARGHEZZA_ISOLA - 2, ALTEZZA_ISOLA - 2],
      ]) {
        expect(t.mare).toContain(punti[y][x]);
      }
    }
  });
});

describe("le icone delle tappe", () => {
  it("ci sono tutte, 12×12 e con le lettere della tavolozza", () => {
    for (const nome of ["duello", "miniboss", "boss", "sorpresa", "partenza"] as const) {
      expect(ICONE_MENU).toContain(nome);
      const righe = disegnoIcona(nome);
      expect(righe).toHaveLength(LATO_ICONA);
      for (const riga of righe) {
        expect(riga).toHaveLength(LATO_ICONA);
        for (const lettera of riga) expect(lettera === "." || lettera in TAVOLOZZA_ICONE, `${nome}: «${lettera}»`).toBe(true);
      }
    }
  });
});
