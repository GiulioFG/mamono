import { casuale, intero, mescola, type ConSeme } from "../motore/casuale.ts";
import { DUELLI_PER_RUN, ISOLE, RIGHE_PER_ISOLA } from "./numeri.ts";

/**
 * La mappa della Scalata (brief §8.1): tre isole, ognuna a bivi con tre tappe e poi il boss. La
 * genera il caso della run, quindi stesso seme, stessa mappa.
 */

/** Il boss non è una tappa della mappa: è il punto d'arrivo di ogni isola. */
export type TipoTappa = "duello" | "miniboss" | "mercante" | "sorpresa";

export interface Tappa {
  tipo: TipoTappa;
  /** Le tappe della riga dopo (indici) a cui porta. Vuoto nell'ultima riga, che porta al boss. */
  verso: number[];
}

/** Un'isola: `RIGHE_PER_ISOLA` righe di 2 o 3 tappe. Dall'ultima si va al boss. */
export interface Isola {
  righe: Tappa[][];
}

/** Le tappe che contano come duello: il miniboss è un duello duro. */
export function eDuello(t: TipoTappa): boolean {
  return t === "duello" || t === "miniboss";
}

/**
 * Quante tappe che `conta` accetta incontra un percorso dentro l'isola, il più corto e il più
 * lungo, boss escluso. Un percorso parte da una tappa qualunque della prima riga e segue i
 * collegamenti fino all'ultima. Un conto all'indietro riga per riga, non un elenco dei percorsi:
 * con 3 tappe e 2 collegamenti per riga i percorsi sarebbero pochi, ma il conto resta lineare.
 */
function estremi(isola: Isola, conta: (t: TipoTappa) => boolean): { minimo: number; massimo: number } {
  let conti: Array<{ minimo: number; massimo: number }> = isola.righe[isola.righe.length - 1].map((t) => {
    const n = conta(t.tipo) ? 1 : 0;
    return { minimo: n, massimo: n };
  });
  for (let r = isola.righe.length - 2; r >= 0; r--) {
    const dopo = conti;
    conti = isola.righe[r].map((t) => {
      const n = conta(t.tipo) ? 1 : 0;
      return {
        minimo: n + Math.min(...t.verso.map((k) => dopo[k].minimo)),
        massimo: n + Math.max(...t.verso.map((k) => dopo[k].massimo)),
      };
    });
  }
  return { minimo: Math.min(...conti.map((c) => c.minimo)), massimo: Math.max(...conti.map((c) => c.massimo)) };
}

/** Quanti duelli fa un percorso dentro l'isola, il più corto e il più lungo, boss escluso. */
export function duelliDellIsola(isola: Isola): { minimo: number; massimo: number } {
  return estremi(isola, eDuello);
}

/**
 * Quanti miniboss incontra un percorso dentro l'isola, il più corto e il più lungo: dal 10/12
 * (decisione dell'utente dopo la revisione del passo A) devono essere 1 e 1, cioè il miniboss c'è
 * su ogni percorso.
 */
export function minibossDellIsola(isola: Isola): { minimo: number; massimo: number } {
  return estremi(isola, (t) => t === "miniboss");
}

/**
 * I collegamenti fra una riga di `da` tappe e una di `a`: ogni tappa ne ha uno verso quella che
 * le sta davanti (in proporzione), a volte un secondo verso la vicina, e ogni tappa d'arrivo ne
 * riceve almeno uno. Così i bivi non si incrociano più di tanto e nessuna tappa resta isolata.
 */
function collega(caso: ConSeme, da: number, a: number): number[][] {
  const verso = Array.from({ length: da }, (_, j) => {
    const davanti = da === 1 ? 0 : Math.round((j * (a - 1)) / (da - 1));
    const v = [davanti];
    const vicina = davanti + (casuale(caso) < 0.5 ? -1 : 1);
    if (vicina >= 0 && vicina < a && casuale(caso) < 0.5) v.push(vicina);
    return v.sort((x, y) => x - y);
  });
  for (let k = 0; k < a; k++) {
    if (verso.some((v) => v.includes(k))) continue;
    // La tappa di partenza più vicina in proporzione.
    const j = a === 1 ? 0 : Math.round((k * (da - 1)) / (a - 1));
    verso[j] = [...verso[j], k].sort((x, y) => x - y);
  }
  return verso;
}

/**
 * La probabilità che una tappa esca «fuori posto»: una sosta (mercante o sorpresa) nella riga dei
 * duelli, o un duello nella riga di sosta. È quello che fa variare i duelli di una run fra 8 e 10
 * invece di farne sempre 9; più alta, e la mappa si rigenera più spesso per stare nei limiti. La
 * riga del miniboss non ha tappe fuori posto: il miniboss deve stare su ogni percorso.
 */
const FUORI_POSTO = 0.15;

/**
 * Una sosta: il mercante o una sorpresa. La sorpresa solo se `sorpresa` lo permette, cioè se la
 * riga dopo è quella dei duelli normali (`problemaIsola`): il suo prezzo cade sul duello dopo.
 */
function sosta(caso: ConSeme, sorpresa: boolean): TipoTappa {
  return !sorpresa || casuale(caso) < 0.5 ? "mercante" : "sorpresa";
}

/**
 * Un'isola come esce dal caso, senza controlli: `generaMappa` scarta quelle che non vanno. Le tre
 * righe hanno tre ruoli, in un ordine a caso: quella del miniboss (tutte le tappe sono il miniboss,
 * così c'è su ogni percorso), quella di sosta (mercante e sorprese) e quella dei duelli normali.
 * Quasi ogni percorso fa quindi un miniboss, un duello e una sosta per isola, cioè 9 duelli coi
 * boss, e le tappe `FUORI_POSTO` ne tolgono o ne aggiungono uno. Nella prima isola la prima riga
 * è quella dei duelli, senza tappe fuori posto: si comincia con un duello normale.
 *
 * Prima i tipi si tiravano tappa per tappa, metà duelli e metà soste: la mappa si rigenerava
 * centinaia di volte prima di stare fra 8 e 10 (3,3 ms a mappa, misurato su 2000 semi). Fino al
 * 10/12 il miniboss era una tappa sola, al posto di un duello, e un percorso poteva evitarlo.
 *
 * Con `minibossPerIsola` 2 (Quota 10) anche la riga dei duelli è del miniboss: il miniboss in più
 * prende il posto del duello normale, come quello del patto, e le battaglie restano fra 8 e 10
 * (9 o 10: i duelli normali vengono solo dalle tappe fuori posto della riga di sosta). La sosta
 * prima di quella riga può essere una sorpresa, che lì porta a un miniboss. A 1 l'isola esce dal
 * caso come nella fase 5, tappa per tappa.
 */
function isolaACaso(caso: ConSeme, prima: boolean, minibossPerIsola: number): Isola {
  const misure = Array.from({ length: RIGHE_PER_ISOLA }, () => 2 + intero(caso, 2));
  // I ruoli delle righe: nella prima isola i duelli stanno davanti, il resto a caso.
  const ruoli = prima ? ["duelli", ...mescola(caso, ["miniboss", "sosta"])] : mescola(caso, ["miniboss", "sosta", "duelli"]);
  const rigaDuelli = ruoli.indexOf("duelli");
  // Alla Quota 10 la riga dei duelli è una seconda riga del miniboss, senza tappe fuori posto.
  const delMiniboss = (r: number) => ruoli[r] === "miniboss" || (minibossPerIsola > 1 && r === rigaDuelli);
  const righe: Tappa[][] = misure.map((n, r) =>
    Array.from({ length: n }, (): Tappa => {
      if (delMiniboss(r)) return { tipo: "miniboss", verso: [] };
      const fuori = !(prima && r === 0) && casuale(caso) < FUORI_POSTO;
      const diSosta = (ruoli[r] === "sosta") !== fuori;
      return { tipo: diSosta ? sosta(caso, r + 1 === rigaDuelli) : "duello", verso: [] };
    }),
  );
  for (let r2 = 0; r2 < RIGHE_PER_ISOLA - 1; r2++) {
    const verso = collega(caso, righe[r2].length, righe[r2 + 1].length);
    righe[r2].forEach((t, j) => (t.verso = verso[j]));
  }
  return { righe };
}

/**
 * Perché un'isola non va, o null se va:
 * - ogni percorso incontra un miniboss e uno solo (`minibossDellIsola`): il miniboss è
 *   obbligatorio, uno per isola, e senza tappe di miniboss in più le run non ne ripetono;
 * - c'è almeno un mercante o una sorpresa, così ogni isola ha qualcosa da scegliere oltre ai duelli;
 * - una sorpresa non sta nell'ultima riga e porta solo a duelli normali: il suo prezzo («il
 *   prossimo duello è col miniboss», «il prossimo sfidante è più forte») cade sulla tappa dopo, e
 *   deve essere un duello che si può rendere più duro, non il boss o il mercante.
 *
 * Alla Quota 10 (`minibossPerIsola` 2) i miniboss su ogni percorso sono due, e la sorpresa può
 * portare anche a un miniboss: di duelli normali non ce ne sono quasi più, e il patto a quella
 * Quota non esce (i sei maestri sono già tutti sulla mappa: `sorpresaACaso` in `run.ts`), quindi
 * il prezzo che cade sulla tappa dopo è solo quello dell'azzardo, che vale anche per un miniboss.
 */
export function problemaIsola(isola: Isola, minibossPerIsola = 1): string | null {
  const tappe = isola.righe.flat();
  const miniboss = minibossDellIsola(isola);
  if (miniboss.minimo !== minibossPerIsola || miniboss.massimo !== minibossPerIsola) return `${minibossPerIsola} miniboss su ogni percorso, né più né meno`;
  const dopoUnaSorpresa = minibossPerIsola > 1 ? eDuello : (t: TipoTappa) => t === "duello";
  if (!tappe.some((t) => t.tipo === "mercante" || t.tipo === "sorpresa")) return "niente da scegliere";
  for (let r = 0; r < isola.righe.length; r++) {
    for (const t of isola.righe[r]) {
      if (t.tipo !== "sorpresa") continue;
      if (r === isola.righe.length - 1) return "sorpresa prima del boss";
      if (t.verso.some((k) => !dopoUnaSorpresa(isola.righe[r + 1][k].tipo))) return "sorpresa senza un duello dopo";
    }
  }
  return null;
}

/**
 * La mappa di una run: `ISOLE` isole, rigenerate col caso della run finché vanno tutte
 * (`problemaIsola`) e finché ogni percorso dall'inizio alla fine fa fra `DUELLI_PER_RUN.minimo` e
 * `.massimo` duelli, boss compresi. Lo stesso caso dà la stessa mappa, quindi resta deterministica.
 * Il tetto a 10.000 tentativi c'è solo perché un ciclo senza fine non deve poter esistere: quanti
 * ne servono davvero lo dice il test della mappa. `minibossPerIsola` viene dalla Quota della run
 * (`regoleDellaQuota`): 1 fino alla Quota 9, e allora la mappa è quella della fase 5.
 *
 * La Scalata del giorno chiede `isole: 1` e i suoi limiti (`DUELLI_DEL_GIORNO`): un'isola sola,
 * fatta come la prima. Senza le due opzioni il caso si consuma come prima, tentativo per tentativo.
 */
export function generaMappa(
  caso: ConSeme,
  o: { minibossPerIsola?: number; isole?: number; duelli?: { minimo: number; massimo: number } } = {},
): Isola[] {
  const minibossPerIsola = o.minibossPerIsola ?? 1;
  const quante = o.isole ?? ISOLE;
  const limiti = o.duelli ?? DUELLI_PER_RUN;
  for (let tentativo = 0; tentativo < 10_000; tentativo++) {
    const isole = Array.from({ length: quante }, (_, i) => isolaACaso(caso, i === 0, minibossPerIsola));
    if (isole.some((isola) => problemaIsola(isola, minibossPerIsola))) continue;
    const conti = isole.map(duelliDellIsola);
    const minimo = conti.reduce((t, c) => t + c.minimo, 0) + quante;
    const massimo = conti.reduce((t, c) => t + c.massimo, 0) + quante;
    if (minimo >= limiti.minimo && massimo <= limiti.massimo) return isole;
  }
  throw new Error("La mappa della Scalata non si genera: i vincoli sono troppo stretti.");
}
