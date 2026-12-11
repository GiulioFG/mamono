import { describe, expect, it } from "vitest";
import { catalogo } from "../src/asset/catalogo.ts";
import { analizza, gruppiDeiNomi, leggimi } from "../src/asset/controllo.ts";
import { leggiNomi, righeMancanti } from "../src/asset/nomi.ts";
import { fileDelleCarte } from "../src/asset/valori.ts";
import { avversario } from "../src/avventura/avversari.ts";
import { PERSONAGGI } from "../src/avventura/personaggi.ts";
import { ID_CARTE, carta } from "../src/carte/carte.ts";
import { FORME, ID_FORME, ID_RISVEGLIATE, RISVEGLIATE, idRisveglio } from "../src/carte/forme.ts";
import { FORME_SPARITE, ID_FORME_SPARITE, lineaSparita, percheSparita } from "../src/carte/forme-sparite.ts";
import { ID_CREATURE } from "../src/dati/creature.ts";

/*
 * La fase 4 del brief del gameplay nuovo (§10.4): le forme risvegliate negli asset, e le forme
 * sparite con la fase 2 dette per quello che sono. Prima di questa fase il disegno di una
 * risvegliata finiva fra i file sconosciuti, e quello di una forma sparita riceveva il nome di
 * un'altra carta (34 su 54: `tizzonante` → `tizzone`, `cenerino-aggro-2` → `cenerino-aggro-1`).
 */

const TUTTI = [...ID_CARTE, ...ID_FORME, ...ID_RISVEGLIATE];
// Le 8 forme sparite che avevano un nome: sono ancora creature della Spedizione.
const CON_UN_NOME = ["tizzonante", "muschione", "selvarbo", "grevone", "nembone", "marosone", "scogliera", "foscuro"];

describe("le risvegliate nel catalogo e nella cartella", () => {
  const voci = catalogo();
  const ordine = voci.map((a) => a.id);

  it("il catalogo ha le 6 risvegliate e le loro cromatiche, subito dopo la loro bestia, e nessun id doppio", () => {
    expect(new Set(ordine).size).toBe(ordine.length);
    expect(ID_RISVEGLIATE).toHaveLength(6);
    for (const id of ID_RISVEGLIATE) {
      const r = RISVEGLIATE[id];
      expect(id).toBe(idRisveglio(r.linea));
      const qui = ordine.indexOf(`carte/${id}`);
      // Dopo la bestia e la sua cromatica (la bestia non ha forme con una via), prima della carta dopo.
      expect(ordine[qui - 1], id).toBe(`carte/${r.linea}-cromatico`);
      expect(ordine[qui + 1], id).toBe(`carte/${id}-cromatico`);
      expect(ordine[qui + 2], id).toBe(`carte/${ID_CARTE[ID_CARTE.indexOf(r.linea) + 1]}`);
      // Senza un nome suo («tizzone risvegliata — Risveglio, da tizzone»), non la bestia due volte.
      expect(r.nome, id).toBe(carta(r.linea).nome);
      expect(voci[qui].etichetta, id).toBe(`${r.nome} risvegliata — Risveglio, da ${carta(r.linea).nome}`);
      // La cromatica non si chiama come quella della bestia: nell'Officina sarebbero due righe uguali.
      expect(voci[qui + 1].etichetta, id).toBe(`${r.nome} risvegliata — cromatica`);
      expect(voci[qui + 1].etichetta, id).not.toBe(voci[qui - 1].etichetta);
    }
  });

  it("il file della risvegliata si usa, la sua cromatica anche, e contano fra i disegni delle carte", () => {
    const esito = analizza(["carte/tizzone-risveglio.png", "carte/fosco-risveglio-cromatico.webp", "carte/Grevo-Risveglio.png"]);
    expect(esito.usati.get("carte/tizzone-risveglio")).toBe("carte/tizzone-risveglio.png");
    expect(esito.usati.get("carte/fosco-risveglio-cromatico")).toBe("carte/fosco-risveglio-cromatico.webp");
    // Con le maiuscole è un nome sbagliato come per ogni altra carta, e la prova è il nome giusto.
    expect(esito.problemi).toEqual([expect.objectContaining({ percorso: "carte/Grevo-Risveglio.png", prova: "carte/grevo-risveglio.png" })]);
    const file = fileDelleCarte(esito.usati);
    expect(file.get("tizzone-risveglio")).toEqual([{ file: "carte/tizzone-risveglio.png", cromatica: false }]);
    expect(file.get("fosco-risveglio")).toEqual([{ file: "carte/fosco-risveglio-cromatico.webp", cromatica: true }]);
  });
});

describe("le forme sparite con la fase 2", () => {
  it("sono 54, nessuna è una carta, una forma o una risvegliata di oggi, e le 8 con un nome sono della Spedizione", () => {
    expect(ID_FORME_SPARITE).toHaveLength(54);
    expect(new Set(ID_FORME_SPARITE).size).toBe(54);
    for (const id of ID_FORME_SPARITE) expect(TUTTI, id).not.toContain(id);
    // Sei per bestia (tutte le sue vie) e tre per spirito (le fasi 2): 6 × 6 + 6 × 3.
    const quante = Object.values(FORME_SPARITE).map((f) => f.length);
    expect(quante.filter((n) => n === 6)).toHaveLength(6);
    expect(quante.filter((n) => n === 3)).toHaveLength(6);
    for (const linea of Object.keys(FORME_SPARITE)) expect(ID_CARTE, linea).toContain(linea);
    const conUnNome = ID_FORME_SPARITE.filter((id) => !/-(aggro|control|utility)-[12]$/.test(id));
    expect([...conUnNome].sort()).toEqual([...CON_UN_NOME].sort());
    for (const id of conUnNome) expect(ID_CREATURE, id).toContain(id);
  });

  it("la base di una forma sparita, anche scritta a schema o cromatica; null per tutto il resto", () => {
    expect(lineaSparita("cenerino-aggro-2")).toBe("cenerino");
    expect(lineaSparita("cenerino-aggro-2-cromatico")).toBe("cenerino");
    expect(lineaSparita("tizzone-aggro-1")).toBe("tizzone");
    expect(lineaSparita("muschione")).toBe("muschietto");
    expect(lineaSparita("cenerino-aggro-1")).toBeNull();
    expect(lineaSparita("tizzone")).toBeNull();
    expect(lineaSparita("tizzone-risveglio")).toBeNull();
    expect(lineaSparita("constructor")).toBeNull();
    expect(percheSparita("favillo")).toBeNull();
  });

  it("un loro file ha il messaggio suo, senza suggerire un altro nome: tutte e 54, e le cromatiche", () => {
    const percorsi = ID_FORME_SPARITE.flatMap((id) => [`carte/${id}.png`, `carte/${id}-cromatico.png`]);
    const esito = analizza(percorsi);
    expect(esito.usati.size).toBe(0);
    expect(esito.problemi).toHaveLength(108);
    for (const p of esito.problemi) {
      expect(p.prova, p.percorso).toBeUndefined();
      expect(p.perche, p.percorso).toContain("non c'è più dall'08/12/2026");
      expect(p.perche, p.percorso).toContain(`questa forma di ${lineaSparita(p.percorso.slice(6, -4))} `);
    }
    // Quelle con un nome lo dicono: la riga di nomi.txt serve ancora alla Spedizione.
    const per = Object.fromEntries(esito.problemi.map((p) => [p.percorso, p.perche]));
    expect(per["carte/tizzonante.png"]).toContain("la sua riga in nomi.txt resta buona");
    expect(per["carte/cenerino-aggro-2.png"]).not.toContain("nomi.txt");
  });

  it("anche con le maiuscole o scritta a schema; un refuso di una forma che c'è riceve ancora il suo nome", () => {
    const esito = analizza(["carte/Tizzone-Aggro-1.PNG", "carte/MUSCHIONE.webp", "carte/cenerino-agro-1.png"]);
    const per = Object.fromEntries(esito.problemi.map((p) => [p.percorso, p]));
    expect(per["carte/Tizzone-Aggro-1.PNG"].perche).toContain("questa forma di tizzone non c'è più");
    expect(per["carte/Tizzone-Aggro-1.PNG"].prova).toBeUndefined();
    expect(per["carte/MUSCHIONE.webp"].perche).toContain("questa forma di muschietto non c'è più");
    expect(per["carte/MUSCHIONE.webp"].prova).toBeUndefined();
    expect(per["carte/cenerino-agro-1.png"].prova).toBe("carte/cenerino-aggro-1.png");
    // Fuori da carte/ non c'è nessuna forma, sparita o no.
    expect(analizza(["regioni/cenerino-aggro-2.png"]).problemi[0].perche).not.toContain("non c'è più");
  });

  it("anche in una cartella che voleva dire carte/: il perché subito, e nessuna `prova` da spostare", () => {
    // Prima la `prova` era «carte/cenerino-aggro-2.png»: spostato lì, il file sarebbe stato
    // segnalato di nuovo al giro dopo, con il perché vero.
    const esito = analizza(["carta/cenerino-aggro-2.png", "Carte/tizzonante.png", "carta/cenerino-aggro-1.png", "ritrati/tizzonante.png"]);
    const per = Object.fromEntries(esito.problemi.map((p) => [p.percorso, p]));
    for (const f of ["carta/cenerino-aggro-2.png", "Carte/tizzonante.png"]) {
      expect(per[f].prova, f).toBeUndefined();
      expect(per[f].perche, f).toContain("non esiste, ma spostarlo in carte/ non serve: questa forma di ");
    }
    expect(per["Carte/tizzonante.png"].perche).toMatch(/^la cartella «Carte» non esiste/);
    // Una forma che c'è va ancora in carte/; e una cartella vicina a un'altra non c'entra.
    expect(per["carta/cenerino-aggro-1.png"]).toEqual({ percorso: "carta/cenerino-aggro-1.png", perche: "la cartella «carta» non esiste", prova: "carte/cenerino-aggro-1.png" });
    expect(per["ritrati/tizzonante.png"]).toEqual({ percorso: "ritrati/tizzonante.png", perche: "la cartella «ritrati» non esiste", prova: "ritratti/tizzonante.png" });
  });

  it("e una forma col nome di prima, in una cartella che voleva dire carte/, riceve subito il nome giusto, come nell'Officina", () => {
    // Prima la `prova` era «carte/cenerino-utility-1.png»: giusta come cartella, ma il nome andava
    // cambiato al giro dopo, e l'Officina sullo stesso file diceva già «ceneraccio».
    const esito = analizza(["carta/cenerino-utility-1.png", "Carte/Ghiandino-Control-1.WEBP", "carta/nebbiolo-utility-1", "carta/cenerino-utility-1-cromatico.png"]);
    const per = Object.fromEntries(esito.problemi.map((p) => [p.percorso, p]));
    expect(per["carta/cenerino-utility-1.png"]).toEqual({
      percorso: "carta/cenerino-utility-1.png",
      perche: "la cartella «carta» non esiste, e questa forma ha tenuto il nome di prima: il file si chiama «ceneraccio»",
      prova: "carte/ceneraccio.png",
    });
    expect(per["Carte/Ghiandino-Control-1.WEBP"].prova).toBe("carte/quercione.webp");
    expect(per["carta/cenerino-utility-1-cromatico.png"].prova).toBe("carte/ceneraccio-cromatico.png");
    // Senza estensione la prova resta senza estensione, come per gli altri file in una cartella sbagliata.
    expect(per["carta/nebbiolo-utility-1"].prova).toBe("carte/caligine");
    // In carte/ non cambia niente.
    expect(analizza(["carte/cenerino-utility-1.png"]).problemi).toEqual([
      { percorso: "carte/cenerino-utility-1.png", perche: "questa forma ha tenuto il nome di prima: il file si chiama «ceneraccio»", prova: "carte/ceneraccio.png" },
    ]);
  });
});

describe("le righe di nomi.txt delle risvegliate e delle forme sparite", () => {
  it("la riga di una risvegliata è buona, vuota o col nome; e col nome della sua bestia non è un doppione", () => {
    const letti = leggiNomi("tizzone = Tizzo\ntizzone-risveglio = Tizzo\ngrevo-risveglio = Masso\nfosco-risveglio =", TUTTI, ID_CREATURE);
    expect(letti.problemi).toEqual([]);
    expect(letti.nomi.get("tizzone-risveglio")).toBe("Tizzo");
    expect(letti.nomi.get("grevo-risveglio")).toBe("Masso");
    expect([...letti.righe]).toEqual(["tizzone", "tizzone-risveglio", "grevo-risveglio", "fosco-risveglio"]);
    // Col nome di un'altra carta, invece, sì: nel duello non si capirebbe chi è chi.
    const doppio = leggiNomi("ondina = Masso\ngrevo-risveglio = Masso", TUTTI);
    expect(doppio.problemi.map((p) => p.perche)).toEqual(["«ondina» e «grevo-risveglio» si chiamerebbero tutti e due «Masso»"]);
    const altraBestia = leggiNomi("tizzone = Tizzo\nfosco-risveglio = Tizzo", TUTTI);
    expect(altraBestia.problemi).toHaveLength(1);
  });

  it("con la linea, le forme della stessa creatura possono avere il nome della base; un'altra creatura no", () => {
    const lineaDi = (id: string) => (FORME[id] ?? RISVEGLIATE[id])?.linea ?? id;
    const testo = ["favillo = Cinerio", "fiammardo = Cinerio", "favillo-control-1 = Cinerio", "ondina = Cinerio"].join("\n");
    expect(FORME.fiammardo.linea).toBe("favillo");
    expect(leggiNomi(testo, TUTTI, ID_CREATURE, lineaDi).problemi.map((p) => p.perche)).toEqual(["«favillo» e «ondina» si chiamerebbero tutti e due «Cinerio»"]);
    // Senza la linea restano doppioni, come prima (fuori da `npm run asset` il controllo non c'è).
    expect(leggiNomi(testo, TUTTI, ID_CREATURE).problemi).toHaveLength(3);
  });

  it("le righe che mancano delle risvegliate sono da aggiungere, ognuna nel gruppo della sua bestia", () => {
    const { righe } = leggiNomi(ID_CARTE.map((id) => `${id} =`).join("\n"), TUTTI);
    const mancanti = righeMancanti(gruppiDeiNomi(), righe);
    for (const id of ID_RISVEGLIATE) {
      const gruppo = mancanti.find((g) => g.ids.includes(id))!;
      expect(gruppo.titolo, id).toContain(`${RISVEGLIATE[id].linea} (`);
      expect(gruppo.titolo, id).toContain("e la sua forma risvegliata");
      // Della bestia, che la riga ce l'ha già, resta solo quella della risvegliata.
      expect(gruppo.ids, id).toEqual([id]);
    }
  });

  it("le righe delle forme sparite senza nome si possono cancellare: niente errori, niente «forse», e il LEGGIMI lo dice", () => {
    const testo = ["favillo = Brucio", "cenerino-aggro-2 = Cenere", "tizzone-control-1 =", "tizzonante = Tizzonante"].join("\n");
    const letti = leggiNomi(testo, TUTTI, ID_CREATURE);
    expect(letti.problemi).toEqual([]);
    expect([...letti.sparite]).toEqual(["cenerino-aggro-2", "tizzone-control-1"]);
    // Il nome non va a nessuno; quella con un nome è della Spedizione, e resta una riga buona.
    expect(letti.nomi.has("cenerino-aggro-2")).toBe(false);
    expect(letti.nomi.get("tizzonante")).toBe("Tizzonante");
    const leggi = leggimi(analizza([]), { scritti: letti.nomi, problemi: letti.problemi, righe: letti.righe, sparite: letti.sparite });
    expect(leggi).toContain("Queste righe sono di forme che non ci sono più");
    expect(leggi).toContain("Puoi cancellarle, o\nlasciarle: non danno fastidio. `cenerino-aggro-2`, `tizzone-control-1`.");
    expect(leggi).not.toContain("Da sistemare in `nomi.txt`");
    expect(leggi).not.toContain("forse");
    // Senza gli id della Spedizione, invece, una riga sbagliata resta sbagliata: è il gioco che legge così.
    expect(leggiNomi("cenerino-aggro-3 = Boh", TUTTI, ID_CREATURE).problemi).toHaveLength(1);
  });
});

describe("il LEGGIMI della fase 4", () => {
  it("dice in un posto solo quali forme restano e quali sono sparite, ognuna sotto la sua base", () => {
    const testo = leggimi(analizza([]));
    const sezione = testo.slice(testo.indexOf("## Le forme che restano e quelle che spariscono"), testo.indexOf("## I nomi"));
    expect(sezione.length).toBeGreaterThan(0);
    expect(sezione).toContain(`### Restano: ${ID_FORME.length} forme e ${ID_RISVEGLIATE.length} risvegliate`);
    expect(sezione).toContain(`### Non ci sono più: ${ID_FORME_SPARITE.length} forme`);
    for (const id of [...ID_FORME, ...ID_RISVEGLIATE, ...ID_FORME_SPARITE]) expect(sezione, id).toContain(`\`${id}\``);
    for (const [linea, forme] of Object.entries(FORME_SPARITE)) {
      expect(sezione, linea).toContain(`- di \`${linea}\`: ${forme.map((f) => `\`${f}\``).join(", ")}\n`);
    }
    // Le forme che restano, ognuna nella riga della sua base.
    for (const id of ID_FORME) expect(sezione, id).toMatch(new RegExp(`- \`${FORME[id].linea}\` \\([^)]*\\): [^\\n]*\`${id}\``));
    for (const id of ID_RISVEGLIATE) expect(sezione, id).toContain(`- \`${RISVEGLIATE[id].linea}\` (`);
  });

  it("elenca i disegni da ridisegnare, con le date; senza, dice perché è vuoto e non sembra un errore", () => {
    const quando = Date.UTC(2026, 11, 8, 10, 30);
    const elenco = [
      { id: "favillo", file: "carte/favillo.png", immagine: quando - 86_400_000, valori: quando },
      { id: "tizzone-risveglio", file: "carte/tizzone-risveglio-cromatico.png", immagine: quando - 3_600_000, valori: quando },
    ];
    const pieno = leggimi(analizza(["carte/favillo.png"]), undefined, elenco);
    expect(pieno).toContain("## Da ridisegnare: 2");
    expect(pieno).toMatch(/- `carte\/favillo\.png`: i valori sono cambiati il [^\n]*, l'immagine è del [^\n]*\./);
    expect(pieno).toContain("- `carte/tizzone-risveglio-cromatico.png`: i valori sono cambiati il ");
    // Il perché in una riga sola di senso: l'attacco gratis e i ruoli dell'08/12.
    expect(pieno).toContain("l'attacco non ha più un costo");
    // «Da sistemare» (i file col nome sbagliato) resta sotto «A che punto sei», non finisce sotto
    // «Da ridisegnare» come se fosse un disegno da rifare.
    const conProblemi = leggimi(analizza(["carte/favillo.png", "carte/favilo.png"]), undefined, elenco);
    const dove = (s: string) => conProblemi.indexOf(s);
    expect(dove("## A che punto sei")).toBeLessThan(dove("### Da sistemare"));
    expect(dove("### Da sistemare")).toBeLessThan(dove("## Da ridisegnare: 2"));
    expect(dove("## Da ridisegnare: 2")).toBeLessThan(dove("## Tutte le voci"));
    // Controllato e vuoto, con dei disegni tuoi: è una buona notizia.
    const tutti = leggimi(analizza(["carte/favillo.png"]), undefined, []);
    expect(tutti).toContain("## Da ridisegnare: 0");
    expect(tutti).toContain("Nessuno: ogni tuo disegno è stato salvato dopo l'ultimo cambio dei numeri della sua carta.");
    // Controllato e vuoto senza disegni (la copia del codice): dice dove lanciare `npm run asset`.
    const vuoto = leggimi(analizza([]), undefined, []);
    expect(vuoto).toContain("Nessuno, perché in questa cartella non c'è ancora una carta disegnata da te.");
    expect(vuoto).toContain("`npm run asset` guardando i file di `asset/carte/`");
    // Fuori da carte/ un file tuo non conta: lì non c'è niente da ridisegnare.
    expect(leggimi(analizza(["regioni/verdi.png"]), undefined, [])).toContain("Nessuno, perché in questa cartella non c'è ancora una carta");
  });

  it("senza l'elenco dei disegni dice «non controllato», non che è tutto a posto", () => {
    // Fino a questa correzione l'elenco mancante valeva `[]`, e con un disegno nella cartella il
    // LEGGIMI diceva «ogni tuo disegno è stato salvato dopo l'ultimo cambio» senza averlo guardato.
    for (const percorsi of [["carte/favillo.png"], []]) {
      const testo = leggimi(analizza(percorsi));
      const sezione = testo.slice(testo.indexOf("## Da ridisegnare"), testo.indexOf("## Tutte le voci"));
      expect(sezione, percorsi.join()).toMatch(/^## Da ridisegnare: non controllato\n/);
      expect(sezione, percorsi.join()).toContain("Non controllato: questo LEGGIMI è stato scritto senza confrontare le date");
      expect(sezione, percorsi.join()).not.toContain("Nessuno");
    }
  });
});

describe("i personaggi giocano forme che ci sono", () => {
  it("la creatura nella descrizione di un campione è una forma del suo mazzo, nella via del suo piano", () => {
    const campioni = PERSONAGGI.filter((p) => /gioca \p{L}+\./u.test(p.descrizione));
    expect(campioni.map((p) => p.id).sort()).toEqual(["aurelio", "gaspare", "selene"]);
    for (const p of campioni) {
      const nome = /gioca (\p{L}+)\./u.exec(p.descrizione)![1];
      const id = nome.toLowerCase();
      expect(ID_FORME_SPARITE, p.id).not.toContain(id);
      const f = FORME[id];
      expect(f, `${p.id}: ${nome}`).toBeDefined();
      const a = avversario(p.id);
      expect(a.mazzo, p.id).toContain(f.linea);
      expect(f.via, p.id).toBe(a.piano);
    }
  });
});
