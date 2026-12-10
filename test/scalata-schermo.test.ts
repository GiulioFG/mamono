import { describe, expect, it } from "vitest";
import { MAESTRI } from "../src/avventura/avversari.ts";
import { carta } from "../src/carte/carte.ts";
import { forma } from "../src/carte/forme.ts";
import { MANO_ZAINO } from "../src/carte/numeri.ts";
import { mossaIA, preparaIA, type Livello } from "../src/duello/ia.ts";
import { chiTocca, esegui, nuovoDuello, possibili, type InGioco, type Lato, type Modifiche, type StatoDuello } from "../src/duello/regole.ts";
import { casuale, type ConSeme } from "../src/motore/casuale.ts";
import { modificheDi, potenziabile, testoPotenziamento } from "../src/scalata/modifiche.ts";
import { NINNOLI } from "../src/scalata/ninnoli.ts";
import { nuovaRun } from "../src/scalata/run.ts";
import { applicaVoce, descriviBersaglio, motivoBloccata, scelteMano } from "../src/schermi/duello-vista.ts";
import { ALBUM_INIZIALE, inGioco, tavolo } from "./scalata-aiuto.ts";

/**
 * Lo schermo della Scalata (passo C della fase 5): il tavolo che legge costi e PV dalle regole, e
 * i conti puri delle schermate della run (`schermi/scalata-calcoli.ts`).
 */

/** Quello che si vede di un tavolo, come in `duello-vista.test.ts`, coi PV in più della Scalata. */
function firma(s: StatoDuello, conMana: boolean) {
  const creatura = (ig: InGioco | null) => ig && { id: ig.id, carta: ig.carta, danni: ig.danni, veleno: ig.veleno, stato: ig.stato, pvInPiu: ig.pvInPiu ?? 0 };
  return {
    turno: s.turno,
    lati: s.giocatori.map((g) => ({
      mano: g.mano.length,
      mazzo: g.mazzo.length,
      mana: conMana ? g.mana : null,
      manaRete: conMana ? g.manaRete : null,
      menoMana: g.menoMana,
      premi: g.premi.length,
      scarti: [...g.scarti].sort(),
      attiva: creatura(g.attiva),
      panchina: g.panchina.map(creatura),
    })),
  };
}

/**
 * Le modifiche più cariche che una run possa avere: tutti i ninnoli, ogni carta potenziabile del
 * mazzo potenziata, tre stelle al compagno. Così ogni numero che la vista deve rifare cambia.
 */
function tutteLeModifiche(mazzo: string[], compagno: string): Modifiche {
  return modificheDi({
    compagno,
    baseCercata: compagno,
    ninnoli: NINNOLI.map((n) => n.id),
    potenziate: mazzo.filter(potenziabile),
    stelle: { [compagno]: 3 },
  });
}

describe("il tavolo della Scalata legge costi e PV dalle regole", () => {
  it("con le modifiche, applicare le voci di ogni mossa allo stato di prima dà lo stato vero, PV in più compresi", () => {
    let mosse = 0;
    let conPvInPiu = 0;
    const compagni = ["favillo", "muschietto", "ondina"];
    for (let seme = 1; seme <= 40; seme++) {
      const compagno = compagni[seme % compagni.length];
      const mazzo = nuovaRun(ALBUM_INIZIALE, compagno, seme).mazzo;
      const sfidante = MAESTRI[seme % MAESTRI.length];
      const dado: ConSeme = { seme: seme * 7919 };
      let s = nuovoDuello({ seme, mazzi: [mazzo, sfidante.mazzo], nomi: ["Tu", sfidante.nome], modifiche: [tutteLeModifiche(mazzo, compagno), {}] });
      s = preparaIA(s, 0, 2);
      s = preparaIA(s, 1, 2);
      for (let passi = 0; passi < 900 && s.fase !== "fine"; passi++) {
        const lato: Lato = chiTocca(s);
        const legali = possibili(s, lato);
        const livello = ((seme % 3) + 1) as Livello;
        const az = casuale(dado) < 0.5 ? mossaIA(s, lato, livello) : legali[Math.floor(casuale(dado) * legali.length)];
        const s1 = esegui(s, lato, az);
        const voci = s1.registro.slice(s.registro.length);
        const vista = structuredClone(s);
        for (const v of voci) applicaVoce(vista, v, { lato, az });
        // Il Vento nuovo rimescola la mano nel mazzo: le carte pescate dopo la vista non le sa
        // (`duello-vista.test.ts`), ma qui si contano soltanto, e il conto torna.
        const conMana = s1.fase === "turno";
        expect(firma(vista, conMana), `seme ${seme}, mossa ${JSON.stringify(az)}`).toEqual(firma(s1, conMana));
        if ([s1.giocatori[0].attiva, ...s1.giocatori[0].panchina].some((ig) => ig?.pvInPiu)) conPvInPiu++;
        mosse++;
        s = s1;
      }
    }
    expect(mosse).toBeGreaterThan(1000);
    // Il controllo vale qualcosa solo se le creature coi PV in più ci sono davvero.
    expect(conPvInPiu).toBeGreaterThan(500);
  }, 30_000);

  it("«Costa N mana» dice il costo con lo sconto del potenziamento, e senza modifiche quello stampato", () => {
    const stampato = carta("sabbia").costo;
    const senza = tavolo({ mio: inGioco("favillo"), suo: inGioco("muschietto"), manoMia: ["sabbia"], mana: 0, modifiche: null });
    expect(motivoBloccata(senza, 0, 0)).toBe(`Costa ${stampato} mana: ne hai 0.`);
    const con = tavolo({ mio: inGioco("favillo"), suo: inGioco("muschietto"), manoMia: ["sabbia"], mana: 0, modifiche: [{ aiuti: { sabbia: { sconto: 1 } } }, {}] });
    expect(motivoBloccata(con, 0, 0)).toBe(`Costa ${stampato - 1} mana: ne hai 0.`);
  });

  it("il menu di un aiuto potenziato dice il numero nuovo; senza modifiche il testo stampato", () => {
    const mano = ["taccuino"];
    const senza = tavolo({ mio: inGioco("favillo"), suo: inGioco("muschietto"), manoMia: mano, modifiche: null });
    expect(scelteMano(senza, 0, 0).map((s) => s.nota)).toContain((carta("taccuino") as { testo: string }).testo);
    const con = tavolo({ mio: inGioco("favillo"), suo: inGioco("muschietto"), manoMia: mano, modifiche: [{ aiuti: { taccuino: { numero: 3 } } }, {}] });
    expect(scelteMano(con, 0, 0).map((s) => s.nota)).toContain(testoPotenziamento("taccuino"));
  });

  it("i PV di un bersaglio sono quelli pieni delle regole: la forma più i PV in più", () => {
    const pv = forma("favillo").pv;
    const s = tavolo({ mio: inGioco("favillo", 30, 20), suo: inGioco("muschietto"), manoMia: ["borraccia"] });
    expect(descriviBersaglio(s, 0, carta("borraccia") as never, { posto: "attiva" }).nota).toBe(`PV ${pv + 20 - 30}/${pv + 20}`);
    const senza = tavolo({ mio: inGioco("favillo", 30), suo: inGioco("muschietto"), manoMia: ["borraccia"], modifiche: null });
    expect(descriviBersaglio(senza, 0, carta("borraccia") as never, { posto: "attiva" }).nota).toBe(`PV ${pv - 30}/${pv}`);
  });

  it("lo Zaino potenziato dice fino a quante carte pesca", () => {
    const mano = (altre: number) => ["zaino", ...Array<string>(altre).fill("lente")];
    const senza = tavolo({ mio: inGioco("favillo"), suo: inGioco("muschietto"), manoMia: mano(MANO_ZAINO), modifiche: null });
    const con = tavolo({ mio: inGioco("favillo"), suo: inGioco("muschietto"), manoMia: mano(MANO_ZAINO + 2), modifiche: [{ aiuti: { zaino: { numero: MANO_ZAINO + 2 } } }, {}] });
    expect(motivoBloccata(senza, 0, 0)).toBe(`Hai già ${MANO_ZAINO} carte in mano.`);
    expect(motivoBloccata(con, 0, 0)).toBe(`Hai già ${MANO_ZAINO + 2} carte in mano.`);
  });
});
