import { afterEach, describe, expect, it, vi } from "vitest";
/**
 * Il ritocco grafico della fase 4 (brief, sezione 7): animazioni del duello brevi e fatte solo di
 * spostamenti e dissolvenze, la carta che si inclina sotto il puntatore, le immagini del duello
 * pronte prima di servire.
 */
import { readFileSync } from "node:fs";
import { lasciaImmagini, precaricaImmagini, preparaForme } from "../src/asset/risorse.ts";
import { DURATE, annuncio, bagliore, cartaInMostra, coriandoli, durata, entra, gira, numero, pop, ricordaPosizioni, scintille, scossa, slancio, striscione, svanisci, vola } from "../src/schermi/duello-effetti.ts";
import { GRADI_TELEFONO, INCLINAZIONE_MASSIMA, RIPOSO_MS, assiDelloSchermo, avvicina, inclinazione, puntoDalTelefono } from "../src/schermi/inclina.ts";

const leggi = (percorso: string) => readFileSync(new URL(percorso, import.meta.url), "utf8");

describe("le animazioni del duello", () => {
  it("evocazione, attacco e KO durano fra 150 e 250 ms", () => {
    for (const k of ["evoca", "entra", "attacco", "colpo", "colpoForte", "ko", "pesca", "evolve", "luce"] as const) {
      expect(DURATE[k], k).toBeGreaterThanOrEqual(150);
      expect(DURATE[k], k).toBeLessThanOrEqual(250);
    }
  });

  it("con «riduci movimento» durano la metà", () => {
    expect(durata(DURATE.ko, true)).toBe(125);
    expect(durata(DURATE.ko, false)).toBe(DURATE.ko);
  });

  it("nel sorgente non c'è più nessun filter, che si ridisegna a ogni fotogramma", () => {
    expect(leggi("../src/schermi/duello-effetti.ts")).not.toMatch(/filter\s*:/);
  });

  it("i numeri scritti a mano sono spariti dal duello: le durate passano da DURATE", () => {
    const duello = leggi("../src/schermi/duello.ts");
    expect(duello).not.toMatch(/\b(360|380)\b, "du-volo-carta"/);
    expect(duello).toMatch(/DURATE\.evoca/);
  });
});

/**
 * Gli effetti provati davvero, su elementi finti che registrano cosa gli si chiede di animare: le
 * proprietà dei fotogrammi e la durata. Niente DOM nei test, quindi `document` e `matchMedia`
 * sono finti anche loro.
 */
describe("gli effetti del duello, uno per uno", () => {
  interface Chiamata {
    chi: string;
    proprieta: string[];
    durata: number;
  }
  let chiamate: Chiamata[] = [];
  const finto = (chi: string, rettangoli: Array<{ left: number; top: number; width: number; height: number }> = [{ left: 0, top: 0, width: 100, height: 140 }]) => {
    let k = 0;
    return {
      dataset: { k: chi },
      style: { removeProperty() {}, transformOrigin: "" },
      append() {},
      remove() {},
      getBoundingClientRect: () => rettangoli[Math.min(k++, rettangoli.length - 1)],
      animate(fotogrammi: Keyframe[], o: KeyframeAnimationOptions) {
        const proprieta = [...new Set(fotogrammi.flatMap((f) => Object.keys(f)))].filter((p) => !["offset", "easing", "composite"].includes(p));
        chiamate.push({ chi, proprieta: proprieta.sort(), durata: Number(o.duration) });
        return { finished: Promise.resolve(), cancel() {} };
      },
    };
  };
  const tutti = async (ridotto: boolean) => {
    chiamate = [];
    vi.stubGlobal("matchMedia", () => ({ matches: ridotto }));
    vi.stubGlobal("document", { createElement: () => finto("luce") });
    const el = finto("creatura") as unknown as HTMLElement;
    await slancio(el, -1);
    scossa(finto("colpita") as unknown as HTMLElement, true);
    await entra(finto("entra") as unknown as HTMLElement);
    bagliore(finto("strato") as unknown as HTMLElement, el);
    await svanisci(finto("ko") as unknown as HTMLElement);
    pop(finto("gemma") as unknown as HTMLElement);
    const spostata = finto("scambio", [
      { left: 0, top: 0, width: 100, height: 140 },
      { left: 200, top: 50, width: 100, height: 140 },
    ]) as unknown as HTMLElement;
    ricordaPosizioni([spostata], () => "x")([spostata]);
    await gira([finto("gira") as unknown as HTMLElement], () => {});
    vi.unstubAllGlobals();
    return Object.fromEntries(chiamate.map((c) => [c.chi, c]));
  };

  it("ognuno muove solo transform e opacity, con la durata di DURATE", async () => {
    const c = await tutti(false);
    for (const x of Object.values(c)) for (const p of x.proprieta) expect(["opacity", "transform"], `${x.chi}: ${p}`).toContain(p);
    expect(Object.fromEntries(Object.entries(c).map(([k, x]) => [k, x.durata]))).toEqual({
      creatura: DURATE.attacco,
      colpita: DURATE.colpoForte,
      entra: DURATE.entra,
      luce: DURATE.luce,
      ko: DURATE.ko,
      gemma: DURATE.pop,
      scambio: DURATE.scambio,
      gira: DURATE.gira / 2,
    });
  });

  it("le carte coperte si girano insieme: mezzo giro, il cambio quando sono di taglio, l'altro mezzo; con «riduci movimento» solo il cambio", async () => {
    for (const ridotto of [false, true]) {
      chiamate = [];
      vi.stubGlobal("matchMedia", () => ({ matches: ridotto }));
      await gira([finto("una"), finto("due")] as unknown as HTMLElement[], () => chiamate.push({ chi: "cambio", proprieta: [], durata: 0 }));
      vi.unstubAllGlobals();
      expect(chiamate.map((c) => c.chi)).toEqual(ridotto ? ["cambio"] : ["una", "due", "cambio", "una", "due"]);
      for (const c of chiamate.filter((x) => x.chi !== "cambio")) expect(c).toMatchObject({ proprieta: ["transform"], durata: DURATE.gira / 2 });
    }
  });

  it("con «riduci movimento» restano solo le dissolvenze, a metà durata; il movimento puro salta", async () => {
    const c = await tutti(true);
    expect(Object.keys(c).sort()).toEqual(["entra", "ko", "luce"]);
    expect(c.entra).toMatchObject({ proprieta: ["opacity"], durata: DURATE.entra / 2 });
    expect(c.ko).toMatchObject({ proprieta: ["opacity"], durata: DURATE.ko / 2 });
    expect(c.luce.durata).toBe(Math.round(DURATE.luce / 2));
  });

  // La scritta del Tramonto dura quanto serve a leggerla (la decide chi la chiama), non è un
  // effetto di DURATE: qui conta che si muova solo per transform e opacity, e che con «riduci
  // movimento» compaia e sparisca e basta.
  it("la scritta grande (il Tramonto): transform e opacity; con «riduci movimento» solo la dissolvenza", () => {
    for (const ridotto of [false, true]) {
      chiamate = [];
      vi.stubGlobal("matchMedia", () => ({ matches: ridotto }));
      const el = { ...finto("annuncio"), className: "", innerHTML: "", querySelector: () => ({ textContent: "" }) };
      vi.stubGlobal("document", { createElement: () => el });
      annuncio(finto("strato") as unknown as HTMLElement, "Tramonto", "Ogni attacco fa 40 danni in più", "du-annuncio--tramonto", 2600);
      vi.unstubAllGlobals();
      expect(chiamate).toEqual([{ chi: "annuncio", proprieta: ridotto ? ["opacity"] : ["opacity", "transform"], durata: 2600 }]);
    }
  });
});

/**
 * Il giro quasi finale (12/12/2026): le animazioni vanno a scatti, e intorno ai colpi ci sono dei
 * pezzi in più (il lampo, i frantumi, le scintille, i coriandoli). Qui gli elementi finti tengono
 * anche i fotogrammi interi e ciò che viene appeso allo strato.
 */
describe("il pixel art più ricco: tutto a scatti", () => {
  interface Mossa {
    chi: string;
    fotogrammi: Keyframe[];
    opzioni: KeyframeAnimationOptions;
  }
  interface Pezzo {
    chi: string;
    figli: Pezzo[];
    className: string;
    innerHTML: string;
    textContent: string;
    aggiunto: string;
    style: Record<string, unknown>;
    append(f: Pezzo): void;
    remove(): void;
    querySelector(): { textContent: string };
    insertAdjacentHTML(dove: string, html: string): void;
    getBoundingClientRect(): { left: number; top: number; width: number; height: number };
    animate(fotogrammi: Keyframe[], opzioni: KeyframeAnimationOptions): { finished: Promise<void>; cancel(): void };
  }
  let mosse: Mossa[] = [];
  const pezzo = (chi: string): Pezzo => {
    const figli: Pezzo[] = [];
    const el: Pezzo = {
      chi,
      figli,
      className: "",
      innerHTML: "",
      textContent: "",
      aggiunto: "",
      style: { removeProperty() {}, setProperty() {}, transformOrigin: "" },
      append(f: Pezzo) {
        figli.push(f);
      },
      remove() {},
      querySelector: () => ({ textContent: "" }),
      insertAdjacentHTML(_dove: string, html: string) {
        el.aggiunto += html;
      },
      getBoundingClientRect: () => ({ left: 10, top: 20, width: 100, height: 140 }),
      animate(fotogrammi: Keyframe[], opzioni: KeyframeAnimationOptions) {
        mosse.push({ chi: el.className.trim() || chi, fotogrammi, opzioni });
        return { finished: Promise.resolve(), cancel() {} };
      },
    };
    return el;
  };
  const come = <T>(x: unknown) => x as T;
  const scena = (ridotto: boolean) => {
    mosse = [];
    vi.stubGlobal("matchMedia", () => ({ matches: ridotto }));
    vi.stubGlobal("document", { createElement: () => pezzo("nuovo") });
    vi.stubGlobal("getComputedStyle", () => ({ getPropertyValue: () => " #d94a2b" }));
  };
  afterEach(() => vi.unstubAllGlobals());

  /** A scatti = `steps()` su tutta l'animazione, oppure ogni fotogramma (tranne l'ultimo) tiene la sua posa. */
  const aScatti = (m: Mossa): boolean => {
    if (String(m.opzioni.easing ?? "").startsWith("steps(")) return true;
    return m.fotogrammi.slice(0, -1).every((f) => f.easing === "step-end" || String(f.easing ?? "").startsWith("steps("));
  };

  // Dal 13/12/2026 le CARTE si muovono lisce (scelta di Giulio: «carte fluide, resto a pixel"):
  // la creatura che entra in campo e il suo anello. Tutto il resto del duello resta a scatti.
  const CARTE_FLUIDE = ["entrata", "du-anello"];
  it("fuori dalle carte nessun movimento scivola: ogni animazione salta da una posa all'altra", async () => {
    scena(false);
    const strato = come<HTMLElement>(pezzo("strato"));
    const el = come<HTMLElement>(pezzo("creatura"));
    const r = come<DOMRect>({ left: 0, top: 0, width: 80, height: 112 });
    await vola(strato, "", r, come<DOMRect>({ left: 300, top: 200, width: 60, height: 84 }), DURATE.pesca);
    numero(strato, el, "−20", "danno");
    await slancio(el, 1);
    scossa(el, false, strato);
    await entra(come<HTMLElement>(pezzo("entrata")));
    await gira([el], () => {});
    bagliore(strato, el);
    scintille(strato, el);
    await svanisci(el, strato);
    pop(el);
    striscione(strato, "Tocca a te");
    cartaInMostra(strato, "", 900);
    annuncio(strato, "Tramonto", "", "", 2600);
    const spostata = pezzo("scambio");
    let k = 0;
    spostata.getBoundingClientRect = () => ({ left: k++ ? 200 : 0, top: 20, width: 100, height: 140 });
    ricordaPosizioni([come<HTMLElement>(spostata)], () => "x")([come<HTMLElement>(spostata)]);
    expect(mosse.length).toBeGreaterThan(20);
    for (const m of mosse.filter((x) => !CARTE_FLUIDE.includes(x.chi))) expect(aScatti(m), `${m.chi}: ${JSON.stringify(m.fotogrammi[0])}`).toBe(true);
    // E la carta che entra è liscia davvero, con l'anello sotto.
    for (const chi of CARTE_FLUIDE) expect(mosse.some((m) => m.chi === chi && !aScatti(m)), chi).toBe(true);
  });

  it("il colpo accende un lampo sopra chi è colpito, grande quanto lui; senza strato trema e basta", () => {
    scena(false);
    const strato = pezzo("strato");
    scossa(come<HTMLElement>(pezzo("colpita")), true);
    expect(strato.figli).toHaveLength(0);
    scossa(come<HTMLElement>(pezzo("colpita")), true, come<HTMLElement>(strato));
    expect(strato.figli.map((f) => f.className)).toEqual(["du-lampo"]);
    expect(strato.figli[0].style).toMatchObject({ left: "10px", top: "20px", width: "100px", height: "140px" });
    expect(mosse.find((m) => m.chi === "du-lampo")!.fotogrammi.every((f) => Object.keys(f).every((p) => ["opacity", "offset", "easing"].includes(p)))).toBe(true);
  });

  it("il KO va in pezzi: una griglia di quadretti che copre la creatura, del colore del suo tipo", async () => {
    scena(false);
    const strato = pezzo("strato");
    await svanisci(come<HTMLElement>(pezzo("ko")), come<HTMLElement>(strato));
    // 100×140: cinque colonne e sette righe.
    expect(strato.figli).toHaveLength(35);
    expect(strato.figli.every((f) => f.className === "du-frantume")).toBe(true);
    expect(strato.figli[0].style).toMatchObject({ left: "10px", top: "20px", width: "20px", height: "20px", background: "#d94a2b" });
    for (const m of mosse.filter((x) => x.chi === "du-frantume")) {
      for (const f of m.fotogrammi) for (const p of Object.keys(f)) expect(["transform", "opacity", "offset", "easing"]).toContain(p);
    }
  });

  it("l'evoluzione sprizza otto scintille dai bordi (quelle del Risveglio hanno la loro classe)", () => {
    scena(false);
    const strato = pezzo("strato");
    scintille(come<HTMLElement>(strato), come<HTMLElement>(pezzo("creatura")), "risveglio");
    expect(strato.figli.map((f) => f.className)).toEqual(Array(8).fill("du-scintilla risveglio"));
  });

  it("la fascia del turno attraversa il tavolo: la tua da sinistra, quella dell'avversario da destra", () => {
    scena(false);
    const strato = come<HTMLElement>(pezzo("strato"));
    striscione(strato, "Tocca a te", "", 1100, 1);
    striscione(strato, "Tocca a Rocco", "suo", 1100, -1);
    const [tua, sua] = mosse.map((m) => m.fotogrammi.map((f) => f.transform));
    expect(tua).toEqual(["translate(-100%, -50%)", "translate(0%, -50%)", "translate(0%, -50%)", "translate(100%, -50%)"]);
    expect(sua).toEqual(["translate(100%, -50%)", "translate(0%, -50%)", "translate(0%, -50%)", "translate(-100%, -50%)"]);
  });

  it("i coriandoli della vittoria: quanti chiesti, sempre uguali, e nessuno con «riduci movimento»", () => {
    scena(false);
    const [una, due] = [pezzo("velo"), pezzo("velo")];
    coriandoli(come<HTMLElement>(una));
    coriandoli(come<HTMLElement>(due));
    expect(una.aggiunto.match(/class="du-coriandolo/g)).toHaveLength(44);
    expect(una.aggiunto).toBe(due.aggiunto);
    scena(true);
    const ferma = pezzo("velo");
    coriandoli(come<HTMLElement>(ferma));
    expect(ferma.aggiunto).toBe("");
  });

  it("con «riduci movimento» lampo, frantumi e scintille non ci sono: resta la dissolvenza", async () => {
    scena(true);
    const strato = pezzo("strato");
    scossa(come<HTMLElement>(pezzo("colpita")), true, come<HTMLElement>(strato));
    scintille(come<HTMLElement>(strato), come<HTMLElement>(pezzo("creatura")));
    await svanisci(come<HTMLElement>(pezzo("ko")), come<HTMLElement>(strato));
    expect(strato.figli).toHaveLength(0);
    expect(mosse.map((m) => m.chi)).toEqual(["ko"]);
  });
});

describe("la carta reagisce", () => {
  it("al centro sta dritta, sui bordi si inclina al massimo, e il punto toccato va indietro", () => {
    expect(inclinazione(0.5, 0.5)).toMatchObject({ rx: 0, ry: 0 });
    // In alto a destra: l'alto va indietro (rotateX positivo), la destra anche (rotateY positivo).
    expect(inclinazione(1, 0)).toMatchObject({ rx: INCLINAZIONE_MASSIMA, ry: INCLINAZIONE_MASSIMA });
    expect(inclinazione(0, 1)).toMatchObject({ rx: -INCLINAZIONE_MASSIMA, ry: -INCLINAZIONE_MASSIMA });
  });

  it("fuori dalla carta vale il bordo (il puntatore può uscire di un pixel fra due fotogrammi)", () => {
    expect(inclinazione(1.4, -0.3)).toEqual(inclinazione(1, 0));
  });

  it("la luce del riflesso segue il puntatore: da sinistra a destra la posizione scende", () => {
    expect(inclinazione(0, 0.5).luce).toBe(70);
    expect(inclinazione(1, 0.5).luce).toBe(20);
  });

  it("l'inclinazione è l'unico transform delle carte: chi le solleva usa translate e scale", () => {
    const gioco = leggi("../src/schermi/gioco.css");
    expect(gioco).toMatch(/\.carta\.inclinata \{\s*transform: perspective\(calc\(var\(--w\) \* 5\)\)/);
    const collezione = leggi("../src/schermi/collezione.css");
    for (const sel of [".album-carta:hover .carta", ".editor-carta:hover .carta", ".editor-carta:active .carta"]) {
      const da = collezione.indexOf(`${sel} {`);
      // Senza questo, un selettore rinominato faceva passare il test sull'ultimo carattere del file.
      expect(da, sel).toBeGreaterThanOrEqual(0);
      expect(collezione.slice(da).split("}")[0], sel).toMatch(/(translate|scale):/);
      expect(collezione.slice(da).split("}")[0], sel).not.toMatch(/transform:/);
    }
    // E nessun'altra regola sulle carte dei fogli del gioco usa `transform` (i segni e le
    // decorazioni dentro la carta sì: hanno un selettore loro, che non finisce con «.carta»).
    for (const [nome, css] of [["gioco.css", gioco], ["collezione.css", collezione], ["duello.css", leggi("../src/schermi/duello.css")]]) {
      for (const [, sel, corpo] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
        const sulleCarte = sel.split(",").some((s) => /\.carta(\.[\w-]+|:[\w-]+(\([^)]*\))?)*\s*$/.test(s.trim()));
        // `.in-scena` è la stessa inclinazione, fatta da sola (il saluto della carta che esce da una busta).
        if (sulleCarte && !sel.includes(".inclinata") && !sel.includes(".in-scena")) expect(corpo, `${nome}: ${sel.trim()}`).not.toMatch(/(^|[^-])transform\s*:/);
      }
    }
  });

  it("sotto il puntatore il riflesso della cromatica smette di scorrere e lo segue", () => {
    const gioco = leggi("../src/schermi/gioco.css");
    // La provvisoria: il riflesso sopra il dentro.
    expect(gioco).toMatch(/\.carta\.inclinata\.cromatica \.carta-dentro::after \{\s*animation: none;\s*background-position: var\(--luce/);
    // Quella col disegno: la fascia olografica (arcobaleno e brillantini) sta sotto la luce.
    expect(gioco).toMatch(/\.carta\.inclinata \.carta-olo::before,\s*\.carta\.inclinata \.carta-olo::after \{\s*animation: none;\s*-webkit-mask-position: var\(--luce, 50%\) 0;\s*mask-position: var\(--luce/);
  });

  it("per la cromatica: quanto il puntatore sta lontano dal centro (il 3D) e dove cade la luce", () => {
    expect(inclinazione(0.5, 0.5)).toMatchObject({ sx: 0, sy: 0, px: 50, py: 50 });
    expect(inclinazione(0, 0)).toMatchObject({ sx: -1, sy: -1, px: 0, py: 0 });
    expect(inclinazione(1, 1)).toMatchObject({ sx: 1, sy: 1, px: 100, py: 100 });
    expect(inclinazione(0.75, 0.25)).toMatchObject({ sx: 0.5, sy: -0.5, px: 75, py: 25 });
  });

  it("il telefono: col bordo alto che va indietro la carta fa come col puntatore in alto, col destro come a destra", () => {
    expect(puntoDalTelefono(0, 0)).toEqual({ x: 0.5, y: 0.5 });
    // Bordo alto indietro di GRADI_TELEFONO: il puntatore in cima, cioè la carta inclinata al massimo all'indietro.
    expect(inclinazione(puntoDalTelefono(GRADI_TELEFONO, 0).x, puntoDalTelefono(GRADI_TELEFONO, 0).y)).toMatchObject({ rx: INCLINAZIONE_MASSIMA, ry: 0 });
    expect(inclinazione(puntoDalTelefono(0, GRADI_TELEFONO).x, puntoDalTelefono(0, GRADI_TELEFONO).y)).toMatchObject({ rx: 0, ry: INCLINAZIONE_MASSIMA });
    // Oltre non va: vale il bordo, come per il puntatore che esce dalla carta.
    const troppo = puntoDalTelefono(-3 * GRADI_TELEFONO, 3 * GRADI_TELEFONO);
    expect(inclinazione(troppo.x, troppo.y)).toEqual(inclinazione(1, 1));
  });

  it("il telefono girato: gli assi del sensore diventano quelli dello schermo", () => {
    expect(assiDelloSchermo(10, 3, 0)).toEqual({ avanti: 10, lato: 3 });
    expect(assiDelloSchermo(10, 3, 90)).toEqual({ avanti: -3, lato: 10 });
    expect(assiDelloSchermo(10, 3, 180)).toEqual({ avanti: -10, lato: -3 });
    expect(assiDelloSchermo(10, 3, 270)).toEqual({ avanti: 3, lato: -10 });
    // Qualche browser dà -90 invece di 270.
    expect(assiDelloSchermo(10, 3, -90)).toEqual(assiDelloSchermo(10, 3, 270));
  });

  it("conta il movimento, non come lo tieni: il riposo raggiunge il telefono piano, e da fermo la carta torna dritta", () => {
    expect(avvicina(50, 60, 0)).toBe(50);
    // Dopo RIPOSO_MS il riposo ha fatto il 63% della strada; dopo cinque volte tanto, quasi tutta.
    expect(avvicina(50, 60, RIPOSO_MS)).toBeCloseTo(50 + 10 * (1 - Math.exp(-1)), 6);
    expect(avvicina(50, 60, 5 * RIPOSO_MS)).toBeGreaterThan(59.9);
    // Un orologio che torna indietro non lo sposta al contrario.
    expect(avvicina(50, 60, -100)).toBe(50);
  });

  it("la cromatica non gira più i colori del disegno: nessun hue-rotate nei fogli del gioco", () => {
    for (const nome of ["gioco.css", "duello.css", "collezione.css"]) {
      // `hue-rotate(`: la funzione, non il commento che racconta perché è stata tolta.
      expect(leggi(`../src/schermi/${nome}`), nome).not.toMatch(/hue-rotate\(|\.ricolorata/);
    }
  });

  it("una carta col disegno resta 5:7 anche se il disegno è un po' più alto, e il disegno non si taglia", () => {
    const css = leggi("../src/schermi/gioco.css");
    // Senza `min-height: 0` Varkhân (1042×1509) allungava la sua carta nell'album: 156 px contro 151.
    expect(css).toMatch(/\.carta\.carta--immagine\.rarita-rara \{[^}]*min-height: 0;/);
    // `cover` tagliava la cornice dipinta in alto e in basso.
    expect(css).toMatch(/\.carta-img \{[^}]*object-fit: fill;/);
  });
});

describe("le immagini del duello si preparano prima", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  /** Un'Image finta: `decode` fa quello che dice `come` (o resta appesa per sempre). */
  function finta(come: "ok" | "rotta" | "appesa") {
    const create: string[] = [];
    class Finta {
      decoding = "";
      set src(url: string) {
        create.push(url);
      }
      decode(): Promise<void> {
        if (come === "ok") return Promise.resolve();
        if (come === "rotta") return Promise.reject(new Error("rotta"));
        return new Promise(() => {});
      }
    }
    vi.stubGlobal("Image", Finta);
    return create;
  }

  it("le scarica una volta per indirizzo e finisce quando sono decodificate", async () => {
    const create = finta("ok");
    await precaricaImmagini(["a.png", "b.png", "a.png"]);
    expect(create).toEqual(["a.png", "b.png"]);
  });

  it("un file rotto non ferma il duello", async () => {
    finta("rotta");
    await expect(precaricaImmagini(["rotta.png"])).resolves.toBeUndefined();
  });

  it("un file lento nemmeno: dopo il limite si parte lo stesso", async () => {
    vi.useFakeTimers();
    finta("appesa");
    let finito = false;
    void precaricaImmagini(["lenta.png"], 2500).then(() => (finito = true));
    await vi.advanceTimersByTimeAsync(2499);
    expect(finito).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(finito).toBe(true);
  });

  it("un'immagine già vista in un duello di prima si aspetta lo stesso", async () => {
    // Il primo duello la lascia a metà (lo si abbandona subito); il secondo deve aspettarla.
    vi.useFakeTimers();
    finta("appesa");
    void precaricaImmagini(["stessa.png"], 2500);
    let finito = false;
    void precaricaImmagini(["stessa.png"], 2500).then(() => (finito = true));
    await vi.advanceTimersByTimeAsync(2000);
    expect(finito).toBe(false);
    await vi.advanceTimersByTimeAsync(500);
    expect(finito).toBe(true);
    lasciaImmagini();
  });

  it("le forme di chi è in campo: si aggiungono senza aspettare, si tengono finché servono, poi si lasciano", async () => {
    const create = finta("appesa");
    preparaForme(["f1.png", "f2.png", "f1.png"]);
    expect(create).toEqual(["f1.png", "f2.png"]);
    // Un altro disegno del tavolo con le stesse forme: niente di nuovo da scaricare.
    preparaForme(["f2.png", "f1.png"]);
    expect(create).toHaveLength(2);
    // Una base nuova in campo: si scarica solo la forma nuova, le altre restano.
    preparaForme(["f2.png", "f3.png"]);
    expect(create).toEqual(["f1.png", "f2.png", "f3.png"]);
    // f1 non serve più (la sua base è uscita dal campo): lasciata, se torna si riprepara.
    preparaForme(["f1.png"]);
    expect(create.at(-1)).toBe("f1.png");
    expect(create).toHaveLength(4);
    // A fine duello si lascia tutto; e anche un duello nuovo riparte da zero.
    lasciaImmagini();
    preparaForme(["f1.png"]);
    expect(create).toHaveLength(5);
    void precaricaImmagini(["a.png"], 10);
    preparaForme(["f1.png"]);
    expect(create.slice(-2)).toEqual(["a.png", "f1.png"]);
    lasciaImmagini();
  });

  it("una forma col file rotto non dà errori", async () => {
    // Una promessa rifiutata e lasciata lì Vitest la segnala da sé, e il giro dei test diventa rosso.
    finta("rotta");
    expect(() => preparaForme(["rotta.png"])).not.toThrow();
    await new Promise((r) => setTimeout(r, 0));
    lasciaImmagini();
  });
});
