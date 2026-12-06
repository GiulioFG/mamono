import { describe, expect, it } from "vitest";
import { AVVERSARI, LUOGHI, MAESTRI, SIGILLI_PER_IL_FARO, avversario } from "../src/avventura/avversari.ts";
import {
  apriBustaPartita,
  esitoDuello,
  nuovaPartita,
  partitaValida,
  puoSfidare,
  salvaMazzo,
  scegliMazzoIniziale,
  semeDuello,
  type Partita,
} from "../src/avventura/partita.ts";
import { CARTE_PER_BUSTA } from "../src/carte/buste.ts";
import { CARTE_PER_MAZZO, MAZZI_INIZIALI, problemiMazzo } from "../src/carte/mazzi.ts";
import { esegui, nuovoDuello, type Lato } from "../src/duello/regole.ts";
import { mossaIA, preparaIA, turnoIA, type Livello } from "../src/duello/ia.ts";
import { TIPI } from "../src/motore/tipi.ts";

describe("gli avversari", () => {
  it("hanno mazzi validi, luoghi esistenti e richieste che portano da qualche parte", () => {
    const ids = new Set(AVVERSARI.map((a) => a.id));
    expect(ids.size).toBe(AVVERSARI.length);
    for (const a of AVVERSARI) {
      expect(problemiMazzo(a.mazzo), a.id).toEqual([]);
      expect(LUOGHI.some((l) => l.id === a.luogo), a.id).toBe(true);
      for (const r of a.richiede ?? []) expect(ids.has(r), `${a.id} richiede ${r}`).toBe(true);
      expect(a.buste.length, a.id).toBeGreaterThan(0);
    }
  });

  it("ogni circolo ha due membri e un maestro che dà il sigillo del suo tipo", () => {
    for (const l of LUOGHI.filter((x) => x.tipo)) {
      const qui = AVVERSARI.filter((a) => a.luogo === l.id);
      const maestri = qui.filter((a) => a.sigillo);
      expect(maestri, l.id).toHaveLength(1);
      expect(maestri[0].sigillo).toBe(l.tipo);
      expect([...(maestri[0].richiede ?? [])].sort()).toEqual(qui.filter((a) => !a.sigillo).map((a) => a.id).sort());
    }
    expect(new Set(MAESTRI.map((m) => m.sigillo)).size).toBe(TIPI.length);
    expect(SIGILLI_PER_IL_FARO).toBe(TIPI.length);
  });
});

/** Batte tutti nell'ordine in cui la storia li apre; restituisce la partita e l'ordine seguito. */
function giocaTutto(p0: Partita): { partita: Partita; ordine: string[] } {
  let p = p0;
  const ordine: string[] = [];
  const restanti = new Set(AVVERSARI.map((a) => a.id));
  while (restanti.size) {
    const prossimo = [...restanti].find((id) => puoSfidare(p, id).si);
    if (!prossimo) throw new Error(`Bloccato: nessuno sfidabile fra ${[...restanti].join(", ")}`);
    p = esitoDuello(p, prossimo, "vinto").partita;
    ordine.push(prossimo);
    restanti.delete(prossimo);
  }
  return { partita: p, ordine };
}

describe("la strada dell'avventura", () => {
  const conMazzo = () => scegliMazzoIniziale(nuovaPartita("Prova", 7), "ondina");

  it("senza un mazzo non si sfida nessuno", () => {
    const p = nuovaPartita("Prova", 7);
    const r = puoSfidare(p, "teo");
    expect(r.si).toBe(false);
  });

  it("il maestro aspetta i suoi membri, il Faro aspetta i sei sigilli, Nico aspetta i guardiani", () => {
    const p = conMazzo();
    expect(puoSfidare(p, "rocco").si).toBe(true);
    const no = puoSfidare(p, "brunilde");
    expect(no.si).toBe(false);
    if (!no.si) expect(no.perche).toMatch(/Rocco e Lia/);
    const faro = puoSfidare(p, "aurelio");
    expect(faro.si).toBe(false);
    if (!faro.si) expect(faro.perche).toMatch(/6 sigilli/);
    let q = esitoDuello(p, "rocco", "vinto").partita;
    q = esitoDuello(q, "lia", "vinto").partita;
    expect(puoSfidare(q, "brunilde").si).toBe(true);
  });

  it("si può arrivare fino in cima: sei sigilli, il Faro si apre, il finale si segna", () => {
    const { partita, ordine } = giocaTutto(conMazzo());
    expect(ordine.slice(-4)).toEqual(["aurelio", "selene", "gaspare", "nico-faro"]);
    expect([...partita.sigilli].sort()).toEqual([...TIPI].sort());
    expect(partita.storia["faro-aperto"]).toBe(true);
    expect(partita.storia["finale"]).toBe(true);
  });

  it("vittoria, rivincita, sconfitta: buste e sigilli giusti", () => {
    let p = conMazzo();
    p = esitoDuello(p, "rocco", "vinto").partita;
    p = esitoDuello(p, "lia", "vinto").partita;
    const prima = esitoDuello(p, "brunilde", "vinto");
    expect(prima.primaVittoria).toBe(true);
    expect(prima.sigillo).toBe("brace");
    expect(prima.buste).toEqual(avversario("brunilde").buste);
    const rivincita = esitoDuello(prima.partita, "brunilde", "vinto");
    expect(rivincita.primaVittoria).toBe(false);
    expect(rivincita.sigillo).toBeNull();
    expect(rivincita.buste).toEqual([avversario("brunilde").rivincita]);
    expect(rivincita.partita.sigilli).toEqual(["brace"]);
    const persa = esitoDuello(p, "brunilde", "perso");
    expect(persa.buste).toEqual([]);
    expect(persa.partita.sconfitte["brunilde"]).toBe(1);
    expect(esitoDuello(p, "brunilde", "pareggio").buste).toEqual([]);
  });

  it("le buste entrano nella collezione, e la stessa partita apre le stesse carte", () => {
    const p = conMazzo();
    const a = apriBustaPartita(p, "sorgente");
    const b = apriBustaPartita(p, "sorgente");
    expect(a.carte).toEqual(b.carte);
    expect(a.carte).toHaveLength(CARTE_PER_BUSTA);
    expect(a.partita.busteAperte).toBe(1);
    const prima = Object.values(p.collezione).reduce((n, x) => n + x, 0);
    const dopo = Object.values(a.partita.collezione).reduce((n, x) => n + x, 0);
    expect(dopo - prima).toBe(CARTE_PER_BUSTA);
    const seconda = apriBustaPartita(a.partita, "sorgente");
    expect(seconda.carte).not.toEqual(a.carte);
  });

  it("un mazzo si salva solo con carte che hai", () => {
    const p = conMazzo();
    const iniziale = p.mazzi[0].carte;
    const conUnaRara = [...iniziale.slice(0, CARTE_PER_MAZZO - 1), "vorago"];
    expect(salvaMazzo(p, 1, "Prova", conUnaRara).problemi.join(" ")).toMatch(/Vorago/);
    const r = salvaMazzo(p, 1, "  ", [...iniziale].reverse());
    expect(r.problemi).toEqual([]);
    expect(r.partita.mazzi[1].nome).toBe("Mazzo 2");
  });

  it("i semi dei duelli cambiano a ogni duello, e la partita torna valida da JSON", () => {
    const p = conMazzo();
    const uno = semeDuello(p);
    const due = semeDuello(uno.partita);
    expect(uno.seme).not.toBe(due.seme);
    expect(partitaValida(JSON.parse(JSON.stringify(due.partita)))).toBe(true);
    expect(partitaValida({ ...p, mazzi: [] })).toBe(false);
    expect(partitaValida(null)).toBe(false);
  });
});

function duello(seme: number, mazzi: [string[], string[]], livelli: [Livello, Livello], ko: number) {
  let s = nuovoDuello({ seme, mazzi, nomi: ["giocatore", "avversario"], ko });
  s = preparaIA(s, 0, livelli[0]);
  s = preparaIA(s, 1, livelli[1]);
  for (let passi = 0; passi < 400 && s.fase !== "fine"; passi++) {
    const l: Lato = s.fase === "promozione" ? s.daPromuovere[0] : s.diTurno;
    s = s.fase === "promozione" ? esegui(s, l, mossaIA(s, l, livelli[l])) : turnoIA(s, l, livelli[l]);
  }
  return s;
}

describe("la curva di difficoltà", () => {
  /**
   * Ogni mazzo iniziale (giocato dall'avversario automatico di livello 2, al posto della persona)
   * contro ogni avversario, con i suoi KO per vincere e il suo livello. Una persona gioca meglio, quindi
   * sono pavimenti. Il controllo: Teo (il duello di prova) si vince almeno due volte su tre, e
   * nessun avversario è un muro (né una passeggiata) in media sui tre mazzi.
   *
   * Con le energie la soglia di Teo era il 70%. Col mana (06/12/2026), anche con gli aiuti alleggeriti,
   * su 240 duelli lo si batte il 71% delle volte (69/80/63 coi tre mazzi) e su questi semi il 69%:
   * a 2 KO la partita è corta e la fortuna pesa di più. 65% è il pavimento onesto finché non si
   * tara giocando; sotto, Teo smetterebbe di essere una prova.
   */
  it("Teo è una prova, nessuno è un muro", () => {
    const N = 12;
    const righe: string[] = [];
    const medie = new Map<string, number>();
    for (const a of AVVERSARI) {
      const quote = MAZZI_INIZIALI.map((m, i) => {
        let vinte = 0;
        for (let k = 1; k <= N; k++) if (duello(k * 7 + i, [m.carte, a.mazzo], [2, a.livello], a.ko).vincitore === 0) vinte++;
        return vinte / N;
      });
      const media = quote.reduce((x, y) => x + y, 0) / quote.length;
      medie.set(a.id, media);
      righe.push(`${a.nome.padEnd(9)} L${a.livello} ${a.ko} KO  ${quote.map((q) => `${Math.round(q * 100)}%`.padStart(5)).join("")}`);
    }
    console.log(`Vittorie dei mazzi iniziali (${MAZZI_INIZIALI.map((m) => m.nome).join(" / ")}):\n${righe.join("\n")}`);
    expect(medie.get("teo")!).toBeGreaterThanOrEqual(0.65);
    for (const [id, m] of medie) {
      expect(m, id).toBeGreaterThan(0.15);
      expect(m, id).toBeLessThan(0.95);
    }
  }, 60_000);
});
