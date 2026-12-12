import { beforeEach, describe, expect, it, vi } from "vitest";

/*
 * Le regole accanto alla carta col disegno (`htmlRegole`) e l'anteprima sotto il mouse
 * (`anteprima.ts`). Come in `carte-immagine.test.ts`, `urlAsset` risponde con le immagini di
 * `finte`: se una carta ha il disegno lo decide il test, non la cartella `asset/` di chi lo lancia.
 * Nei test non c'è un DOM: l'anteprima riceve elementi finti con solo quello che legge.
 */
const finte = vi.hoisted(() => new Map<string, string>());
vi.mock("../src/asset/risorse.ts", async (originale) => ({
  ...(await originale<typeof import("../src/asset/risorse.ts")>()),
  urlAsset: (id: string) => finte.get(id) ?? null,
}));
vi.mock("../src/schermi/stato.ts", async (originale) => ({
  ...(await originale<typeof import("../src/schermi/stato.ts")>()),
  haPartita: () => false,
}));

import { ID_AIUTI, carta, cartaCreatura, nomeAbilita, testoAbilita } from "../src/carte/carte.ts";
import type { CartaAiuto } from "../src/carte/modello.ts";
import { ID_RISVEGLIATE, VIE_IN_ORDINE, evoluzioniDi, forma } from "../src/carte/forme.ts";
import { potenziabile, testoPotenziamento } from "../src/scalata/modifiche.ts";
import { LEGGIBILE_DA_SOLA, htmlAnteprima, htmlForme, posizioneAnteprima } from "../src/schermi/anteprima.ts";
import { cartaDisegnata, coloreCarta, htmlCarta, htmlRegole } from "../src/schermi/carta-vista.ts";

beforeEach(() => finte.clear());

/** Il testo come lo scrive `esc` nell'HTML. */
const protetto = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

/** La lista degli attacchi dentro un pezzo di HTML. */
const attacchi = (html: string) => html.match(/<ul class="carta-attacchi">([\s\S]*?)<\/ul>/)?.[1];

/** Una creatura base il cui attacco fa qualcosa oltre ai danni: il testo dell'effetto deve vedersi. */
const CON_EFFETTO = ["felcina", "favillo", "ondina", "tizzone", "medusella"].find((id) => cartaCreatura(id).attacco.effetto)!;
const AIUTO = ID_AIUTI[0];
const POTENZIABILE = ID_AIUTI.find(potenziabile)!;

describe("le regole accanto alla carta col disegno (htmlRegole)", () => {
  it("una creatura: costo, nome, PV, tipo, l'attacco con l'effetto, debolezza e ritirata, nel colore del suo tipo", () => {
    expect(CON_EFFETTO).toBeDefined();
    const c = cartaCreatura(CON_EFFETTO);
    const html = htmlRegole(CON_EFFETTO);
    expect(html).toContain(`aria-label="Cosa fa ${c.nome}"`);
    expect(html).toContain(`style="--tipo:${coloreCarta(CON_EFFETTO)}"`);
    expect(html).toContain('class="regole-testa"');
    expect(html).toContain("regole-costo");
    expect(html).toContain(`<small>PV</small>${c.pv}</span>`);
    expect(html).toContain(protetto(c.attacco.nome));
    expect(html).toContain('class="attacco-testo"');
    expect(html).toMatch(/<small>debolezza<\/small>[\s\S]*<small>ritirata<\/small>/);
  });

  it("gli attacchi sono gli stessi della carta provvisoria: una regola scritta una volta sola", () => {
    for (const id of [CON_EFFETTO, "favillo", ID_RISVEGLIATE[0]]) {
      expect(attacchi(htmlRegole(id))).toBe(attacchi(htmlCarta(id, { aspetto: null })));
    }
  });

  it("una risvegliata: l'abilità sotto l'attacco, col segno del Risveglio al posto del costo", () => {
    const id = ID_RISVEGLIATE[0];
    const f = forma(id);
    expect(f.abilita).toBeDefined();
    const html = htmlRegole(id);
    expect(html).toContain("attacco--abilita");
    expect(html).toContain(protetto(nomeAbilita(f.abilita!)));
    expect(html).toContain(protetto(testoAbilita(f.abilita!)));
    expect(html).not.toContain("regole-costo");
    expect(html).toContain("Risveglio · da");
  });

  it("un aiuto: nome, rarità e quello che fa; niente attacchi né piede", () => {
    const c = carta(AIUTO) as CartaAiuto;
    const html = htmlRegole(AIUTO);
    expect(html).toContain(`<p class="carta-testo">${protetto(c.testo)}</p>`);
    expect(html).toContain(`rarita-${c.rarita}`);
    expect(html).toContain('<p class="regole-sotto">Aiuto</p>');
    expect(html).not.toMatch(/carta-attacchi|carta-piede/);
  });

  it("un aiuto potenziato nella Scalata dice il testo del potenziamento", () => {
    const html = htmlRegole(POTENZIABILE, { segni: { stelle: 0, potenziata: true } });
    expect(html).toContain(protetto(testoPotenziamento(POTENZIABILE)));
    expect(html).toContain("Aiuto · potenziato");
    expect(html).not.toContain(protetto((carta(POTENZIABILE) as CartaAiuto).testo) + "</p>");
  });

  it("senza testa né piede resta solo il cuore: il dettaglio in campo ha già i PV veri", () => {
    const html = htmlRegole(CON_EFFETTO, { testa: false, piede: false, classe: "du-dettaglio-attacco" });
    expect(html).not.toMatch(/regole-testa|regole-sotto|carta-piede|<small>PV<\/small>/);
    expect(html).toContain(protetto(cartaCreatura(CON_EFFETTO).attacco.nome));
    expect(html).toContain('class="regole du-dettaglio-attacco"');
  });

  it("la ritirata di adesso, se il duello la cambia", () => {
    expect(htmlRegole("favillo", { ritirata: 0 })).toContain('<span class="mana zero " title="0 mana">0</span>');
  });
});

describe("quando una carta ha il disegno (cartaDisegnata)", () => {
  it("solo se c'è il file: senza, la carta è la provvisoria, che le regole le ha scritte sopra", () => {
    expect(cartaDisegnata("favillo", null)).toBe(false);
    finte.set("carte/favillo", "u/favillo.png");
    expect(cartaDisegnata("favillo", null)).toBe(true);
  });

  it("una cromatica col suo file conta anche se manca quello normale", () => {
    finte.set("carte/favillo-cromatico", "u/favillo-c.png");
    expect(cartaDisegnata("favillo", null)).toBe(false);
    expect(cartaDisegnata("favillo", { carta: "favillo", cromatico: true })).toBe(true);
  });
});

describe("dove va l'anteprima (posizioneAnteprima)", () => {
  const carta = (left: number, top: number) => ({ left, top, right: left + 80, bottom: top + 112 });

  it("a destra della carta se ci sta, all'altezza della carta", () => {
    expect(posizioneAnteprima(carta(100, 300), 300, 400, 1280, 820)).toEqual({ x: 194, y: 156 });
  });

  it("a sinistra se a destra non ci sta", () => {
    expect(posizioneAnteprima(carta(1000, 300), 300, 400, 1280, 820)).toEqual({ x: 686, y: 156 });
  });

  it("sopra la carta, dentro la finestra, se non ci sta da nessuna parte", () => {
    expect(posizioneAnteprima(carta(100, 300), 300, 400, 400, 820).x).toBe(14);
  });

  it("mai fuori dalla finestra in alto o in basso", () => {
    expect(posizioneAnteprima(carta(100, 700), 300, 400, 1280, 820).y).toBe(406);
    expect(posizioneAnteprima(carta(100, -60), 300, 400, 1280, 820).y).toBe(14);
  });
});

/** Un elemento finto con solo quello che `htmlAnteprima` legge. */
function finto(o: { carta?: string; classi: string[]; larga?: number; lato?: "0" | "1"; potenziata?: boolean; inDuello?: boolean }) {
  const tolte: string[] = [];
  const copia = {
    classList: { remove: (...c: string[]) => tolte.push(...c) },
    style: { removeProperty: (v: string) => tolte.push(v) },
    outerHTML: '<div class="carta copia"></div>',
  };
  const el = {
    dataset: { carta: o.carta, potenziata: o.potenziata ? "1" : undefined },
    classList: { contains: (c: string) => o.classi.includes(c) },
    closest: (sel: string) => (sel === "[data-lato]" && o.lato ? { dataset: { lato: o.lato } } : sel === ".duello" && o.inDuello ? {} : null),
    getBoundingClientRect: () => ({ width: o.larga ?? 80 }),
    cloneNode: () => copia,
  };
  return { el: el as unknown as HTMLElement, tolte };
}

describe("l'anteprima sotto il mouse (htmlAnteprima)", () => {
  it("una provvisoria piccola si rifà intera, senza regole: le ha scritte sopra", () => {
    const html = htmlAnteprima(finto({ carta: "favillo", classi: ["carta", "carta--provvisoria", "carta--piccola"] }).el)!;
    expect(html).toMatch(/^<div class="anteprima-carta[ "]/);
    // La carta grande, senza la striscia delle forme accanto (quelle sì sono piccole).
    const grande = html.split('<div class="anteprima-lato">')[0];
    expect(grande).toContain("carta--provvisoria");
    expect(grande).not.toContain("carta--piccola");
    expect(html).not.toContain("anteprima-regole");
  });

  it("fuori dal duello una base ha accanto le sue forme, piccole: prima le fasi 1, poi le 2, e dentro Aggro, Control, Utility", () => {
    const html = htmlAnteprima(finto({ carta: "favillo", classi: ["carta", "carta--provvisoria", "carta--piccola"] }).el)!;
    expect(html).toContain("anteprima-carta--regole");
    expect(html).toContain("Le sue forme");
    const griglia = html.slice(html.indexOf("anteprima-forme-griglia"));
    const trovate = [...griglia.matchAll(/data-carta="([^"]+)"/g)].map((m) => m[1]);
    expect([...trovate].sort()).toEqual([...evoluzioniDi("favillo")].sort());
    const chiave = (id: string) => forma(id).fase * 10 + VIE_IN_ORDINE.indexOf(forma(id).via!);
    expect(trovate.map(chiave)).toEqual(trovate.map(chiave).sort((a, b) => a - b));
    expect(griglia.match(/carta--piccola/g)?.length).toBe(trovate.length);
  });

  it("nel duello niente forme (si evolve dal foglio «Evolvi»), e una carta che non è una base non ne ha", () => {
    const html = htmlAnteprima(finto({ carta: "favillo", classi: ["carta", "carta--provvisoria", "carta--piccola"], inDuello: true }).el)!;
    expect(html).toMatch(/^<div class="anteprima-carta"/);
    expect(html).not.toContain("anteprima-forme");
    expect(htmlForme(AIUTO, undefined)).toBe("");
    expect(htmlForme(evoluzioniDi("favillo")[0], undefined)).toBe("");
  });

  it("una base col Risveglio ha la sua risvegliata sola, col titolo che lo dice", () => {
    const bestia = ID_RISVEGLIATE.map((r) => forma(r).linea).find((b) => evoluzioniDi(b).length === 1)!;
    const html = htmlForme(bestia, undefined);
    expect(html).toContain("Il suo Risveglio");
    expect(html).toContain("anteprima-forme--una");
    expect(html).toContain(`data-carta="${evoluzioniDi(bestia)[0]}"`);
  });

  it("una provvisoria già grande si legge da sé: niente anteprima", () => {
    expect(htmlAnteprima(finto({ carta: "favillo", classi: ["carta", "carta--provvisoria"], larga: LEGGIBILE_DA_SOLA }).el)).toBeNull();
  });

  it("una carta col disegno si copia com'è (senza inclinazione) e ha accanto le regole", () => {
    const { el, tolte } = finto({ carta: "favillo", classi: ["carta", "carta--immagine", "inclinata", "carta--piccola"] });
    const html = htmlAnteprima(el)!;
    expect(html).toContain('<div class="carta copia"></div>');
    expect(tolte).toEqual(expect.arrayContaining(["inclinata", "carta--piccola", "--rx", "--ry", "--luce"]));
    expect(html).toContain("anteprima-carta--regole");
    expect(html).toContain("riquadro anteprima-regole");
    expect(html).toContain(protetto(cartaCreatura("favillo").attacco.nome));
  });

  it("un aiuto potenziato della Scalata dice il potenziamento anche nell'anteprima", () => {
    const html = htmlAnteprima(finto({ carta: POTENZIABILE, classi: ["carta", "carta--immagine"], potenziata: true }).el)!;
    expect(html).toContain(protetto(testoPotenziamento(POTENZIABILE)));
  });

  it("una creatura in campo dell'avversario si rifà con l'aspetto normale, e col disegno ha le regole", () => {
    const campo = () => htmlAnteprima(finto({ carta: "favillo", classi: ["cr"], lato: "1" }).el)!;
    expect(campo()).toContain(htmlCarta("favillo", { aspetto: null }));
    expect(campo()).not.toContain("anteprima-regole");
    finte.set("carte/favillo", "u/favillo.png");
    expect(campo()).toContain(htmlCarta("favillo", { aspetto: null }));
    expect(campo()).toContain("anteprima-regole");
  });

  it("senza una carta, niente", () => {
    expect(htmlAnteprima(finto({ classi: ["carta"] }).el)).toBeNull();
  });
});
