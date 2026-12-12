import { MAZZI_INIZIALI } from "../src/carte/mazzi.ts";
import { mossaIA, preparaIA, turnoIA, type Livello } from "../src/duello/ia.ts";
import { chiTocca, esegui, MANA_MASSIMO, nuovoDuello, type InGioco, type Modifiche, type StatoDuello } from "../src/duello/regole.ts";
import { eBase } from "../src/carte/carte.ts";
import { aggiornaDuello, chiudiDuello, esciDalMercante, prossimeTappe, rispondiSorpresa, scegliEsercizio, scegliOfferta, scegliTappa, tipoDellaTappa, type Run } from "../src/scalata/run.ts";
import type { Sfidante } from "../src/scalata/sfidanti.ts";

/**
 * Gli attrezzi dei test della Scalata (`scalata-duello.test.ts`, `scalata-run.test.ts`): un tavolo
 * già in gioco con le modifiche, un duello giocato dall'IA da tutte e due le parti, e un esito
 * imposto a una run, per arrivare in fondo senza giocare nove duelli.
 */

/** Tutte le carte dei tre mazzi iniziali: l'album di chi ha appena aperto la Scalata, o quasi. */
export const ALBUM_INIZIALE = [...new Set(MAZZI_INIZIALI.flatMap((m) => m.carte))];

let progressivo = 1000;
/** Una creatura in campo, coi PV in più già scritti come li scriverebbero le regole. */
export function inGioco(carta: string, danni = 0, pvInPiu = 0): InGioco {
  const ig: InGioco = { id: progressivo++, carta, danni, veleno: false, stato: null, entrataAlTurno: 0 };
  if (pvInPiu) ig.pvInPiu = pvInPiu;
  return ig;
}

/**
 * Un tavolo già in gioco al turno `turno` (3 di default), come quello di `duello.test.ts`, ma con
 * le modifiche della Scalata (vuote per tutti e due, se il test non dice altro: è un duello della
 * Scalata lo stesso). Tocca a te, con `mana` da spendere.
 */
export function tavolo(o: {
  mio: InGioco;
  suo: InGioco;
  manoMia?: string[];
  panchinaMia?: InGioco[];
  panchinaSua?: InGioco[];
  turno?: number;
  mana?: number;
  modifiche?: [Modifiche, Modifiche] | null;
}): StatoDuello {
  const mazzo = MAZZI_INIZIALI[0].carte;
  const modifiche = o.modifiche === null ? undefined : (o.modifiche ?? [{}, {}]);
  const s = nuovoDuello({ seme: 7, mazzi: [mazzo, mazzo], nomi: ["Tu", "Rino"], modifiche });
  s.fase = "turno";
  s.turno = o.turno ?? 3;
  s.diTurno = 0;
  s.registro = [];
  const [g, a] = s.giocatori;
  g.pronto = a.pronto = true;
  g.attiva = o.mio;
  a.attiva = o.suo;
  g.panchina = o.panchinaMia ?? [];
  a.panchina = o.panchinaSua ?? [];
  g.mano = o.manoMia ?? [];
  g.mana = g.manaMassimo = o.mana ?? MANA_MASSIMO;
  a.manaMassimo = 2;
  return s;
}

/**
 * Gioca un duello già cominciato fino in fondo con l'IA da tutte e due le parti: tu al livello
 * `mio` senza piano, lo sfidante al suo livello e col suo piano, come nell'avventura. Prepara i
 * campi se non sono pronti. `fermaDopo` ferma il duello dopo quel numero di azioni (per i test del
 * salvataggio a metà).
 */
export function giocaDuello(s0: StatoDuello, sf: Pick<Sfidante, "livello" | "piano">, mio: Livello = 2, fermaDopo = Infinity): StatoDuello {
  let s = s0;
  if (!s.giocatori[0].pronto) s = preparaIA(s, 0, mio);
  if (!s.giocatori[1].pronto) s = preparaIA(s, 1, sf.livello);
  for (let passi = 0; passi < 400 && passi < fermaDopo && s.fase !== "fine"; passi++) {
    const l = chiTocca(s);
    const livello = l === 0 ? mio : sf.livello;
    const piano = l === 0 ? undefined : sf.piano;
    s = s.fase === "turno" ? turnoIA(s, l, livello, piano) : esegui(s, l, mossaIA(s, l, livello, piano));
  }
  return s;
}

/** Chiude il duello in corso della run con l'esito `vincitore`, senza giocarlo. */
export function esitoImposto(r: Run, vincitore: 0 | 1 | "pareggio"): Run {
  if (r.fase.f !== "duello") throw new Error(`La run è in fase ${r.fase.f}, non in un duello.`);
  const s = structuredClone(r.fase.stato);
  s.fase = "fine";
  s.vincitore = vincitore;
  return chiudiDuello(aggiornaDuello(r, s));
}

/**
 * La run `r`, ferma sulla mappa, all'inizio del duello della riga davanti: la prima tappa che è
 * un duello. Dal 12/12/2026 la prima tappa della riga può essere un allenamento (`mappa.ts`), e
 * `passo` ci entrerebbe: chi vuole il duello, e niente stelle prese per strada, passa di qui.
 * Lancia se la riga non ha duelli.
 */
export function alDuelloDavanti(r: Run): Run {
  const p = prossimeTappe(r);
  const k = p.tappe.find((t) => ["duello", "miniboss", "boss"].includes(tipoDellaTappa(r, p.riga, p.isola, t)));
  if (k === undefined) throw new Error("La riga davanti non ha un duello.");
  return scegliTappa(r, k);
}

/**
 * Una mossa fuori dai duelli, sempre la stessa, per i test che vogliono solo arrivare al duello
 * dopo: la prima tappa, la prima offerta che non è una carta (o una carta al posto di un aiuto),
 * via dal mercante, la sorpresa lasciata stare, il primo esercizio dell'allenamento. Lancia in un
 * duello o a run finita.
 */
export function passo(r: Run): Run {
  switch (r.fase.f) {
    case "mappa":
      return scegliTappa(r, prossimeTappe(r).tappe[0]);
    case "offerte": {
      const k = r.fase.offerte.findIndex((o) => o.o !== "carta");
      return scegliOfferta(r, Math.max(k, 0), k >= 0 ? undefined : r.mazzo.find((id) => id !== r.compagno && !eBase(id)));
    }
    case "mercante":
      return esciDalMercante(r);
    case "sorpresa":
      return rispondiSorpresa(r, false);
    case "allenamento":
      return scegliEsercizio(r, 0);
    default:
      throw new Error(`La run è in fase ${r.fase.f}, non fuori da un duello.`);
  }
}
