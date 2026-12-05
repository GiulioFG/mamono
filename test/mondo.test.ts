import { describe, expect, it } from "vitest";
import { testoPremio } from "../src/avventura/economia.ts";
import { AVVERSARI, LUOGHI, avversario } from "../src/avventura/avversari.ts";
import {
  STANZE,
  calpestabile,
  consiglioDiIride,
  cosaC,
  daTrovare,
  ePorta,
  percorso,
  postoDi,
  presenti,
  raggiungibili,
  righeLuccichio,
  tessera,
  type Persona,
  type Stanza,
} from "../src/avventura/luoghi.ts";
import { PARTENZA, dai, nuovaPartita, scegliMazzoIniziale, segnaTrovato } from "../src/avventura/partita.ts";
import { PERSONAGGI } from "../src/avventura/personaggi.ts";
import { MODELLO_PERSONAGGIO } from "../src/grafica/sprite.ts";
import { POSIZIONI, STRADE, cammino, luogoVerso } from "../src/grafica/mappa-mondo.ts";
import { TILE_PER_SIMBOLO } from "../src/grafica/tile-elenco.ts";

const stanze = Object.values(STANZE);
const k = (x: number, y: number) => `${x},${y}`;

/** Chi bisogna aver battuto (a catena) prima di poter sfidare questo avversario. */
function predecessori(id: string): Set<string> {
  const visti = new Set<string>();
  const coda = [...(avversario(id).richiede ?? [])];
  while (coda.length) {
    const r = coda.shift()!;
    if (visti.has(r)) continue;
    visti.add(r);
    coda.push(...(avversario(r).richiede ?? []));
  }
  return visti;
}

/** Le caselle occupate quando si va a parlare con `chi`: chi lo precede è già stato battuto. */
function occupate(st: Stanza, chi: Persona): Set<string> {
  const battuti = chi.avversario ? predecessori(chi.avversario) : new Set<string>();
  const vittorie = Object.fromEntries([...battuti].map((id) => [id, 1]));
  return new Set(st.persone.map((p) => postoDi(p, { vittorie })).map((p) => k(p.x, p.y)));
}

describe("stanze", () => {
  it("ogni stanza è un rettangolo fatto di simboli noti", () => {
    for (const st of stanze) {
      const w = st.mappa[0].length;
      expect(st.mappa.length, st.id).toBeGreaterThanOrEqual(10);
      for (const riga of st.mappa) {
        expect(riga.length, `${st.id}: «${riga}»`).toBe(w);
        for (const c of riga) expect(TILE_PER_SIMBOLO[c], `${st.id}: simbolo «${c}»`).toBeDefined();
      }
    }
  });

  it("c'è una stanza per ogni luogo, e ognuna ha un'uscita", () => {
    expect(Object.keys(STANZE).sort()).toEqual(LUOGHI.map((l) => l.id).sort());
    for (const st of stanze) {
      const porte = st.mappa.flatMap((r, y) => [...r].flatMap((_, x) => (ePorta(st, x, y) ? [{ x, y }] : [])));
      expect(porte.length, st.id).toBeGreaterThan(0);
      // Dall'ingresso si arriva a una porta: chi entra può sempre uscire.
      const dentro = raggiungibili(st, st.ingresso, new Set());
      expect(
        porte.some((d) => [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([dx, dy]) => dentro.has(k(d.x + dx, d.y + dy)))),
        st.id,
      ).toBe(true);
    }
  });

  it("l'ingresso è calpestabile, non è una porta e non ci sta nessuno", () => {
    for (const st of stanze) {
      expect(calpestabile(st, st.ingresso.x, st.ingresso.y), st.id).toBe(true);
      expect(ePorta(st, st.ingresso.x, st.ingresso.y), st.id).toBe(false);
      expect(st.persone.some((p) => p.x === st.ingresso.x && p.y === st.ingresso.y), st.id).toBe(false);
    }
  });

  it("la partenza di una partita nuova è una casella buona dell'Osservatorio", () => {
    const st = STANZE[PARTENZA.luogo];
    expect(st).toBeDefined();
    expect(calpestabile(st, PARTENZA.x, PARTENZA.y)).toBe(true);
    expect(ePorta(st, PARTENZA.x, PARTENZA.y)).toBe(false);
    expect(st.persone.some((p) => p.x === PARTENZA.x && p.y === PARTENZA.y)).toBe(false);
  });

  it("ogni persona sta su una casella libera e si raggiunge dall'ingresso", () => {
    for (const st of stanze) {
      for (const chi of st.persone) {
        for (const posto of [chi, ...(chi.dopoVittoria ? [chi.dopoVittoria] : [])]) {
          expect(calpestabile(st, posto.x, posto.y), `${st.id}/${chi.personaggio} in ${posto.x},${posto.y}`).toBe(true);
          expect(ePorta(st, posto.x, posto.y), `${st.id}/${chi.personaggio}`).toBe(false);
        }
        const bloccate = occupate(st, chi);
        const qui = postoDi(chi, { vittorie: Object.fromEntries([...(chi.avversario ? predecessori(chi.avversario) : [])].map((id) => [id, 1])) });
        const dentro = raggiungibili(st, st.ingresso, bloccate);
        const vicino = [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([dx, dy]) => dentro.has(k(qui.x + dx, qui.y + dy)));
        expect(vicino, `${st.id}: non si arriva a ${chi.personaggio}`).toBe(true);
      }
    }
  });

  it("due persone non stanno mai sulla stessa casella", () => {
    for (const st of stanze) {
      const visti = new Set<string>();
      for (const p of st.persone) {
        expect(visti.has(k(p.x, p.y)), `${st.id}: ${p.personaggio}`).toBe(false);
        visti.add(k(p.x, p.y));
      }
    }
  });

  it("gli oggetti stanno dentro la stanza, e il terminale si raggiunge", () => {
    for (const st of stanze) {
      for (const o of st.oggetti) expect(tessera(st, o.x, o.y), `${st.id}: ${o.x},${o.y}`).not.toBeNull();
    }
    const oss = STANZE.osservatorio;
    const term = oss.oggetti.find((o) => o.azione === "terminale")!;
    expect(term).toBeDefined();
    const dentro = raggiungibili(oss, oss.ingresso, new Set(oss.persone.map((p) => k(p.x, p.y))));
    expect([[0, 1], [0, -1], [1, 0], [-1, 0]].some(([dx, dy]) => dentro.has(k(term.x + dx, term.y + dy)))).toBe(true);
  });
});

describe("chi c'è", () => {
  const tutti = stanze.flatMap((st) => st.persone.map((p) => ({ st, p })));

  it("ogni avversario sta in una stanza sola, una volta sola, nel luogo giusto", () => {
    for (const a of AVVERSARI) {
      const dove = tutti.filter((x) => x.p.avversario === a.id);
      expect(dove.length, a.id).toBe(1);
      expect(dove[0].st.id, a.id).toBe(a.luogo);
    }
    for (const { p } of tutti) if (p.avversario) expect(AVVERSARI.some((a) => a.id === p.avversario), p.avversario).toBe(true);
  });

  it("ogni personaggio (tranne chi gioca) si incontra da qualche parte", () => {
    const visti = new Set(tutti.map((x) => x.p.personaggio));
    for (const p of PERSONAGGI) if (p.id !== "giocatore") expect(visti.has(p.id), p.id).toBe(true);
    for (const id of visti) expect(PERSONAGGI.some((p) => p.id === id), id).toBe(true);
  });

  it("gli abitanti stanno nel loro circolo", () => {
    const dove: Record<string, string> = {
      iride: "osservatorio",
      fabbro: "fucina",
      giardiniera: "serra",
      minatore: "cava",
      custode: "torre",
      pescatore: "porto",
      lettrice: "biblioteca",
    };
    for (const [id, luogo] of Object.entries(dove)) expect(STANZE[luogo].persone.some((p) => p.personaggio === id), id).toBe(true);
  });

  it("ogni duellante ha qualcosa da dire prima e dopo", () => {
    for (const { p } of tutti) {
      expect(p.battute.prima.length, p.personaggio).toBeGreaterThan(0);
      expect(p.battute.dopo.length, p.personaggio).toBeGreaterThan(0);
      if (p.avversario) expect((p.battute.perdi ?? []).length, p.avversario).toBeGreaterThan(0);
    }
  });

  it("i guardiani del Faro, battuti, liberano la scala per il prossimo", () => {
    const faro = STANZE.faro;
    const ordine = ["aurelio", "selene", "gaspare", "nico-faro"];
    const vittorie: Record<string, number> = {};
    for (const id of ordine) {
      const chi = faro.persone.find((p) => p.avversario === id)!;
      const bloccate = new Set(faro.persone.map((p) => postoDi(p, { vittorie })).map((p) => k(p.x, p.y)));
      const dentro = raggiungibili(faro, faro.ingresso, bloccate);
      expect([[0, 1], [0, -1], [1, 0], [-1, 0]].some(([dx, dy]) => dentro.has(k(chi.x + dx, chi.y + dy))), id).toBe(true);
      vittorie[id] = 1;
    }
    // E prima di battere Aurelio, Selene non si raggiunge.
    const selene = faro.persone.find((p) => p.avversario === "selene")!;
    const chiuso = raggiungibili(faro, faro.ingresso, new Set(faro.persone.map((p) => k(p.x, p.y))));
    expect([[0, 1], [0, -1], [1, 0], [-1, 0]].some(([dx, dy]) => chiuso.has(k(selene.x + dx, selene.y + dy)))).toBe(false);
  });

  it("Nico lascia l'Osservatorio quando si apre il Faro", () => {
    const oss = STANZE.osservatorio;
    expect(presenti(oss, { storia: {} }).some((p) => p.avversario === "nico")).toBe(true);
    expect(presenti(oss, { storia: { "faro-aperto": true } }).some((p) => p.avversario === "nico")).toBe(false);
  });

  it("percorso trova la strada e rispetta i muri", () => {
    const oss = STANZE.osservatorio;
    const passi = percorso(oss, { x: 4, y: 3 }, { x: 7, y: 8 }, new Set())!;
    expect(passi).not.toBeNull();
    expect(passi.length).toBe(3 + 5);
    expect(percorso(oss, { x: 1, y: 2 }, { x: 0, y: 0 }, new Set())).toBeNull();
  });
});

describe("consigli e mappa", () => {
  it("Iride consiglia Teo, poi un circolo, poi il Faro", () => {
    let p = nuovaPartita("Prova", 1);
    expect(consiglioDiIride(p)[0]).toMatch(/mazzo/);
    p = scegliMazzoIniziale(p, "fiamma-foglia");
    expect(consiglioDiIride(p).join(" ")).toMatch(/Teo/);
    p = { ...p, vittorie: { teo: 1 } };
    // Brace e Germoglio: la Brace batte il Germoglio, quindi la Serra.
    expect(consiglioDiIride(p).join(" ")).toMatch(/Serra/);
    p = { ...p, sigilli: ["brace", "germoglio", "pietra", "tuono", "marea", "ombra"] };
    expect(consiglioDiIride(p).join(" ")).toMatch(/Faro/);
  });

  it("ogni luogo ha la sua posizione sulla mappa, lontana dagli altri", () => {
    for (const l of LUOGHI) {
      const p = POSIZIONI[l.id];
      expect(p, l.id).toBeDefined();
      expect(p.x).toBeGreaterThanOrEqual(16);
      expect(p.x).toBeLessThanOrEqual(320 - 16);
      expect(p.y).toBeGreaterThanOrEqual(16);
      expect(p.y).toBeLessThanOrEqual(240 - 16);
    }
    const ids = Object.keys(POSIZIONI);
    for (const a of ids) for (const b of ids) if (a < b) expect(Math.hypot(POSIZIONI[a].x - POSIZIONI[b].x, POSIZIONI[a].y - POSIZIONI[b].y), `${a}-${b}`).toBeGreaterThan(36);
  });

  it("le strade collegano tutti i luoghi", () => {
    for (const s of STRADE) {
      expect(POSIZIONI[s.da]).toBeDefined();
      expect(POSIZIONI[s.a]).toBeDefined();
    }
    for (const l of LUOGHI) expect(cammino("osservatorio", l.id), l.id).not.toBeNull();
  });

  it("con le sole frecce si arriva ovunque sulla mappa", () => {
    // Chi gioca da tastiera non ha il tocco: se un luogo non fosse la «meta» di nessuna freccia
    // da nessun altro, resterebbe irraggiungibile.
    const visti = new Set(["osservatorio"]);
    const coda = ["osservatorio"];
    while (coda.length) {
      const qui = coda.shift()!;
      for (const d of ["su", "giu", "sinistra", "destra"] as const) {
        const la = luogoVerso(qui, d);
        if (la && !visti.has(la)) {
          visti.add(la);
          coda.push(la);
        }
      }
    }
    expect([...visti].sort()).toEqual(Object.keys(POSIZIONI).sort());
    expect(luogoVerso("osservatorio", "su")).toBe("faro");
    expect(luogoVerso("faro", "giu")).toBe("osservatorio");
    expect(luogoVerso("fucina", "destra")).toBe("osservatorio");
  });

  it("il modello dello sprite è fatto di riquadri 16×16", () => {
    for (const coppia of MODELLO_PERSONAGGIO) {
      for (const righe of coppia) {
        expect(righe.length).toBe(16);
        for (const r of righe) expect(r.length, r).toBe(16);
      }
    }
  });
});

describe("luccichii, mercante e bacheca", () => {
  const tuttiLuccichii = stanze.flatMap((st) => (st.luccichii ?? []).map((l) => ({ st, l })));
  const vicino = (dentro: Set<string>, x: number, y: number) => [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([dx, dy]) => dentro.has(k(x + dx, y + dy)));

  it("ogni stanza ha qualcosa che luccica, e gli id sono unici in tutto il mondo", () => {
    for (const st of stanze) expect((st.luccichii ?? []).length, st.id).toBeGreaterThanOrEqual(1);
    const ids = tuttiLuccichii.map((x) => x.l.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("ogni luccichio sta su una casella calpestabile e libera, e ci si arriva a piedi", () => {
    // Al Faro i piani alti si aprono battendo i guardiani: lì conta la stanza a scale libere.
    const tutti = Object.fromEntries(AVVERSARI.map((a) => [a.id, 1]));
    for (const { st, l } of tuttiLuccichii) {
      const dove = `${st.id}/${l.id} in ${l.x},${l.y}`;
      expect(calpestabile(st, l.x, l.y), dove).toBe(true);
      expect(ePorta(st, l.x, l.y), dove).toBe(false);
      expect(l.x === st.ingresso.x && l.y === st.ingresso.y, dove).toBe(false);
      expect(st.oggetti.some((o) => o.x === l.x && o.y === l.y), dove).toBe(false);
      // Mai sotto una persona: né dove sta, né dove va dopo averla battuta.
      for (const p of st.persone) {
        for (const q of [p, ...(p.dopoVittoria ? [p.dopoVittoria] : [])]) expect(q.x === l.x && q.y === l.y, `${dove}: ${p.personaggio}`).toBe(false);
      }
      const vittorie = st.id === "faro" ? tutti : {};
      const bloccate = new Set(st.persone.map((p) => postoDi(p, { vittorie })).map((p) => k(p.x, p.y)));
      expect(raggiungibili(st, st.ingresso, bloccate).has(k(l.x, l.y)), dove).toBe(true);
    }
  });

  it("i premi sono piccoli, e la busta Corona sta in cima al Faro", () => {
    for (const { st, l } of tuttiLuccichii) {
      const { conchiglie = 0, buste = [] } = l.premio;
      expect(conchiglie > 0 || buste.length > 0, l.id).toBe(true);
      if (conchiglie) {
        expect(conchiglie, l.id).toBeGreaterThanOrEqual(20);
        expect(conchiglie, l.id).toBeLessThanOrEqual(60);
      }
      for (const b of buste) expect(b === "sorgente" || (b === "corona" && st.id === "faro"), `${l.id}: ${b}`).toBe(true);
    }
    expect(tuttiLuccichii.filter((x) => x.l.premio.buste?.includes("corona")).map((x) => x.l.id)).toEqual(["faro-2"]);
  });

  it("la frase dice cosa hai trovato e, per una busta, dove aprirla", () => {
    expect(testoPremio({ conchiglie: 20, buste: ["sorgente"] })).toBe("20 Conchiglie e una Busta Sorgente");
    const [solo, busta] = STANZE.osservatorio.luccichii!;
    expect(righeLuccichio(solo).join(" ")).toMatch(/luccica qualcosa.*Hai trovato 30 Conchiglie!/);
    expect(righeLuccichio(solo).join(" ")).not.toMatch(/Baldo/);
    expect(righeLuccichio(busta).join(" ")).toMatch(/una Busta Sorgente!.*Baldo/);
  });

  it("raccolto una volta, il luccichio sparisce e il premio resta", () => {
    const faro = STANZE.faro;
    const corona = faro.luccichii!.find((l) => l.id === "faro-2")!;
    const p = segnaTrovato(dai(scegliMazzoIniziale(nuovaPartita("Prova", 1), "fiamma-foglia"), corona.premio), corona.id);
    expect(p.busteDaAprire).toEqual(["corona"]);
    expect(daTrovare(faro, p).map((l) => l.id)).toEqual(["faro-1"]);
    expect(daTrovare(faro, nuovaPartita("Prova", 1)).length).toBe(2);
  });

  it("il mercante e la bacheca si raggiungono, e il terminale resta libero", () => {
    const oss = STANZE.osservatorio;
    const dentro = raggiungibili(oss, oss.ingresso, new Set(oss.persone.map((p) => k(p.x, p.y))));
    const baldo = oss.persone.find((p) => p.azione === "bottega")!;
    expect(baldo.personaggio).toBe("baldo");
    expect(vicino(dentro, baldo.x, baldo.y)).toBe(true);
    expect((baldo.battute.bloccato ?? []).length).toBeGreaterThan(0);
    const bacheca = oss.oggetti.find((o) => o.azione === "bacheca")!;
    expect(tessera(oss, bacheca.x, bacheca.y)?.id).toBe("bacheca");
    expect(vicino(dentro, bacheca.x, bacheca.y)).toBe(true);
    // Il terminale si usa dalla casella sotto: deve restare libera e raggiungibile.
    const term = oss.oggetti.find((o) => o.azione === "terminale")!;
    expect(dentro.has(k(term.x, term.y + 1))).toBe(true);
    // Una bacheca funziona anche senza la voce fra gli oggetti, come il terminale.
    expect(cosaC({ ...oss, oggetti: [] }, bacheca.x, bacheca.y, { storia: {} })?.azione).toBe("bacheca");
  });
});
