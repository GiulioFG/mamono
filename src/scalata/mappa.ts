import { mescola, type ConSeme } from "../motore/casuale.ts";
import { DUELLI_PER_RUN, ISOLE, RIGHE_DELLE_ISOLE, RIGHE_PER_ISOLA, TAPPE_PER_RIGA } from "./numeri.ts";

/**
 * La mappa della Scalata (brief §8.1): tre isole, ognuna con le sue righe di tappe e poi il boss.
 * La genera il caso della run, quindi stesso seme, stessa mappa.
 *
 * Dal 12/12/2026 (richiesta dell'utente: «3 scelte ogni volta invece di 2», e uno step in più per
 * run) ogni riga ha tre tappe e da ogni tappa si raggiungono tutte e tre quelle della riga dopo:
 * a ogni passo si sceglie fra tre. Prima le righe ne avevano 2 o 3, coi collegamenti a bivi, e
 * quelle mappe restano giocabili: una run salvata allora tiene la sua, e tutto quello che legge
 * una mappa (`prossimeTappe`, la vista) segue `verso` e `righe.length`, non queste regole.
 *
 * Lo stesso giorno, più tardi (richiesta dell'utente: «un altro elemento oltre a duelli e mini
 * boss, altrimenti mi sembra troppo banale fare una scelta tra tre opzioni perché sono uguali»):
 * c'è una tappa nuova, l'allenamento, e nessuna riga ha più tre tappe uguali, tranne quella del
 * miniboss (`isolaACaso`). Le mappe nate prima, con le righe di tre duelli, restano giocabili.
 */

/**
 * Il boss non è una tappa della mappa: è il punto d'arrivo di ogni isola. L'allenamento è del
 * 12/12/2026: i tipi di prima non cambiano nome, così una mappa salvata si legge come prima.
 */
export type TipoTappa = "duello" | "miniboss" | "mercante" | "sorpresa" | "allenamento";

export interface Tappa {
  tipo: TipoTappa;
  /** Le tappe della riga dopo (indici) a cui porta. Vuoto nell'ultima riga, che porta al boss. */
  verso: number[];
}

/**
 * Un'isola: le sue righe di tappe, dalla partenza al boss. Quante righe ha lo dice lei
 * (`RIGHE_DELLE_ISOLE` per le run nuove), e ogni riga ha `TAPPE_PER_RIGA` tappe; in una run salvata
 * prima del 12/12/2026 le righe sono tre e le tappe 2 o 3. Dall'ultima riga si va al boss.
 */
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
 * con tre tappe tutte collegate i percorsi di un'isola da quattro righe sono 81, il conto resta
 * lineare.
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

/** Cosa fa una riga dell'isola: tutte le sue tappe vengono da qui (`isolaACaso`). */
type RuoloRiga = "duelli" | "miniboss" | "sosta";

/**
 * Un'isola di `quanteRighe` righe come esce dal caso. Ogni riga ha un ruolo, in un ordine a caso,
 * e dal ruolo vengono le sue tre tappe:
 * - la riga dei duelli: due duelli normali, con due sfidanti diversi (`sfidanteDellaTappa` in
 *   `run.ts`: chi ti aspetta lo decide la run, non la mappa), e un allenamento, mescolati. È il
 *   bivio fra lottare (perle, offerte, Maestria, e il rischio di perdere la run) e allenarsi
 *   (una cosa sola e piccola, ma sicura);
 * - la riga del miniboss: tre tappe del miniboss, con tre maestri diversi fra cui scegliere. Tutta
 *   la riga è del miniboss, così ce n'è uno, e uno solo, su ogni percorso: è l'unica riga con tre
 *   tappe dello stesso tipo, per la decisione dell'utente del 10/12 (`problemaIsola`);
 * - la riga di sosta: il mercante, una sorpresa e un duello, mescolati. La sorpresa c'è solo se la
 *   riga dopo ha duelli normali (`problemaIsola`: il suo prezzo cade sul duello dopo); se no la
 *   riga è il mercante, un duello e un allenamento;
 * - le righe oltre le tre di base (la quarta della terza isola, `RIGHE_DELLE_ISOLE`): altre righe
 *   di duelli.
 * Nella prima isola la prima riga è quella dei duelli: si comincia con un duello normale, o con
 * un allenamento. Lì la sosta non viene mai prima dei duelli, quindi la prima isola non ha
 * sorprese, come prima.
 *
 * Ogni isola ha almeno un allenamento (nella riga dei duelli; alla Quota 10, dove un'isola da tre
 * righe non ha più la riga dei duelli, nella sosta). Ogni percorso fa il miniboss e il boss, e i
 * duelli normali li sceglie chi gioca: da 2 a 4 duelli in un'isola da tre righe (`DUELLI_PER_RUN`).
 *
 * Fino alla mattina del 12/12/2026 la riga dei duelli erano tre duelli e la sosta senza sorpresa
 * aveva due duelli: a ogni passo la scelta era fra tre tappe dello stesso tipo.
 *
 * Fino all'11/12/2026 le righe avevano 2 o 3 tappe collegate a bivi, e una tappa su sette usciva
 * «fuori posto» (una sosta fra i duelli, un duello fra le soste) per far variare i duelli di una
 * run fra 8 e 10. Adesso la varietà la fa la scelta: tutte le tappe sono raggiungibili, e alla
 * sosta il duello in più lo prende chi vuole.
 *
 * Con `minibossPerIsola` 2 (Quota 10) la prima riga dei duelli dell'isola è una seconda riga del
 * miniboss: il miniboss in più prende il posto del duello normale, come quello del patto. La
 * sorpresa prima di quella riga è permessa, e lì porta a un miniboss. La quarta riga della terza
 * isola resta di duelli normali anche alla Quota 10: i maestri sono sei, e sei sono già le loro righe.
 */
function isolaACaso(caso: ConSeme, prima: boolean, minibossPerIsola: number, quanteRighe: number): Isola {
  const inPiu: RuoloRiga[] = Array.from({ length: Math.max(0, quanteRighe - RIGHE_PER_ISOLA) }, () => "duelli");
  // I ruoli delle righe: nella prima isola i duelli stanno davanti, il resto a caso.
  const ruoli: RuoloRiga[] = prima ? ["duelli", ...mescola<RuoloRiga>(caso, ["miniboss", "sosta", ...inPiu])] : mescola<RuoloRiga>(caso, ["miniboss", "sosta", "duelli", ...inPiu]);
  // Alla Quota 10 la prima riga dei duelli è una seconda riga del miniboss.
  const secondaDelMiniboss = minibossPerIsola > 1 ? ruoli.indexOf("duelli") : -1;
  const ruolo = (r: number): RuoloRiga => (r === secondaDelMiniboss ? "miniboss" : ruoli[r]);
  // Dopo una sorpresa serve un duello che si possa rendere più duro: una riga di duelli normali,
  // o alla Quota 10 anche una del miniboss (`problemaIsola`). Mai la sosta, mai il boss.
  const conSorpresa = (r: number) => r + 1 < ruoli.length && (ruolo(r + 1) === "duelli" || (minibossPerIsola > 1 && ruolo(r + 1) === "miniboss"));
  const tutte = (tipo: TipoTappa): TipoTappa[] => Array.from({ length: TAPPE_PER_RIGA }, () => tipo);
  const verso = Array.from({ length: TAPPE_PER_RIGA }, (_, k) => k);
  // Alla Quota 10 un'isola da tre righe non ha più la riga dei duelli: l'allenamento sta nella sosta.
  const haDuelli = ruoli.some((_, r) => ruolo(r) === "duelli");
  const sosta = (r: number): TipoTappa[] => (conSorpresa(r) ? ["mercante", "sorpresa", haDuelli ? "duello" : "allenamento"] : ["mercante", "duello", "allenamento"]);
  const righe: Tappa[][] = ruoli.map((_, r) => {
    const tipi: TipoTappa[] = ruolo(r) === "miniboss" ? tutte("miniboss") : mescola<TipoTappa>(caso, ruolo(r) === "duelli" ? ["duello", "duello", "allenamento"] : sosta(r));
    return tipi.map((tipo): Tappa => ({ tipo, verso: r + 1 < ruoli.length ? [...verso] : [] }));
  });
  return { righe };
}

/**
 * Da ogni tappa di `isola` si raggiungono tutte le tappe della riga dopo? È così in ogni isola
 * nata dal 12/12/2026; in una di prima i collegamenti sono a bivi. Lo chiede lo schermo, che in
 * un'isola così non disegna tutte le linee (sarebbero nove fra una riga e l'altra).
 */
export function tutteRaggiungibili(isola: Isola): boolean {
  return isola.righe.every((riga, r) => r + 1 === isola.righe.length || riga.every((t) => t.verso.length === isola.righe[r + 1].length));
}

/**
 * Perché un'isola non va, o null se va:
 * - ogni percorso incontra un miniboss e uno solo (`minibossDellIsola`): il miniboss è
 *   obbligatorio, uno per isola, e senza tappe di miniboss in più le run non ne ripetono;
 * - c'è almeno un mercante o una sorpresa, così ogni isola ha qualcosa da scegliere oltre ai duelli;
 * - una sorpresa non sta nell'ultima riga e porta ad almeno un duello normale: il suo prezzo («il
 *   prossimo duello è col miniboss», «il prossimo sfidante è più forte») cade sulla tappa dopo, e
 *   deve essere un duello che si può rendere più duro, non il boss o il mercante. Fino alla
 *   mattina del 12/12/2026 doveva portare solo a duelli; con l'allenamento nella riga dei duelli
 *   basta che un duello ci sia, e chi ha un prezzo da pagare trova chiuse le altre tappe di
 *   quella riga (`prossimeTappe` in `run.ts`): il prezzo non si scansa. Le mappe di prima passano
 *   anche questa regola.
 * Che una riga non abbia tre tappe uguali non si chiede qui: è come nascono le mappe nuove
 * (`isolaACaso`), e una mappa salvata prima, con le righe di tre duelli, deve restare valida.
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
      if (!t.verso.some((k) => dopoUnaSorpresa(isola.righe[r + 1][k].tipo))) return "sorpresa senza un duello dopo";
    }
  }
  return null;
}

/**
 * La mappa di una run: `ISOLE` isole con le righe di `RIGHE_DELLE_ISOLE`, dal caso della run. Lo
 * stesso caso dà la stessa mappa, quindi resta deterministica. `minibossPerIsola` viene dalla Quota
 * della run (`regoleDellaQuota`): 1 fino alla Quota 9.
 *
 * Fino all'11/12/2026 le isole si rigeneravano finché andavano tutte e finché i duelli stavano nei
 * limiti, anche centinaia di volte. Adesso un'isola è giusta per come è fatta (`isolaACaso`), e i
 * due controlli (`problemaIsola`, i duelli di ogni percorso dentro i limiti, boss compresi) restano
 * come rete: se un giorno le regole delle righe cambiano e non tornano più, la mappa lancia qui
 * invece di dare una run che non si può finire.
 *
 * La Scalata del giorno chiede `isole: 1` e i suoi limiti (`DUELLI_DEL_GIORNO`): un'isola sola,
 * fatta come la prima, con le righe della prima.
 */
export function generaMappa(
  caso: ConSeme,
  o: { minibossPerIsola?: number; isole?: number; duelli?: { minimo: number; massimo: number } } = {},
): Isola[] {
  const minibossPerIsola = o.minibossPerIsola ?? 1;
  const quante = o.isole ?? ISOLE;
  const limiti = o.duelli ?? DUELLI_PER_RUN;
  const isole = Array.from({ length: quante }, (_, i) => isolaACaso(caso, i === 0, minibossPerIsola, RIGHE_DELLE_ISOLE[i] ?? RIGHE_PER_ISOLA));
  const problema = isole.map((isola) => problemaIsola(isola, minibossPerIsola)).find((p) => p !== null);
  const conti = isole.map(duelliDellIsola);
  const minimo = conti.reduce((t, c) => t + c.minimo, 0) + quante;
  const massimo = conti.reduce((t, c) => t + c.massimo, 0) + quante;
  if (problema || minimo < limiti.minimo || massimo > limiti.massimo) {
    throw new Error(`La mappa della Scalata non torna: ${problema ?? `fra ${minimo} e ${massimo} duelli, fuori da ${limiti.minimo}–${limiti.massimo}`}.`);
  }
  return isole;
}
