/**
 * I ninnoli: oggetti che valgono fino alla fine della run, senza doverli giocare.
 *
 * Qui ci sono solo nome, rarità e testo. COSA fanno lo decide il motore guardando l'id (in
 * `motore/scontro.ts` quelli che agiscono in battaglia, in `motore/run.ts` gli altri): un ninnolo
 * nuovo va quindi aggiunto qui E collegato là, e il test «ogni ninnolo fa qualcosa» lo ricorda.
 *
 * `rarita`: i «comuni» e i «rari» si trovano dalle élite, dal mercante e negli eventi; quelli da
 * «boss» solo come premio di fine atto, perché cambiano il gioco più degli altri.
 */
export interface Ninnolo {
  id: string;
  nome: string;
  rarita: "comune" | "raro" | "boss";
  testo: string;
  /** Un carattere solo, per l'icona. */
  simbolo: string;
}

const elenco: Ninnolo[] = [
  { id: "pietra-focaia", nome: "Pietra focaia", rarita: "comune", simbolo: "✦", testo: "+1 di energia nel primo turno di ogni scontro." },
  { id: "lente", nome: "Lente", rarita: "comune", simbolo: "◎", testo: "Peschi 2 carte in più nel primo turno di ogni scontro." },
  { id: "guscio", nome: "Guscio", rarita: "comune", simbolo: "◒", testo: "Cominci ogni scontro con 8 di blocco." },
  { id: "erba-medica", nome: "Erba medica", rarita: "comune", simbolo: "❦", testo: "Dopo ogni scontro vinto, tutta la squadra recupera 4 PV." },
  { id: "borsello", nome: "Borsello", rarita: "comune", simbolo: "◍", testo: "Guadagni il 50% di monete in più." },
  { id: "zanna", nome: "Zanna", rarita: "raro", simbolo: "▲", testo: "Le carte che infliggono danni ne infliggono 2 in più." },
  { id: "rete-fine", nome: "Rete fine", rarita: "raro", simbolo: "#", testo: "La cattura riesce fino al 35% dei PV invece che al 25%." },
  { id: "coperta", nome: "Coperta", rarita: "raro", simbolo: "▤", testo: "Il riposo cura il 50% dei PV invece del 30%." },
  { id: "campanella", nome: "Campanella", rarita: "raro", simbolo: "♪", testo: "Le creature evolvono con una vittoria in meno." },
  { id: "cuore-di-vetta", nome: "Cuore di vetta", rarita: "boss", simbolo: "♥", testo: "+1 di energia a ogni turno." },
  { id: "astrolabio", nome: "Astrolabio", rarita: "boss", simbolo: "✺", testo: "Peschi 1 carta in più a ogni turno." },
  { id: "seme-antico", nome: "Seme antico", rarita: "boss", simbolo: "❀", testo: "Tutta la squadra guadagna 12 PV massimi (e 12 PV) appena lo prendi." },
];

export const NINNOLI: Record<string, Ninnolo> = Object.fromEntries(elenco.map((n) => [n.id, n]));
export const ID_NINNOLI = elenco.map((n) => n.id);

export function ninnolo(id: string): Ninnolo {
  const n = NINNOLI[id];
  if (!n) throw new Error(`Ninnolo sconosciuto: ${id}`);
  return n;
}
