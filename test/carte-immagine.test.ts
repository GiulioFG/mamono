import { beforeEach, describe, expect, it, vi } from "vitest";

/*
 * Le carte immagine (fase 3 del brief delle partite veloci). Le immagini vere di `asset/` qui non
 * contano: `urlAsset` risponde con quelle di `finte`, così il test non dipende da cosa c'è nella
 * cartella. Niente partita salvata (nei test non c'è localStorage): l'aspetto si passa sempre.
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

import { readFileSync } from "node:fs";
import { CARTELLE_DI_PRIMA, CARTELLA_MODELLI, analizza } from "../src/asset/controllo.ts";
import { fileDelleCarte, impronta, istante, leggiImpronte, testoValori, valoriDi, type ImmagineCarta } from "../src/asset/valori.ts";
import { ID_CARTE, carta, cartaCreatura, nomeAbilita, nomeTipo, testoAbilita } from "../src/carte/carte.ts";
import { COSTO_RITIRATA, RISVEGLIO } from "../src/carte/numeri.ts";
import { FORME, ID_DI_PRIMA, ID_FORME, ID_RISVEGLIATE, RISVEGLIATE, forma, formeDellaLinea } from "../src/carte/forme.ts";
import { CARTA, ZONA_ILLUSTRAZIONE, ZONE, stileRitaglio } from "../src/grafica/carta-vuota.ts";
import { coloreCarta, htmlArte, htmlCarta, htmlTesseraForma, nomeInTesta, urlCarta } from "../src/schermi/carta-vista.ts";
import { coloreDi } from "../src/grafica/icone.ts";

const CROMATICA = { carta: "favillo", cromatico: true } as const;

beforeEach(() => finte.clear());

describe("la carta provvisoria (finché l'immagine manca)", () => {
  it("una creatura: la carta vuota coi numeri per giocare, e nessun disegno", () => {
    const html = htmlCarta("favillo", { aspetto: null });
    const c = cartaCreatura("favillo");
    expect(html).toContain("carta--provvisoria");
    expect(html).not.toContain("carta--immagine");
    expect(html).toContain(`<span class="carta-nome">favillo</span>`);
    expect(html).toContain(`${c.pv}</span>`);
    expect(html).toContain(c.attacco.nome);
    expect(html).toContain("arte-vuota");
    expect(html).not.toContain("<img");
    // Le cose di prima non ci sono più: descrizione, cornici, temi.
    expect(html).not.toMatch(/carta-descrizione|con-cornice|aspetto-|ripiego-/);
  });

  it("una forma evoluta: il segno della via e della fase nell'angolo al posto del costo, e il suo attacco", () => {
    const html = htmlCarta("fiammardo", { aspetto: null });
    expect(html).toContain("carta--forma via-aggro");
    // Il segno, non più «A1»: sagoma, lettera e pallini, e il nome intero per chi legge lo schermo.
    expect(html).toMatch(/<span class="segno-via segno-via--aggro carta-via" role="img" aria-label="Aggro, fase 1" title="Aggro, fase 1">/);
    expect(html).not.toContain(">A1<");
    expect(html).toContain(forma("fiammardo").attacco.nome);
    expect(html).not.toContain("carta-costo");
    // Anche piccola (il foglio «Evolvi», le griglie) la testa tiene il segno.
    expect(htmlCarta("favillo-control-2", { aspetto: null, piccola: true })).toContain("segno-via--control carta-via");
  });

  it("una forma senza nome: nella testa la sua base, perché via e fase le dice il segno; l'id intero nel title", () => {
    // Nei test i nomi di nomi.txt non si leggono: ogni forma si chiama col suo id.
    expect(forma("ciottolo-control-1").nome).toBe("ciottolo-control-1");
    for (const piccola of [false, true]) {
      const html = htmlCarta("ciottolo-control-1", { aspetto: null, piccola });
      expect(html).toContain('<span class="carta-nome" title="ciottolo-control-1">ciottolo</span>');
      expect(html).toContain('aria-label="Control, fase 1"');
    }
    // Le evolute di prima hanno un id che è già un nome: restano come sono.
    expect(htmlCarta("fiammardo", { aspetto: null })).toContain('<span class="carta-nome">fiammardo</span>');
    // Il sottotitolo della carta intera dice comunque via, fase e base.
    expect(htmlCarta("ciottolo-control-1", { aspetto: null })).toContain("Control · fase 1 · da ciottolo");
    // La stessa regola vale per il nome sul campo del duello: un nome scritto da chi gioca resta.
    expect(nomeInTesta("ciottolo-control-1", "ciottolo-control-1")).toBe("ciottolo");
    expect(nomeInTesta("ciottolo-control-1", "Braciere")).toBe("Braciere");
    expect(nomeInTesta("fiammardo", "fiammardo")).toBe("fiammardo");
    expect(nomeInTesta("favillo", "favillo")).toBe("favillo");
    // E per il titolo della tessera delle forme, accanto al segno della via, come la carta piccola.
    expect(htmlTesseraForma("ciottolo-control-1", "")).toContain('<b title="ciottolo-control-1">ciottolo</b>');
    expect(htmlTesseraForma("fiammardo", "")).toContain("<b>fiammardo</b>");
    expect(htmlTesseraForma("tizzone", "")).toContain("<b>tizzone</b>");
  });

  it("il colore di fondo: quello del tipo, anche per una forma (le miniature dei menu del duello); beige per gli aiuti", () => {
    expect(coloreCarta("favillo")).toBe(coloreDi("brace"));
    expect(coloreCarta("favillo-control-1")).toBe(coloreDi(forma("favillo-control-1").tipo));
    expect(coloreCarta("fiammagno")).toBe(coloreDi("brace"));
    expect(coloreCarta("bussola")).toBe("#c9b48a");
  });

  it("un aiuto: il suo testo, e la zona dell'illustrazione vuota (nemmeno il simbolo)", () => {
    const html = htmlCarta("bussola", { aspetto: null });
    expect(html).toContain("carta--provvisoria");
    expect(html).toContain('<span class="arte-vuota"></span>');
    const c = carta("bussola");
    expect(c.genere).toBe("aiuto");
    expect(html).toContain(c.genere === "aiuto" ? c.testo.slice(0, 20) : "non è un aiuto");
  });

  it("piccola: solo la testa e la zona dell'illustrazione", () => {
    const html = htmlCarta("favillo", { piccola: true, aspetto: null });
    expect(html).toContain("carta--piccola");
    expect(html).not.toContain("carta-attacchi");
  });

  it("mai vista: niente nome né rarità, anche se l'immagine c'è", () => {
    finte.set("carte/favillo", "u/favillo.png");
    const html = htmlCarta("favillo", { ignota: true, piccola: true });
    expect(html).toContain("carta--ignota");
    expect(html).not.toMatch(/favillo\.png|carta-nome|rarita-/);
  });
});

describe("la ritirata stampata (la Burrasca la porta a 0 nel duello)", () => {
  it("la provvisoria scrive il costo che le passa il duello; fuori dal duello quello normale", () => {
    const piede = (html: string) => html.match(/<small>ritirata<\/small>(<span[^>]*>\d+<\/span>)/)![1];
    expect(piede(htmlCarta("favillo", { aspetto: null }))).toBe(`<span class="mana  " title="${COSTO_RITIRATA} mana">${COSTO_RITIRATA}</span>`);
    expect(piede(htmlCarta("favillo", { aspetto: null, ritirata: 0 }))).toBe('<span class="mana zero " title="0 mana">0</span>');
  });

  it("sulla carta col disegno un contrassegno, solo se il costo cambia e non sulle piccole; mai sugli aiuti", () => {
    finte.set("carte/favillo", "u/favillo.png");
    finte.set("carte/borraccia", "u/borraccia.png");
    expect(htmlCarta("favillo", { aspetto: null })).not.toContain("carta-ritirata");
    expect(htmlCarta("favillo", { aspetto: null, ritirata: COSTO_RITIRATA })).not.toContain("carta-ritirata");
    expect(htmlCarta("favillo", { aspetto: null, ritirata: 0 })).toContain('<span class="carta-ritirata" title="Ritirata adesso: 0 mana">ritirata <span class="mana zero " title="0 mana">0</span></span>');
    expect(htmlCarta("favillo", { aspetto: null, ritirata: 0, piccola: true })).not.toContain("carta-ritirata");
    expect(htmlCarta("borraccia", { aspetto: null, ritirata: 0 })).not.toContain("carta-ritirata");
  });
});

describe("la carta immagine", () => {
  it("se c'è il file, la carta è quello: niente numeri del gioco sopra", () => {
    finte.set("carte/favillo", "u/favillo.png");
    const html = htmlCarta("favillo", { aspetto: null });
    expect(html).toContain("carta--immagine");
    expect(html).toContain('src="u/favillo.png"');
    expect(html).not.toMatch(/carta-attacchi|carta-testa|ricolorata/);
  });

  it("una forma col suo disegno porta comunque il segno della via, a cavallo del bordo", () => {
    finte.set("carte/fiammardo", "u/fiammardo.png");
    const html = htmlCarta("fiammardo", { aspetto: null });
    expect(html).toContain("carta--immagine");
    expect(html).toMatch(/<span class="carta-segno-via"><span class="segno-via segno-via--aggro "[^>]*title="Aggro, fase 1">.*<\/span><span> Aggro 1<\/span><\/span>/);
    // Le carte che non sono forme non hanno il segno.
    finte.set("carte/favillo", "u/favillo.png");
    expect(htmlCarta("favillo", { aspetto: null })).not.toContain("segno-via");
  });

  it("i contrassegni del gioco stanno sugli angoli (le copie no: se ne tiene una)", () => {
    finte.set("carte/favillo", "u/favillo.png");
    const html = htmlCarta("favillo", { aspetto: null, nuova: true });
    expect(html).toContain('<span class="carta-nuova">nuova!</span>');
    expect(html).not.toContain("carta-quante");
  });

  it("solo l'album la scarica quando serve: nel duello la carta dev'essere già pronta", () => {
    finte.set("carte/favillo", "u/favillo.png");
    expect(htmlCarta("favillo", { piccola: true, pigra: true })).toContain('loading="lazy"');
    expect(htmlCarta("favillo", { piccola: true })).not.toContain("loading=");
  });

  it("la cromatica senza il suo file: la carta normale coi suoi colori, nella finestra col velo olografico, e il segno ✦", () => {
    finte.set("carte/favillo", "u/favillo.png");
    const html = htmlCarta("favillo", { aspetto: CROMATICA });
    expect(html).toMatch(/class="[^"]*\bcromatica\b/);
    expect(html).toContain('src="u/favillo.png"');
    // Niente più filtro che gira i colori (scelta di Giulio, 11/12/2026): la fanno bordo e velo.
    expect(html).not.toContain("ricolorata");
    expect(html).toMatch(/<span class="carta-finestra"><img [^>]*class="carta-img"[^>]*><span class="carta-olo" aria-hidden="true"><\/span><\/span>/);
    expect(html).toContain("✦");
  });

  it("la carta normale col disegno non ha finestra né velo: il disegno com'è", () => {
    finte.set("carte/favillo", "u/favillo.png");
    const html = htmlCarta("favillo", { aspetto: null });
    expect(html).not.toMatch(/carta-finestra|carta-olo/);
    expect(html).toMatch(/^<article [^>]*><img /);
  });

  it("la cromatica col suo file: quello, con lo stesso velo", () => {
    finte.set("carte/favillo", "u/favillo.png");
    finte.set("carte/favillo-cromatico", "u/favillo-c.png");
    const html = htmlCarta("favillo", { aspetto: CROMATICA });
    expect(html).toContain('src="u/favillo-c.png"');
    expect(html).toContain('<span class="carta-olo"');
  });

  it("la cromatica senza nessuna immagine resta la provvisoria, col bordo e il segno della cromatica", () => {
    const html = htmlCarta("favillo", { aspetto: CROMATICA });
    expect(html).toContain("carta--provvisoria");
    expect(html).toMatch(/\bcromatica\b/);
    expect(html).toContain('<span class="carta-aspetto"');
    expect(html).toContain("✦");
  });

  it("le carte dell'avversario (aspetto null) sono sempre normali; gli aiuti non hanno la cromatica", () => {
    finte.set("carte/favillo", "u/favillo.png");
    finte.set("carte/favillo-cromatico", "u/favillo-c.png");
    expect(htmlCarta("favillo", { aspetto: null })).not.toMatch(/favillo-c\.png|\bcromatica\b/);
    expect(htmlCarta("bussola", { aspetto: { carta: "bussola", cromatico: true } })).not.toMatch(/\bcromatica\b/);
  });
});

describe("l'illustrazione fuori dalla carta (campo del duello, miniature)", () => {
  it("con l'immagine è il ritaglio della zona; senza, il simbolo del tipo in un riquadro vuoto", () => {
    expect(htmlArte("favillo", null)).toMatch(/^<span class="arte-vuota"><svg/);
    finte.set("carte/favillo", "u/favillo.png");
    const html = htmlArte("favillo", null);
    expect(html).toContain('class="arte-ritaglio"');
    expect(html).toContain(stileRitaglio());
    // Sul campo la cromatica è lo stesso ritaglio coi suoi colori: bordo e riflesso li mette `.cr--cromatica`.
    expect(htmlArte("favillo", CROMATICA)).toBe(html);
  });

  /** Dove finisce la zona dell'illustrazione dentro un contenitore `w`×`h`, con lo stile del ritaglio. */
  function zonaNelContenitore(w: number, h: number) {
    const s = stileRitaglio();
    const m = /width:max\(([\d.]+)cqw,([\d.]+)cqh\).*translate\(-([\d.]+)%,-([\d.]+)%\)/.exec(s)!;
    const larga = Math.max((Number(m[1]) * w) / 100, (Number(m[2]) * h) / 100);
    const alta = (larga * CARTA.altezza) / CARTA.larghezza;
    const x0 = w / 2 - (Number(m[3]) / 100) * larga;
    const y0 = h / 2 - (Number(m[4]) / 100) * alta;
    const k = larga / CARTA.larghezza;
    const z = ZONA_ILLUSTRAZIONE;
    return { sinistra: x0 + z.x * k, destra: x0 + (z.x + z.w) * k, sopra: y0 + z.y * k, sotto: y0 + (z.y + z.h) * k };
  }

  it("la zona copre il contenitore, largo o quadrato, ed è centrata", () => {
    for (const [w, h] of [
      [172, 107],
      [160, 90],
      [36, 36],
      [124, 124],
      [96, 96],
      [678, 430],
    ]) {
      const z = zonaNelContenitore(w, h);
      const tolleranza = 0.01;
      expect(z.sinistra, `${w}×${h}`).toBeLessThanOrEqual(tolleranza);
      expect(z.sopra, `${w}×${h}`).toBeLessThanOrEqual(tolleranza);
      expect(z.destra, `${w}×${h}`).toBeGreaterThanOrEqual(w - tolleranza);
      expect(z.sotto, `${w}×${h}`).toBeGreaterThanOrEqual(h - tolleranza);
      expect((z.sinistra + z.destra) / 2).toBeCloseTo(w / 2, 1);
      expect((z.sopra + z.sotto) / 2).toBeCloseTo(h / 2, 1);
    }
    // Con le proporzioni della zona, la zona è proprio il contenitore.
    const giusta = zonaNelContenitore(678, 430);
    expect(giusta.sinistra).toBeCloseTo(0, 1);
    expect(giusta.sotto).toBeCloseTo(430, 1);
  });
});

/*
 * La veste della risvegliata e il ruolo delle basi (passo C del brief del gameplay nuovo, §13):
 * il segno dell'occhio, la cornice, la riga dell'abilità, e il disegno della base finché la
 * risvegliata non ha il suo (§4.5).
 */
describe("la risvegliata e il ruolo, sulla carta", () => {
  it("la base dice il suo ruolo accanto al tipo; la leggendaria no", () => {
    expect(htmlCarta("tizzone", { aspetto: null })).toContain("Base · Brace · col Risveglio");
    expect(htmlCarta("favillo", { aspetto: null })).toContain("Base · Brace · 2 evoluzioni");
    expect(htmlCarta("cenerino", { aspetto: null })).toContain("Base · Brace · 1 evoluzione");
    expect(htmlCarta("vorago", { aspetto: null })).toMatch(/Leggendaria · [^<·]+<\/p>/);
    expect(htmlTesseraForma("tizzone", "")).toContain("Base · Brace · col Risveglio · <b>PV");
    // Le forme non ripetono il ruolo: la loro riga dice via e fase.
    expect(htmlTesseraForma("fiammardo", "")).not.toContain("evoluzion");
  });

  it("la risvegliata provvisoria: il segno dell'occhio nell'angolo, la cornice sua e la riga dell'abilità col segno", () => {
    const html = htmlCarta("tizzone-risveglio", { aspetto: null });
    expect(html).toContain("carta--forma carta--risvegliata");
    expect(html).toContain("carta--provvisoria");
    expect(html).toMatch(/<span class="segno-via segno-via--risveglio carta-via" role="img" aria-label="Risveglio" title="Risveglio">/);
    // Al posto dei danni dell'abilità c'è il segno, col nome dell'abilità per chi legge lo schermo.
    expect(html).toContain('<li class="attacco attacco--abilita">');
    expect(html).toContain('aria-label="Abilità: Focolare"');
    expect(html).not.toContain('<span class="attacco-danno">abilità</span>');
    expect(html).toContain("Risveglio · da tizzone");
    // Il segno non è più la stella provvisoria del passo A: un occhio, con pupilla e riflesso.
    expect(html).toContain("segno-risveglio-pupilla");
    // La tessera delle forme mette l'abilità nella sua fascia.
    expect(htmlTesseraForma("tizzone-risveglio", "")).toMatch(/tessera-forma tessera-forma--risveglio.*tessera-forma-abilita"><b>Focolare<\/b>/s);
  });

  it("senza un disegno suo, la risvegliata ritaglia quello della base: nella carta provvisoria, sul campo, nel precarico", () => {
    expect(urlCarta("tizzone-risveglio", null)).toBeNull();
    finte.set("carte/tizzone", "u/tizzone.png");
    const carta = htmlCarta("tizzone-risveglio", { aspetto: null });
    // Resta la provvisoria, coi suoi numeri: sulla carta intera della base ci sono quelli della base.
    expect(carta).toContain("carta--provvisoria");
    expect(carta).toMatch(/<div class="carta-arte"><span class="arte-ritaglio"><img [^>]*src="u\/tizzone\.png"/);
    expect(htmlArte("tizzone-risveglio", null)).toContain('src="u/tizzone.png"');
    expect(urlCarta("tizzone-risveglio", null)).toBe("u/tizzone.png");
    // La cromatica della base vale anche qui: senza il file cromatico, lo stesso ritaglio.
    expect(htmlArte("tizzone-risveglio", { carta: "tizzone", cromatico: true })).toContain('src="u/tizzone.png"');
    // Le forme con una via non lo fanno: la loro provvisoria resta senza disegno.
    finte.set("carte/favillo", "u/favillo.png");
    expect(htmlCarta("fiammardo", { aspetto: null })).toContain("arte-vuota");
  });

  it("col disegno suo, la risvegliata è una carta immagine col segno dell'occhio a cavallo del bordo", () => {
    finte.set("carte/tizzone", "u/tizzone.png");
    finte.set("carte/tizzone-risveglio", "u/tizzone-risveglio.png");
    const html = htmlCarta("tizzone-risveglio", { aspetto: null });
    expect(html).toContain("carta--immagine");
    expect(html).toContain("carta--risvegliata");
    expect(html).toContain('src="u/tizzone-risveglio.png"');
    expect(html).toMatch(/<span class="carta-segno-via"><span class="segno-via segno-via--risveglio "[^>]*>.*<\/span><span> Risveglio<\/span><\/span>/);
    // La parola «Risveglio» è scritta accanto: il segno è solo un disegno, il lettore di schermo
    // non dice «Risveglio Risveglio».
    expect(html).toContain('<span class="segno-via segno-via--risveglio " aria-hidden="true">');
    expect(html).not.toContain('role="img" aria-label="Risveglio"');
    expect(urlCarta("tizzone-risveglio", null)).toBe("u/tizzone-risveglio.png");
  });

  it("col disegno suo, la risvegliata ritaglia il suo, e la cromatica è la sua o il suo disegno col velo, mai quella della bestia", () => {
    const cromatica = { carta: "tizzone", cromatico: true } as const;
    finte.set("carte/tizzone", "u/tizzone.png");
    finte.set("carte/tizzone-cromatico", "u/tizzone-cromatico.png");
    finte.set("carte/tizzone-risveglio", "u/tizzone-risveglio.png");
    // Sul campo il ritaglio viene dal file della risvegliata: quello della bestia non serve più.
    expect(htmlArte("tizzone-risveglio", null)).toContain('src="u/tizzone-risveglio.png"');
    // Senza la sua cromatica, il suo disegno col velo: la cromatica della bestia ha i numeri della bestia.
    const colVelo = htmlCarta("tizzone-risveglio", { aspetto: cromatica });
    expect(colVelo).toContain('src="u/tizzone-risveglio.png"');
    expect(colVelo).toContain('<span class="carta-olo"');
    expect(colVelo).not.toContain("u/tizzone-cromatico.png");
    // Con la sua cromatica, quella.
    finte.set("carte/tizzone-risveglio-cromatico", "u/tizzone-risveglio-cromatico.png");
    const sua = htmlCarta("tizzone-risveglio", { aspetto: cromatica });
    expect(sua).toContain('src="u/tizzone-risveglio-cromatico.png"');
    expect(htmlArte("tizzone-risveglio", cromatica)).toContain('src="u/tizzone-risveglio-cromatico.png"');
  });
});

describe("la carta vuota", () => {
  it("è 5:7, e le zone stanno dentro il margine di sicurezza, una sotto l'altra", () => {
    expect(CARTA.larghezza / CARTA.altezza).toBeCloseTo(5 / 7, 5);
    let sotto = CARTA.margine;
    for (const z of ZONE) {
      expect(z.x, z.nome).toBeGreaterThanOrEqual(CARTA.margine);
      expect(z.x + z.w, z.nome).toBeLessThanOrEqual(CARTA.larghezza - CARTA.margine);
      expect(z.y, z.nome).toBeGreaterThanOrEqual(sotto);
      expect(z.y + z.h, z.nome).toBeLessThanOrEqual(CARTA.altezza - CARTA.margine);
      sotto = z.y + z.h;
    }
    expect(ZONE).toContain(ZONA_ILLUSTRAZIONE);
  });

  it("il CSS dice le stesse misure: proporzione della zona, angoli, margine dei segni", () => {
    const css = readFileSync(new URL("../src/schermi/gioco.css", import.meta.url), "utf8");
    expect(css).toContain(`--carta-arte-proporzioni: ${ZONA_ILLUSTRAZIONE.w} / ${ZONA_ILLUSTRAZIONE.h};`);
    expect(css).toContain(`border-radius: calc(var(--w) * ${CARTA.angolo} / ${CARTA.larghezza});`);
    expect(css).toContain(`--carta-margine: calc(var(--w) * ${CARTA.margine} / ${CARTA.larghezza});`);
  });

  it("il ritaglio è un contenitore di misura che taglia quello che esce: lo stile in cqw/cqh conta su questo", () => {
    const css = readFileSync(new URL("../src/schermi/gioco.css", import.meta.url), "utf8");
    const regola = /\.arte-ritaglio \{([^}]*)\}/.exec(css)?.[1] ?? "";
    expect(regola).toContain("container-type: size;");
    expect(regola).toContain("overflow: hidden;");
  });

  it("il dorso riempie il suo riquadro anche dove non è una carta in piedi: una cella sola, e il disegno la copre", () => {
    const css = readFileSync(new URL("../src/schermi/gioco.css", import.meta.url), "utf8");
    // Senza la cella a misura l'altezza al 100% del disegno non si risolve: sulla creatura coperta
    // in campo (più larga che alta) il dorso si vedeva tagliato dall'alto, non centrato.
    const dorso = /\.carta-dorso \{([^}]*)\}/.exec(css)?.[1] ?? "";
    expect(dorso).toContain("grid-template: minmax(0, 1fr) / minmax(0, 1fr);");
    expect(dorso).toContain("overflow: hidden;");
    const disegno = /\.carta-dorso img \{([^}]*)\}/.exec(css)?.[1] ?? "";
    for (const riga of ["width: 100%;", "height: 100%;", "object-fit: cover;"]) expect(disegno, riga).toContain(riga);
  });
});

describe("le cartelle che il gioco non carica", () => {
  it("risorse.ts lascia fuori i modelli e tutte le cartelle di prima", () => {
    const testo = readFileSync(new URL("../src/asset/risorse.ts", import.meta.url), "utf8");
    for (const c of [CARTELLA_MODELLI, ...Object.keys(CARTELLE_DI_PRIMA)]) expect(testo, c).toContain(`"!/asset/${c}/**"`);
  });
});

describe("VALORI.md", () => {
  const vuote = new Map<string, ImmagineCarta[]>();
  const ORA = Date.UTC(2026, 11, 20, 17, 0);
  const ore = (n: number) => n * 3_600_000;
  const immagine = (file: string, quando: number): ImmagineCarta => ({ file, quando, cromatica: file.includes("-cromatico") });

  it("il nome non fa parte dei valori; i numeri sì, e due carte diverse hanno impronte diverse", () => {
    expect(valoriDi("favillo")).not.toHaveProperty("nome");
    expect(valoriDi("favillo")).toMatchObject({ pv: cartaCreatura("favillo").pv });
    expect(impronta(valoriDi("favillo"))).toMatch(/^[0-9a-f]{8}$/);
    expect(impronta(valoriDi("favillo"))).toBe(impronta(valoriDi("favillo")));
    const tutte = new Set(ID_CARTE.map((id) => impronta(valoriDi(id))));
    expect(tutte.size).toBe(ID_CARTE.length);
  });

  it("al primo giro i valori sono «di partenza»; al giro dopo il file è identico, se i numeri non cambiano", () => {
    const primo = testoValori(new Map(), ORA, vuote);
    for (const id of ID_CARTE) expect(primo.testo, id).toContain(`<!-- valori ${id} ${impronta(valoriDi(id))} mai -->`);
    expect(primo.testo).toContain("<sub>valori di partenza</sub>");
    expect(primo.cambiate).toEqual([]);
    expect(primo.daRidisegnare).toEqual([]);
    expect(primo.testo).toContain("Da ridisegnare: 0");
    expect(primo.testo).toContain(`Carte con un'immagine: **0** su ${ID_CARTE.length}`);
    expect(testoValori(leggiImpronte(primo.testo), ORA + ore(24 * 14), vuote).testo).toBe(primo.testo);
  });

  it("valori di partenza: nessuna immagine è indietro, comunque sia datata (una copia tiene la data dell'originale)", () => {
    const immagini = new Map([["favillo", [immagine("carte/favillo.png", Date.UTC(2025, 0, 1)), immagine("carte/favillo-cromatico.png", ORA)]]]);
    const primo = testoValori(new Map(), ORA, immagini);
    expect(primo.daRidisegnare).toEqual([]);
    expect(testoValori(leggiImpronte(primo.testo), ORA + ore(48), immagini).daRidisegnare).toEqual([]);
  });

  it("se i numeri cambiano, conta l'ora: un'immagine dello stesso giorno ma di prima va ridisegnata", () => {
    const prima = leggiImpronte(testoValori(new Map(), ORA, vuote).testo);
    prima.set("favillo", { impronta: "00000000", cambio: "mai" });
    const immagini = new Map([
      ["favillo", [immagine("carte/favillo.png", ORA - ore(8)), immagine("carte/favillo-cromatico.png", ORA + ore(1))]],
      ["tizzone", [immagine("carte/tizzone.png", ORA - ore(8))]],
    ]);
    const esito = testoValori(prima, ORA, immagini);
    expect(esito.cambiate).toEqual(["favillo"]);
    expect(esito.daRidisegnare).toEqual([{ id: "favillo", file: "carte/favillo.png", immagine: ORA - ore(8), valori: ORA }]);
    expect(esito.testo).toContain("Da ridisegnare: 1");
    expect(esito.testo).toContain("### `favillo` — ✏️ da ridisegnare");
    expect(esito.testo).toContain(`<!-- valori favillo ${impronta(valoriDi("favillo"))} ${new Date(ORA).toISOString()} -->`);
    expect(esito.testo).toContain(`Carte con un'immagine: **2** su ${ID_CARTE.length}`);
    // Il giro dopo tiene il momento del cambio: l'immagine resta indietro finché non la rifai.
    const dopo = testoValori(leggiImpronte(esito.testo), ORA + ore(2), immagini);
    expect(dopo.cambiate).toEqual([]);
    expect(dopo.daRidisegnare.map((d) => d.file)).toEqual(["carte/favillo.png"]);
    const rifatta = new Map([...immagini, ["favillo", [immagine("carte/favillo.png", ORA + ore(3))]]]);
    expect(testoValori(leggiImpronte(esito.testo), ORA + ore(4), rifatta).daRidisegnare).toEqual([]);
  });

  it("i file di prima con la data del giorno si leggono ancora; «mai» non è un momento", () => {
    expect(leggiImpronte("<!-- valori favillo 016f30a9 2026-12-06 -->").get("favillo")).toEqual({ impronta: "016f30a9", cambio: "2026-12-06" });
    expect(istante("2026-12-06")).toBe(new Date(2026, 11, 6).getTime());
    expect(istante("2026-12-06T17:42:10.000Z")).toBe(Date.UTC(2026, 11, 6, 17, 42, 10));
    expect(istante("mai")).toBeNull();
  });

  it("contano solo i file che il gioco usa: niente cromatica degli aiuti, niente secondo formato, sì al .gif", () => {
    const esito = analizza(["carte/favillo.png", "carte/favillo.webp", "carte/ondina-cromatico.png", "carte/bussola-cromatico.png", "carte/tizzone.gif", "carte/vento-nuovo.png"]);
    const file = fileDelleCarte(esito.usati);
    expect(file.get("favillo")).toEqual([{ file: "carte/favillo.webp", cromatica: false }]);
    expect(file.get("ondina")).toEqual([{ file: "carte/ondina-cromatico.png", cromatica: true }]);
    expect(file.get("tizzone")).toEqual([{ file: "carte/tizzone.gif", cromatica: false }]);
    expect(file.get("vento-nuovo")).toEqual([{ file: "carte/vento-nuovo.png", cromatica: false }]);
    expect(file.has("bussola")).toBe(false);
    // Solo la cromatica non basta: ogni copia normale si vede ancora come provvisoria.
    const testo = testoValori(new Map(), ORA, new Map([["ondina", [immagine("carte/ondina-cromatico.png", ORA)]]])).testo;
    expect(testo).toContain("### `ondina` — solo la cromatica");
    expect(testo).toContain(`Carte con un'immagine: **0** su ${ID_CARTE.length}`);
  });

  it("il VALORI.md della cartella è allineato al codice: se si tarano i numeri, va rigenerato", () => {
    const file = readFileSync(new URL("../asset/VALORI.md", import.meta.url), "utf8");
    const prima = leggiImpronte(file);
    expect(prima.size).toBe(ID_CARTE.length + ID_FORME.length + ID_RISVEGLIATE.length);
    expect(testoValori(prima, ORA, vuote).cambiate).toEqual([]);
  });
});

describe("VALORI.md con le forme", () => {
  const vuote = new Map<string, ImmagineCarta[]>();
  const ORA = Date.UTC(2026, 11, 20, 17, 0);
  const ore = (n: number) => n * 3_600_000;
  const immagine = (file: string, quando: number): ImmagineCarta => ({ file, quando, cromatica: file.includes("-cromatico") });

  it("elenca le 81 forme di creatura e i 20 aiuti, ogni base seguita dalle sue forme", () => {
    const { testo } = testoValori(new Map(), ORA, vuote);
    expect(leggiImpronte(testo).size).toBe(ID_CARTE.length + ID_FORME.length + ID_RISVEGLIATE.length);
    // 21 creature, 54 forme evolute e 6 risvegliate (fase 4 del brief del gameplay nuovo).
    expect(ID_CARTE.length + ID_FORME.length + ID_RISVEGLIATE.length - 20).toBe(81);
    // Quante forme ha una base lo dice il ruolo (brief del gameplay nuovo, §4.2): la testa non fa
    // la media, che verrebbe 3.
    expect(testo).toContain("ognuna\ncon sotto le sue forme evolute (6, 3 o 0, secondo il ruolo)");
    // La base è un titolo di terzo livello, le sue forme di quarto, nell'ordine di formeDellaLinea.
    const dove = (titolo: string) => testo.indexOf(`\n${titolo}`);
    let prima = dove("### `favillo`");
    expect(prima).toBeGreaterThan(0);
    for (const f of formeDellaLinea("favillo")) {
      expect(dove(`#### \`${f}\``), f).toBeGreaterThan(prima);
      prima = dove(`#### \`${f}\``);
    }
    expect(dove("### `tizzone`")).toBeGreaterThan(prima);
    // Le leggendarie non hanno forme, e una forma non ha mai un titolo di terzo livello.
    expect(testo).toContain("### `fornace`");
    for (const f of ID_FORME) expect(testo, f).not.toContain(`\n### \`${f}\``);
  });

  it("una forma: via e fase al posto di costo e rarità, il suo attacco, debolezza, resistenza e ritirata", () => {
    const { testo } = testoValori(new Map(), ORA, vuote);
    const f = FORME["favillo-control-1"];
    const pezzo = testo.slice(testo.indexOf("#### `favillo-control-1`"), testo.indexOf("<!-- valori favillo-control-1 "));
    expect(pezzo).toContain(`Forma evoluta · Brace · **Control, fase 1** · PV **${f.pv}** · ritirata 1`);
    // L'attacco senza la colonna del mana: dal brief del gameplay nuovo (§1) è gratis.
    expect(pezzo).toContain("| Attacco | Danno | Effetto |");
    expect(pezzo).toContain(`| ${f.attacco.nome} | ${f.attacco.danno} |`);
    expect(pezzo).toMatch(/Debolezza: Ombra \(×2\) · Resistenza: Germoglio \(−20\)/);
    expect(pezzo).not.toMatch(/costo \*\*|comune|rara/);
    // Le Aggro e le Utility la resistenza non ce l'hanno.
    const aggro = testo.slice(testo.indexOf("#### `fiammardo`"), testo.indexOf("<!-- valori fiammardo "));
    expect(aggro).toContain("Resistenza: nessuna");
    // Il costo per arrivarci si dice una volta sola, in testa, coi numeri del gioco.
    expect(testo).toContain("2 mana dalla base alla fase 1, 4 dalla fase 1 alla fase 2, 6 col salto");
  });

  it("una risvegliata: sotto la sua bestia, coi PV e il danno della bestia più il Risveglio, la sua abilità e niente costo", () => {
    const { testo } = testoValori(new Map(), ORA, vuote);
    expect(ID_RISVEGLIATE).toHaveLength(6);
    for (const id of ID_RISVEGLIATE) {
      const r = RISVEGLIATE[id];
      const base = cartaCreatura(r.linea);
      // Subito dopo la bestia, prima della carta che viene dopo: è un titolo di quarto livello come le forme.
      expect(testo.indexOf(`\n#### \`${id}\``), id).toBeGreaterThan(testo.indexOf(`\n### \`${r.linea}\``));
      expect(testo, id).not.toContain(`\n### \`${id}\``);
      const pezzo = testo.slice(testo.indexOf(`#### \`${id}\``), testo.indexOf(`<!-- valori ${id} `));
      // I numeri si ricavano da quelli della bestia, non dalla risvegliata: se la regola cambiasse
      // il test se ne accorgerebbe.
      expect(r.pv, id).toBe(base.pv + RISVEGLIO.pv);
      expect(r.attacco.danno, id).toBe(base.attacco.danno + RISVEGLIO.danno);
      expect(r.attacco.nome, id).toBe(base.attacco.nome);
      expect(pezzo, id).toContain(`Forma risvegliata · ${nomeTipo(base.tipo)} · **Risveglio, da ${r.linea}** · PV **${base.pv + RISVEGLIO.pv}** · ritirata ${COSTO_RITIRATA}`);
      expect(pezzo, id).toContain(`| ${base.attacco.nome} | ${base.attacco.danno + RISVEGLIO.danno} |`);
      expect(pezzo, id).toContain(`Abilità (una riga sotto l'attacco): **${nomeAbilita(r.abilita!)}**. ${testoAbilita(r.abilita!)}`);
      // Debolezza e resistenza sono quelle della bestia.
      const riga = (t: string) => /Debolezza: [^\n]*/.exec(t)?.[0];
      const pezzoBase = testo.slice(testo.indexOf(`### \`${r.linea}\``), testo.indexOf(`<!-- valori ${r.linea} `));
      expect(riga(pezzo), id).toBe(riga(pezzoBase));
      expect(pezzo, id).not.toMatch(/costo \*\*|comune|rara|fase [12]/);
      // Al primo giro parte «di partenza», come ogni voce nuova: nessun disegno risulta da rifare.
      expect(testo, id).toMatch(new RegExp(`<!-- valori ${id} [0-9a-f]{8} mai -->\\n<sub>valori di partenza</sub>`));
    }
    expect(testo).toContain("Forme risvegliate con un'immagine: **0** su 6.");
  });

  it("rigenerare VALORI.md non sposta le righe di carte e forme, l'abilità non entra nei loro valori, e la risvegliata non ha l'impronta della bestia", () => {
    // Il confronto vero con le impronte di prima della fase 4 l'ha fatto il commit che ha aggiunto
    // le risvegliate (95 righe su 95 uguali, data compresa: si vede nel diff di `asset/VALORI.md`,
    // dove le sole righe nuove sono le 6 risvegliate). Un test non può rifarlo da solo: il file
    // della cartella si rigenera, e con lui le impronte. Qui restano due garanzie. Rigenerare non
    // sposta nessuna riga di carta o di forma, quindi nessuna data. E il ramo della risvegliata
    // non è passato a carte e forme: l'abilità era il modo di farlo (una chiave in più in
    // `valoriDi`), e avrebbe cambiato tutte le impronte senza che cambiasse un numero, chiedendo di
    // ridisegnare carte già giuste.
    for (const id of [...ID_CARTE, ...ID_FORME]) expect(Object.keys(valoriDi(id)), id).not.toContain("abilita");
    const file = readFileSync(new URL("../asset/VALORI.md", import.meta.url), "utf8");
    const prima = leggiImpronte(file);
    const rifatto = testoValori(prima, ORA, vuote).testo;
    const riga = (t: string, id: string) => new RegExp(`<!-- valori ${id} [^\\n]*-->`).exec(t)?.[0];
    for (const id of [...ID_CARTE, ...ID_FORME]) {
      expect(prima.get(id)?.impronta, id).toBe(impronta(valoriDi(id)));
      expect(riga(rifatto, id), id).toBe(riga(file.replace(/\r\n/g, "\n"), id));
    }
    // E una risvegliata non ha la stessa impronta della sua bestia: sono due carte da disegnare.
    for (const id of ID_RISVEGLIATE) expect(impronta(valoriDi(id)), id).not.toBe(impronta(valoriDi(RISVEGLIATE[id].linea)));
  });

  it("le impronte delle forme: diverse fra loro, e una forma tarata dopo il suo disegno va ridisegnata", () => {
    const tutte = new Set(ID_FORME.map((id) => impronta(valoriDi(id))));
    expect(tutte.size).toBe(ID_FORME.length);
    expect(valoriDi("fiammardo")).not.toHaveProperty("nome");
    expect(valoriDi("fiammardo")).not.toHaveProperty("rarita");
    const prima = leggiImpronte(testoValori(new Map(), ORA, vuote).testo);
    prima.set("fiammardo", { impronta: "00000000", cambio: "mai" });
    const immagini = new Map([["fiammardo", [immagine("carte/fiammardo.png", ORA - ore(3)), immagine("carte/fiammardo-cromatico.png", ORA + ore(1))]]]);
    const esito = testoValori(prima, ORA, immagini);
    expect(esito.cambiate).toEqual(["fiammardo"]);
    expect(esito.daRidisegnare).toEqual([{ id: "fiammardo", file: "carte/fiammardo.png", immagine: ORA - ore(3), valori: ORA }]);
    expect(esito.testo).toContain("#### `fiammardo` — ✏️ da ridisegnare");
    expect(esito.testo).toContain(`Forme evolute con un'immagine: **1** su ${ID_FORME.length}`);
    expect(esito.testo).toContain(`Carte con un'immagine: **0** su ${ID_CARTE.length}`);
  });

  it("dal file di prima, che le forme non le conosce: le forme nuove partono da «mai», quelle con l'id di prima dal cambio delle vie", () => {
    // Il file di prima del passo degli asset: le stesse impronte delle carte, con un cambio vero, e nessuna forma.
    const cambio = "2026-12-06T18:15:40.949Z";
    const diPrima = new Map(ID_CARTE.map((id) => [id, { impronta: impronta(valoriDi(id)), cambio }]));
    // Disegni di tutte le età: una forma salvata molto prima, una base dopo il cambio, una forma nuova.
    const immagini = new Map([
      ["fiammardo", [immagine("carte/fiammardo.png", Date.UTC(2025, 0, 1))]],
      ["fiammagno", [immagine("carte/fiammagno.png", Date.parse(cambio) - ore(30))]],
      ["favillo", [immagine("carte/favillo.png", Date.parse(cambio) + ore(1))]],
      ["ciottolo-control-1", [immagine("carte/ciottolo-control-1.png", ORA)]],
    ]);
    const esito = testoValori(diPrima, ORA, immagini);
    expect(esito.cambiate).toEqual([]);
    // fiammardo e fiammagno erano carte, coi numeri di prima delle vie: i loro disegni più vecchi
    // del cambio vanno rifatti. favillo è stato disegnato dopo, ciottolo-control-1 è nuova.
    expect(esito.daRidisegnare.map((d) => d.file)).toEqual(["carte/fiammardo.png", "carte/fiammagno.png"]);
    const nuove = leggiImpronte(esito.testo);
    const diPrimaId = new Set(Object.values(ID_DI_PRIMA));
    expect(diPrimaId.size).toBe(21);
    for (const id of ID_FORME) expect(nuove.get(id)?.cambio, id).toBe(diPrimaId.has(id) ? cambio : "mai");
    for (const id of ID_CARTE) expect(nuove.get(id)?.cambio, id).toBe(cambio);
    // Il giro dopo il file non cambia.
    expect(testoValori(nuove, ORA + ore(24), immagini).testo).toBe(esito.testo);
  });

  it("i disegni delle forme contano, anche la cromatica di una forma (ma da sola non basta)", () => {
    const esito = analizza(["carte/fiammardo.webp", "carte/favillo-control-1-cromatico.png", "carte/favillo-control-9.png"]);
    const file = fileDelleCarte(esito.usati);
    expect(file.get("fiammardo")).toEqual([{ file: "carte/fiammardo.webp", cromatica: false }]);
    expect(file.get("favillo-control-1")).toEqual([{ file: "carte/favillo-control-1-cromatico.png", cromatica: true }]);
    expect(file.has("favillo-control-9")).toBe(false);
    const testo = testoValori(new Map(), ORA, new Map([["favillo-control-1", [immagine("carte/favillo-control-1-cromatico.png", ORA)]]])).testo;
    expect(testo).toContain("#### `favillo-control-1` — solo la cromatica");
  });

  it("una forma con la sola cromatica, se i suoi valori cambiano: da rifare è la cromatica", () => {
    const prima = leggiImpronte(testoValori(new Map(), ORA, vuote).testo);
    prima.set("favillo-control-1", { impronta: "00000000", cambio: "mai" });
    const immagini = new Map([["favillo-control-1", [immagine("carte/favillo-control-1-cromatico.png", ORA - ore(2))]]]);
    const esito = testoValori(prima, ORA, immagini);
    expect(esito.daRidisegnare.map((d) => d.file)).toEqual(["carte/favillo-control-1-cromatico.png"]);
    expect(esito.testo).toContain("#### `favillo-control-1` — ✏️ cromatica da ridisegnare, solo la cromatica");
  });

  it("le forme con l'id di prima (13 dalla fase 2): il «mai» del file del 07/12 diventa il cambio delle vie, e poi resta", () => {
    const cambio = "2026-12-06T18:15:40.949Z";
    // Il file com'era dopo il primo passo degli asset: tutte le voci, le forme con «mai».
    const vecchio = new Map([...ID_CARTE, ...ID_FORME].map((id) => [id, { impronta: impronta(valoriDi(id)), cambio: ID_CARTE.includes(id) ? cambio : "mai" }]));
    const immagini = new Map([
      ["fiammardo", [immagine("carte/fiammardo.png", Date.parse(cambio) - ore(5))]],
      ["fiammagno", [immagine("carte/fiammagno.png", Date.parse(cambio) + ore(5))]],
      ["favillo-control-1", [immagine("carte/favillo-control-1.png", Date.UTC(2025, 0, 1))]],
    ]);
    const esito = testoValori(vecchio, ORA, immagini);
    expect(esito.cambiate).toEqual([]);
    expect(esito.daRidisegnare.map((d) => d.file)).toEqual(["carte/fiammardo.png"]);
    const nuove = leggiImpronte(esito.testo);
    // Le 8 sparite con i ruoli non sono più nel file: nessuna impronta orfana.
    for (const id of Object.values(ID_DI_PRIMA)) expect(nuove.get(id)?.cambio, id).toBe(ID_FORME.includes(id) ? cambio : undefined);
    expect(nuove.get("favillo-control-1")?.cambio).toBe("mai");
    // Senza immagini nessuna è da ridisegnare, e alla seconda volta il file è lo stesso.
    const senza = testoValori(vecchio, ORA, vuote);
    expect(senza.testo).toContain("Da ridisegnare: 0");
    expect(testoValori(leggiImpronte(senza.testo), ORA + ore(24), vuote).testo).toBe(senza.testo);
  });

  it("un'impronta rovinata non sparisce: resta nell'elenco, segnata, e la voce riparte come se fosse nuova", () => {
    const giusta = impronta(valoriDi("favillo"));
    const rovinate = leggiImpronte(
      [
        `<!-- valori favillo zz${giusta.slice(2)} 2026-12-06T18:15:40.949Z -->`,
        `<!-- valori tizzone ${impronta(valoriDi("tizzone"))} ieri -->`,
        `<!-- valori fiammardo 1234 mai -->`,
        `<!-- valori ondina ${impronta(valoriDi("ondina"))} 2026-12-06T18:15:40.949Z -->`,
      ].join("\n"),
    );
    expect(rovinate.size).toBe(4);
    expect(rovinate.get("favillo")).toEqual({ impronta: `zz${giusta.slice(2)}`, cambio: "mai", illeggibile: true });
    expect(rovinate.get("tizzone")?.illeggibile).toBe(true);
    expect(rovinate.get("fiammardo")?.illeggibile).toBe(true);
    expect(rovinate.get("ondina")?.illeggibile).toBeUndefined();
    const immagini = new Map([["favillo", [immagine("carte/favillo.png", Date.UTC(2025, 0, 1))]]]);
    const esito = testoValori(rovinate, ORA, immagini);
    // Non è un cambio dei numeri: nessuna data nuova, niente da ridisegnare per favillo.
    expect(esito.cambiate).toEqual([]);
    expect(esito.daRidisegnare).toEqual([]);
    const nuove = leggiImpronte(esito.testo);
    expect(nuove.get("favillo")).toEqual({ impronta: giusta, cambio: "mai" });
    // Una forma con l'id di prima, come se mancasse: il cambio delle vie.
    expect(nuove.get("fiammardo")?.cambio).toBe("2026-12-06T18:15:40.949Z");
  });
});
