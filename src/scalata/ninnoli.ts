import { nomeTipo } from "../carte/carte.ts";
import type { Modifiche } from "../duello/regole.ts";
import { TIPI, type Tipo } from "../motore/tipi.ts";
import { DANNO_NINNOLO_TIPO, DANNO_ARTIGLIO, MANA_ALBA, PV_CUORE, PV_NINNOLO } from "./numeri.ts";

/**
 * I ninnoli della Scalata (brief §8.1): regole che cambiano i tuoi duelli per tutta la run. I nomi
 * sono provvisori, come quelli delle regioni, e diversi da quelli della Spedizione, che ha i suoi
 * ninnoli e il suo codice (`src/dati/ninnoli.ts`, che la Scalata non tocca).
 *
 * Un ninnolo non sa niente del duello: aggiunge numeri alle `Modifiche` del tuo lato, e il duello
 * legge quelle. Come le Quote, nessuno tocca le tue regole fisse (20 carte, 3 premi, i costi delle
 * evoluzioni): per questo non ce n'è uno che fa evolvere per meno.
 *
 * Quelli del brief sono l'Alba, la Corteccia, i sei per tipo, i Sandali e il Sonaglio (nel brief è
 * quello con cui «cerchi una base nel mazzo»; si chiamava Fischio, e si confondeva col Fischietto).
 * Gli altri quattro sono aggiunti nello stesso spirito (un numero, nessuna regola nuova): la Scorza
 * è la Corteccia per le basi, lo Stendardo i sei per tipo tutti insieme, e due ninnoli del
 * compagno, che è l'unica carta che resta nel mazzo per tutta la run.
 */
export interface Ninnolo {
  id: string;
  nome: string;
  testo: string;
  /** I rari si trovano dopo il miniboss e il boss, e costano di più al mercante. */
  rarita: "comune" | "raro";
  /**
   * Aggiunge a `m` quello che il ninnolo fa. `run` dà il compagno e la base che il Sonaglio
   * cerca. I numeri si sommano: due ninnoli che danno danni allo stesso tipo fanno la somma, dentro
   * il tetto dei bonus che il duello applica da sé.
   */
  applica(m: Modifiche, run: { compagno: string; baseCercata: string }): void;
}

/** Somma `n` alla chiave `k` di una tabella di numeri, creandola se manca. */
function somma<K extends string>(t: Partial<Record<K, number>>, k: K, n: number): void {
  t[k] = (t[k] ?? 0) + n;
}

/** Il nome del ninnolo per tipo: un materiale del colore del tipo. */
const NOME_PER_TIPO: Record<Tipo, string> = {
  brace: "Tizzo",
  germoglio: "Linfa",
  pietra: "Selce",
  tuono: "Ambra",
  marea: "Corallo",
  ombra: "Ossidiana",
};

const PER_TIPO: Ninnolo[] = TIPI.map((t) => ({
  id: `tipo-${t}`,
  nome: NOME_PER_TIPO[t],
  testo: `Le tue creature ${nomeTipo(t)} fanno ${DANNO_NINNOLO_TIPO} danni in più (dentro il tetto dei bonus).`,
  rarita: "comune",
  applica: (m) => somma((m.dannoTipo ??= {}), t, DANNO_NINNOLO_TIPO),
}));

export const NINNOLI: Ninnolo[] = [
  {
    id: "alba",
    nome: "Alba",
    testo: `Al tuo primo turno di ogni duello hai ${MANA_ALBA} mana invece di 1.`,
    rarita: "comune",
    applica: (m) => {
      m.manaPrimoTurno = Math.max(m.manaPrimoTurno ?? 0, MANA_ALBA);
    },
  },
  {
    id: "sandali",
    nome: "Sandali",
    // La ritirata è una per turno: «la prima» del brief è l'unica.
    testo: "La ritirata non costa mana (resta una per turno).",
    rarita: "comune",
    applica: (m) => {
      m.ritirataGratis = true;
    },
  },
  {
    // Si chiamava Fischio: troppo vicino al Fischietto, l'aiuto che scambia l'attiva (revisione
    // del passo A). Il Sonaglio chiama a sé una base, e nessun'altra carta o effetto si chiama così.
    id: "sonaglio",
    nome: "Sonaglio",
    testo: "All'inizio di ogni duello cerchi una base nel mazzo: è una delle 5 carte della mano iniziale.",
    rarita: "comune",
    applica: (m, run) => {
      m.cercaBase = run.baseCercata;
    },
  },
  ...PER_TIPO,
  {
    id: "corteccia",
    nome: "Corteccia",
    testo: `Le tue forme evolute hanno ${PV_NINNOLO} PV in più.`,
    rarita: "raro",
    applica: (m) => {
      m.pvEvolute = (m.pvEvolute ?? 0) + PV_NINNOLO;
    },
  },
  {
    id: "scorza",
    nome: "Scorza",
    testo: `Le tue basi e le tue leggendarie hanno ${PV_NINNOLO} PV in più.`,
    rarita: "raro",
    applica: (m) => {
      m.pvBasi = (m.pvBasi ?? 0) + PV_NINNOLO;
    },
  },
  {
    id: "stendardo",
    nome: "Stendardo",
    testo: `Tutte le tue creature fanno ${DANNO_NINNOLO_TIPO} danni in più (dentro il tetto dei bonus).`,
    rarita: "raro",
    applica: (m) => {
      for (const t of TIPI) somma((m.dannoTipo ??= {}), t, DANNO_NINNOLO_TIPO);
    },
  },
  {
    id: "cuore-compagno",
    nome: "Cuore del compagno",
    testo: `Il tuo compagno ha ${PV_CUORE} PV in più, in tutte le sue forme.`,
    rarita: "raro",
    applica: (m, run) => somma((m.pvCarta ??= {}), run.compagno, PV_CUORE),
  },
  {
    id: "artiglio-compagno",
    nome: "Artiglio del compagno",
    testo: `Il tuo compagno fa ${DANNO_ARTIGLIO} danni in più, in tutte le sue forme (dentro il tetto dei bonus).`,
    rarita: "raro",
    applica: (m, run) => somma((m.dannoCarta ??= {}), run.compagno, DANNO_ARTIGLIO),
  },
];

const PER_ID = new Map(NINNOLI.map((n) => [n.id, n]));

/** Il ninnolo `id`; lancia se non esiste (un id che arriva da fuori si controlla con `eNinnolo`). */
export function ninnolo(id: string): Ninnolo {
  const n = PER_ID.get(id);
  if (!n) throw new Error(`Ninnolo sconosciuto: ${id}`);
  return n;
}

/** `id` è un ninnolo che esiste? Per quello che arriva da fuori: il salvataggio, `runValida`. */
export function eNinnolo(id: unknown): id is string {
  return typeof id === "string" && PER_ID.has(id);
}
