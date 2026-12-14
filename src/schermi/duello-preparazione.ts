import { carta } from "../carte/carte.ts";
import { PANCHINA_GRATIS } from "../duello/regole.ts";

/**
 * La PREPARAZIONE del duello vista dallo schermo (brief del gameplay nuovo, §2): quali carte della
 * mano hai posato nei tuoi posti coperti, e come cambiano a ogni tocco o trascinamento. Solo
 * calcoli: il tavolo lo disegna `duello.ts`, le regole vere le controlla `prepara` quando premi
 * «Pronto». Qui ogni passo resta legale (al massimo `PANCHINA_GRATIS` in panchina, ogni carta una
 * volta sola), così «Pronto» non può fallire. Che siano basi lo controlla chi chiama: offre solo
 * quelle, e per le altre dice perché (`motivoNonBase`).
 */

/**
 * Le carte posate, come indici nella mano. La panchina è compatta, nello stesso ordine in cui la
 * riceve `prepara` e in cui le creature si girano: i posti liberi stanno in coda, come in partita.
 */
export interface Posate {
  attiva: number | null;
  panchina: number[];
}

/**
 * Un posto della preparazione: la mano, l'attiva o il posto `k` della panchina. Un `k` oltre
 * l'ultima creatura posata vuol dire «il primo posto libero».
 */
export type PostoPrep = "mano" | "attiva" | number;

/** Una meta del trascinamento: dove la carta può andare e cosa dirà la barra dei messaggi. */
export interface RilascioPrep {
  verso: PostoPrep;
  testo: string;
}

/** Cosa dice un tocco su una base con la panchina piena: non c'è un posto ovvio, c'è da liberarne uno. */
export const PANCHINA_PIENA = `Prima del duello in panchina ne va ${PANCHINA_GRATIS === 1 ? "una sola" : `al massimo ${PANCHINA_GRATIS}`}: tocca la tua per rimetterla in mano e liberare il posto.`;

/** Dove sta adesso la carta `i` della mano. */
export function doveSta(p: Posate, i: number): PostoPrep {
  if (p.attiva === i) return "attiva";
  const k = p.panchina.indexOf(i);
  return k >= 0 ? k : "mano";
}

/** Gli indici della mano già posati, l'attiva per prima: sono sul tavolo, non più in mano. */
export function indiciPosati(p: Posate): number[] {
  return p.attiva === null ? [...p.panchina] : [p.attiva, ...p.panchina];
}

/**
 * Sposta la carta `i` in `verso`. Chi c'era prende il posto da cui la carta è partita: due carte
 * posate si scambiano, e una carta che arriva dalla mano rimanda in mano quella che trova. Sul
 * posto libero della panchina la carta va in coda; se lì non c'è posto, non cambia niente.
 */
export function sposta(p: Posate, i: number, verso: PostoPrep): Posate {
  // Un elenco solo per attiva (posto 0) e panchina (1…): così lo scambio è uno, da qualunque parte.
  const posti: Array<number | null> = [p.attiva, ...p.panchina];
  const indice = (x: PostoPrep): number | null => (x === "mano" ? null : x === "attiva" ? 0 : x + 1);
  const da = indice(doveSta(p, i));
  if (verso === "mano") {
    if (da !== null) posti[da] = null;
  } else if (verso !== "attiva" && verso >= p.panchina.length) {
    if (da !== null) posti[da] = null;
    if (posti.slice(1).filter((x) => x !== null).length >= PANCHINA_GRATIS) return p;
    posti.push(i);
  } else {
    const a = indice(verso)!;
    if (a === da) return p;
    const cera = posti[a];
    posti[a] = i;
    // Dalla mano chi c'era torna in mano (cioè sparisce da qui); da un posto, prende quel posto.
    if (da !== null) posti[da] = cera;
  }
  const [attiva, ...panchina] = posti;
  return { attiva, panchina: panchina.filter((x): x is number => x !== null) };
}

/**
 * Un tocco su una base. Posata, torna in mano (anche l'attiva: il suo posto resta libero, e
 * «Pronto» si spegne finché non lo riempi). Dalla mano va all'attiva se è libera, sennò al primo
 * posto libero della panchina. Con la panchina piena restituisce null (vedi `PANCHINA_PIENA`).
 */
export function toccaBase(p: Posate, i: number): Posate | null {
  if (doveSta(p, i) !== "mano") return sposta(p, i, "mano");
  if (p.attiva === null) return sposta(p, i, "attiva");
  if (p.panchina.length < PANCHINA_GRATIS) return sposta(p, i, p.panchina.length);
  return null;
}

/**
 * Dove si può trascinare la carta `i`, ognuna col suo testo. Mai il posto da cui parte; la mano
 * solo per una carta posata; il posto libero della panchina solo se c'è, e non per chi in
 * panchina c'è già (cambierebbe soltanto l'ordine). `nome` = il nome della carta `k` della mano.
 */
export function rilasciPreparazione(p: Posate, i: number, nome: (k: number) => string): RilascioPrep[] {
  const da = doveSta(p, i);
  const n = nome(i);
  const fuori: RilascioPrep[] = [];
  if (da !== "attiva") {
    const c = p.attiva;
    const testo = c === null ? `${n} sarà la tua attiva` : da === "mano" ? `${n} attiva, ${nome(c)} torna in mano` : `${n} attiva, ${nome(c)} in panchina`;
    fuori.push({ verso: "attiva", testo });
  }
  p.panchina.forEach((c, k) => {
    if (c === i) return;
    const testo = da === "mano" ? `${n} in panchina, ${nome(c)} torna in mano` : da === "attiva" ? `${n} in panchina, ${nome(c)} attiva` : `${n} e ${nome(c)} si scambiano di posto`;
    fuori.push({ verso: k, testo });
  });
  if (typeof da !== "number" && p.panchina.length < PANCHINA_GRATIS) {
    fuori.push({ verso: p.panchina.length, testo: da === "attiva" ? `${n} in panchina: l'attiva resta da scegliere` : `${n} in panchina` });
  }
  if (da !== "mano") fuori.push({ verso: "mano", testo: `${n} torna in mano` });
  return fuori;
}

/**
 * L'invito nella barra dei messaggi. Prima la regola in una riga; senza attiva, cosa manca; con
 * l'attiva, se in mano restano basi e in panchina c'è posto, che adesso sono gratis e dopo no
 * (brief, §2: il posto gratis conviene sempre riempirlo); poi che le carte si girano insieme.
 * `basi` = gli indici delle basi nella mano, posate o no.
 *
 * Senza attiva e con tutte le basi già in panchina «tocca una base della mano» chiedeva una carta
 * che non c'è (succede spostando l'attiva sul posto libero della panchina): restano i due gesti
 * che funzionano davvero, portare all'attiva una creatura della panchina o riprenderla in mano,
 * da dove il tocco dopo la manda all'attiva.
 */
export function invitoPreparazione(p: Posate, basi: number[], avversario: string): string {
  const restano = basi.filter((i) => doveSta(p, i) === "mano").length;
  if (p.attiva === null) {
    if (!p.panchina.length) return `Tocca le basi: la prima va all'attiva, poi ${PANCHINA_GRATIS === 1 ? "una" : `fino a ${PANCHINA_GRATIS}`} in panchina. Coperte e gratis.`;
    return restano
      ? "Manca l'attiva: tocca una base della mano, o trascinaci una creatura della panchina."
      : "Manca l'attiva: trascinaci una creatura della panchina, o toccala per riprenderla in mano.";
  }
  // Si contano i POSTI liberi, non le basi in mano: dal 14/12/2026 gratis ne va una sola, e «hai
  // ancora 3 basi: adesso sono gratis» prometteva due carte gratis che non lo sono.
  const liberi = PANCHINA_GRATIS - p.panchina.length;
  if (restano && liberi > 0) {
    return liberi === 1
      ? "Puoi mettere una base in panchina: adesso è gratis, dopo costa mana."
      : `Puoi mettere ancora ${liberi} basi in panchina: adesso sono gratis, dopo costano mana.`;
  }
  return `Pronto? Le tue carte si girano insieme a quelle di ${avversario}.`;
}

/** Perché una carta della mano non si posa (in preparazione vanno giù solo le basi). */
export function motivoNonBase(id: string): string {
  const c = carta(id);
  if (c.genere === "aiuto") return `${c.nome} è un aiuto: lo giochi nei tuoi turni, col mana.`;
  if (c.leggendaria) return `${c.nome} è leggendaria, non una base: entra dopo, con ${c.costo} mana.`;
  return "All'inizio in campo vanno solo le basi.";
}
