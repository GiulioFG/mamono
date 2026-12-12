import { afterEach, describe, expect, it, vi } from "vitest";

/*
 * Le carte qui si leggono dal testo, quindi sono sempre le provvisorie: un disegno messo nella
 * cartella `asset/` (che non è in git) farebbe della carta un'immagine senza testo, e il test
 * cambierebbe esito secondo il computer. Come in `carte-immagine.test.ts`, `urlAsset` non trova niente.
 */
vi.mock("../src/asset/risorse.ts", async (originale) => ({
  ...(await originale<typeof import("../src/asset/risorse.ts")>()),
  urlAsset: () => null,
}));
import { avversario, MAESTRI, PALESTRE } from "../src/avventura/avversari.ts";
import { leggiSalvataggio, nuovaPartita, partitaValida, scegliMazzoIniziale, type Partita } from "../src/avventura/partita.ts";
import { carta, eBase, ID_AIUTI } from "../src/carte/carte.ts";
import { forma, formeDellaLinea } from "../src/carte/forme.ts";
import { MANO_ZAINO } from "../src/carte/numeri.ts";
import { mossaIA, preparaIA, type Livello } from "../src/duello/ia.ts";
import { chiTocca, esegui, nuovoDuello, possibili, type InGioco, type Lato, type Modifiche, type StatoDuello } from "../src/duello/regole.ts";
import { casuale, type ConSeme } from "../src/motore/casuale.ts";
import { modificheDi, potenziabile, testoPotenziamento } from "../src/scalata/modifiche.ts";
import { NINNOLI } from "../src/scalata/ninnoli.ts";
import { DANNO_PER_STELLA, ISOLE, PERLE, RIGHE_PER_ISOLA, STELLE_MASSIME, TAPPE_PER_RIGA } from "../src/scalata/numeri.ts";
import {
  esciDalMercante,
  nuovaRun,
  prossimeTappe,
  rispondiSorpresa,
  scegliEsercizio,
  scegliOfferta,
  scegliTappa,
  sfidanteDellaTappa,
  tipoDellaTappa,
  type Fase,
  type Run,
} from "../src/scalata/run.ts";
import { apriBustaPartita } from "../src/avventura/partita.ts";
import { abbandonaScalata, iniziaScalata, riscuotiScalata, salvaScalata } from "../src/scalata/scalata.ts";
import { applicaVoce, descriviBersaglio, motivoBloccata, scelteMano, scelteSuCreatura, testoAiuto } from "../src/schermi/duello-vista.ts";
import {
  anteprimaAbbandono,
  basiDelSonaglio,
  chiudiDuelloDellaRun,
  conDuelloSalvato,
  descriviEsercizio,
  descriviOfferta,
  doveSei,
  duelloDellaRun,
  fraseSostituzione,
  mappaVista,
  mazzoInOrdine,
  merceVista,
  MESSAGGIO_SCALATA_PERSA,
  messaggioGuasto,
  NOMI_TAPPA,
  riepilogoRun,
  SalvataggioRotto,
  scalataPersaAllaLettura,
  segniCarta,
  sorpresaVista,
  SPIEGA_TAPPA,
  tipoDelloSfidante,
  togliBusta,
  usciteDelMazzo,
  voceScalata,
} from "../src/schermi/scalata-calcoli.ts";
import { htmlCarta, htmlSegniScalata } from "../src/schermi/carta-vista.ts";
import { ALBUM_INIZIALE, esitoImposto, giocaDuello, inGioco, tavolo } from "./scalata-aiuto.ts";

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

  it("il menu su una creatura dice, per un aiuto potenziato, il numero nuovo: come il menu della mano", () => {
    const stampato = (carta("borraccia") as { testo: string }).testo;
    const mano = ["borraccia"];
    const senza = tavolo({ mio: inGioco("favillo", 30), suo: inGioco("muschietto"), manoMia: mano, modifiche: null });
    expect(scelteSuCreatura(senza, 0, "attiva").map((s) => s.nota)).toEqual([stampato]);
    const con = tavolo({ mio: inGioco("favillo", 30), suo: inGioco("muschietto"), manoMia: mano, modifiche: [{ aiuti: { borraccia: { numero: 90 } } }, {}] });
    expect(scelteSuCreatura(con, 0, "attiva").map((s) => s.nota)).toEqual([testoPotenziamento("borraccia")]);
    expect(testoPotenziamento("borraccia")).not.toBe(stampato);
    // Le modifiche sono del lato che gioca: quelle dell'avversario non cambiano il mio testo.
    const dellAltro = tavolo({ mio: inGioco("favillo", 30), suo: inGioco("muschietto"), manoMia: mano, modifiche: [{}, { aiuti: { borraccia: { numero: 90 } } }] });
    expect(testoAiuto(dellAltro, 0, "borraccia")).toBe(stampato);
  });

  it("la carta in mano di un aiuto potenziato porta scritto il numero nuovo, la stessa carta senza «+» quello stampato", () => {
    const stampato = (carta("borraccia") as { testo: string }).testo;
    expect(htmlCarta("borraccia", { aspetto: null })).toContain(stampato);
    const potenziata = htmlCarta("borraccia", { aspetto: null, segni: { stelle: 0, potenziata: true } });
    expect(potenziata).toContain(testoPotenziamento("borraccia"));
    expect(potenziata).not.toContain(stampato);
  });

  it("i nomi nei testi dei potenziamenti vengono dal nome della carta, tutti allo stesso modo", () => {
    for (const id of ["taccuino", "borraccia", "rete", "lente", "fionda", "zaino", "tamburo", "fonte", "sabbia"]) {
      if (!potenziabile(id)) continue;
      expect(testoPotenziamento(id).startsWith(`${carta(id).nome}+ `), id).toBe(true);
    }
  });

  it("le stelle e il «+» si disegnano sulla carta: tante stelle quante ne ha, il «+» solo se potenziata", () => {
    expect(htmlSegniScalata(undefined)).toBe("");
    expect(htmlSegniScalata({ stelle: 0, potenziata: false })).toBe("");
    const tre = htmlSegniScalata({ stelle: 3, potenziata: false });
    expect(tre).toContain("veterana, 3 stelle");
    expect(tre).not.toContain("<b>+</b>");
    const una = htmlSegniScalata({ stelle: 1, potenziata: true });
    expect(una).toContain("potenziata, veterana, 1 stella");
    expect(una).toContain("<b>+</b>");
    expect(htmlCarta("favillo", { aspetto: null, segni: { stelle: 2, potenziata: false } })).toContain("veterana, 2 stelle");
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

// ── I conti delle schermate della run ──────────────────────────────────────────────────────────

/** Una partita con la Scalata aperta (un campione battuto) e il mazzo iniziale `compagno`. */
const apertaCon = (compagno: string, seme = 4): Partita => ({ ...scegliMazzoIniziale(nuovaPartita(seme), compagno), vittorie: { selene: 1 } });

/** Il tipo della tappa `k` della prossima riga. */
function tipoProssima(r: Run, k: number) {
  const p = prossimeTappe(r);
  return tipoDellaTappa(r, p.riga, p.isola, k);
}

/**
 * Porta la run alla fase `voluta`: sulla mappa preferisce la tappa che ci porta (un duello di
 * qualunque ruolo per «duello»), i duelli li vince d'ufficio, alle offerte prende la prima che non è
 * una carta (o la prima carta, facendo uscire la prima carta che può), dal mercante esce, le
 * sorprese le lascia stare.
 */
function fino(r0: Run, voluta: Fase["f"]): Run {
  let r = r0;
  for (let passi = 0; passi < 200 && r.fase.f !== voluta; passi++) {
    const f = r.fase;
    if (f.f === "mappa") {
      const tappe = prossimeTappe(r).tappe;
      const porta = (k: number) => {
        const t = tipoProssima(r, k);
        return voluta === "duello" ? t === "duello" || t === "miniboss" || t === "boss" : t === voluta;
      };
      r = scegliTappa(r, tappe.find(porta) ?? tappe[0]);
    } else if (f.f === "duello") r = esitoImposto(r, 0);
    else if (f.f === "offerte") {
      const k = Math.max(0, f.offerte.findIndex((o) => o.o !== "carta"));
      const o = f.offerte[k];
      r = scegliOfferta(r, k, o.o === "carta" ? usciteDelMazzo(r, o.carta).find((u) => !u.problema)!.id : undefined);
    } else if (f.f === "mercante") r = esciDalMercante(r);
    else if (f.f === "sorpresa") r = rispondiSorpresa(r, false);
    else if (f.f === "allenamento") r = scegliEsercizio(r, 0);
    else break;
  }
  expect(r.fase.f).toBe(voluta);
  return r;
}

describe("le schermate della Scalata: i conti", () => {
  it("la voce: col lucchetto e la frase del motore, poi da cominciare, in corso, da riscuotere", () => {
    const chiusa = scegliMazzoIniziale(nuovaPartita(4), "favillo");
    const v0 = voceScalata(chiusa);
    expect(v0.stato).toBe("chiusa");
    expect(v0.testo).toMatch(/campione/);
    const p = apertaCon("favillo");
    expect(voceScalata(p).stato).toBe("nuova");
    const inCorso = iniziaScalata(p, "favillo");
    const v1 = voceScalata(inCorso);
    expect(v1.stato).toBe("in-corso");
    expect(v1.testo).toContain(carta("favillo").nome);
    expect(v1.testo).toContain(`isola 1 di ${ISOLE}`);
    const finita = { ...inCorso, scalata: { ...inCorso.scalata!, fase: { f: "fine" as const, vinta: false, conchiglie: 15 } } };
    expect(voceScalata(finita).stato).toBe("finita");
  });

  it("la mappa: righe dal basso, il boss in cima col suo nome, dove sei e dove puoi andare", () => {
    let r = iniziaScalata(apertaCon("favillo"), "favillo").scalata!;
    let m = mappaVista(r);
    expect(m.isola).toBe(0);
    expect(m.partenza).toBe(true);
    expect(m.righe).toHaveLength(RIGHE_PER_ISOLA + 1);
    expect(m.righe[RIGHE_PER_ISOLA]).toHaveLength(1);
    expect(m.righe[RIGHE_PER_ISOLA][0].tipo).toBe("boss");
    expect(m.righe[RIGHE_PER_ISOLA][0].nota).toBe(avversario(r.ordini.boss[0]).nome);
    expect(m.righe[0].filter((t) => t.raggiungibile).map((t) => t.k)).toEqual(prossimeTappe(r).tappe);
    expect(m.righe.slice(1).flat().some((t) => t.raggiungibile)).toBe(false);
    // Ogni collegamento porta a una tappa che c'è; l'ultima riga porta al boss.
    m.righe.slice(0, -1).forEach((riga, i) => riga.forEach((t) => t.verso.forEach((k) => expect(m.righe[i + 1][k]).toBeDefined())));

    // In duello non si va da nessuna parte; dopo il duello, la tappa è «qui» e la riga dopo si apre.
    r = fino(r, "duello");
    m = mappaVista(r);
    expect(m.righe.flat().some((t) => t.raggiungibile)).toBe(false);
    expect(m.righe[0].filter((t) => t.qui)).toHaveLength(1);
    r = fino(r, "mappa");
    m = mappaVista(r);
    const qui = m.righe[0].find((t) => t.qui)!;
    expect(m.partenza).toBe(false);
    expect(m.righe[1].filter((t) => t.raggiungibile).map((t) => t.k)).toEqual(qui.verso);
    expect(prossimeTappe(r).tappe).toEqual(qui.verso);
  });

  it("la mappa a tre scelte: ogni tappa dove puoi andare dice chi ti aspetta, e la strada fatta si ricorda", () => {
    let r = iniziaScalata(apertaCon("favillo"), "favillo").scalata!;
    let m = mappaVista(r);
    expect(m.tutteCollegate).toBe(true);
    // La prima riga della prima isola: due duelli e un allenamento, tutte e tre aperte.
    const prime = m.righe[0];
    expect(prime).toHaveLength(TAPPE_PER_RIGA);
    expect(prime.every((t) => t.raggiungibile && !t.chiusa)).toBe(true);
    expect(prime.map((t) => t.tipo).sort()).toEqual(["allenamento", "duello", "duello"]);
    // I due duelli si distinguono a colpo d'occhio: due membri diversi, ognuno col suo nome, il
    // tipo del mazzo (quello della sua palestra) e le Monetine della run che dà.
    const duelli = prime.filter((t) => t.tipo === "duello");
    expect(new Set(duelli.map((t) => t.sfidante)).size).toBe(2);
    for (const t of duelli) {
      expect(t.sfidante).toBe(sfidanteDellaTappa(r, 0, 0, t.k)!.id);
      expect(t.nota).toBe(avversario(t.sfidante!).nome);
      expect(t.tipoMazzo).toBe(PALESTRE.find((x) => x.id === avversario(t.sfidante!).luogo)!.tipo);
      expect(t.premio).toBe(PERLE.duello);
    }
    // L'allenamento non ha nessuno che aspetta, e non dà Monetine.
    const allenamento = prime.find((t) => t.tipo === "allenamento")!;
    expect([allenamento.sfidante, allenamento.nota, allenamento.tipoMazzo, allenamento.premio]).toEqual([null, "", null, null]);
    // Più avanti non si sa ancora chi c'è: solo il boss ha già il suo nome, e il suo premio. È un
    // campione: gioca due tipi, e la mappa non gliene scrive uno solo.
    for (const t of m.righe.slice(1, -1).flat()) expect([t.sfidante, t.nota, t.tipoMazzo, t.premio]).toEqual([null, "", null, null]);
    expect(m.righe.at(-1)![0]).toMatchObject({ sfidante: r.ordini.boss[0], premio: PERLE.boss, tipoMazzo: null });
    expect(m.righe.flat().some((t) => t.fatta)).toBe(false);

    // Si prende il secondo duello: è con chi c'era scritto.
    const scelto = duelli[1].sfidante;
    const dove = duelli[1].k;
    r = scegliTappa(r, dove);
    expect(r.fase.f === "duello" && r.fase.sfidante.id).toBe(scelto);
    r = fino(r, "mappa");
    m = mappaVista(r);
    expect(m.righe[0].filter((t) => t.qui).map((t) => t.k)).toEqual([dove]);
    // I due scartati tornano in fila: nessuno dei tre di adesso è quello appena battuto.
    for (const t of m.righe[1].filter((x) => x.sfidante)) expect(t.sfidante).not.toBe(scelto);

    // Un passo dopo, la tappa della prima riga è «fatta», e solo lei.
    r = fino(scegliTappa(r, 0), "mappa");
    m = mappaVista(r);
    expect(m.righe[0].filter((t) => t.fatta).map((t) => t.k)).toEqual([dove]);
    expect(m.righe[0].every((t) => t.passata)).toBe(true);
    expect(m.righe[1].filter((t) => t.qui).map((t) => t.k)).toEqual([0]);
    expect(m.righe.slice(1).flat().some((t) => t.fatta)).toBe(false);

    // Una run di prima non ricorda la strada: niente tappe «fatte», e la mappa si disegna lo stesso.
    const { percorso: _via, ...senza } = r;
    expect(mappaVista(senza).righe.flat().some((t) => t.fatta)).toBe(false);
  });

  it("la mappa col patto: la tappa di duello dice che porta a un maestro, e a quale; l'allenamento è chiuso, e dice perché", () => {
    const senza = iniziaScalata(apertaCon("favillo"), "favillo").scalata!;
    const r: Run = { ...senza, patto: true };
    const prime = mappaVista(r).righe[0];
    const duelli = prime.filter((t) => t.tipo === "duello");
    expect(duelli).toHaveLength(2);
    expect(new Set(duelli.map((t) => t.sfidante)).size).toBe(2);
    for (const t of duelli) {
      expect(t.raggiungibile).toBe(true);
      expect(MAESTRI.some((x) => x.id === t.sfidante), t.sfidante ?? "").toBe(true);
      expect(t.nota).toBe(`col patto: ${avversario(t.sfidante!).nome}`);
      // Col patto il duello dà il premio del miniboss, e la mappa lo scrive già.
      expect(t.premio).toBe(PERLE.miniboss);
    }
    // Il prezzo non si scansa: l'allenamento della riga resta spento, con la ragione scritta.
    const allenamento = prime.find((t) => t.tipo === "allenamento")!;
    expect(allenamento).toMatchObject({ raggiungibile: false, chiusa: "patto", nota: "chiusa: prima il patto" });
    // Lo stesso con l'azzardo; senza un prezzo da pagare niente è chiuso.
    const conAzzardo = mappaVista({ ...senza, azzardo: true }).righe[0];
    expect(conAzzardo.find((t) => t.tipo === "allenamento")).toMatchObject({ raggiungibile: false, chiusa: "azzardo" });
    expect(conAzzardo.filter((t) => t.tipo === "duello").every((t) => t.raggiungibile && t.premio === PERLE.duello)).toBe(true);
    expect(mappaVista(senza).righe.flat().some((t) => t.chiusa)).toBe(false);
  });

  it("chi può lasciare il posto: il compagno resta, servono 4 basi, e quello che si perde è detto prima", () => {
    const r0 = iniziaScalata(apertaCon("favillo"), "favillo").scalata!;
    const fuori = ID_AIUTI.filter((id) => !r0.mazzo.includes(id));
    const basi = r0.mazzo.filter(eBase);
    const potenziata = r0.mazzo.find((id) => potenziabile(id) && !eBase(id))!;
    const r: Run = { ...r0, potenziate: [potenziata] };
    const uscite = usciteDelMazzo(r, fuori[0]);
    expect(uscite.map((u) => u.id)).toEqual(r.mazzo);
    expect(uscite.find((u) => u.id === r.compagno)!.problema).not.toBeNull();
    expect(uscite.filter((u) => !u.problema).length).toBe(r.mazzo.length - 1);
    // Con due basi cambiate in aiuti le basi sono 4, il minimo: nessuna base esce per un aiuto.
    const altre = basi.filter((id) => id !== r0.compagno);
    expect(altre.length).toBeGreaterThanOrEqual(2);
    const quattro: Run = { ...r, mazzo: r.mazzo.map((id) => (id === altre[0] ? fuori[1] : id === altre[1] ? fuori[2] : id)) };
    expect(quattro.mazzo.filter(eBase)).toHaveLength(4);
    for (const u of usciteDelMazzo(quattro, fuori[0])) expect(u.problema === null, u.id).toBe(!eBase(u.id));
    const u = uscite.find((x) => x.id === potenziata)!;
    expect(u.avviso).toContain("perde il potenziamento");
    expect(fraseSostituzione(r, fuori[0], potenziata)).toBe(`Entra ${carta(fuori[0]).nome}, esce ${carta(potenziata).nome}. ${u.avviso}`);
    // Il Sonaglio che cercava una base che esce torna al compagno, e lo si dice.
    const altra = basi.find((id) => id !== r.compagno)!;
    const conSonaglio: Run = { ...r0, ninnoli: ["sonaglio"], baseCercata: altra };
    const baseFuori = ALBUM_INIZIALE.find((id) => eBase(id) && !r0.mazzo.includes(id))!;
    expect(usciteDelMazzo(conSonaglio, baseFuori).find((x) => x.id === altra)!.avviso).toContain(carta(r.compagno).nome);
    expect(basiDelSonaglio(r0)).toBeNull();
    expect(basiDelSonaglio(conSonaglio)!.filter((b) => b.scelta).map((b) => b.id)).toEqual([altra]);
    expect(mazzoInOrdine(r0)[0]).toBe(r0.compagno);
  });

  it("il mercante: il prezzo in Monetine della run, e la merce che non ti puoi permettere dice perché", () => {
    const r = iniziaScalata(apertaCon("favillo"), "favillo").scalata!;
    const merce = { offerta: { o: "ninnolo" as const, ninnolo: "alba" }, prezzo: 30 };
    expect(merceVista({ ...r, perle: 10 }, merce).motivo).toBe("Costa 30 Monetine della run: ne hai 10.");
    const ok = merceVista({ ...r, perle: 30 }, merce);
    expect(ok.motivo).toBeNull();
    expect(ok.prezzo).toBe(30);
    expect(ok.titolo).toBe(NINNOLI.find((n) => n.id === "alba")!.nome);
  });

  it("il mercante: una carta che nessuna del mazzo può rimpiazzare è spenta, e dice perché", () => {
    const r = iniziaScalata(apertaCon("favillo"), "favillo").scalata!;
    // Un mazzo di sole carte che non possono uscire: il compagno e le basi che servono (4 basi in tutto).
    const basi = r.mazzo.filter(eBase);
    const stretto = { ...r, perle: 99, mazzo: basi.slice(0, 4), potenziate: [] };
    const nuova = ID_AIUTI.find((id) => !stretto.mazzo.includes(id))!;
    const m = merceVista(stretto, { offerta: { o: "carta", carta: nuova }, prezzo: 5 });
    expect(usciteDelMazzo(stretto, nuova).every((u) => u.problema)).toBe(true);
    expect(m.motivo).toBe("Nessuna carta del mazzo può lasciarle il posto.");
    // Le Monetine della run contano per prime: senza, il motivo è il prezzo.
    expect(merceVista({ ...stretto, perle: 1 }, { offerta: { o: "carta", carta: nuova }, prezzo: 5 }).motivo).toBe("Costa 5 Monetine della run: ne hai 1.");
  });

  it("le offerte e le sorprese in parole: il potenziamento col «+», il prezzo della sorpresa scritto", () => {
    expect(descriviOfferta({ o: "potenziamento", carta: "borraccia" }).titolo).toBe(`${carta("borraccia").nome}+`);
    expect(descriviOfferta({ o: "carta", carta: "lente" }).carta).toBe("lente");
    const patto = sorpresaVista({ s: "patto", ninnolo: "alba" });
    expect(patto.paghi).toMatch(/miniboss/);
    const baratto = sorpresaVista({ s: "baratto", lasci: "alba", prendi: "sandali" });
    expect(baratto.paghi).toContain(NINNOLI.find((n) => n.id === "alba")!.nome);
    // Il «Paghi» della scheda ha già il verbo: la riga del prezzo non ne ripete un altro.
    expect(baratto.paghi).not.toMatch(/^Lasci/);
    expect(baratto.prendi).toContain(NINNOLI.find((n) => n.id === "sandali")!.nome);
    const azzardo = sorpresaVista({ s: "azzardo", perle: 40 });
    expect(azzardo.prendi).toContain("40 Monetine della run");
    expect(azzardo.paghi).toMatch(/più forte/);
  });

  it("l'allenamento in parole: la stella già contata sul tetto, il potenziamento come nelle offerte", () => {
    const r = fino(iniziaScalata(apertaCon("favillo"), "favillo").scalata!, "allenamento");
    expect(doveSei(r)).toContain("all'allenamento");
    const esercizi = r.fase.f === "allenamento" ? r.fase.esercizi : [];
    const stella = descriviEsercizio(r, esercizi[0]);
    expect(stella).toMatchObject({ titolo: `Una stella a ${carta(r.compagno).nome}`, carta: r.compagno, stelle: 1 });
    expect(stella.testo).toContain(`${DANNO_PER_STELLA} danni in più`);
    expect(stella.testo).toContain(`stella 1 di ${STELLE_MASSIME}`);
    // Con una stella già presa, la carta si mostra con due.
    expect(descriviEsercizio({ ...r, stelle: { [r.compagno]: 1 } }, esercizi[0]).stelle).toBe(2);
    const piu = esercizi.find((e) => e.e === "potenziamento") as { e: "potenziamento"; carta: string };
    expect(descriviEsercizio(r, piu)).toEqual(descriviOfferta({ o: "potenziamento", carta: piu.carta }));
    expect(descriviEsercizio(r, { e: "perle", perle: 10 })).toMatchObject({ titolo: "10 Monetine della run", perle: 10 });
  });

  it("a video la valuta della run sono le Monetine della run, mai le perle (12/12/2026)", () => {
    // Nel codice e nei salvataggi resta `perle`, come `conchiglie` per le Monetine vere.
    for (const [tappa, testo] of Object.entries(SPIEGA_TAPPA)) expect(testo, tappa).not.toMatch(/perl/i);
    expect(SPIEGA_TAPPA.duello).toContain(`${PERLE.duello} Monetine della run`);
    expect(SPIEGA_TAPPA.mercante).toContain("Monetine della run");
    expect(NOMI_TAPPA.allenamento).toBe("Allenamento");
    expect(SPIEGA_TAPPA.allenamento).toMatch(/senza lottare/);
    expect(descriviOfferta({ o: "perle", perle: 10 })).toMatchObject({ titolo: "10 Monetine della run", perle: 10 });
    expect(descriviOfferta({ o: "perle", perle: 10 }).testo).not.toMatch(/perl/i);
    expect(sorpresaVista({ s: "azzardo", perle: 1 }).prendi).toBe("1 Monetina della run, subito.");
    // Il tipo del mazzo che la mappa scrive: quello della palestra; un campione non ne ha uno solo.
    expect(tipoDelloSfidante("rocco")).toBe("brace");
    expect(tipoDelloSfidante(MAESTRI[0].id)).toBe(MAESTRI[0].sigillo);
    expect(tipoDelloSfidante("selene")).toBeNull();
  });

  it("i segni: le stelle valgono per la linea (anche la forma evoluta) e non superano il tetto", () => {
    // Una forma con una via della linea di Favillo (umanoide o spirito), se ne ha.
    const evoluta = formeDellaLinea("favillo")[0];
    const r = { stelle: { favillo: 9 }, potenziate: ["borraccia"] };
    expect(segniCarta(r, "favillo")).toEqual({ stelle: STELLE_MASSIME, potenziata: false });
    if (evoluta) expect(segniCarta(r, evoluta)).toEqual({ stelle: STELLE_MASSIME, potenziata: false });
    expect(segniCarta(r, "borraccia")).toEqual({ stelle: 0, potenziata: true });
    expect(segniCarta(r, "muschietto")).toBeUndefined();
  });

  it("l'abbandono dice prima le stesse Monetine che dà, e il riepilogo non promette altro", () => {
    let p = iniziaScalata(apertaCon("favillo"), "favillo");
    p = salvaScalata(p, fino(fino(p.scalata!, "duello"), "mappa"));
    p = salvaScalata(p, fino(p.scalata!, "duello"));
    const prima = p.scalata!;
    const anteprima = anteprimaAbbandono(prima);
    expect(anteprima.testo).toContain("Il duello in corso non conta.");
    const esito = abbandonaScalata(p);
    expect(esito.conchiglie).toBe(anteprima.conchiglie);
    expect(anteprima.testo).toContain(`${esito.conchiglie} Monetine`);
    const rp = riepilogoRun(prima, esito.conchiglie, esito.busta, true);
    expect(rp.titolo).toBe("Run abbandonata");
    expect(rp.frasi.join(" ")).toContain("Duelli vinti: 1.");
    expect(rp.frasi.join(" ")).not.toMatch(/Quota/);
  });

  it("una run vinta: la busta si riscuote una volta, e togliendola per aprirla non ne resta una doppia", () => {
    const p = apertaCon("favillo");
    const r = iniziaScalata(p, "favillo").scalata!;
    const vinta: Run = { ...r, fase: { f: "fine", vinta: true, conchiglie: 300 } };
    const conRun = salvaScalata({ ...p, busteDaAprire: ["sorgente"] }, vinta);
    const esito = riscuotiScalata(conRun);
    expect(esito.busta).not.toBeNull();
    expect(esito.partita.busteDaAprire).toEqual(["sorgente", esito.busta]);
    expect(togliBusta(esito.partita, esito.busta!).busteDaAprire).toEqual(["sorgente"]);
    // La busta si toglie allo strappo (`dalInventario`): prima, ricaricando, la partita ce l'ha ancora.
    const aperta = apriBustaPartita(esito.partita, esito.busta!);
    expect(esito.partita.busteDaAprire).toContain(esito.busta);
    expect(togliBusta(aperta.partita, esito.busta!).busteDaAprire).toEqual(["sorgente"]);
    const rp = riepilogoRun(vinta, esito.conchiglie, esito.busta, false);
    expect(rp.vinta).toBe(true);
    expect(rp.titolo).toBe("Scalata vinta!");
  });
});

// ── Il duello della run: salvato a ogni mossa, riaperto dallo stesso punto ───────────────────────

describe("il duello della Scalata a metà", () => {
  const CHIAVE = "gioco-creature:avventura";
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  /** Un disco finto per `stato.ts`, che legge localStorage quando si carica. */
  function disco(partita: unknown): Map<string, string> {
    const d = new Map([[CHIAVE, JSON.stringify(partita)]]);
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => d.get(k) ?? null,
      setItem: (k: string, v: string) => void d.set(k, v),
      removeItem: (k: string) => void d.delete(k),
    });
    return d;
  }

  /**
   * Una partita in duello nella Scalata, e il duello giocato `mosse` passi, salvando a ogni passo come lo schermo.
   *
   * Il seme è il 5 dal 12/12/2026: da quando ogni tappa ha il suo sfidante, col seme 4 il primo
   * duello è con un altro membro e finisce al secondo turno, prima degli 8 passi che servono qui.
   * Col 5 dura abbastanza da qualunque delle tre tappe.
   */
  function aMeta(mosse: number): { partita: Partita; stato: ReturnType<typeof giocaDuello> } {
    let p = iniziaScalata(apertaCon("favillo", 5), "favillo");
    p = salvaScalata(p, fino(p.scalata!, "duello"));
    const d = duelloDellaRun(p)!;
    let s = giocaDuello(d.stato, d.sfidante, 2, 0);
    p = conDuelloSalvato(p, s);
    for (let i = 0; i < mosse && s.fase !== "fine"; i++) {
      s = giocaDuello(s, d.sfidante, 2, 1);
      p = conDuelloSalvato(p, s);
    }
    return { partita: p, stato: s };
  }

  it("riaprendo il gioco il duello riparte dallo stesso punto, e da lì va avanti uguale", async () => {
    const { partita: p, stato: s } = aMeta(8);
    expect(s.fase).not.toBe("fine");
    disco(p);
    vi.resetModules();
    const stato = await import("../src/schermi/stato.ts");
    expect(stato.scalataScartata()).toBe(false);
    const ripreso = duelloDellaRun(stato.partita())!;
    expect(ripreso).not.toBeNull();
    expect(ripreso.stato).toEqual(s);
    expect(ripreso.sfidante).toEqual(duelloDellaRun(p)!.sfidante);
    const fineDiQua = giocaDuello(s, ripreso.sfidante, 2);
    const fineDiLa = giocaDuello(ripreso.stato, ripreso.sfidante, 2);
    expect(fineDiLa.registro).toEqual(fineDiQua.registro);
    expect(fineDiLa.vincitore).toBe(fineDiQua.vincitore);
  });

  it("il salvataggio passa anche dalla lettura del motore: JSON, controllo, normalizzazione", () => {
    const { partita: p, stato: s } = aMeta(5);
    const grezza = JSON.parse(JSON.stringify(p)) as unknown;
    expect(partitaValida(grezza)).toBe(true);
    const letta = leggiSalvataggio(grezza as Partita).partita;
    expect(scalataPersaAllaLettura(grezza, letta)).toBe(false);
    expect(duelloDellaRun(letta)!.stato).toEqual(s);
  });

  it("chiudere il duello lo segna nella run: perle, fase dopo, e le stelle che ha dato davvero", () => {
    let p = iniziaScalata(apertaCon("favillo"), "favillo");
    p = salvaScalata(p, fino(p.scalata!, "duello"));
    const st = structuredClone(p.scalata!.fase.f === "duello" ? p.scalata!.fase.stato : null)!;
    st.fase = "fine";
    st.vincitore = 0;
    p = conDuelloSalvato(p, st);
    const esito = chiudiDuelloDellaRun(p);
    expect(esito.esito).toBe("vinto");
    expect([PERLE.duello, PERLE.miniboss]).toContain(esito.perle);
    expect(esito.partita.scalata!.fase.f).toBe("offerte");
    expect(esito.finita).toBe(false);
    for (const x of esito.stelle) expect(x.n).toBeGreaterThan(0);
  });

  it("un salvataggio che non riesce si dice chiaro, e la partita resta quella di prima", () => {
    const { partita: p } = aMeta(3);
    const rotto = { fase: "turno" } as unknown as ReturnType<typeof giocaDuello>;
    let errore: unknown = null;
    try {
      conDuelloSalvato(p, rotto);
    } catch (e) {
      errore = e;
    }
    expect(errore).toBeInstanceOf(SalvataggioRotto);
    expect(messaggioGuasto(errore)).toMatch(/non si è potuta salvare/);
    expect(messaggioGuasto(errore)).toMatch(/abbandonare la run/);
    expect(messaggioGuasto(new Error("altro"))).toMatch(/inceppato/);
    // Fuori da un duello il salvataggio non ha niente da salvare: anche questo è un salvataggio rotto.
    expect(() => conDuelloSalvato({ ...p, scalata: null }, aMeta(1).stato)).toThrow(SalvataggioRotto);
    expect(duelloDellaRun(p)).not.toBeNull();
  });

  it("una run rovinata nel salvataggio si scarta alla lettura e si dice una volta sola", async () => {
    const { partita: p } = aMeta(2);
    const rovinata = structuredClone(p) as unknown as { scalata: { fase: { stato: unknown } } };
    rovinata.scalata.fase.stato = { fase: "turno" };
    const d = disco(rovinata);
    vi.resetModules();
    const primo = await import("../src/schermi/stato.ts");
    expect(primo.partita().scalata).toBeNull();
    expect(primo.scalataScartata()).toBe(true);
    expect(MESSAGGIO_SCALATA_PERSA).toMatch(/non si è potuta riaprire/);
    // La run è già sparita dal disco, e il segno dell'avviso sta nel salvataggio.
    const scritto = JSON.parse(d.get(CHIAVE)!) as Partita & { avvisi?: string[] };
    expect(scritto.scalata).toBeNull();
    expect(scritto.avvisi).toEqual(["scalata-persa"]);
    expect((primo.partita() as Partita & { avvisi?: string[] }).avvisi).toBeUndefined();
    // Chi chiude prima di vedere il messaggio lo rivede alla prossima apertura...
    vi.resetModules();
    const secondo = await import("../src/schermi/stato.ts");
    expect(secondo.scalataScartata()).toBe(true);
    // ...e una volta letto non torna più.
    secondo.scalataScartataVista();
    expect(secondo.scalataScartata()).toBe(false);
    expect((JSON.parse(d.get(CHIAVE)!) as { avvisi?: string[] }).avvisi).toBeUndefined();
    vi.resetModules();
    const terzo = await import("../src/schermi/stato.ts");
    expect(terzo.scalataScartata()).toBe(false);
  });

  it("un salvataggio di prima, senza il campo degli avvisi, si legge come sempre; e dal file si legge lo stesso", async () => {
    const { partita: p } = aMeta(2);
    const vecchio = JSON.parse(JSON.stringify(p)) as Record<string, unknown>;
    expect("avvisi" in vecchio).toBe(false);
    disco(vecchio);
    vi.resetModules();
    const stato = await import("../src/schermi/stato.ts");
    expect(stato.scalataScartata()).toBe(false);
    expect(stato.partita().scalata).not.toBeNull();
    // Un avviso portato dal salvataggio non rompe nemmeno la lettura del motore.
    const conAvvisi = { ...vecchio, avvisi: ["scalata-persa", 7] };
    expect(partitaValida(conAvvisi)).toBe(true);
    expect(leggiSalvataggio(conAvvisi as unknown as Partita).partita.scalata).not.toBeNull();
    const file = { text: async () => JSON.stringify(conAvvisi) } as unknown as File;
    const dalFile = await stato.leggiPartitaDaFile(file);
    expect(dalFile?.partita.scalata).not.toBeNull();
  });

  it("il salvataggio dello schermo del duello: aggiorna(conDuelloSalvato) scrive la run sul disco, e riaprendo c'è", async () => {
    const { partita: p, stato: s } = aMeta(4);
    const d = disco(p);
    vi.resetModules();
    const stato = await import("../src/schermi/stato.ts");
    const dopo = giocaDuello(s, duelloDellaRun(p)!.sfidante, 2, 2);
    // Il passo di `SchermoDuello.salvaRun`, senza il DOM dello schermo.
    stato.aggiorna((q) => conDuelloSalvato(q, dopo));
    expect(duelloDellaRun(JSON.parse(d.get(CHIAVE)!) as Partita)!.stato).toEqual(dopo);
    vi.resetModules();
    const riaperto = await import("../src/schermi/stato.ts");
    expect(duelloDellaRun(riaperto.partita())!.stato).toEqual(dopo);
  });
});
