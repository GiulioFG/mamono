import { describe, expect, it } from "vitest";
import { AVVERSARI } from "../src/avventura/avversari.ts";
import { CARTE, ID_CREATURE_CARTE, cartaCreatura, eBase, nomeAbilita } from "../src/carte/carte.ts";
import {
  FORME,
  ID_FORME,
  ID_RISVEGLIATE,
  costoEvoluzione,
  eRisvegliata,
  evoluzioniDi,
  forma,
  formaPrecedente,
} from "../src/carte/forme.ts";
import { MAZZI_INIZIALI } from "../src/carte/mazzi.ts";
import type { Abilita, Ruolo } from "../src/carte/modello.ts";
import { COSTO_RISVEGLIO, FOCOLARE, FOTOSINTESI, PIOVE_SU_DI_TE, RISVEGLIO, RISVEGLIO_DAL_TURNO, ROCCIA_MADRE } from "../src/carte/numeri.ts";
import { mossaIA, preparaIA, turnoIA, type Livello } from "../src/duello/ia.ts";
import {
  calcolaColpo,
  chiTocca,
  costoEvolvere,
  costoMossa,
  danniAFineTurno,
  dannoAtteso,
  debolezzaIn,
  esegui,
  nuovoDuello,
  possibili,
  pvRimasti,
  risveglioAperto,
  type InGioco,
  type Lato,
  type StatoDuello,
} from "../src/duello/regole.ts";

/**
 * Il Risveglio e le abilità delle forme risvegliate (brief del gameplay nuovo, §4.4), la fine del
 * turno a ordine fisso (§5), e l'IA che li usa. I numeri attesi sono ricopiati dal brief, non da
 * `numeri.ts`: il test serve a dire se il gioco fa quello che il brief chiede.
 */

let progressivo = 5000;
function inGioco(carta: string, danni = 0): InGioco {
  return { id: progressivo++, carta, danni, veleno: false, stato: null, entrataAlTurno: 0 };
}

/**
 * Un tavolo già in gioco, al turno 9 se il test non dice altro, deciso dal test: tocca a te
 * (lato 0) con `mana` da spendere (8 se non detto). L'avversario ha il mana massimo a 2. Come
 * quello di `duello.test.ts`, che da un altro file di test non si importa. Il turno 9 è il 5° giro,
 * il primo in cui il Risveglio si fa (passo B della fase 2, §13 del brief); fino ad allora era il 3.
 */
function tavolo(o: {
  mio: InGioco;
  suo: InGioco;
  manoMia?: string[];
  panchinaMia?: InGioco[];
  panchinaSua?: InGioco[];
  turno?: number;
  mana?: number;
}): StatoDuello {
  const mazzo = MAZZI_INIZIALI[0].carte;
  const s = nuovoDuello({ seme: 7, mazzi: [mazzo, mazzo], nomi: ["Tu", "Rino"] });
  s.fase = "turno";
  s.turno = o.turno ?? 9;
  s.diTurno = 0;
  s.registro = [];
  const [g, a] = s.giocatori;
  g.pronto = a.pronto = true;
  g.attiva = o.mio;
  a.attiva = o.suo;
  g.panchina = o.panchinaMia ?? [];
  a.panchina = o.panchinaSua ?? [];
  g.mano = o.manoMia ?? [];
  g.mana = g.manaMassimo = o.mana ?? 8;
  a.manaMassimo = 2;
  return s;
}

const evoluzioni = (s: StatoDuello, l: Lato = 0) => possibili(s, l).filter((m) => m.a === "evolvi");
const messaggi = (s: StatoDuello) => s.registro.filter((v) => v.v === "messaggio").map((v) => v.testo);
/** Il colpo dell'attiva di `lato` sull'attiva dell'altro, adesso. */
const colpo = (s: StatoDuello, lato: Lato = 0) => calcolaColpo(s, lato, s.giocatori[lato].attiva!, s.giocatori[lato === 0 ? 1 : 0].attiva!);

/** Le bestie, ricopiate dalla tabella del §4.2, e la loro abilità, dalla tabella del §4.4. */
const BESTIE: Record<string, Abilita> = {
  tizzone: "focolare",
  muschietto: "fotosintesi",
  grevo: "roccia-madre",
  nembino: "piove-su-di-te",
  corallina: "pesciolini-pulitori",
  fosco: "ombra-qualsiasi",
};

describe("le forme risvegliate (brief del gameplay nuovo, §4.4)", () => {
  it("sei, una per bestia: stesso tipo, debolezza, resistenza e attacco, +70 PV e +40 danni, un'abilità e nessuna via", () => {
    expect(RISVEGLIO).toEqual({ pv: 70, danno: 40 });
    expect([...ID_RISVEGLIATE].sort()).toEqual(Object.keys(BESTIE).map((b) => `${b}-risveglio`).sort());
    for (const [bestia, abilita] of Object.entries(BESTIE)) {
      const id = `${bestia}-risveglio`;
      const b = cartaCreatura(bestia);
      const r = forma(id);
      expect(b.ruolo, bestia).toBe("solo-base");
      expect([r.tipo, r.debolezza, r.resistenza, r.attacco.nome, r.attacco.effetto], id).toEqual([b.tipo, b.debolezza, b.resistenza, b.attacco.nome, b.attacco.effetto]);
      expect([r.pv, r.attacco.danno], id).toEqual([b.pv + 70, b.attacco.danno + 40]);
      expect([r.via, r.fase, r.linea, r.abilita, r.leggendaria], id).toEqual([null, 1, bestia, abilita, false]);
      // Senza un nome scritto si chiama come la sua bestia (§4.5).
      expect(r.nome, id).toBe(b.nome);
      // Non è una carta, e non è fra le forme con una via (quelle che l'Officina elenca).
      expect([CARTE[id], FORME[id]], id).toEqual([undefined, undefined]);
      expect(ID_FORME, id).not.toContain(id);
      expect([eRisvegliata(id), eRisvegliata(bestia)], id).toEqual([true, false]);
      // L'unica scelta della bestia, a 2 mana (4 fino al passo B della fase 2, §13 del brief); poi
      // non va oltre, e non ha una forma di prima.
      expect(evoluzioniDi(bestia), bestia).toEqual([id]);
      expect(costoEvoluzione(bestia, id), id).toBe(2);
      expect([evoluzioniDi(id), formaPrecedente(id)], id).toEqual([[], null]);
    }
    expect(COSTO_RISVEGLIO).toBe(2);
    expect(RISVEGLIO_DAL_TURNO).toBe(5);
    // Nessun'altra creatura si risveglia: né umanoidi, né spiriti, né le leggendarie (§4.1).
    for (const id of [...ID_CREATURE_CARTE, ...ID_FORME].filter((x) => !BESTIE[x])) {
      expect(evoluzioniDi(id).some(eRisvegliata), id).toBe(false);
    }
  });

  it("i mazzi iniziali e quelli degli sfidanti: almeno 4 basi, e tante bestie quanti spiriti e umanoidi", () => {
    // Ogni tipo ha una bestia, uno spirito e un umanoide (§4.2), e i mazzi sono fatti di tipi
    // interi: i ruoli ci sono in parti uguali da sé. È per questo che con i ruoli non si sono rifatti.
    const mazzi = [...MAZZI_INIZIALI.map((m) => ({ id: m.id, carte: m.carte })), ...AVVERSARI.map((a) => ({ id: a.id, carte: a.mazzo }))];
    for (const m of mazzi) {
      const basi = m.carte.filter(eBase);
      expect(basi.length, m.id).toBeGreaterThanOrEqual(4);
      const quanti: Record<Ruolo, number> = { "due-evoluzioni": 0, "una-evoluzione": 0, "solo-base": 0 };
      for (const id of basi) quanti[cartaCreatura(id).ruolo!]++;
      expect(new Set(Object.values(quanti)).size, `${m.id}: ${JSON.stringify(quanti)}`).toBe(1);
    }
  });

  it("gli sfidanti hanno almeno 6 basi, più del minimo di 4 che vale per i mazzi di chi gioca", () => {
    // È il patto del brief delle vie (§11), scritto in testa a `avversari.ts`: un mazzo di
    // sfidante a 5 basi passerebbe il controllo qui sopra.
    for (const a of AVVERSARI) expect(a.mazzo.filter(eBase).length, a.id).toBeGreaterThanOrEqual(6);
  });
});

describe("il Risveglio nel duello", () => {
  it("si fa con «Evolvi», costa 2 ed è l'unica scelta; i danni restano, le condizioni si tolgono", () => {
    const mio = { ...inGioco("tizzone", 30), veleno: true, stato: "confuso" as const };
    let s = tavolo({ mio, suo: inGioco("grevo"), mana: 1 });
    expect(evoluzioni(s)).toEqual([]);
    s.giocatori[0].mana = 2;
    expect(evoluzioni(s)).toEqual([{ a: "evolvi", posto: "attiva", forma: "tizzone-risveglio" }]);
    expect(costoMossa(s, 0, evoluzioni(s)[0])).toBe(2);
    s = esegui(s, 0, evoluzioni(s)[0]);
    const ig = s.giocatori[0].attiva!;
    expect([ig.carta, ig.danni, ig.veleno, ig.stato, s.giocatori[0].mana]).toEqual(["tizzone-risveglio", 30, false, null, 0]);
    // Il registro lo dice con la sua parola, e con l'abilità che da adesso vale.
    const voce = s.registro.find((v) => v.v === "evolve")!;
    expect(voce).toMatchObject({ carta: "tizzone-risveglio", da: "tizzone", costo: 2 });
    expect(voce.testo).toMatch(new RegExp(`si risveglia: ${nomeAbilita("focolare")}!$`));
    // Risvegliata, non va oltre: niente da evolvere nemmeno con tutto il mana.
    s.giocatori[0].mana = 10;
    expect(evoluzioni(s)).toEqual([]);
    // Anche in panchina, come ogni evoluzione.
    const p = tavolo({ mio: inGioco("favillo"), suo: inGioco("grevo"), panchinaMia: [inGioco("nembino")], mana: 4 });
    expect(evoluzioni(p).filter((m) => m.a === "evolvi" && m.posto === 0)).toEqual([{ a: "evolvi", posto: 0, forma: "nembino-risveglio" }]);
  });

  it("non si fa prima del tuo 5° turno, che tu cominci o giochi per secondo; le altre evoluzioni sì", () => {
    // La prima leva del §4.1 contro la bestia troppo forte, scelta nel passo B della fase 2 (§13).
    // Il tuo 5° turno è il 5° giro: il turno 9 per chi comincia, il 10 per chi gioca per secondo.
    // Per l'avversario conta il suo turno che viene, il successivo: è quello che guarda l'IA in
    // `crescita`, per sapere quanto gli tolgono un Gelo o un Peso giocati adesso.
    for (const [turno, aperto, perLui] of [[7, false, false], [8, false, true], [9, true, true], [10, true, true]] as const) {
      const s = tavolo({ mio: inGioco("tizzone"), suo: inGioco("grevo"), panchinaMia: [inGioco("favillo")], turno });
      expect(risveglioAperto(s, 0), `turno ${turno}`).toBe(aperto);
      expect(risveglioAperto(s, 1), `turno ${turno}, l'avversario`).toBe(perLui);
      const risveglio = evoluzioni(s).filter((m) => m.a === "evolvi" && eRisvegliata(m.forma));
      expect(risveglio, `turno ${turno}`).toEqual(aperto ? [{ a: "evolvi", posto: "attiva", forma: "tizzone-risveglio" }] : []);
      // Favillo, in panchina, evolve lo stesso: la regola è solo del Risveglio.
      expect(evoluzioni(s).some((m) => m.a === "evolvi" && m.posto === 0), `turno ${turno}`).toBe(true);
    }
  });

  it("conta come un'evoluzione per la Carica (il turno è segnato), per il Peso (+1) e per la Rete (non la paga)", () => {
    // La Carica guarda il turno in cui la creatura è entrata o si è evoluta: il Risveglio lo segna.
    // Nessuna bestia oggi ha un attacco con la Carica, quindi il +20 resta un segno pronto.
    const c = esegui(tavolo({ mio: inGioco("tizzone"), suo: inGioco("grevo"), mana: 4 }), 0, { a: "evolvi", posto: "attiva", forma: "tizzone-risveglio" });
    expect(c.giocatori[0].attiva!.entrataAlTurno).toBe(c.turno);

    // Il Peso di Cenerino Control 1: Rino, la bestia in campo, paga 3 il suo Risveglio.
    const t = tavolo({ mio: inGioco("cenerino-control-1"), suo: inGioco("tizzone") });
    t.giocatori[1].manaMassimo = 2;
    let s = esegui(t, 0, { a: "attacca" });
    expect([s.diTurno, s.giocatori[1].mana]).toEqual([1, 3]);
    expect(costoEvolvere(s, 1, "tizzone", "tizzone-risveglio")).toBe(3);
    s = esegui(s, 1, evoluzioni(s, 1)[0]);
    expect([s.giocatori[1].attiva!.carta, s.giocatori[1].mana]).toEqual(["tizzone-risveglio", 0]);
    // Con un mana in meno il Risveglio col Peso non ci sta.
    const poco = tavolo({ mio: inGioco("cenerino-control-1"), suo: inGioco("tizzone") });
    poco.giocatori[1].manaMassimo = 1;
    expect(evoluzioni(esegui(poco, 0, { a: "attacca" }), 1)).toEqual([]);

    // La Rete da pesca: 1 mana più la Rete fanno 2, ma quelli della Rete non pagano un'evoluzione.
    let r = tavolo({ mio: inGioco("muschietto"), suo: inGioco("grevo"), manoMia: ["rete"], mana: 1 });
    r = esegui(r, 0, { a: "aiuto", mano: 0 });
    expect([r.giocatori[0].mana, r.giocatori[0].manaRete]).toEqual([2, 2]);
    expect(evoluzioni(r)).toEqual([]);
    r = tavolo({ mio: inGioco("muschietto"), suo: inGioco("grevo"), manoMia: ["rete"], mana: 3 });
    r = esegui(r, 0, { a: "aiuto", mano: 0 });
    r = esegui(r, 0, { a: "evolvi", posto: "attiva", forma: "muschietto-risveglio" });
    expect([r.giocatori[0].mana, r.giocatori[0].manaRete]).toEqual([2, 2]);
  });

  it("la Regressione non lo tocca: la risvegliata prende il colpo e resta lei", () => {
    // Ghiandino Utility 1 (germoglio, Regressione) su Tizzone risvegliato (brace): 30, niente debolezza.
    const s = esegui(tavolo({ mio: inGioco("ghiandino-utility-1"), suo: inGioco("tizzone-risveglio") }), 0, { a: "attacca" });
    const sua = s.giocatori[1].attiva!;
    expect([sua.carta, sua.danni]).toEqual(["tizzone-risveglio", 30]);
    expect(messaggi(s).some((t) => /si è risvegliato, e il Risveglio non si disfa: non regredisce/.test(t))).toBe(true);
  });
});

describe("le sei abilità, anche dalla panchina", () => {
  it("Focolare: le tue Brace fanno 10 in più, lei compresa, prima della debolezza; quelle dell'avversario no", () => {
    expect(FOCOLARE).toBe(10);
    const con = (mio: string, suo: string, panchinaMia: InGioco[] = [inGioco("tizzone-risveglio")], panchinaSua: InGioco[] = []) =>
      colpo(tavolo({ mio: inGioco(mio), suo: inGioco(suo), panchinaMia, panchinaSua })).danno;
    // Favillo (20) su Grevo, che alla brace non è né debole né resistente.
    expect(con("favillo", "grevo", [])).toBe(20);
    expect(con("favillo", "grevo")).toBe(30);
    // Su Muschietto, debole alla brace: (20 + 10) × 2, non 20 × 2 + 10.
    expect(con("favillo", "muschietto")).toBe(60);
    // Lei stessa, in campo: 80 + 10.
    expect(con("tizzone-risveglio", "grevo", [])).toBe(90);
    // Una Tuono non è una Brace; e il Focolare dell'avversario non scalda le tue.
    expect(con("scattino", "ciottolo")).toBe(20);
    expect(con("favillo", "grevo", [], [inGioco("tizzone-risveglio")])).toBe(20);
    // Le previsioni dell'IA passano dallo stesso conto.
    const s = tavolo({ mio: inGioco("favillo"), suo: inGioco("grevo"), panchinaMia: [inGioco("tizzone-risveglio")] });
    expect(dannoAtteso(s, 0)).toBe(30);
  });

  it("Fotosintesi: a fine del TUO turno le tue Germoglio recuperano 10, anche in panchina; non è la cura del turno", () => {
    expect(FOTOSINTESI).toBe(10);
    const s = tavolo({
      mio: inGioco("felcina-control-1", 60),
      suo: inGioco("grevo"),
      panchinaMia: [inGioco("muschietto-risveglio", 50), inGioco("ghiandino", 5), inGioco("favillo", 20)],
      manoMia: ["borraccia"],
    });
    // La Borraccia è la cura del turno: dopo di lei la Fotosintesi cura lo stesso.
    let t = esegui(s, 0, { a: "aiuto", mano: 0, bersaglio: { posto: "attiva" } });
    expect(t.curaFatta).toBe(true);
    const dopoBorraccia = t.giocatori[0].attiva!.danni;
    expect(dopoBorraccia).toBeGreaterThan(10);
    t = esegui(t, 0, { a: "passa" });
    const [g] = t.giocatori;
    expect(g.attiva!.danni).toBe(dopoBorraccia - 10);
    // In panchina: la risvegliata stessa (Germoglio) e Ghiandino (5: torna a 0, non sotto); Favillo no.
    expect(g.panchina.map((x) => [x.carta, x.danni])).toEqual([["muschietto-risveglio", 40], ["ghiandino", 0], ["favillo", 20]]);
    // Alla fine del turno dell'avversario non cura.
    t = esegui(t, 1, { a: "passa" });
    expect(t.giocatori[0].panchina[0].danni).toBe(40);
  });

  it("Roccia madre: le tue Pietra subiscono 10 in meno, lei compresa, dentro il tetto di 30; lo Sfondamento la ignora", () => {
    expect(ROCCIA_MADRE).toBe(10);
    const s = (mio: string, suo: string, panchinaSua: InGioco[] = [inGioco("grevo-risveglio")], panchinaMia: InGioco[] = []) =>
      tavolo({ mio: inGioco(mio), suo: inGioco(suo), panchinaSua, panchinaMia });
    // Fiammardo: 40 + 40 di Sovraccarico su Ciottolo, che alla brace non è né debole né resistente.
    expect(colpo(s("fiammardo", "ciottolo", [])).danno).toBe(80);
    expect(colpo(s("fiammardo", "ciottolo"))).toEqual({ danno: 70, effetto: null });
    // Con la Corazza (30) le riduzioni sarebbero 40: il tetto le ferma a 30.
    const corazza = s("fiammardo", "ciottolo");
    corazza.giocatori[1].attiva!.corazza = { quanto: 30, fino: corazza.turno };
    expect(colpo(corazza).danno).toBe(50);
    // Lo Sfondamento di Felcina Aggro 2 (110, doppi perché la Pietra è debole al Germoglio) ignora
    // le riduzioni, Roccia madre compresa: 220, non 210. (Fino alla fase 3 lo provava Scattino, che
    // ora ha il Branco.)
    expect(colpo(s("felcina-aggro-2", "ciottolo")).danno).toBe(220);
    // Lei stessa, in campo: 80 − 10.
    expect(colpo(s("fiammardo", "grevo-risveglio", [])).danno).toBe(70);
    // Quella di chi attacca non protegge chi difende.
    expect(colpo(s("fiammardo", "ciottolo", [], [inGioco("grevo-risveglio")])).danno).toBe(80);
  });

  it("Piove su di te: a fine del TUO turno l'attiva avversaria prende sempre 10, senza riduzioni, minimo né Tramonto", () => {
    expect(PIOVE_SU_DI_TE).toBe(10);
    // Al 9° giro (Tramonto), contro Ciottolo Control 2 con Corazza e Scudo: 10 e basta.
    const s = tavolo({ mio: inGioco("favillo"), suo: inGioco("ciottolo-control-2"), panchinaMia: [inGioco("nembino-risveglio")], panchinaSua: [inGioco("grevo")], turno: 17 });
    const sua = s.giocatori[1].attiva!;
    sua.corazza = { quanto: 30, fino: 18 };
    sua.scudo = { quanto: 30, fino: 18 };
    let t = esegui(s, 0, { a: "passa" });
    expect(t.giocatori[1].attiva!.danni).toBe(10);
    expect(t.giocatori[1].panchina[0].danni).toBe(0);
    expect(messaggi(t)).toContain(`${nomeAbilita("piove-su-di-te")}: piove su ${forma("ciottolo-control-2").nome} di Rino.`);
    // Alla fine del turno dell'avversario non piove, né su di lui né su di te.
    t = esegui(t, 1, { a: "passa" });
    expect([t.giocatori[0].attiva!.danni, t.giocatori[1].attiva!.danni]).toEqual([0, 10]);
    // Vale anche con la risvegliata in campo, e il KO della pioggia dà il premio a chi piove.
    const ko = tavolo({ mio: inGioco("nembino-risveglio"), suo: inGioco("favillo", forma("favillo").pv - 10), panchinaSua: [inGioco("grevo")] });
    const dopo = esegui(ko, 0, { a: "passa" });
    expect(dopo.registro.filter((v) => v.v === "ko").map((v) => v.lato)).toEqual([1]);
    expect(dopo.giocatori[0].premiPresi).toBe(1);
  });

  it("Pesciolini pulitori: le tue Marea non prendono condizioni, lei compresa; quelle che avevano restano", () => {
    // Frondosa (Addormenta) e Medusalta (Avvelena) contro Ondina, con Corallina risvegliata in panchina.
    const dorme = esegui(tavolo({ mio: inGioco("frondosa"), suo: inGioco("ondina"), panchinaSua: [inGioco("corallina-risveglio")] }), 0, { a: "attacca" });
    expect(dorme.giocatori[1].attiva!.stato).toBeNull();
    expect(messaggi(dorme)).toContain(`${nomeAbilita("pesciolini-pulitori")}: ${forma("ondina").nome} di Rino non prende condizioni.`);
    const veleno = esegui(tavolo({ mio: inGioco("medusalta"), suo: inGioco("ondina"), panchinaSua: [inGioco("corallina-risveglio")] }), 0, { a: "attacca" });
    expect(veleno.giocatori[1].attiva!.veleno).toBe(false);
    // Lei stessa, in campo.
    expect(esegui(tavolo({ mio: inGioco("frondosa"), suo: inGioco("corallina-risveglio") }), 0, { a: "attacca" }).giocatori[1].attiva!.stato).toBeNull();
    // Una Brace la condizione la prende.
    expect(esegui(tavolo({ mio: inGioco("frondosa"), suo: inGioco("favillo"), panchinaSua: [inGioco("corallina-risveglio")] }), 0, { a: "attacca" }).giocatori[1].attiva!.stato).toBe("addormentato");
    // «Non prendono»: il veleno che Ondina aveva già resta, e a fine turno morde.
    const gia = tavolo({ mio: inGioco("favillo"), suo: { ...inGioco("ondina"), veleno: true }, panchinaSua: [inGioco("corallina-risveglio")] });
    const fine = esegui(gia, 0, { a: "passa" });
    expect([fine.giocatori[1].attiva!.veleno, fine.giocatori[1].attiva!.danni]).toEqual([true, 10]);
  });

  it("Ombra qualsiasi: le tue Ombra non hanno debolezza, lei compresa; quella dell'avversario no", () => {
    // Ondina (marea, 30) su Penombra, debole alla marea.
    const s = (suo: string, panchinaSua: InGioco[] = [inGioco("fosco-risveglio")], panchinaMia: InGioco[] = []) =>
      tavolo({ mio: inGioco("ondina"), suo: inGioco(suo), panchinaSua, panchinaMia });
    expect(colpo(s("penombra", [])).danno).toBe(60);
    expect(colpo(s("penombra"))).toEqual({ danno: 30, effetto: null });
    expect(debolezzaIn(s("penombra"), 1, forma("penombra"))).toBeNull();
    expect(colpo(s("fosco-risveglio", []))).toEqual({ danno: 30, effetto: null });
    // Una Ombra Qualsiasi dalla parte di chi attacca non toglie la debolezza a chi difende.
    expect(colpo(s("penombra", [], [inGioco("fosco-risveglio")])).danno).toBe(60);
    // Le altre debolezze restano: Favillo (brace) è debole all'ombra anche con Fosco risvegliato in panchina.
    const brace = tavolo({ mio: inGioco("penombra"), suo: inGioco("favillo"), panchinaSua: [inGioco("fosco-risveglio")] });
    expect(colpo(brace)).toEqual({ danno: 40, effetto: "debolezza" });
  });
});

describe("la fine del turno a ordine fisso (§5)", () => {
  it("Fotosintesi, veleno, Piove su di te, sveglia, KO e premi: in quest'ordine, e le previsioni dicono lo stesso", () => {
    // Tu: Felcina Control 1 avvelenata e addormentata, a 10 PV; in panchina Muschietto e Nembino
    // risvegliati. Rino: Favillo avvelenato a 20 PV. La cura viene prima del veleno, quindi Felcina
    // resta in piedi; il veleno e la pioggia mandano KO Favillo.
    const mia = { ...inGioco("felcina-control-1", forma("felcina-control-1").pv - 10), veleno: true, stato: "addormentato" as const };
    const sua = { ...inGioco("favillo", forma("favillo").pv - 20), veleno: true };
    const s = tavolo({ mio: mia, suo: sua, panchinaMia: [inGioco("muschietto-risveglio"), inGioco("nembino-risveglio")], panchinaSua: [inGioco("grevo")] });
    const previstaMia = danniAFineTurno(s, 0, 0, mia, true);
    const previstaSua = danniAFineTurno(s, 0, 1, sua, true);
    expect([previstaMia, previstaSua]).toEqual([mia.danni, sua.danni + 20]);
    const t = esegui(s, 0, { a: "passa" });
    const passi = t.registro.flatMap((v) => {
      if (v.v === "cura") return ["fotosintesi"];
      if (v.v === "messaggio" && /veleno/.test(v.testo)) return [`veleno ${v.lato}`];
      if (v.v === "messaggio" && v.testo.startsWith(nomeAbilita("piove-su-di-te"))) return ["pioggia"];
      if (v.v === "condizione" && v.condizione === "guarita") return ["sveglia"];
      if (v.v === "ko") return [`ko ${v.lato}`];
      if (v.v === "premio") return [`premio ${v.lato}`];
      return [];
    });
    expect(passi).toEqual(["fotosintesi", "veleno 0", "veleno 1", "pioggia", "sveglia", "ko 1", "premio 0"]);
    expect([t.giocatori[0].attiva!.danni, t.giocatori[0].attiva!.stato]).toEqual([previstaMia, null]);
    expect(pvRimasti(t.giocatori[0].attiva!)).toBe(10);
    // Senza la Fotosintesi la stessa Felcina cade al veleno.
    const senza = tavolo({ mio: { ...mia }, suo: { ...sua }, panchinaMia: [inGioco("nembino-risveglio")], panchinaSua: [inGioco("grevo")] });
    expect(danniAFineTurno(senza, 0, 0, mia, true)).toBe(forma("felcina-control-1").pv);
    expect(esegui(senza, 0, { a: "passa" }).registro.filter((v) => v.v === "ko").map((v) => v.lato).sort()).toEqual([0, 1]);
  });

  it("la pioggia non cade su chi il veleno ha già portato a 0 PV: niente messaggio, niente danno, un premio solo", () => {
    // Grevo di Rino avvelenato a 10 PV, Nembino risvegliato in campo: il veleno lo finisce al
    // secondo passo, e al quarto la pioggia non ha più nessuno da bagnare.
    const sua = { ...inGioco("grevo", forma("grevo").pv - 10), veleno: true };
    const s = tavolo({ mio: inGioco("nembino-risveglio"), suo: sua, panchinaSua: [inGioco("favillo")] });
    expect(danniAFineTurno(s, 0, 1, sua, true)).toBe(forma("grevo").pv);
    const t = esegui(s, 0, { a: "passa" });
    expect(messaggi(t).filter((m) => m.startsWith(nomeAbilita("piove-su-di-te")))).toEqual([]);
    expect(t.registro.filter((v) => v.v === "danno").map((v) => v.quanto)).toEqual([10]);
    expect(t.registro.filter((v) => v.v === "ko").map((v) => v.lato)).toEqual([1]);
    expect(t.giocatori[0].premiPresi).toBe(1);
  });

  it("nei duelli veri le previsioni della fine del turno sono quelle delle regole, creatura per creatura", () => {
    // Prima di ogni mossa dell'IA: cosa direbbe `danniAFineTurno` se il turno finisse adesso, e
    // cosa fa davvero la fine del turno (`passa`). I mazzi iniziali hanno Nembino e Muschietto,
    // quindi pioggia e Fotosintesi ci sono; Felcina e Medusella portano il veleno. 30 duelli: con 6
    // nessuna bestia risvegliata faceva piovere, e il confronto della pioggia sarebbe stato a vuoto
    // (misurato: 2791 confronti, la pioggia in 16 fine turno, la Fotosintesi in 9, il veleno in 8).
    // Col passo B della fase 2 (§13 del brief: duelli più lunghi, il Risveglio dal 5° turno a 2
    // mana) il veleno era sceso a 1 confronto su 3503, in un duello solo: viene da Felcina e
    // Medusella, dalle basi e dalla via Utility, e con l'IA che sceglie da sé arriva di rado (sui
    // semi dal 31 al 150 in 11 duelli su 120). Un test appeso a un duello diventa rosso per i semi e
    // non per le regole. Per questo, dopo i primi 30 duelli con l'IA libera, nei duelli dal 31 al
    // 60 chi ha Felcina o Medusella nel mazzo gioca la via Utility, fissa come nelle misure (§14).
    // Misurato: 7919 confronti, il veleno in 51 (in 10 duelli), la pioggia in 58, la Fotosintesi
    // in 55; nei soli primi 30, 3508 confronti e il veleno in 1. Dalla fase 3 i duelli hanno
    // l'evento del loro seme e le forme col Branco (brief §14), e le previsioni sanno anche la
    // Burrasca e l'Arsura: 8056 confronti, il veleno in 36 (in 14 duelli), la pioggia in 45, la
    // Fotosintesi in 87; nei primi 30, 3532 e il veleno in 1. Con le correzioni della revisione del
    // passo A (le Stelle cadenti che danno solo il mana; il Branco contato solo sulla via fissa, che
    // qui gioca chi ha Felcina o Medusella; la Nebbia che sa dell'Arsura): 7886 confronti, il
    // veleno in 36 (in 11 duelli), la pioggia in 52, la Fotosintesi in 81; nei primi 30, 3444 e il
    // veleno in 1. Gli eventi imposti uno per uno li confronta `eventi-duello.test.ts`.
    const conti = { confronti: 0, veleno: 0, pioggia: 0, fotosintesi: 0 };
    for (let seme = 1; seme <= 60; seme++) {
      const mazzi: [string[], string[]] = [MAZZI_INIZIALI[seme % 3].carte, MAZZI_INIZIALI[(seme + 1) % 3].carte];
      const utility = seme > 30;
      const piani = mazzi.map((m) => (utility && (m.includes("felcina") || m.includes("medusella")) ? "utility" : undefined));
      let s = nuovoDuello({ seme, mazzi, nomi: ["A", "B"] });
      s = preparaIA(preparaIA(s, 0, 2), 1, 2);
      for (let passi = 0; passi < 600 && s.fase !== "fine"; passi++) {
        const l = chiTocca(s);
        if (s.fase === "turno") {
          const finito = esegui(s, l, { a: "passa" });
          for (const lato of [0, 1] as Lato[]) {
            const g = s.giocatori[lato];
            for (const ig of [g.attiva, ...g.panchina]) {
              if (!ig) continue;
              const attiva = ig === g.attiva;
              const prevista = danniAFineTurno(s, l, lato, ig, attiva);
              const dopo = [finito.giocatori[lato].attiva, ...finito.giocatori[lato].panchina].find((x) => x?.id === ig.id);
              if (dopo) expect(dopo.danni, `seme ${seme}, ${ig.carta}`).toBe(prevista);
              else expect(prevista, `seme ${seme}, ${ig.carta} è caduta`).toBeGreaterThanOrEqual(forma(ig.carta).pv);
              conti.confronti++;
              if (attiva && ig.veleno) conti.veleno++;
            }
          }
          const mie = [s.giocatori[l].attiva, ...s.giocatori[l].panchina].filter((x): x is InGioco => x !== null);
          const conAbilita = (a: Abilita) => mie.some((x) => forma(x.carta).abilita === a);
          if (s.giocatori[l === 0 ? 1 : 0].attiva && conAbilita("piove-su-di-te")) conti.pioggia++;
          if (conAbilita("fotosintesi") && mie.some((x) => x.danni > 0 && forma(x.carta).tipo === "germoglio")) conti.fotosintesi++;
        }
        s = esegui(s, l, mossaIA(s, l, 2, piani[l], utility));
      }
      expect(s.fase, `seme ${seme}`).toBe("fine");
    }
    // Il confronto non è a vuoto: ci sono stati veleno, pioggia e Fotosintesi da prevedere.
    expect(conti.confronti).toBeGreaterThan(500);
    expect(conti.veleno).toBeGreaterThan(0);
    expect(conti.pioggia).toBeGreaterThan(0);
    expect(conti.fotosintesi).toBeGreaterThan(0);
  }, 30_000);
});

describe("l'IA con il Risveglio e le abilità", () => {
  it("risveglia la bestia appena lo paga, a ogni livello, e col mana che non basta attacca", () => {
    for (const livello of [1, 2, 3] as Livello[]) {
      const s = tavolo({ mio: inGioco("tizzone"), suo: inGioco("grevo"), mana: 2 });
      expect(mossaIA(s, 0, livello), `livello ${livello}`).toEqual({ a: "evolvi", posto: "attiva", forma: "tizzone-risveglio" });
      const poco = tavolo({ mio: inGioco("tizzone"), suo: inGioco("grevo"), mana: 1 });
      expect(mossaIA(poco, 0, livello), `livello ${livello}`).toEqual({ a: "attacca" });
      // Prima del 5° turno, anche col mana, attacca: il Risveglio non c'è ancora.
      const presto = tavolo({ mio: inGioco("tizzone"), suo: inGioco("grevo"), turno: 7 });
      expect(mossaIA(presto, 0, livello), `livello ${livello}`).toEqual({ a: "attacca" });
    }
  });

  it("nei duelli veri le bestie si risvegliano", () => {
    let risvegli = 0;
    for (let seme = 1; seme <= 4; seme++) {
      let s = nuovoDuello({ seme, mazzi: [MAZZI_INIZIALI[seme % 3].carte, MAZZI_INIZIALI[(seme + 1) % 3].carte], nomi: ["A", "B"] });
      s = preparaIA(preparaIA(s, 0, 3), 1, 3);
      for (let passi = 0; passi < 400 && s.fase !== "fine"; passi++) {
        const l = chiTocca(s);
        s = s.fase === "turno" ? turnoIA(s, l, 3) : esegui(s, l, mossaIA(s, l, 3));
      }
      risvegli += s.registro.filter((v) => v.v === "evolve" && eRisvegliata(v.carta)).length;
    }
    expect(risvegli).toBeGreaterThan(0);
  }, 30_000);

  it("tiene in campo la risvegliata: se il prossimo colpo la manda KO si ritira, purché chi entra regga di più", () => {
    // Penombra Control 2 (80) contro Nembino risvegliato a 30 PV, con Grevo fresco in panchina.
    const s = (mio: InGioco, panchinaMia: InGioco[], mana: number) => tavolo({ mio, suo: inGioco("penombra-control-2"), panchinaMia, mana });
    const quasi = () => inGioco("nembino-risveglio", forma("nembino-risveglio").pv - 30);
    for (const livello of [2, 3] as Livello[]) {
      // Con 2 mana si ritira, anche se il Risveglio di Grevo in panchina (2 dal passo B della fase
      // 2) vale di più: dopo non resterebbe l'1 della ritirata, e il colpo di Penombra darebbe un
      // premio. Con 1 si ritira e basta.
      for (const mana of [1, 2]) {
        expect(mossaIA(s(quasi(), [inGioco("grevo")], mana), 0, livello), `livello ${livello}, ${mana} mana`).toEqual({ a: "ritirata", panchina: 0 });
      }
      // Con 3 fa tutte e due, e il Risveglio viene per primo.
      const tre = turnoIA(s(quasi(), [inGioco("grevo")], 3), 0, livello).giocatori[0];
      expect([tre.attiva!.carta, tre.panchina.map((x) => x.carta)], `livello ${livello}`).toEqual(["grevo-risveglio", ["nembino-risveglio"]]);
      // Gli altri casi con 1 mana, che non basta a nessun Risveglio: con 2 l'IA risveglierebbe una
      // bestia, e quello che si vuole vedere qui è solo se si ritira.
      // La stessa bestia non risvegliata, agli stessi 30 PV, attacca: in panchina non farebbe niente.
      // Solo il livello 2: il 3 guarda il premio che il colpo darebbe adesso e si ritira, e finendo il
      // duello 1500 volte da qui al livello 2 le due mosse vincono l'11% e il 10%: pari. La ritirata
      // verso chi ha più PV è anche quello che porta il livello 3, senza istinto, dal 55-58% al
      // 79-85% contro il 2 (brief, §14). Del livello 3 si chiede solo che scelga fra le due e non
      // passi (la revisione del passo B, m5): quale delle due è una scelta del voto, non della regola.
      const bestia = mossaIA(s(inGioco("nembino", forma("nembino").pv - 30), [inGioco("grevo")], 1), 0, livello);
      if (livello === 2) expect(bestia, `livello ${livello}`).toEqual({ a: "attacca" });
      else expect([{ a: "attacca" }, { a: "ritirata", panchina: 0 }], `livello ${livello}`).toContainEqual(bestia);
      // Fresca, il colpo non la manda KO: attacca.
      expect(mossaIA(s(inGioco("nembino-risveglio"), [inGioco("grevo")], 1), 0, livello), `livello ${livello}`).toEqual({ a: "attacca" });
      // Chi entrerebbe cade prima di lei: niente ritirata.
      expect(mossaIA(s(quasi(), [inGioco("favillo", 40)], 1), 0, livello).a, `livello ${livello}`).not.toBe("ritirata");
    }
  });

  it("non conta la pioggia di chi attacca se il contraccolpo lo manda KO durante l'attacco", () => {
    // Premi 2 a 2. Nembino risvegliato a 20 PV contro Grevo risvegliato addormentato, a 10 PV più
    // del colpo, con un contraccolpo di 20: l'attacco lo lascia a 10, ma il contraccolpo manda KO
    // Nembino, la pioggia non cade e Rino prende l'ultimo premio. Passando, la pioggia lo porta a
    // un colpo, lui dorme, e il turno dopo si vince (la tabella della revisione del passo A).
    const s = (contraccolpo: boolean) => {
      const t = tavolo({ mio: inGioco("nembino-risveglio", forma("nembino-risveglio").pv - 20), suo: { ...inGioco("grevo-risveglio"), stato: "addormentato" }, panchinaMia: [inGioco("favillo")], mana: 0 });
      const [g, a] = t.giocatori;
      g.premiPresi = a.premiPresi = 2;
      a.attiva!.danni = forma("grevo-risveglio").pv - (dannoAtteso(t, 0, g.attiva!, a.attiva!) + 10);
      if (contraccolpo) a.attiva!.contraccolpo = { quanto: 20, fino: t.turno };
      return t;
    };
    expect(esegui(s(true), 0, { a: "attacca" }).vincitore).toBe(1);
    for (const livello of [2, 3] as Livello[]) {
      expect(mossaIA(s(true), 0, livello).a, `livello ${livello}`).not.toBe("attacca");
      // Senza contraccolpo Nembino resta in piedi, piove, e l'attacco vince: lì attacca.
      expect(mossaIA(s(false), 0, livello), `livello ${livello}`).toEqual({ a: "attacca" });
      expect(esegui(s(false), 0, { a: "attacca" }).vincitore).toBe(0);
    }
  });

  it("con le Schegge colpisce in panchina la risvegliata che fa piovere, e non per quello che ha in mano l'avversario", () => {
    // Cenerino Aggro 1 (brace, 70, Schegge 20 in panchina) contro Grevo, che il colpo non manda KO.
    const scegli = (panchinaSua: InGioco[], livello: Livello, cambia?: (s: StatoDuello) => void) => {
      const s = tavolo({ mio: inGioco("cenerino-aggro-1"), suo: inGioco("grevo"), panchinaSua, mana: 0 });
      cambia?.(s);
      return mossaIA(s, 0, livello);
    };
    for (const livello of [2, 3] as Livello[]) {
      expect(scegli([inGioco("favillo"), inGioco("nembino-risveglio")], livello), `livello ${livello}`).toEqual({ a: "attacca", bersaglio: 1 });
      // Senza la pioggia, a parità di tutto, nessuna ragione per sceglierla.
      expect(scegli([inGioco("favillo"), inGioco("nembino")], livello), `livello ${livello}`).toEqual({ a: "attacca", bersaglio: 0 });
      // Mano, mazzo e premi dell'avversario non c'entrano.
      const nascosto = (s: StatoDuello) => {
        const a = s.giocatori[1];
        a.mano = ["vorago", "fionda", "borraccia"];
        a.mazzo = [...a.mazzo].reverse();
        a.premi = ["tempestra", "fornace", "vorago"];
      };
      expect(scegli([inGioco("favillo"), inGioco("nembino-risveglio")], livello, nascosto), `livello ${livello}`).toEqual({ a: "attacca", bersaglio: 1 });
    }
  });
});
