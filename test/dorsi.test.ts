import { describe, expect, it } from "vitest";
import { catalogo } from "../src/asset/catalogo.ts";
import { AVVERSARI } from "../src/avventura/avversari.ts";
import { DORSI, DORSI_DA_SBLOCCARE, DORSO_DI_SERIE, dorso, eDorso, idAssetDorso } from "../src/avventura/dorsi.ts";
import { testoPremio } from "../src/avventura/economia.ts";
import {
  CROMATICHE_DEL_GRIMORIO,
  LIVELLO_DEL_PORTALE,
  OBIETTIVI,
  daRiscuotere,
  dorsiSbloccati,
  dorsoInUso,
  dorsoSbloccato,
  obiettivo,
  obiettivoDelDorso,
  riscuoti,
  scegliDorso,
  statoObiettivo,
} from "../src/avventura/obiettivi.ts";
import { leggiSalvataggio, nuovaPartita, scegliMazzoIniziale, type Partita } from "../src/avventura/partita.ts";
import { chiaveAspetto } from "../src/carte/aspetti.ts";
import { ID_CARTE, ID_CREATURE_CARTE, eBase } from "../src/carte/carte.ts";
import { forma } from "../src/carte/forme.ts";
import { MAZZI_INIZIALI } from "../src/carte/mazzi.ts";
import { TIPI } from "../src/motore/tipi.ts";
import { paginaVuota } from "../src/scalata/diario.ts";
import { QUOTA_MASSIMA, SOGLIE_MAESTRIA } from "../src/scalata/numeri.ts";
import { rispostaAlTocco, scrittaStato, vistaDorsi } from "../src/schermi/dorsi-calcoli.ts";
import { AZIONI_SVILUPPO, SCORCIATOIE, tuttiIDorsi } from "../src/schermi/sviluppo-calcoli.ts";

/*
 * I dorsi delle carte da sbloccare (12/12/2026, giro «quasi finale»): quattro oltre a quello di
 * serie, ognuno aperto da un obiettivo difficile. Qui i dati, lo sblocco (che si LEGGE dagli
 * obiettivi, non si salva), la scelta salvata e cosa succede quando il salvataggio dice una cosa
 * che non vale più. Il dorso disegnato (`htmlDorso`) sta in `dorsi-vista.test.ts`.
 */

function conMazzo(): Partita {
  return scegliMazzoIniziale(nuovaPartita(5), MAZZI_INIZIALI[0].id);
}

/** Tutte le carte dell'album, senza nessuna cromatica. */
function albumPieno(p0: Partita): Partita {
  const p = structuredClone(p0);
  for (const id of ID_CARTE) p.collezione[id] = Math.max(1, p.collezione[id] ?? 0);
  return p;
}

/** `n` cromatiche di creature diverse. */
function conCromatiche(p0: Partita, n: number): Partita {
  const p = structuredClone(p0);
  for (const id of ID_CREATURE_CARTE.slice(0, n)) p.aspetti[chiaveAspetto({ carta: id, cromatico: true })] = 1;
  return p;
}

/** Tutti gli sfidanti battuti nella Seconda traversata, tranne gli ultimi `mancano`. */
function traversata(p0: Partita, mancano = 0): Partita {
  const p = structuredClone(p0);
  for (const a of AVVERSARI.slice(0, AVVERSARI.length - mancano)) p.traversata.vittorie[a.id] = 1;
  return p;
}

/** Una base per ognuno dei primi `quanti` tipi, coi punti di Maestria dati. */
function maestri(p0: Partita, quanti: number, punti: number): Partita {
  const p = structuredClone(p0);
  for (const tipo of TIPI.slice(0, quanti)) {
    const base = ID_CARTE.filter(eBase).find((id) => forma(id).tipo === tipo)!;
    p.maestria[base] = punti;
  }
  return p;
}

/** La Scalata vinta fino alla Quota `quota` con un compagno. */
function scalataVinta(p0: Partita, quota: number): Partita {
  const p = structuredClone(p0);
  p.diario[ID_CARTE.filter(eBase)[0]] = { ...paginaVuota(), quota };
  return p;
}

describe("i dorsi: i dati", () => {
  it("sono cinque, con id diversi, e quello di serie viene per primo", () => {
    expect(DORSI.map((d) => d.id)).toEqual(["sigillo", "draghi", "grimorio", "portale", "corona"]);
    expect(DORSI[0].id).toBe(DORSO_DI_SERIE);
    expect(DORSI_DA_SBLOCCARE).toEqual(["draghi", "grimorio", "portale", "corona"]);
    for (const d of DORSI) {
      expect(d.nome, d.id).not.toBe("");
      expect(d.disegno, d.id).not.toBe("");
    }
  });

  it("un id si riconosce solo se è di un dorso che c'è", () => {
    expect(eDorso("corona")).toBe(true);
    for (const no of ["", "Corona", "maestria-favillo", "toString", "constructor", undefined, null, 3, {}]) expect(eDorso(no), String(no)).toBe(false);
    expect(() => dorso("nessuno")).toThrow();
  });

  it("ogni dorso ha la sua voce nel catalogo: quello di serie tiene il nome di prima", () => {
    // Senza la voce il file starebbe in `asset/` ma il gioco non lo leggerebbe («sconosciuto»).
    const voci = new Set(catalogo().map((a) => a.id));
    expect(idAssetDorso(DORSO_DI_SERIE)).toBe("interfaccia/dorso");
    for (const d of DORSI) expect(voci.has(idAssetDorso(d.id)), d.id).toBe(true);
    expect(new Set(DORSI.map((d) => idAssetDorso(d.id))).size).toBe(DORSI.length);
  });

  it("ognuno dei quattro ha un obiettivo solo, nell'ordine dal meno al più difficile", () => {
    const deiDorsi = OBIETTIVI.filter((o) => o.premio.dorso);
    expect(deiDorsi.map((o) => o.premio.dorso)).toEqual([...DORSI_DA_SBLOCCARE]);
    expect(obiettivoDelDorso(DORSO_DI_SERIE)).toBeNull();
    expect(obiettivoDelDorso("nessuno")).toBeNull();
    // Monetine in più a chi va più lontano.
    const monete = deiDorsi.map((o) => o.premio.conchiglie ?? 0);
    expect(monete).toEqual([...monete].sort((a, b) => a - b));
    expect(new Set(monete).size).toBe(monete.length);
    for (const o of deiDorsi) expect(testoPremio(o.premio), o.id).toContain(`il dorso «${dorso(o.premio.dorso!).nome}»`);
  });
});

describe("i dorsi: si aprono con gli obiettivi", () => {
  it("una partita nuova ha solo quello di serie", () => {
    const p = conMazzo();
    expect(dorsiSbloccati(p)).toEqual([DORSO_DI_SERIE]);
    expect(dorsoInUso(p)).toBe(DORSO_DI_SERIE);
    for (const id of DORSI_DA_SBLOCCARE) expect(dorsoSbloccato(p, id), id).toBe(false);
    expect(dorsoSbloccato(p, "nessuno")).toBe(false);
  });

  it("Draghi: tutta la Seconda traversata, Nico compreso", () => {
    const o = obiettivo("dorso-draghi");
    expect(o.misura(conMazzo())).toEqual({ fatto: 0, totale: AVVERSARI.length });
    // Le vittorie della prima traversata non contano: è la seconda che si chiede.
    const prima = conMazzo();
    for (const a of AVVERSARI) prima.vittorie[a.id] = 3;
    expect(o.misura(prima).fatto).toBe(0);
    expect(dorsoSbloccato(traversata(conMazzo(), 1), "draghi")).toBe(false);
    expect(dorsoSbloccato(traversata(conMazzo()), "draghi")).toBe(true);
  });

  it("Grimorio: l'album completo E le cromatiche, non una cosa sola", () => {
    const o = obiettivo("dorso-grimorio");
    const totale = ID_CARTE.length + CROMATICHE_DEL_GRIMORIO;
    expect(o.misura(conMazzo()).totale).toBe(totale);
    const soloAlbum = albumPieno(conMazzo());
    expect(o.misura(soloAlbum).fatto).toBe(ID_CARTE.length);
    expect(dorsoSbloccato(soloAlbum, "grimorio")).toBe(false);
    // Tante cromatiche non compensano le carte che mancano: oltre quelle chieste non contano.
    const soloCromatiche = conCromatiche(conMazzo(), CROMATICHE_DEL_GRIMORIO + 5);
    expect(o.misura(soloCromatiche).fatto).toBe(o.misura(conMazzo()).fatto + CROMATICHE_DEL_GRIMORIO);
    expect(dorsoSbloccato(soloCromatiche, "grimorio")).toBe(false);
    expect(dorsoSbloccato(conCromatiche(soloAlbum, CROMATICHE_DEL_GRIMORIO - 1), "grimorio")).toBe(false);
    expect(dorsoSbloccato(conCromatiche(soloAlbum, CROMATICHE_DEL_GRIMORIO), "grimorio")).toBe(true);
  });

  it("Portale: una base per ognuno dei tipi al livello di Maestria chiesto", () => {
    const o = obiettivo("dorso-portale");
    const soglia = SOGLIE_MAESTRIA[LIVELLO_DEL_PORTALE];
    expect(o.misura(conMazzo())).toEqual({ fatto: 0, totale: TIPI.length });
    // Un punto sotto la soglia non basta, e un tipo fatto due volte vale uno.
    expect(o.misura(maestri(conMazzo(), TIPI.length, soglia - 1)).fatto).toBe(0);
    const quasi = maestri(conMazzo(), TIPI.length - 1, soglia);
    expect(o.misura(quasi).fatto).toBe(TIPI.length - 1);
    const doppio = structuredClone(quasi);
    const altraDelPrimoTipo = ID_CARTE.filter(eBase).filter((id) => forma(id).tipo === TIPI[0])[1];
    if (altraDelPrimoTipo) doppio.maestria[altraDelPrimoTipo] = soglia * 2;
    expect(o.misura(doppio).fatto).toBe(TIPI.length - 1);
    expect(dorsoSbloccato(quasi, "portale")).toBe(false);
    expect(dorsoSbloccato(maestri(conMazzo(), TIPI.length, soglia), "portale")).toBe(true);
  });

  it("Corona: la Scalata vinta alla Quota più alta, e conta la più alta fra i compagni", () => {
    const o = obiettivo("dorso-corona");
    expect(o.misura(conMazzo())).toEqual({ fatto: 0, totale: QUOTA_MASSIMA + 1 });
    // Una pagina senza run vinte (solo colpi e KO) vale zero Quote.
    const senzaVittorie = structuredClone(conMazzo());
    senzaVittorie.diario[ID_CARTE.filter(eBase)[0]] = { ...paginaVuota(), colpo: 90, ko: 12 };
    expect(o.misura(senzaVittorie).fatto).toBe(0);
    // Vinta la Quota 0 è una Quota fatta: le Quote partono da zero.
    expect(o.misura(scalataVinta(conMazzo(), 0)).fatto).toBe(1);
    const due = scalataVinta(conMazzo(), 3);
    due.diario[ID_CARTE.filter(eBase)[1]] = { ...paginaVuota(), quota: 6 };
    expect(o.misura(due).fatto).toBe(7);
    // Avere la Quota più alta APERTA non è averla vinta.
    const aperta = scalataVinta(conMazzo(), QUOTA_MASSIMA - 1);
    aperta.quotaAperta = QUOTA_MASSIMA;
    expect(dorsoSbloccato(aperta, "corona")).toBe(false);
    expect(dorsoSbloccato(scalataVinta(conMazzo(), QUOTA_MASSIMA), "corona")).toBe(true);
  });

  it("nessuno dei quattro apre un altro: ognuno guarda una parte diversa del gioco", () => {
    const soglia = SOGLIE_MAESTRIA[LIVELLO_DEL_PORTALE];
    const casi: Record<string, Partita> = {
      draghi: traversata(conMazzo()),
      grimorio: conCromatiche(albumPieno(conMazzo()), CROMATICHE_DEL_GRIMORIO),
      portale: maestri(conMazzo(), TIPI.length, soglia),
      corona: scalataVinta(conMazzo(), QUOTA_MASSIMA),
    };
    for (const [id, p] of Object.entries(casi)) expect(dorsiSbloccati(p), id).toEqual([DORSO_DI_SERIE, id]);
  });

  it("il dorso è aperto appena l'obiettivo è raggiunto, e resta aperto dopo averlo riscosso", () => {
    const p = traversata(conMazzo());
    expect(statoObiettivo(p, obiettivo("dorso-draghi"))).toBe("da-riscuotere");
    expect(daRiscuotere(p)).toBeGreaterThanOrEqual(1);
    expect(dorsoSbloccato(p, "draghi")).toBe(true);
    const r = riscuoti(p, "dorso-draghi");
    expect(r.premio).toEqual({ conchiglie: 200, dorso: "draghi" });
    // Il premio riscosso sono le Monetine: il dorso non si mette da nessuna parte nel salvataggio.
    expect(r.partita.conchiglie).toBe(p.conchiglie + 200);
    expect(r.partita.dorso).toBeUndefined();
    expect(dorsoSbloccato(r.partita, "draghi")).toBe(true);
  });
});

describe("i dorsi: la scelta salvata", () => {
  it("si sceglie solo un dorso aperto, e la partita di partenza resta com'era", () => {
    const p = traversata(conMazzo());
    const q = scegliDorso(p, "draghi");
    expect(q.dorso).toBe("draghi");
    expect(dorsoInUso(q)).toBe("draghi");
    expect(p.dorso).toBeUndefined();
    // Chiuso o inesistente: la stessa partita, non una copia.
    expect(scegliDorso(q, "corona")).toBe(q);
    expect(scegliDorso(q, "nessuno")).toBe(q);
    expect(scegliDorso(q, "toString")).toBe(q);
  });

  it("tornare a quello di serie toglie il campo: il salvataggio torna uguale a uno di prima", () => {
    const p = traversata(conMazzo());
    const q = scegliDorso(scegliDorso(p, "draghi"), DORSO_DI_SERIE);
    expect("dorso" in q).toBe(false);
    expect(q).toEqual(p);
  });

  it("un salvataggio di prima dei dorsi resta buono e ha quello di serie", () => {
    const vecchia = conMazzo();
    expect("dorso" in vecchia).toBe(false);
    const { partita: q } = leggiSalvataggio(structuredClone(vecchia));
    expect("dorso" in q).toBe(false);
    expect(dorsoInUso(q)).toBe(DORSO_DI_SERIE);
    // Chi ha già passato il traguardo prima che i dorsi esistessero lo trova aperto.
    expect(dorsoSbloccato(leggiSalvataggio(traversata(vecchia)).partita, "draghi")).toBe(true);
  });

  it("la scelta passa dal salvataggio e si ritrova", () => {
    const p = scegliDorso(traversata(conMazzo()), "draghi");
    const { partita: q } = leggiSalvataggio(JSON.parse(JSON.stringify(p)) as Partita);
    expect(q.dorso).toBe("draghi");
    expect(dorsoInUso(q)).toBe("draghi");
  });

  it("un dorso scritto nel salvataggio ma chiuso, sconosciuto o rovinato vale quello di serie, senza errori", () => {
    const base = conMazzo();
    // Chiuso: il campo resta (se un giorno l'obiettivo è raggiunto, la scelta torna a valere).
    const chiuso = leggiSalvataggio({ ...structuredClone(base), dorso: "corona" }).partita;
    expect(dorsoInUso(chiuso)).toBe(DORSO_DI_SERIE);
    expect(dorsoInUso(scalataVinta(chiuso, QUOTA_MASSIMA))).toBe("corona");
    // Sconosciuto (un dorso tolto dal gioco, o un salvataggio ritoccato a mano).
    for (const strano of ["arcobaleno", "", "maestria-favillo", "__proto__"]) {
      const q = leggiSalvataggio({ ...structuredClone(base), dorso: strano }).partita;
      expect(dorsoInUso(q), strano).toBe(DORSO_DI_SERIE);
      expect(() => vistaDorsi(q), strano).not.toThrow();
    }
    // Non è nemmeno un testo: il campo si toglie alla lettura.
    for (const rotto of [7, null, true, ["draghi"], { id: "draghi" }]) {
      const q = leggiSalvataggio({ ...structuredClone(base), dorso: rotto } as unknown as Partita).partita;
      expect("dorso" in q, JSON.stringify(rotto)).toBe(false);
      expect(dorsoInUso(q)).toBe(DORSO_DI_SERIE);
    }
  });
});

describe("i dorsi: lo schermo", () => {
  it("una partita nuova: quello di serie in uso, gli altri chiusi con l'obiettivo e a che punto sei", () => {
    const v = vistaDorsi(conMazzo());
    expect(v.map((d) => d.id)).toEqual(DORSI.map((d) => d.id));
    expect(v.map((d) => d.stato)).toEqual(["in-uso", "chiuso", "chiuso", "chiuso", "chiuso"]);
    expect(v[0].obiettivo).toBeNull();
    for (const d of v.slice(1)) {
      const o = obiettivoDelDorso(d.id)!;
      expect(d.obiettivo, d.id).toMatchObject({ titolo: o.titolo, descrizione: o.descrizione, totale: o.misura(conMazzo()).totale, daRiscuotere: false });
      expect(scrittaStato(d)).toBe("Chiuso");
      expect(rispostaAlTocco(d)).toContain(o.descrizione);
      expect(rispostaAlTocco(d)).toContain(`${d.obiettivo!.fatto} su ${d.obiettivo!.totale}`);
    }
  });

  it("un dorso aperto si offre, quello scelto è l'unico in uso", () => {
    const p = traversata(conMazzo());
    const aperto = vistaDorsi(p).find((d) => d.id === "draghi")!;
    expect(aperto.stato).toBe("aperto");
    expect(aperto.obiettivo!.daRiscuotere).toBe(true);
    expect(scrittaStato(aperto)).toBe("Tocca per usarlo");
    const v = vistaDorsi(scegliDorso(p, "draghi"));
    expect(v.filter((d) => d.stato === "in-uso").map((d) => d.id)).toEqual(["draghi"]);
    expect(v[0].stato).toBe("aperto");
    expect(scrittaStato(v[1])).toBe("In uso");
  });

  it("la barra non supera mai il pieno", () => {
    const p = conCromatiche(albumPieno(conMazzo()), CROMATICHE_DEL_GRIMORIO + 9);
    const d = vistaDorsi(p).find((x) => x.id === "grimorio")!;
    expect(d.obiettivo!.fatto).toBe(d.obiettivo!.totale);
  });
});

describe("i dorsi: la modalità sviluppatore", () => {
  it("«Tutti i dorsi» li apre tutti partendo da una partita qualunque, senza togliere niente", () => {
    const ricca = maestri(conMazzo(), 2, 400);
    ricca.diario[ID_CARTE.filter(eBase)[0]] = { ...paginaVuota(), quota: 2, veloce: { turni: 31, quota: 2 }, colpo: 80, ko: 9 };
    for (const p0 of [conMazzo(), ricca]) {
      const p = tuttiIDorsi(p0);
      expect(dorsiSbloccati(p)).toEqual(DORSI.map((d) => d.id));
      for (const id of DORSI_DA_SBLOCCARE) expect(dorsoInUso(scegliDorso(p, id)), id).toBe(id);
      // Passa dal salvataggio com'è: non è una partita che il gioco rifiuterebbe.
      expect(dorsiSbloccati(leggiSalvataggio(JSON.parse(JSON.stringify(p)) as Partita).partita)).toEqual(DORSI.map((d) => d.id));
    }
    // Chi aveva più Maestria la tiene, e i record del diario restano.
    const p = tuttiIDorsi(ricca);
    for (const [base, punti] of Object.entries(ricca.maestria)) expect(p.maestria[base], base).toBe(punti);
    expect(p.diario[ID_CARTE.filter(eBase)[0]]).toEqual({ quota: QUOTA_MASSIMA, veloce: { turni: 31, quota: 2 }, colpo: 80, ko: 9 });
    // La partita di partenza resta com'era.
    expect(dorsiSbloccati(ricca)).toEqual([DORSO_DI_SERIE]);
  });

  it("c'è il pulsante e c'è la scorciatoia allo schermo", () => {
    const azioni = AZIONI_SVILUPPO.flatMap((g) => g.azioni);
    expect(azioni.find((a) => a.id === "dorsi")?.fa).toBe(tuttiIDorsi);
    expect(SCORCIATOIE.some((s) => s.schermo === "dorsi")).toBe(true);
  });
});
