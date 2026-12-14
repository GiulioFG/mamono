import { describe, expect, it } from "vitest";
import { AVVERSARI } from "../src/avventura/avversari.ts";
import { carta, eBase, ID_AIUTI, ID_CREATURE_CARTE } from "../src/carte/carte.ts";
import { evoluzioniDi, forma, idRisveglio } from "../src/carte/forme.ts";
import { MAZZI_INIZIALI } from "../src/carte/mazzi.ts";
import type { CartaAiuto } from "../src/carte/modello.ts";
import { TETTO_BONUS, TURNO_ARRIVO_EVENTO } from "../src/carte/numeri.ts";
import { CAMPI_NASCOSTI_ALL_IA, modificheViste, mossaIA, preparaIA, turnoIA, type Livello } from "../src/duello/ia.ts";
import {
  basiInMano,
  bersagliAiuto,
  calcolaColpo,
  chiTocca,
  costoMossa,
  costoRitirata,
  dannoAtteso,
  esegui,
  EVENTI,
  nuovoDuello,
  possibili,
  prepara,
  pvMassimi,
  pvRimasti,
  type Azione,
  type Evento,
  type Lato,
  type Modifiche,
  type StatoDuello,
  type Voce,
} from "../src/duello/regole.ts";
import { TIPI, type Tipo } from "../src/motore/tipi.ts";
import { aggiungiStelle, modificheDi, potenziabile, stelleDelDuello, testoPotenziamento, type Equipaggiamento } from "../src/scalata/modifiche.ts";
import { NINNOLI } from "../src/scalata/ninnoli.ts";
import { AIUTI_POTENZIATI, DANNO_PER_STELLA, MANA_ALBA, PV_POTENZIAMENTO, STELLE_MASSIME } from "../src/scalata/numeri.ts";
import { giocaDuello, inGioco, tavolo } from "./scalata-aiuto.ts";

/**
 * Le modifiche della Scalata dentro il duello (brief §8.1, fase 5 passo A): ogni ninnolo e ogni
 * potenziamento in un duello vero, le stelle dei veterani dalla causa dei KO, il tetto dei bonus.
 * Che il duello dell'avventura resti identico lo prova l'impronta del registro (vedi il brief, §16);
 * qui c'è la guardia leggera: senza modifiche nello stato non compare niente di nuovo.
 */

/** L'equipaggiamento della run con soltanto quello che il test dice (compagno Favillo). */
function equip(e: Partial<Equipaggiamento>): Equipaggiamento {
  return { compagno: "favillo", baseCercata: "favillo", ninnoli: [], potenziate: [], stelle: {}, ...e };
}

/** Le modifiche [tue, sue] con l'equipaggiamento `e` per te e niente per l'avversario. */
const mie = (e: Partial<Equipaggiamento>): [Modifiche, Modifiche] => [modificheDi(equip(e)), {}];

/** Un duello appena cominciato, coi campi preparati (la prima base di ognuno, niente panchina). */
function preparato(seme: number, modifiche?: [Modifiche, Modifiche], mazzi: [string[], string[]] = [MAZZI_INIZIALI[0].carte, MAZZI_INIZIALI[1].carte]): StatoDuello {
  let s = nuovoDuello({ seme, mazzi, nomi: ["Tu", "Rino"], modifiche });
  s = prepara(s, 0, basiInMano(s.giocatori[0])[0], basiInMano(s.giocatori[0]).slice(1, 3));
  return prepara(s, 1, basiInMano(s.giocatori[1])[0]);
}

/** Il primo seme da `da` in su con cui comincia `lato`. */
function semeCheComincia(lato: 0 | 1, da = 1): number {
  for (let seme = da; ; seme++) if (nuovoDuello({ seme, mazzi: [MAZZI_INIZIALI[0].carte, MAZZI_INIZIALI[1].carte], nomi: ["A", "B"] }).primo === lato) return seme;
}

/** Il colpo della tua attiva sulla sua. */
const colpo = (s: StatoDuello) => calcolaColpo(s, 0, s.giocatori[0].attiva!, s.giocatori[1].attiva!).danno;

/** Una base del tipo `t`, e una creatura che non ha né debolezza né resistenza verso `t`. */
function baseDi(t: Tipo): string {
  return ID_CREATURE_CARTE.find((id) => eBase(id) && forma(id).tipo === t)!;
}
function neutraPer(t: Tipo): string {
  return ID_CREATURE_CARTE.find((id) => eBase(id) && forma(id).debolezza !== t && forma(id).resistenza !== t && forma(id).tipo !== t && forma(id).pv >= 100)!;
}

const ko = (s: StatoDuello) => s.registro.filter((v): v is Extract<Voce, { v: "ko" }> => v.v === "ko");

describe("i ninnoli nel duello", () => {
  it("l'Alba: al tuo primo turno hai 2 mana invece di 1, e l'avversario no", () => {
    const seme = semeCheComincia(0);
    expect(preparato(seme).giocatori[0].mana).toBe(1);
    const s = preparato(seme, mie({ ninnoli: ["alba"] }));
    expect(s.turno).toBe(1);
    expect(s.giocatori[0].mana).toBe(MANA_ALBA);
    // Quando comincia l'altro, il suo primo turno resta a 1 mana: le sue modifiche sono vuote.
    const t = preparato(semeCheComincia(1), mie({ ninnoli: ["alba"] }));
    expect(t.diTurno).toBe(1);
    expect(t.giocatori[1].mana).toBe(1);
  });

  it("i Sandali: la ritirata non costa mana, solo a te", () => {
    const opzioni = { mio: inGioco("favillo"), suo: inGioco("tizzone"), panchinaMia: [inGioco("scattino")], mana: 0 };
    const senza = tavolo(opzioni);
    expect(possibili(senza, 0).some((m) => m.a === "ritirata")).toBe(false);
    const s = tavolo({ ...opzioni, mio: inGioco("favillo"), panchinaMia: [inGioco("scattino")], modifiche: mie({ ninnoli: ["sandali"] }) });
    expect(costoRitirata(s, 0)).toBe(0);
    expect(costoRitirata(s, 1)).toBe(1);
    const dopo = esegui(s, 0, { a: "ritirata", panchina: 0 });
    expect(dopo.giocatori[0].attiva!.carta).toBe("scattino");
    expect(dopo.giocatori[0].mana).toBe(0);
  });

  it("il Sonaglio: la base cercata è sempre nella mano iniziale, e il mazzo non si accorcia", () => {
    const mazzo = MAZZI_INIZIALI[1].carte;
    let senzaInMano = 0;
    for (let seme = 1; seme <= 40; seme++) {
      const opzioni = { seme, mazzi: [mazzo, MAZZI_INIZIALI[0].carte] as [string[], string[]], nomi: ["Tu", "Rino"] as [string, string] };
      if (!nuovoDuello(opzioni).giocatori[0].mano.includes("felcina")) senzaInMano++;
      const s = nuovoDuello({ ...opzioni, modifiche: [{ cercaBase: "felcina" }, {}] });
      const g = s.giocatori[0];
      expect(g.mano).toContain("felcina");
      expect(g.mano.length + g.mazzo.length + g.premi.length).toBe(mazzo.length);
      expect(s.registro.some((v) => v.lato === 0 && /rimescolato/.test(v.testo))).toBe(false);
    }
    // Senza il Sonaglio la stessa carta manca spesso: il ninnolo cambia davvero qualcosa.
    expect(senzaInMano).toBeGreaterThan(20);
  });

  it("il Sonaglio con una carta che non va (non nel mazzo, o non una base): la prima base del mazzo mescolato", () => {
    // Un mazzo con una base sola: «la prima base del mazzo mescolato» è lei, sempre. Senza il
    // Sonaglio arriva in mano una volta su quattro, e gli altri duelli cominciano rimescolando.
    const mazzo = ["felcina", ...ID_AIUTI.slice(0, 15)];
    const rimescola = (s: StatoDuello) => s.registro.some((v) => v.lato === 0 && /rimescolato/.test(v.testo));
    let rimescolatiSenza = 0;
    for (let seme = 1; seme <= 40; seme++) {
      const opzioni = { seme, mazzi: [mazzo, MAZZI_INIZIALI[0].carte] as [string[], string[]], nomi: ["Tu", "Rino"] as [string, string] };
      if (rimescola(nuovoDuello(opzioni))) rimescolatiSenza++;
      // «favillo» non è nel mazzo, il Taccuino non è una base, «non-esiste» non è una carta.
      for (const cercata of ["favillo", "taccuino", "non-esiste"]) {
        const s = nuovoDuello({ ...opzioni, modifiche: [{ cercaBase: cercata }, {}] });
        const g = s.giocatori[0];
        expect(g.mano, `${cercata}, seme ${seme}`).toContain("felcina");
        expect(rimescola(s)).toBe(false);
        expect(g.mano.length + g.mazzo.length + g.premi.length).toBe(mazzo.length);
      }
    }
    expect(rimescolatiSenza).toBeGreaterThan(20);
  });

  it("i sei ninnoli per tipo: 10 danni in più alle creature di quel tipo, e alle altre no", () => {
    for (const t of TIPI) {
      const mio = baseDi(t);
      const suo = neutraPer(t);
      const base = colpo(tavolo({ mio: inGioco(mio), suo: inGioco(suo) }));
      const s = tavolo({ mio: inGioco(mio), suo: inGioco(suo), modifiche: mie({ ninnoli: [`tipo-${t}`] }) });
      expect(colpo(s), t).toBe(base + 10);
      // Dentro un attacco vero il danno è quello del conto.
      const dopo = esegui(s, 0, { a: "attacca" });
      expect(dopo.registro.find((v) => v.v === "danno" && v.lato === 1)).toMatchObject({ quanto: base + 10 });
      const altro = TIPI.find((x) => x !== t)!;
      const a = baseDi(altro);
      const d = neutraPer(altro);
      const conAltro = tavolo({ mio: inGioco(a), suo: inGioco(d), modifiche: mie({ ninnoli: [`tipo-${t}`] }) });
      expect(colpo(conAltro)).toBe(colpo(tavolo({ mio: inGioco(a), suo: inGioco(d) })));
    }
  });

  it("lo Stendardo: 10 danni in più a tutte le tue creature", () => {
    for (const t of TIPI) {
      const base = colpo(tavolo({ mio: inGioco(baseDi(t)), suo: inGioco(neutraPer(t)) }));
      expect(colpo(tavolo({ mio: inGioco(baseDi(t)), suo: inGioco(neutraPer(t)), modifiche: mie({ ninnoli: ["stendardo"] }) }))).toBe(base + 10);
    }
  });

  it("la Scorza: le tue basi entrano in campo con 20 PV in più, quelle dell'avversario no", () => {
    const s = preparato(5, mie({ ninnoli: ["scorza"] }));
    const [g, a] = s.giocatori;
    for (const ig of [g.attiva!, ...g.panchina]) {
      expect(ig.pvInPiu).toBe(20);
      expect(pvRimasti(ig)).toBe(forma(ig.carta).pv + 20);
    }
    expect(a.attiva!.pvInPiu).toBeUndefined();
  });

  it("la Corteccia: le forme evolute hanno 20 PV in più, le basi no; la Regressione li toglie", () => {
    const s = tavolo({ mio: inGioco("favillo"), suo: inGioco("tizzone"), modifiche: mie({ ninnoli: ["corteccia"] }) });
    const forma1 = evoluzioniDi("favillo")[0];
    expect(s.giocatori[0].attiva!.pvInPiu).toBeUndefined();
    const dopo = esegui(s, 0, { a: "evolvi", posto: "attiva", forma: forma1 });
    expect(dopo.giocatori[0].attiva!.pvInPiu).toBe(20);
    expect(pvMassimi(dopo.giocatori[0].attiva!)).toBe(forma(forma1).pv + 20);
  });

  it("cambiando forma non si va mai KO: i danni restano sotto i PV della forma nuova", () => {
    // Una base con 100 PV in più (nessun ninnolo li dà così alti: è il caso limite) e 140 danni
    // si evolve in una forma che non ne ha.
    const forma1 = evoluzioniDi("favillo")[0];
    expect(forma(forma1).pv).toBeLessThan(150);
    const s = tavolo({ mio: inGioco("favillo", 140, 100), suo: inGioco("tizzone"), modifiche: [{ pvBasi: 100 }, {}] });
    const ig = esegui(s, 0, { a: "evolvi", posto: "attiva", forma: forma1 }).giocatori[0].attiva!;
    expect(ig.carta).toBe(forma1);
    expect(ig.danni).toBe(forma(forma1).pv - 10);
    expect(pvRimasti(ig)).toBe(10);
    // Senza modifiche i danni restano quelli di prima.
    const normale = tavolo({ mio: inGioco("favillo", 50), suo: inGioco("tizzone"), modifiche: null });
    expect(esegui(normale, 0, { a: "evolvi", posto: "attiva", forma: forma1 }).giocatori[0].attiva!.danni).toBe(50);
  });

  it("il Cuore e l'Artiglio del compagno: PV e danni in più al compagno, in tutte le sue forme", () => {
    const e = { compagno: "favillo", ninnoli: ["cuore-compagno", "artiglio-compagno"] };
    const s = tavolo({ mio: inGioco("favillo", 0, 30), suo: inGioco("tizzone"), panchinaMia: [inGioco("scattino")], manoMia: ["cenerino"], modifiche: mie(e) });
    const base = colpo(tavolo({ mio: inGioco("favillo"), suo: inGioco("tizzone") }));
    expect(colpo(s)).toBe(base + 20);
    const evoluta = esegui(s, 0, { a: "evolvi", posto: "attiva", forma: evoluzioniDi("favillo")[0] });
    expect(evoluta.giocatori[0].attiva!.pvInPiu).toBe(30);
    // Le altre carte niente.
    const evocata = esegui(s, 0, { a: "panchina", mano: 0 });
    expect(evocata.giocatori[0].panchina[1].pvInPiu).toBeUndefined();
  });

  it("i bonus della Scalata stanno dentro il tetto dei bonus, insieme alle stelle", () => {
    const tutto = mie({ ninnoli: ["tipo-brace", "stendardo", "artiglio-compagno"], stelle: { favillo: 3 } });
    expect(tutto[0].dannoTipo!.brace! + tutto[0].dannoCarta!.favillo).toBe(10 + 10 + 20 + 3 * DANNO_PER_STELLA);
    const base = colpo(tavolo({ mio: inGioco("favillo"), suo: inGioco("tizzone") }));
    expect(colpo(tavolo({ mio: inGioco("favillo"), suo: inGioco("tizzone"), modifiche: tutto }))).toBe(base + TETTO_BONUS);
  });

  it("ogni ninnolo del catalogo cambia qualcosa nelle modifiche", () => {
    for (const n of NINNOLI) expect(modificheDi(equip({ ninnoli: [n.id] })), n.id).not.toEqual({});
  });
});

describe("i potenziamenti nel duello", () => {
  it("una creatura potenziata ha 20 PV in più in tutte le sue forme", () => {
    const s = tavolo({ mio: inGioco("scattino"), suo: inGioco("tizzone"), manoMia: ["favillo"], modifiche: mie({ potenziate: ["favillo"] }) });
    const evocata = esegui(s, 0, { a: "panchina", mano: 0 });
    const favillo = evocata.giocatori[0].panchina[0];
    expect(favillo.pvInPiu).toBe(PV_POTENZIAMENTO);
    const evoluta = esegui(evocata, 0, { a: "evolvi", posto: 0, forma: evoluzioniDi("favillo")[0] });
    expect(evoluta.giocatori[0].panchina[0].pvInPiu).toBe(PV_POTENZIAMENTO);
  });

  /** Gioca `id` dalla mano (prima carta) col primo bersaglio, con o senza il potenziamento. */
  function giocato(id: string, potenziato: boolean, o: Partial<Parameters<typeof tavolo>[0]> = {}): StatoDuello {
    const s = tavolo({ mio: inGioco("tizzone"), suo: inGioco("grevo"), manoMia: [id], ...o, modifiche: potenziato ? mie({ potenziate: [id] }) : [{}, {}] });
    const mossa = possibili(s, 0).find((m) => m.a === "aiuto" && m.mano === 0)!;
    expect(mossa, id).toBeDefined();
    return esegui(s, 0, mossa);
  }

  it("Taccuino+ pesca 3, Zaino+ fino a 6", () => {
    expect(giocato("taccuino", false).giocatori[0].mano).toHaveLength(2);
    expect(giocato("taccuino", true).giocatori[0].mano).toHaveLength(AIUTI_POTENZIATI.taccuino.numero!);
    expect(giocato("zaino", false).giocatori[0].mano).toHaveLength(5);
    expect(giocato("zaino", true).giocatori[0].mano).toHaveLength(AIUTI_POTENZIATI.zaino.numero!);
  });

  it("Borraccia+ toglie 60 danni, Acqua di fonte+ toglie un mana solo", () => {
    const ferito = { mio: inGioco("tizzone", 100) };
    expect(giocato("borraccia", false, ferito).giocatori[0].attiva!.danni).toBe(60);
    expect(giocato("borraccia", true, ferito).giocatori[0].attiva!.danni).toBe(100 - AIUTI_POTENZIATI.borraccia.numero!);
    expect(giocato("fonte", false, ferito).giocatori[0].menoMana).toBe(2);
    expect(giocato("fonte", true, ferito).giocatori[0].menoMana).toBe(AIUTI_POTENZIATI.fonte.numero);
  });

  it("Rete da pesca+ dà 3 mana, e il registro dice il numero vero", () => {
    const s = giocato("rete", true, { mana: 1 });
    expect(s.giocatori[0].mana).toBe(3);
    expect(s.giocatori[0].manaRete).toBe(3);
    expect(s.registro.some((v) => v.v === "mana" && /Hai 3 mana in più/.test(v.testo))).toBe(true);
  });

  it("Lente+ guarda 4 carte: 24 ordini invece di 6", () => {
    const con = (p: boolean) => {
      const s = tavolo({ mio: inGioco("tizzone"), suo: inGioco("grevo"), manoMia: ["lente"], modifiche: p ? mie({ potenziate: ["lente"] }) : [{}, {}] });
      return bersagliAiuto(s, 0, carta("lente") as CartaAiuto).length;
    };
    expect(con(false)).toBe(6);
    expect(con(true)).toBe(24);
  });

  it("Fionda+ fa 30 danni in panchina", () => {
    const panchina = { panchinaSua: [inGioco("tizzone")] };
    expect(giocato("fionda", false, panchina).giocatori[1].panchina[0].danni).toBe(20);
    expect(giocato("fionda", true, panchina).giocatori[1].panchina[0].danni).toBe(AIUTI_POTENZIATI.fionda.numero);
  });

  it("Tamburo+ dà 40 danni in più all'attacco", () => {
    const senza = giocato("tamburo", false);
    const con = giocato("tamburo", true);
    expect(colpo(con) - colpo(senza)).toBe(AIUTI_POTENZIATI.tamburo.numero! - 30);
    expect(con.registro.some((v) => /fa 40 danni in più/.test(v.testo))).toBe(true);
  });

  it("gli aiuti con lo sconto costano un mana in meno, e si giocano con quel mana", () => {
    const scontati = Object.entries(AIUTI_POTENZIATI).filter(([, p]) => p.sconto);
    expect(scontati.length).toBeGreaterThan(0);
    for (const [id, p] of scontati) {
      const c = carta(id) as CartaAiuto;
      const ridotto = Math.max(0, c.costo - p.sconto!);
      // Un tavolo dove ogni aiuto ha un bersaglio: attiva avvelenata, panchine piene a metà,
      // una creatura negli scarti, un'altra carta in mano, e la mano dell'avversario.
      const opzioni = (potenziato: boolean) => {
        const s = tavolo({
          mio: { ...inGioco("tizzone", 30), veleno: true },
          suo: inGioco("grevo"),
          panchinaMia: [inGioco("scattino")],
          panchinaSua: [inGioco("ciottolo")],
          manoMia: [id, "taccuino"],
          mana: ridotto,
          modifiche: potenziato ? mie({ potenziate: [id] }) : [{}, {}],
        });
        s.giocatori[0].scarti = ["nembino"];
        return s;
      };
      const mosse = (s: StatoDuello) => possibili(s, 0).filter((m): m is Extract<Azione, { a: "aiuto" }> => m.a === "aiuto" && m.mano === 0);
      expect(mosse(opzioni(false)), id).toHaveLength(0);
      const s = opzioni(true);
      const giocabili = mosse(s);
      expect(giocabili.length, id).toBeGreaterThan(0);
      expect(costoMossa(s, 0, giocabili[0])).toBe(ridotto);
      expect(esegui(s, 0, giocabili[0]).giocatori[0].mana, id).toBeGreaterThanOrEqual(0);
    }
  });

  it("lo sconto solo dai 2 mana in su: gli aiuti da 1 mana senza un numero non si potenziano (D3)", () => {
    const daUno = ["bussola", "fischietto", "erbe", "ancora", "amuleto"];
    for (const id of daUno) {
      expect(carta(id).costo, id).toBe(1);
      expect(potenziabile(id), id).toBe(false);
      // Il mercante non li offre (`potenziabile` falso), ma dal 14/12/2026 un + ce l'hanno: solo col
      // loro Legame (`AIUTI_LEGAME`), e la carta lo scrive come gli altri.
      expect(testoPotenziamento(id)).toContain(`${carta(id).nome}+`);
    }
    // Gli altri aiuti hanno tutti un potenziamento, e nessun'altra carta ne ha uno di questo elenco.
    expect([...Object.keys(AIUTI_POTENZIATI), ...daUno].sort()).toEqual([...ID_AIUTI].sort());
    for (const [id, p] of Object.entries(AIUTI_POTENZIATI)) {
      expect(potenziabile(id), id).toBe(true);
      expect(testoPotenziamento(id)).toMatch(/\+/);
      if (p.sconto) expect(carta(id).costo, id).toBeGreaterThanOrEqual(2);
    }
    // Le 8 col numero alzato restano quelle di prima.
    expect(Object.keys(AIUTI_POTENZIATI).filter((id) => AIUTI_POTENZIATI[id].numero !== undefined).sort()).toEqual(
      ["borraccia", "fionda", "fonte", "lente", "rete", "taccuino", "tamburo", "zaino"],
    );
  });
});

describe("le stelle dei veterani", () => {
  it("un KO d'attacco dà una stella alla carta che ha attaccato, anche in panchina", () => {
    const s = tavolo({ mio: inGioco("cenerino"), suo: inGioco("favillo", 40), panchinaSua: [inGioco("scattino", 45)] });
    const dopo = esegui(s, 0, { a: "attacca", bersaglio: 0 });
    expect(ko(dopo).map((v) => [v.carta, v.causa, v.da])).toEqual([
      ["favillo", "attacco", "cenerino"],
      ["scattino", "attacco", "cenerino"],
    ]);
    expect(stelleDelDuello(dopo.registro)).toEqual({ cenerino: 2 });
  });

  it("la stella va alla carta, anche quando attacca una sua forma evoluta", () => {
    const forma1 = evoluzioniDi("favillo")[0];
    const s = tavolo({ mio: inGioco(forma1), suo: inGioco("scattino", 45) });
    expect(stelleDelDuello(esegui(s, 0, { a: "attacca" }).registro)).toEqual({ favillo: 1 });
  });

  it("veleno, Burrasca e Piove su di te non danno stelle", () => {
    const veleno = tavolo({ mio: inGioco("tizzone"), suo: { ...inGioco("favillo", 50), veleno: true } });
    const dopoVeleno = esegui(veleno, 0, { a: "passa" });
    expect(ko(dopoVeleno).map((v) => v.causa)).toEqual(["fine-turno"]);
    expect(stelleDelDuello(dopoVeleno.registro)).toEqual({});

    const burrasca = tavolo({ mio: inGioco("scattino", 40), suo: inGioco("tizzone"), panchinaMia: [inGioco("favillo")], turno: TURNO_ARRIVO_EVENTO + 1 });
    burrasca.evento = "burrasca";
    const dopoBurrasca = esegui(burrasca, 0, { a: "passa" });
    expect(ko(dopoBurrasca).map((v) => [v.lato, v.causa])).toEqual([[0, "fine-turno"]]);
    expect(stelleDelDuello(dopoBurrasca.registro, 1)).toEqual({});

    const pioggia = tavolo({ mio: inGioco(idRisveglio("nembino")), suo: inGioco("favillo", 50) });
    const dopoPioggia = esegui(pioggia, 0, { a: "passa" });
    expect(ko(dopoPioggia).map((v) => v.causa)).toEqual(["fine-turno"]);
    expect(stelleDelDuello(dopoPioggia.registro)).toEqual({});
  });

  it("nemmeno la Fionda e il contraccolpo", () => {
    const fionda = tavolo({ mio: inGioco("tizzone"), suo: inGioco("grevo"), manoMia: ["fionda"], panchinaSua: [inGioco("favillo", 40)] });
    const dopoFionda = esegui(fionda, 0, { a: "aiuto", mano: 0, bersaglio: { avversario: 0 } });
    expect(ko(dopoFionda).map((v) => v.causa)).toEqual(["fionda"]);
    expect(stelleDelDuello(dopoFionda.registro)).toEqual({});

    const suo = inGioco("tizzone");
    suo.contraccolpo = { quanto: 20, fino: 3 };
    const contro = tavolo({ mio: inGioco("favillo", 50), suo, panchinaMia: [inGioco("scattino")] });
    const dopo = esegui(contro, 0, { a: "attacca" });
    expect(ko(dopo).map((v) => [v.lato, v.causa])).toEqual([[0, "contraccolpo"]]);
    expect(stelleDelDuello(dopo.registro, 1)).toEqual({});
  });

  it("al più 3 stelle per carta, 10 danni l'una", () => {
    const stelle = aggiungiStelle(aggiungiStelle({ favillo: 2 }, { favillo: 2, scattino: 1 }), { favillo: 1 });
    expect(stelle).toEqual({ favillo: STELLE_MASSIME, scattino: 1 });
    expect(modificheDi(equip({ stelle: { favillo: 5 } })).dannoCarta).toEqual({ favillo: STELLE_MASSIME * DANNO_PER_STELLA });
  });
});

describe("il duello dell'avventura non cambia", () => {
  it("senza modifiche nello stato non c'è niente della Scalata: né le modifiche, né i PV in più, né la causa dei KO", () => {
    const s = tavolo({ mio: inGioco("scattino"), suo: inGioco("favillo", 50), modifiche: null });
    const dopo = esegui(s, 0, { a: "attacca" });
    expect(Object.keys(ko(dopo)[0])).toEqual(["v", "lato", "carta", "posto", "testo"]);
    const intero = giocaDuello(nuovoDuello({ seme: 11, mazzi: [MAZZI_INIZIALI[0].carte, MAZZI_INIZIALI[2].carte], nomi: ["A", "B"] }), { livello: 2, piano: "aggro" });
    const testo = JSON.stringify(intero);
    expect(intero.fase).toBe("fine");
    for (const campo of ['"modifiche"', '"pvInPiu"', '"causa"']) expect(testo).not.toContain(campo);
  });

  /**
   * L'impronta del duello senza modifiche: 20 duelli fra le IA, coi mazzi iniziali e quelli degli
   * sfidanti, tutti i livelli e tutti gli eventi, e lo SHA-256 dei loro registri. È la guardia nel
   * repo di quello che il passo A della fase 5 aveva provato con uno script fuori (brief §16,
   * «L'impronta»): la Scalata cambia il duello solo attraverso le modifiche, quindi un duello senza
   * modifiche deve dare lo stesso registro di prima, voce per voce, a parità di seme. Circa mezzo
   * secondo. Il livello 3 gioca col limite di nodi dei test (`limiti-ia.ts`).
   *
   * QUANDO SI AGGIORNA `IMPRONTA`: solo quando cambi DI PROPOSITO il duello, cioè le sue regole
   * (`src/duello/regole.ts`), i numeri del tavolo (`src/carte/numeri.ts`), le carte, l'IA, i mazzi
   * degli sfidanti dell'avventura o il limite di nodi dei test. Allora il registro cambia per forza.
   * COME: copi qui l'hash nuovo che il messaggio del test stampa, e nello stesso commit scrivi nel
   * brief (la sezione della fase in corso) cosa è cambiato nel duello e che l'impronta è cambiata
   * con lui. Mai per far tornare verde un lavoro che il duello non doveva toccarlo (la Scalata, lo
   * schermo, l'avventura): lì un'impronta diversa è un errore da cercare, non un numero da ricopiare.
   */
  const IMPRONTA = "159b2bfab98c578d4e78725c0886753d47b80fe87d28d0819ab9d2996b8af19f";

  it("senza modifiche il registro di 20 duelli fra le IA è quello di sempre (l'impronta)", async () => {
    const mazzi = [...MAZZI_INIZIALI.map((m) => ({ carte: m.carte, piano: undefined })), ...AVVERSARI.map((a) => ({ carte: a.mazzo, piano: a.piano }))];
    const livelli: Array<[Livello, Livello]> = [[1, 1], [2, 2], [3, 3], [1, 2], [2, 3], [3, 1], [2, 1], [3, 2]];
    // `undefined`: l'evento lo sceglie il seme, come nell'avventura; `null`: nessun evento.
    const eventi: Array<Evento | null | undefined> = [undefined, null, ...EVENTI];
    const registri: string[] = [];
    for (let i = 0; i < 20; i++) {
      const a = mazzi[(i * 5 + 1) % mazzi.length];
      const b = mazzi[(i * 11 + 4) % mazzi.length];
      const [la, lb] = livelli[i % livelli.length];
      const evento = eventi[(i * 3) % eventi.length];
      let s = nuovoDuello({ seme: 1000 + i * 7919, mazzi: [a.carte, b.carte], nomi: ["A", "B"], ...(evento === undefined ? {} : { evento }) });
      s = preparaIA(preparaIA(s, 0, la), 1, lb);
      const lato = (l: Lato) => (l === 0 ? { livello: la, piano: a.piano } : { livello: lb, piano: b.piano });
      for (let passi = 0; passi < 400 && s.fase !== "fine"; passi++) {
        const l = chiTocca(s);
        const { livello, piano } = lato(l);
        s = s.fase === "turno" ? turnoIA(s, l, livello, piano) : esegui(s, l, mossaIA(s, l, livello, piano));
      }
      expect(s.fase, `duello ${i}`).toBe("fine");
      registri.push(JSON.stringify(s.registro));
    }
    const byte = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(registri.join("|")));
    const hash = [...new Uint8Array(byte)].map((x) => x.toString(16).padStart(2, "0")).join("");
    expect(hash, `l'impronta del duello senza modifiche è cambiata: ${hash} (leggi il commento sopra prima di aggiornarla)`).toBe(IMPRONTA);
  });

  it("delle modifiche dell'avversario l'IA vede solo quello che è sul tavolo", () => {
    // Le modifiche restano nello stato che l'IA legge: è la vista a toglierne una parte.
    expect(CAMPI_NASCOSTI_ALL_IA.has("modifiche")).toBe(false);
    const evoluta = evoluzioniDi("favillo")[0];
    const m: Modifiche = {
      pvBasi: 20,
      ritirataGratis: true,
      dannoTipo: { brace: 10 },
      cercaBase: "cenerino",
      pvCarta: { favillo: 20, scattino: 20, cenerino: 20 },
      dannoCarta: { favillo: 30, nembino: 10 },
      aiuti: { taccuino: { numero: 3 }, rete: { numero: 3 } },
    };
    const s = tavolo({ mio: inGioco(evoluta), suo: inGioco("tizzone"), panchinaMia: [inGioco("scattino")], manoMia: ["cenerino", "rete"], modifiche: [m, {}] });
    s.giocatori[0].scarti = ["taccuino"];
    // In campo Favillo (evoluta) e Scattino, negli scarti il Taccuino; in mano Cenerino e la Rete,
    // Nembino nel mazzo. La base cercata non si vede mai.
    expect(modificheViste(s, 0)).toEqual({
      pvBasi: 20,
      ritirataGratis: true,
      dannoTipo: { brace: 10 },
      pvCarta: { favillo: 20, scattino: 20 },
      dannoCarta: { favillo: 30 },
      aiuti: { taccuino: { numero: 3 } },
    });
    // Le proprie modifiche l'IA le vede intere, e uno stato senza modifiche resta senza.
    expect(modificheViste(tavolo({ mio: inGioco("favillo"), suo: inGioco("tizzone"), modifiche: null }), 0)).toEqual({});
  });

  /**
   * Le modifiche del lato 0 come le darebbe la run: tutti i ninnoli, ogni carta potenziabile del
   * mazzo, stelle a qualche carta, e la base cercata.
   */
  function ricche(mazzo: readonly string[]): Modifiche {
    return modificheDi(equip({ ninnoli: NINNOLI.map((n) => n.id), potenziate: mazzo.filter(potenziabile), stelle: { favillo: 2, scattino: 1 }, baseCercata: "scattino" }));
  }

  it("con le modifiche da tutte e due le parti l'IA prevede i colpi che le regole fanno, ai livelli 2 e 3", () => {
    const mazzo = MAZZI_INIZIALI[0].carte;
    let attacchi = 0;
    for (const [seme, livello] of [[3, 2], [4, 2], [5, 3]] as const) {
      let s = nuovoDuello({ seme, mazzi: [mazzo, mazzo], nomi: ["A", "B"], modifiche: [ricche(mazzo), ricche(mazzo)] });
      s = preparaIA(preparaIA(s, 0, livello), 1, livello);
      for (let passi = 0; passi < 400 && s.fase !== "fine"; passi++) {
        const l = chiTocca(s);
        const az = mossaIA(s, l, livello, "control");
        if (az.a === "attacca" && az.bersaglio === undefined) {
          // Il colpo come lo conta l'IA, sulla sua vista delle modifiche dell'altro: è quello che
          // il registro scrive subito dopo l'attacco.
          const altro = (1 - l) as Lato;
          const vista: [Modifiche, Modifiche] = [s.modifiche![0], s.modifiche![1]];
          vista[altro] = modificheViste(s, altro);
          const previsto = dannoAtteso({ ...s, modifiche: vista }, l);
          const dopo = esegui(s, l, az);
          const fatto = dopo.registro.slice(s.registro.length).find((v) => v.v === "danno" && v.lato === altro);
          if (fatto?.v === "danno") {
            attacchi++;
            expect(fatto.quanto, `seme ${seme}, turno ${s.turno}`).toBe(previsto);
          }
          s = dopo;
        } else s = esegui(s, l, az);
      }
      expect(s.fase).toBe("fine");
    }
    expect(attacchi).toBeGreaterThan(10);
  });

  it("l'IA non sa cosa c'è nel mazzo e in mano all'avversario: quello che non si vede non cambia le sue mosse", () => {
    const mazzo = MAZZI_INIZIALI[0].carte;
    // Le stesse modifiche, con la base cercata e i potenziamenti delle carte che non si vedono
    // tolti: l'IA (lato 1) deve fare le stesse mosse.
    let s = nuovoDuello({ seme: 21, mazzi: [mazzo, MAZZI_INIZIALI[1].carte], nomi: ["A", "B"], modifiche: [ricche(mazzo), {}] });
    s = preparaIA(preparaIA(s, 0, 2), 1, 2);
    let confronti = 0;
    for (let passi = 0; passi < 300 && s.fase !== "fine"; passi++) {
      const l = chiTocca(s);
      const az = mossaIA(s, l, 2);
      if (l === 1) {
        const ridotte: [Modifiche, Modifiche] = [modificheViste(s, 0), {}];
        expect(mossaIA({ ...s, modifiche: ridotte }, 1, 2), `turno ${s.turno}`).toEqual(az);
        confronti++;
      }
      s = esegui(s, l, az);
    }
    expect(confronti).toBeGreaterThan(10);
  });
});
