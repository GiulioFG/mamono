import { describe, expect, it } from "vitest";
import { AVVERSARI, FINALE, MAESTRI, PALESTRE, avversario, palestra } from "../src/avventura/avversari.ts";
import { obiettivo } from "../src/avventura/obiettivi.ts";
import { esitoDuello, leggiSalvataggio, nuovaPartita, partitaValida, scegliMazzoIniziale, traversataVuota, type Partita } from "../src/avventura/partita.ts";
import { REGIONI } from "../src/avventura/regioni.ts";
import {
  CORNICI,
  GUADAGNI_TRAVERSATA,
  SFIDANTI_TRAVERSATA,
  corniceDi,
  corniciDellaCarta,
  esitoTraversata,
  premioTraversata,
  puoSfidareInTraversata,
  regioneApertaInTraversata,
  sfidanteTraversata,
  traversataAperta,
} from "../src/avventura/traversata.ts";
import { ID_AIUTI, ID_CARTE, carta, cartaCreatura, eBase } from "../src/carte/carte.ts";
import { FORME } from "../src/carte/forme.ts";
import { problemiMazzo } from "../src/carte/mazzi.ts";
import type { Ruolo } from "../src/carte/modello.ts";
import { leggiPartitaDaFile } from "../src/schermi/stato.ts";

const conMazzo = () => scegliMazzoIniziale(nuovaPartita(7), "ondina");
const leggendarie = (m: string[]) => m.filter((id) => !eBase(id) && ID_CARTE.includes(id) && !ID_AIUTI.includes(id));

/** Una partita che ha finito la prima traversata: tutti battuti una volta, nell'ordine di `AVVERSARI`. */
function dopoNico(): Partita {
  let p = conMazzo();
  for (const a of AVVERSARI) p = esitoDuello(p, a.id, "vinto").partita;
  return p;
}

describe("la Seconda traversata: gli sfidanti", () => {
  it("la prima traversata non cambia: AVVERSARI ha la stessa impronta di prima della fase 7", async () => {
    // Impronta di `JSON.stringify(AVVERSARI)` su main (80177cb). Se cambia, è cambiata la prima
    // traversata: i mazzi della Seconda stanno in `traversata.ts`, non qui.
    const byte = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify(AVVERSARI)));
    const impronta = [...new Uint8Array(byte)].map((x) => x.toString(16).padStart(2, "0")).join("");
    expect(impronta).toBe("ef270bc371243c9f3fded1d15893460a7f07f6c74448af68fcf1f19634525e87");
  });

  it("stessi sfidanti, stesso ordine e stesso posto; tutti al livello 3, con un mazzo loro", () => {
    expect(SFIDANTI_TRAVERSATA.map((a) => a.id)).toEqual(AVVERSARI.map((a) => a.id));
    for (const [i, s] of SFIDANTI_TRAVERSATA.entries()) {
      const a = AVVERSARI[i];
      const { livello, mazzo, ...resto } = s;
      const { livello: _l, mazzo: _m, ...restoPrima } = a;
      expect(resto, a.id).toEqual(restoPrima);
      expect(livello, a.id).toBe(3);
      expect(mazzo, a.id).not.toEqual(a.mazzo);
      expect(sfidanteTraversata(a.id), a.id).toBe(s);
    }
    // Sono copie: il mazzo della Seconda non è lo stesso array della prima.
    expect(SFIDANTI_TRAVERSATA[0].mazzo).not.toBe(AVVERSARI[0].mazzo);
    expect(() => sfidanteTraversata("nessuno")).toThrow();
  });

  it("mazzi validi: 20 carte, almeno 6 basi, i ruoli in parti uguali", () => {
    for (const s of SFIDANTI_TRAVERSATA) {
      expect(problemiMazzo(s.mazzo), s.id).toEqual([]);
      const basi = s.mazzo.filter(eBase);
      expect(basi.length, s.id).toBeGreaterThanOrEqual(6);
      const quanti: Record<Ruolo, number> = { "due-evoluzioni": 0, "una-evoluzione": 0, "solo-base": 0 };
      for (const id of basi) quanti[cartaCreatura(id).ruolo!]++;
      expect(new Set(Object.values(quanti)).size, `${s.id}: ${JSON.stringify(quanti)}`).toBe(1);
    }
  });

  it("ognuno gioca il tipo della sua palestra (i campioni quelli della regione, Nico Tuono e Ombra)", () => {
    for (const s of SFIDANTI_TRAVERSATA) {
      const pa = PALESTRE.find((x) => x.id === s.luogo);
      const tipi = pa ? [pa.tipo] : s.id === FINALE ? (["tuono", "ombra"] as const) : REGIONI.find((r) => r.id === s.luogo)!.tipi;
      const suoi = new Set(s.mazzo.filter(eBase).map((id) => cartaCreatura(id).tipo));
      for (const t of tipi) expect(suoi.has(t), `${s.id} ${t}`).toBe(true);
    }
  });

  it("più forti della prima: almeno una leggendaria in più, Tamburo ed Esca a chi conta, niente Ancora né Lente", () => {
    for (const s of SFIDANTI_TRAVERSATA) {
      const a = avversario(s.id);
      expect(leggendarie(s.mazzo).length, s.id).toBe(leggendarie(a.mazzo).length + (a.livello === 1 ? 1 : a.livello === 2 ? 2 : 1));
      expect(s.mazzo.filter(eBase).length, s.id).toBeGreaterThanOrEqual(a.mazzo.filter(eBase).length);
      for (const debole of ["ancora", "lente"]) expect(s.mazzo, s.id).not.toContain(debole);
      if (a.livello > 1) for (const raro of ["tamburo", "esca"]) expect(s.mazzo, s.id).toContain(raro);
    }
    expect(leggendarie(sfidanteTraversata(FINALE).mazzo).sort()).toEqual(["fornace", "tempestra", "vorago"]);
  });

  it("Brunilde e Folco più leggeri (11/12/2026): gli aiuti dell'Utility con la Rete, quattro rari come gli altri maestri", () => {
    // Con Fionda, Pugno di sabbia, Zaino e Borraccia i due maestri Aggro erano più duri dei
    // campioni (brief §18, «Brunilde e Folco più leggeri»). Se rientrano, va rifatta la misura.
    const aiuti = (id: string) => sfidanteTraversata(id).mazzo.filter((x) => ID_AIUTI.includes(x)).sort();
    const utility = aiuti("marina");
    for (const id of ["brunilde", "folco"]) {
      expect(aiuti(id), id).toEqual([...utility.filter((x) => x !== "ricordo"), "rete"].sort());
      expect(aiuti(id).filter((x) => carta(x).rarita === "rara"), id).toEqual(["esca", "nebbia", "tamburo", "vento-nuovo"]);
    }
  });
});

describe("la Seconda traversata: quando si apre e chi si sfida", () => {
  it("si apre battendo Nico la prima volta; prima ogni sfida dice perché", () => {
    const p = conMazzo();
    const chiusa = traversataAperta(p);
    expect(chiusa).toEqual({ si: false, perche: "Si apre quando batti Nico in cima al Faro." });
    expect(puoSfidareInTraversata(p, "rocco")).toEqual(chiusa);
    expect(traversataAperta(dopoNico())).toEqual({ si: true });
  });

  it("il maestro aspetta i membri battuti QUI, il campione i sigilli d'argento, Nico tutti e sei", () => {
    let p = dopoNico();
    expect(puoSfidareInTraversata(p, "rocco").si).toBe(true);
    // I sigilli d'oro e le vittorie della prima non aprono niente nella Seconda.
    expect(puoSfidareInTraversata(p, "brunilde")).toEqual({ si: false, perche: "Prima devi battere Rocco e Lia." });
    expect(puoSfidareInTraversata(p, "gaspare")).toEqual({ si: false, perche: "Servono i 2 sigilli d'argento della regione: ne hai 0." });
    expect(puoSfidareInTraversata(p, FINALE)).toEqual({ si: false, perche: "Servono tutti e sei i sigilli d'argento: ne hai 0." });
    p = esitoTraversata(p, "rocco", "vinto").partita;
    expect(puoSfidareInTraversata(p, "brunilde")).toEqual({ si: false, perche: "Prima devi battere Lia." });
    p = esitoTraversata(p, "lia", "vinto").partita;
    expect(puoSfidareInTraversata(p, "brunilde").si).toBe(true);
    p = esitoTraversata(p, "brunilde", "vinto").partita;
    expect(puoSfidareInTraversata(p, "gaspare")).toEqual({ si: false, perche: "Servono i 2 sigilli d'argento della regione: ne hai 1." });
    // Senza un mazzo valido non si sfida, come nella prima.
    expect(puoSfidareInTraversata({ ...p, mazzi: p.mazzi.map((m) => ({ ...m, carte: [] })) }, "rocco").si).toBe(false);
  });

  it("le tre isole sono aperte, il Faro della Seconda chiede i sei sigilli d'argento", () => {
    const faro = REGIONI.find((r) => !r.palestre.length)!;
    expect(regioneApertaInTraversata(conMazzo(), REGIONI[0])).toEqual(traversataAperta(conMazzo()));
    let p = dopoNico();
    for (const r of REGIONI.filter((x) => x.palestre.length)) expect(regioneApertaInTraversata(p, r), r.id).toEqual({ si: true });
    expect(regioneApertaInTraversata(p, faro)).toEqual({ si: false, perche: "Servono tutti e sei i sigilli d'argento: ne hai 0." });
    for (const m of MAESTRI) p = esitoTraversata(p, m.id, "vinto").partita;
    expect(regioneApertaInTraversata(p, faro)).toEqual({ si: true });
    expect(puoSfidareInTraversata(p, FINALE).si).toBe(true);
  });
});

describe("la Seconda traversata: l'esito e i premi", () => {
  it("prima vittoria, rivincita, sconfitta, pareggio: Monetine, buste, sigillo d'argento e cornice", () => {
    let p = dopoNico();
    const prima = { ...p };
    const membro = esitoTraversata(p, "rocco", "vinto");
    expect([membro.primaVittoria, membro.conchiglie, membro.sigillo, membro.cornice]).toEqual([true, GUADAGNI_TRAVERSATA.primaVittoria, null, null]);
    expect(membro.buste).toEqual(avversario("rocco").buste);
    p = esitoTraversata(membro.partita, "lia", "vinto").partita;
    const conchiglie = p.conchiglie;
    const maestro = esitoTraversata(p, "brunilde", "vinto");
    expect(maestro.sigillo).toBe("brace");
    expect(maestro.cornice?.id).toBe("fucina");
    expect(maestro.conchiglie).toBe(GUADAGNI_TRAVERSATA.primaVittoriaMaestro);
    expect(maestro.partita.conchiglie - conchiglie).toBe(GUADAGNI_TRAVERSATA.primaVittoriaMaestro);
    expect(maestro.partita.contatori.conchiglieGuadagnate - p.contatori.conchiglieGuadagnate).toBe(GUADAGNI_TRAVERSATA.primaVittoriaMaestro);
    expect(maestro.partita.traversata).toEqual({ sigilli: ["brace"], vittorie: { rocco: 1, lia: 1, brunilde: 1 }, sconfitte: {}, cornici: ["fucina"] });
    const rivincita = esitoTraversata(maestro.partita, "brunilde", "vinto");
    expect([rivincita.primaVittoria, rivincita.conchiglie, rivincita.sigillo, rivincita.cornice]).toEqual([false, GUADAGNI_TRAVERSATA.rivincita, null, null]);
    expect(rivincita.buste).toEqual([avversario("brunilde").rivincita]);
    expect(rivincita.partita.traversata.sigilli).toEqual(["brace"]);
    const persa = esitoTraversata(p, "brunilde", "perso");
    expect([persa.buste, persa.conchiglie, persa.partita.traversata.sconfitte]).toEqual([[], GUADAGNI_TRAVERSATA.sconfitta, { brunilde: 1 }]);
    const pari = esitoTraversata(p, "brunilde", "pareggio");
    expect([pari.buste, pari.conchiglie]).toEqual([[], GUADAGNI_TRAVERSATA.pareggio]);
    // Chi si arrende perde come gli altri, ma senza le Monetine della sconfitta (12/12/2026).
    const resa = esitoTraversata(p, "brunilde", "perso", undefined, true);
    expect([resa.buste, resa.conchiglie, resa.partita.conchiglie, resa.partita.traversata.sconfitte]).toEqual([[], 0, p.conchiglie, { brunilde: 1 }]);
    // La prima traversata resta com'era: sigilli d'oro, vittorie, sconfitte e storia.
    for (const e of [membro, maestro, rivincita, persa, pari]) {
      expect(e.partita.sigilli).toEqual(prima.sigilli);
      expect(e.partita.vittorie).toEqual(prima.vittorie);
      expect(e.partita.sconfitte).toEqual(prima.sconfitte);
      expect(e.partita.storia).toEqual(prima.storia);
    }
    // Le carte del mazzo nuovo di Brunilde diventano viste (la Tempestra non c'era nel suo di prima).
    expect(maestro.partita.viste.tempestra).toBe(true);
  });

  it("paga più della prima per ogni esito, e la scheda dice cosa si vince adesso", () => {
    const g = GUADAGNI_TRAVERSATA;
    const p = dopoNico();
    expect(premioTraversata(p, "rocco")).toEqual({ conchiglie: g.primaVittoria, buste: avversario("rocco").buste, cornice: null });
    expect(premioTraversata(p, "gaspare")).toEqual({ conchiglie: g.primaVittoriaMaestro, buste: avversario("gaspare").buste, cornice: corniceDi("gaspare") });
    const q = esitoTraversata(p, "gaspare", "vinto").partita;
    expect(premioTraversata(q, "gaspare")).toEqual({ conchiglie: g.rivincita, buste: [avversario("gaspare").rivincita], cornice: null });
    // Il confronto con la prima: gli stessi esiti, sugli stessi sfidanti.
    for (const [id, esito] of [["rocco", "vinto"], ["brunilde", "vinto"], ["rocco", "perso"], ["rocco", "pareggio"]] as const) {
      const base = conMazzo();
      expect(esitoTraversata(base, id, esito).conchiglie, `${id} ${esito}`).toBeGreaterThan(esitoDuello(base, id, esito).conchiglie);
    }
  });

  it("un sigillo o una cornice persi si riprendono alla vittoria dopo", () => {
    let p = dopoNico();
    for (const id of ["rocco", "lia", "brunilde"]) p = esitoTraversata(p, id, "vinto").partita;
    const senza = { ...p, traversata: { ...p.traversata, sigilli: [], cornici: [] } };
    const e = esitoTraversata(senza, "brunilde", "vinto");
    expect([e.primaVittoria, e.sigillo, e.cornice?.id]).toEqual([false, "brace", "fucina"]);
  });

  it("le evoluzioni del duello contano per gli obiettivi come nella prima traversata", () => {
    const fase2 = Object.keys(FORME).find((k) => FORME[k].fase === 2)!;
    const registro = [{ v: "evolve" as const, lato: 0 as const, carta: fase2 }];
    const p = dopoNico();
    const qui = esitoTraversata(p, "rocco", "vinto", registro).partita.contatori;
    const prima = esitoDuello(p, "rocco", "vinto", registro).partita.contatori;
    expect({ ...qui, conchiglieGuadagnate: 0 }).toEqual({ ...prima, conchiglieGuadagnate: 0 });
    expect(qui.fasi2 - p.contatori.fasi2).toBe(1);
  });

  it("le vittorie della traversata contano negli obiettivi delle vittorie", () => {
    let p = conMazzo();
    p = { ...p, traversata: { ...traversataVuota(), vittorie: { rocco: 3, lia: 2 } }, vittorie: { rocco: 5 } };
    expect(obiettivo("dieci-vittorie").misura(p)).toEqual({ fatto: 10, totale: 10 });
  });
});

describe("la Seconda traversata: le cornici", () => {
  it("dieci: una per maestro, una per campione e quella del Faro, e ogni carta dell'album ne porta una sola", () => {
    expect(CORNICI.map((c) => c.nome)).toEqual([
      "Cornice della Fucina",
      "Cornice della Cava",
      "Cornice della Serra",
      "Cornice della Torre dei Venti",
      "Cornice del Porto",
      "Cornice della Biblioteca",
      "Cornice di Gaspare",
      "Cornice di Selene",
      "Cornice di Aurelio",
      "Cornice del Faro",
    ]);
    expect(new Set(CORNICI.map((c) => c.id)).size).toBe(CORNICI.length);
    const tutte = CORNICI.flatMap((c) => c.carte);
    expect(tutte.length).toBe(new Set(tutte).size);
    expect([...tutte].sort()).toEqual([...ID_CARTE].sort());
    for (const m of MAESTRI) {
      const c = corniceDi(m.id)!;
      expect(c.carte.map((id) => cartaCreatura(id).tipo), m.id).toEqual([palestra(m.luogo).tipo, palestra(m.luogo).tipo, palestra(m.luogo).tipo]);
    }
    expect(corniceDi("rocco")).toBeNull();
    expect(corniceDi("gaspare")!.carte).toEqual(["fornace"]);
  });

  it("una carta mostra solo le cornici riscosse", () => {
    let p = dopoNico();
    expect(corniciDellaCarta(p, "favillo")).toEqual([]);
    for (const id of ["rocco", "lia", "brunilde"]) p = esitoTraversata(p, id, "vinto").partita;
    expect(corniciDellaCarta(p, "favillo").map((c) => c.id)).toEqual(["fucina"]);
    expect(corniciDellaCarta(p, "grevo")).toEqual([]);
  });
});

describe("la Seconda traversata nel salvataggio", () => {
  it("un salvataggio di prima della fase 7 si legge come prima, con la traversata vuota", () => {
    const { traversata: _t, ...vecchia } = dopoNico();
    const daDisco = JSON.parse(JSON.stringify(vecchia)) as unknown;
    expect(partitaValida(daDisco)).toBe(true);
    const { partita, conchiglie } = leggiSalvataggio(daDisco as Partita);
    expect(conchiglie).toBe(0);
    expect(partita.traversata).toEqual(traversataVuota());
    expect({ ...partita, traversata: undefined }).toEqual({ ...vecchia, traversata: undefined });
  });

  it("uno stato rovinato tiene solo quello che si legge", () => {
    const p = dopoNico();
    const rovinata = {
      ...p,
      traversata: {
        sigilli: ["brace", "oro", 3, "brace", "marea"],
        vittorie: { rocco: 2, nessuno: 1, lia: -1, dante: 1.5, ugo: "tre", olga: 0 },
        sconfitte: null,
        cornici: ["fucina", 4, "fucina"],
      },
    } as unknown as Partita;
    expect(leggiSalvataggio(rovinata).partita.traversata).toEqual({ sigilli: ["brace", "marea"], vittorie: { rocco: 2 }, sconfitte: {}, cornici: ["fucina"] });
    expect(leggiSalvataggio({ ...p, traversata: "boh" } as unknown as Partita).partita.traversata).toEqual(traversataVuota());
  });

  it("torna uguale da JSON e da file", async () => {
    let p = dopoNico();
    for (const id of ["rocco", "lia", "brunilde"]) p = esitoTraversata(p, id, "vinto").partita;
    const testo = JSON.stringify(p);
    expect(leggiSalvataggio(JSON.parse(testo) as Partita).partita.traversata).toEqual(p.traversata);
    const letta = await leggiPartitaDaFile(new File([testo], "partita.json"));
    expect(letta?.partita.traversata).toEqual(p.traversata);
    expect(letta?.partita.vittorie).toEqual(p.vittorie);
    const vecchia = await leggiPartitaDaFile(new File([JSON.stringify({ ...p, traversata: undefined })], "vecchia.json"));
    expect(vecchia?.partita.traversata).toEqual(traversataVuota());
  });
});
