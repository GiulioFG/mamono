import { describe, expect, it } from "vitest";
import { catalogo } from "../src/asset/catalogo.ts";
import { AVVERSARI, FINALE, PALESTRE, REGIONI_CON_PALESTRE, avversario, importante, palestra, sfidantiDellaRegione, sfidantiDi } from "../src/avventura/avversari.ts";
import { obiettivo } from "../src/avventura/obiettivi.ts";
import { esitoDuello, normalizzaPartita, nuovaPartita, partitaValida, scegliMazzoIniziale, scegliRegione, type Partita } from "../src/avventura/partita.ts";
import { PERSONAGGI, spriteDi } from "../src/avventura/personaggi.ts";
import { fissaGiorno, sfideDelGiorno } from "../src/avventura/sfide.ts";
import { MISURA_MAPPA, POSTI, REGIONI, regione, regioneAperta, sigilliDelCampione } from "../src/avventura/regioni.ts";
import { LATO_GRIGLIA, OCCHI, celleRitratto, sagomaRitratto, tinteRitratto } from "../src/grafica/volto-pixel.ts";
import { TIPI } from "../src/motore/tipi.ts";

const conMazzo = (): Partita => scegliMazzoIniziale(nuovaPartita(11), "favillo");

describe("le regioni dell'arcipelago", () => {
  it("tre regioni con due palestre ciascuna, più il Faro; ogni palestra sta in una regione sola", () => {
    expect(REGIONI.map((r) => r.id)).toEqual(["ardenti", "verdi", "scure", "faro"]);
    expect(new Set(REGIONI.map((r) => r.nome)).size).toBe(REGIONI.length);
    const palestre = REGIONI.flatMap((r) => r.palestre);
    expect([...palestre].sort()).toEqual(PALESTRE.map((p) => p.id).sort());
    for (const r of REGIONI_CON_PALESTRE) {
      expect(r.palestre, r.id).toHaveLength(2);
      // I tipi della regione sono quelli delle sue palestre, nello stesso ordine dei pulsanti.
      expect(r.tipi, r.id).toEqual(r.palestre.map((id) => palestra(id).tipo));
    }
    expect(regione("faro").palestre).toEqual([]);
    expect([...regione("faro").tipi].sort()).toEqual([...TIPI].sort());
    expect(() => regione("atlantide")).toThrow();
  });

  it("i tipi delle tre regioni, messi insieme, sono tutti e sei: nessun sigillo manca e nessuno è doppio", () => {
    const tipi = REGIONI_CON_PALESTRE.flatMap((r) => r.tipi);
    expect(tipi).toHaveLength(TIPI.length);
    expect([...tipi].sort()).toEqual([...TIPI].sort());
  });

  it("ogni campione chiede i sigilli della sua regione e gioca una suprema; Nico li chiede tutti", () => {
    for (const r of REGIONI) {
      const c = avversario(r.campione);
      expect(c.luogo, r.id).toBe(r.id);
      expect([...(c.sigilli ?? [])].sort(), r.id).toEqual([...sigilliDelCampione(r)].sort());
      expect(c.livello, r.id).toBe(3);
      expect(importante(c), r.id).toBe(true);
    }
    expect(regione("faro").campione).toBe(FINALE);
  });

  it("gli sfidanti di una regione sono quelli delle sue palestre più il campione", () => {
    const ardenti = sfidantiDellaRegione(regione("ardenti")).map((a) => a.id);
    expect(ardenti).toEqual([...sfidantiDi("fucina"), ...sfidantiDi("cava")].map((a) => a.id).concat("gaspare"));
    // Tutti gli sfidanti stanno in una regione, tranne Nico che è in cima al Faro.
    const inRegione = new Set(REGIONI_CON_PALESTRE.flatMap(sfidantiDellaRegione).map((a) => a.id));
    expect(AVVERSARI.filter((a) => !inRegione.has(a.id)).map((a) => a.id)).toEqual([FINALE]);
  });

  it("le tre regioni sono sempre aperte; il Faro solo con sei sigilli, e lo dice", () => {
    const p = conMazzo();
    for (const r of REGIONI_CON_PALESTRE) expect(regioneAperta(p, r).si, r.id).toBe(true);
    const chiuso = regioneAperta({ sigilli: ["brace", "pietra"] }, regione("faro"));
    expect(chiuso).toEqual({ si: false, perche: "Servono tutti e sei i sigilli: ne hai 2." });
    expect(regioneAperta({ sigilli: [...TIPI] }, regione("faro")).si).toBe(true);
  });

  it("le isole della mappa stanno dentro l'immagine, e ce n'è una per palestra", () => {
    const tutte = [...POSTI.palestre, POSTI.campione, POSTI.faro];
    for (const { x, y } of tutte) {
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThan(100);
      expect(y).toBeGreaterThan(0);
      expect(y).toBeLessThan(100);
    }
    expect(POSTI.palestre.length).toBeGreaterThanOrEqual(Math.max(...REGIONI.map((r) => r.palestre.length)));
    // 16:9 come il file di design «Mamono Isole» e come lo schermo.
    expect(MISURA_MAPPA.larghezza / MISURA_MAPPA.altezza).toBeCloseTo(16 / 9);
  });

  it("ogni regione ha il suo posto nell'Officina, alla misura della mappa", () => {
    const voci = catalogo().filter((a) => a.cartella === "regioni");
    expect(voci.map((a) => a.nome).sort()).toEqual(REGIONI.map((r) => r.id).sort());
    for (const a of voci) expect(a.etichetta).toBe(regione(a.nome).nome);
  });
});

describe("la partita ricorda la regione", () => {
  it("una partita nuova non ne ha; sceglierla la segna, e sceglierla di nuovo non cambia niente", () => {
    const p = conMazzo();
    expect(p.regione).toBeNull();
    const q = scegliRegione(p, "verdi");
    expect(q.regione).toBe("verdi");
    expect(p.regione).toBeNull();
    expect(scegliRegione(q, "verdi")).toBe(q);
    expect(partitaValida(JSON.parse(JSON.stringify(q)))).toBe(true);
  });

  it("un salvataggio del mondo a caselle perde posizione, nome e luccichii, e tiene tutto il resto", () => {
    const nuova = esitoDuello(conMazzo(), "rocco", "vinto").partita;
    const vecchia = {
      ...structuredClone(nuova),
      nome: "Ada",
      posizione: { mappa: "porto", x: 3, y: 4, verso: "giu" },
      trovati: { "fucina-1": true },
      regione: undefined,
    } as unknown as Partita;
    expect(partitaValida(vecchia)).toBe(true);
    const p = normalizzaPartita(vecchia);
    for (const k of ["nome", "posizione", "trovati"]) expect(k in p, k).toBe(false);
    expect(p.regione).toBeNull();
    expect(p.vittorie).toEqual(nuova.vittorie);
    expect(p.collezione).toEqual(nuova.collezione);
    expect(p.conchiglie).toBe(nuova.conchiglie);
  });

  it("le sfide di oggi fissate su sfidanti che non esistono più si ripescano, invece di rompere la regione", () => {
    const giorno = "2026-12-06";
    const base = esitoDuello(conMazzo(), "rocco", "vinto").partita;
    const vecchia = { ...structuredClone(base), sfide: { giorno, avversari: ["teo", "nico", "rocco"], vinte: [] } } as Partita;
    expect(() => sfideDelGiorno(vecchia, giorno)).not.toThrow();
    expect(sfideDelGiorno(vecchia, giorno).map((s) => s.avversario)).toEqual(["rocco", "rocco", "rocco"]);
    const p = normalizzaPartita(vecchia);
    expect(p.sfide.avversari).toEqual([]);
    expect(fissaGiorno(p, giorno).sfide.avversari).toEqual(["rocco", "rocco", "rocco"]);
    // Quelli ancora veri restano com'erano.
    const buona = { ...structuredClone(base), sfide: { giorno, avversari: ["rocco", "rocco", "rocco"], vinte: [] } } as Partita;
    expect(normalizzaPartita(buona).sfide.avversari).toEqual(["rocco", "rocco", "rocco"]);
  });

  it("«Giro dell'arcipelago» conta gli sfidanti delle tre regioni, campioni compresi", () => {
    const giro = obiettivo("tutti-gli-sfidanti");
    const tutti = REGIONI_CON_PALESTRE.flatMap(sfidantiDellaRegione);
    expect(giro.misura(conMazzo()).totale).toBe(tutti.length);
    let p = conMazzo();
    for (const a of tutti) p = esitoDuello(p, a.id, "vinto").partita;
    expect(giro.misura(p).fatto).toBe(tutti.length);
  });
});

describe("i ritratti disegnati dal codice", () => {
  // Dal 12/12/2026 il ritratto è un primo piano 32×32 disegnato a strati (`volto-pixel.ts`), in
  // stile anime fantasy: non più la figura 16×16 degli sprite del mondo ricolorata, e dal
  // pomeriggio nemmeno il mezzo busto «occidentale» con gli occhi di tre quadretti. Queste prove
  // tengono ferme le cose che a occhio si perdono per prime quando si ritocca un volto.
  const N = LATO_GRIGLIA;

  it("la griglia è 32×32 e non resta nessuna cella vuota", () => {
    expect(N).toBe(32);
    for (const p of PERSONAGGI) {
      const celle = celleRitratto(p.aspetto);
      expect(celle, p.id).toHaveLength(N * N);
      expect(celle.every((c) => /^#[0-9a-f]{6}$/.test(c)), p.id).toBe(true);
    }
  });

  it("i 23 ritratti sono tutti diversi, e lo sono già dalla SAGOMA (non solo dal colore)", () => {
    // La sagoma è la figura senza contorno né sfondo: se due coincidono, a 32 pixel in cima al
    // duello i due personaggi si distinguono solo dalla tinta, che era il difetto dei volti vecchi.
    const ritratti = new Set(PERSONAGGI.map((p) => celleRitratto(p.aspetto).join("")));
    expect(PERSONAGGI).toHaveLength(23);
    expect(ritratti.size).toBe(PERSONAGGI.length);
    // «Diverse» non basta: due sagome che cambiano per tre celle a schermo sono la stessa. La
    // soglia è 12 celle; la coppia più vicina oggi ne ha 21 (Silvano e Nadia, gli stessi capelli
    // lunghi: lui ha in più orecchie a punta e foglie). Coi volti di prima Nadia e Selene ne
    // avevano ZERO (stessa chioma, la tiara tutta dentro), e in questo stile è ricapitato con
    // Nadia e Corvina, a 13: per questo il cappuccio si allarga in alto e si stringe al collo.
    const sagome = PERSONAGGI.map((p) => sagomaRitratto(p.aspetto));
    for (let i = 0; i < sagome.length; i++) {
      for (let j = i + 1; j < sagome.length; j++) {
        const diverse = sagome[i].filter((c, k) => c !== sagome[j][k]).length;
        expect(diverse, `${PERSONAGGI[i].id} e ${PERSONAGGI[j].id}`).toBeGreaterThanOrEqual(12);
      }
    }
  });

  it("lo stesso personaggio dà sempre lo stesso ritratto", () => {
    // Niente caso nel disegno: il ritratto finisce in una cache e in un data URL, e due chiamate
    // che differissero farebbero «tremare» il volto fra uno schermo e l'altro.
    for (const p of PERSONAGGI) expect(celleRitratto(structuredClone(p.aspetto)), p.id).toEqual(celleRitratto(p.aspetto));
  });

  it("ogni cella ha un colore della tavolozza del personaggio", () => {
    for (const p of PERSONAGGI) {
      const tavolozza = new Set(Object.values(tinteRitratto(p.aspetto)));
      const fuori = [...new Set(celleRitratto(p.aspetto))].filter((c) => !tavolozza.has(c));
      expect(fuori, p.id).toEqual([]);
    }
  });

  it("la figura ha il contorno: dove tocca di lato una cella vuota, quella è inchiostro", () => {
    for (const p of PERSONAGGI) {
      const celle = celleRitratto(p.aspetto);
      const figura = sagomaRitratto(p.aspetto);
      const inchiostro = tinteRitratto(p.aspetto).inchiostro;
      const piena = (x: number, y: number) => x >= 0 && y >= 0 && x < N && y < N && figura[y * N + x];
      let bordo = 0;
      for (let y = 0; y < N; y++) {
        for (let x = 0; x < N; x++) {
          if (figura[y * N + x]) continue;
          if (!(piena(x - 1, y) || piena(x + 1, y) || piena(x, y - 1) || piena(x, y + 1))) continue;
          bordo++;
          expect(celle[y * N + x], `${p.id} (${x},${y})`).toBe(inchiostro);
        }
      }
      // Testa, spalle e collo: il giro del contorno è lungo almeno una sessantina di celle.
      expect(bordo, p.id).toBeGreaterThan(60);
      // E la figura riempie il riquadro senza mangiarselo: fra un quarto e due terzi delle celle.
      const piene = figura.filter(Boolean).length;
      expect(piene, p.id).toBeGreaterThan((N * N) / 4);
      expect(piene, p.id).toBeLessThan((N * N * 2) / 3);
    }
  });

  it("gli occhi sono grandi, alla stessa altezza per tutti, col ciglio, l'iride a due toni e il riflesso", () => {
    // Sono gli occhi a fare «anime»: se un ritocco li rimpicciolisce o li sposta, il volto torna
    // quello di prima senza che nessun'altra prova se ne accorga. `OCCHI` dice dove stanno; chi
    // porta il ciuffo sull'occhio (la frangia «lato», cioè Nico) ne mostra uno solo, il sinistro.
    for (const p of PERSONAGGI) {
      const T = tinteRitratto(p.aspetto);
      const celle = celleRitratto(p.aspetto);
      const occhi = p.aspetto.frangia === "lato" || (p.aspetto.acconciatura === "lato" && !p.aspetto.frangia) ? [OCCHI.sinistro] : [OCCHI.sinistro, OCCHI.destro];
      for (const [x0, x1] of occhi) {
        const dove = `${p.id}, occhio da ${x0}`;
        const riga = (y: number) => celle.slice(y * N + x0, y * N + x1 + 1);
        // Il ciglio è alla stessa riga per tutti; chi ha gli occhi socchiusi lo ha una riga più giù.
        const ciglio = OCCHI.ciglio + (p.aspetto.sguardo === "socchiusi" ? 1 : 0);
        expect(riga(ciglio).filter((c) => c === T.ciglio).length, dove).toBeGreaterThanOrEqual(3);
        // Sotto il ciglio: il riflesso bianco e l'iride scura, poi la pupilla, poi l'iride piena.
        expect(riga(ciglio + 1).includes(T.bianco), dove).toBe(true);
        expect(riga(ciglio + 1).includes(T.irideScura), dove).toBe(true);
        expect(riga(ciglio + 2).includes(T.pupilla) || riga(ciglio + 2).includes(T.iride), dove).toBe(true);
        // E grandi: fra ciglio, bianco e iride almeno dieci celle, larghi almeno quattro colonne
        // (gli occhi di prima ne avevano sei in tutto, su tre colonne).
        const tinte = new Set([T.ciglio, T.sclera, T.scleraOmbra, T.bianco, T.iride, T.irideScura, T.irideLuce, T.pupilla]);
        let piene = 0;
        const colonne = new Set<number>();
        for (let y = OCCHI.alto; y <= OCCHI.basso; y++) {
          riga(y).forEach((c, i) => {
            if (!tinte.has(c)) return;
            piene++;
            colonne.add(i);
          });
        }
        expect(piene, dove).toBeGreaterThanOrEqual(10);
        expect(colonne.size, dove).toBeGreaterThanOrEqual(4);
      }
    }
  });

  it("l'iride ha i suoi toni e non si confonde né col ciglio né col bianco", () => {
    // I toni dell'occhio escono dal colore dell'iride: se due coincidessero (un'iride quasi nera,
    // o quasi bianca) l'occhio tornerebbe una macchia sola.
    for (const p of PERSONAGGI) {
      const T = tinteRitratto(p.aspetto);
      const toni = [T.ciglio, T.pupilla, T.irideScura, T.iride, T.irideLuce, T.scleraOmbra, T.sclera, T.bianco];
      expect(new Set(toni).size, p.id).toBe(toni.length);
    }
  });

  it("chi sfida qualcuno ha un ritratto", () => {
    const ids = new Set(PERSONAGGI.map((p) => p.id));
    for (const a of AVVERSARI) expect(ids.has(spriteDi(a.id)), a.id).toBe(true);
  });
});
