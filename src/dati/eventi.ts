/**
 * Gli eventi dei nodi «?»: una scena e due o tre scelte. Come le carte, gli effetti sono DATI e li
 * esegue il motore (`motore/run.ts`, `scegliOpzione`); il testo dell'esito però è scritto a mano,
 * perché racconta più di quanto un elenco di effetti saprebbe dire.
 *
 * Le frazioni sono dei PV MASSIMI di ogni creatura della squadra. Una ferita non manda mai KO
 * (lascia almeno 1 PV): un evento può costare, ma non far perdere la run.
 */
export type EffettoEvento =
  | { tipo: "cura"; frazione: number }
  | { tipo: "ferita"; frazione: number }
  | { tipo: "monete"; valore: number }
  | { tipo: "pv-massimi"; valore: number }
  /** +N vittorie verso l'evoluzione a tutta la squadra. */
  | { tipo: "esperienza"; valore: number }
  /** Una carta a caso fra quelle delle creature dell'atto. */
  | { tipo: "carta-casuale" }
  /** Un ninnolo comune o raro che non hai. */
  | { tipo: "ninnolo-casuale" }
  /** Una carta a caso del mazzo, fra quelle non ancora potenziate, diventa «+». */
  | { tipo: "potenzia-casuale" }
  /** Toglie dal mazzo un Colpo o una Difesa (se ne restano). */
  | { tipo: "dimentica-base" };

export interface Opzione {
  testo: string;
  /** Monete da pagare per sceglierla: se non le hai, la scelta è spenta. */
  costo?: number;
  effetti: EffettoEvento[];
  esito: string;
}

export interface Evento {
  id: string;
  titolo: string;
  testo: string;
  opzioni: Opzione[];
}

const elenco: Evento[] = [
  {
    id: "sorgente",
    titolo: "La sorgente",
    testo: "Fra le rocce sgorga un'acqua così limpida che si vede il fondo. Laggiù qualcosa luccica.",
    opzioni: [
      { testo: "Bevete tutti", effetti: [{ tipo: "cura", frazione: 0.25 }], esito: "La squadra si rinfresca e recupera un quarto dei PV." },
      {
        testo: "Ti immergi a cercare",
        effetti: [{ tipo: "ferita", frazione: 0.1 }, { tipo: "ninnolo-casuale" }],
        esito: "L'acqua è gelida e le rocce tagliano, ma risali con qualcosa in mano.",
      },
    ],
  },
  {
    id: "carretto",
    titolo: "Il carretto rovesciato",
    testo: "Un carretto è finito nel fosso. Il padrone tira, suda, impreca.",
    opzioni: [
      { testo: "Lo aiuti a rialzarlo", effetti: [{ tipo: "monete", valore: 35 }], esito: "Ti ringrazia con 35 monete." },
      { testo: "Gli compri una carta dal carico", costo: 30, effetti: [{ tipo: "carta-casuale" }], esito: "Fra le casse c'è proprio quello che serviva." },
      { testo: "Tiri dritto", effetti: [], esito: "Non è affar tuo." },
    ],
  },
  {
    id: "maestro",
    titolo: "Il vecchio maestro",
    testo: "Un vecchio seduto sul ciglio guarda le tue creature e sorride: «Posso insegnare qualcosa.»",
    opzioni: [
      {
        testo: "Paghi la lezione lunga",
        costo: 45,
        effetti: [{ tipo: "potenzia-casuale" }, { tipo: "potenzia-casuale" }],
        esito: "Due delle tue carte non saranno più le stesse.",
      },
      { testo: "Ascolti gratis", effetti: [{ tipo: "esperienza", valore: 1 }], esito: "Le creature imparano qualcosa: un passo in più verso l'evoluzione." },
    ],
  },
  {
    id: "altare",
    titolo: "L'altare di pietra",
    testo: "Un altare coperto di muschio. Sopra, monete vecchie lasciate da chissà chi.",
    opzioni: [
      { testo: "Lasci un'offerta", costo: 30, effetti: [{ tipo: "pv-massimi", valore: 6 }], esito: "Una forza tranquilla: tutta la squadra ha 6 PV massimi in più." },
      {
        testo: "Appoggi la mano sulla pietra",
        effetti: [{ tipo: "ferita", frazione: 0.15 }, { tipo: "potenzia-casuale" }],
        esito: "La pietra brucia. Una carta del mazzo si fa più forte.",
      },
      { testo: "Prendi le monete", effetti: [{ tipo: "monete", valore: 20 }, { tipo: "ferita", frazione: 0.1 }], esito: "20 monete. Qualcosa nell'ombra non ha gradito." },
    ],
  },
  {
    id: "tavolo",
    titolo: "Il tavolo abbandonato",
    testo: "In una radura c'è un tavolo, e sopra un mazzo di carte lasciato a metà partita.",
    opzioni: [
      { testo: "Lasci lì una delle tue carte base", effetti: [{ tipo: "dimentica-base" }], esito: "Il mazzo si alleggerisce: un Colpo o una Difesa in meno." },
      { testo: "Prendi una carta", effetti: [{ tipo: "carta-casuale" }], esito: "Nessuno la reclamerà." },
    ],
  },
  {
    id: "nido",
    titolo: "Il nido",
    testo: "Un nido incustodito, con uova ancora tiepide. Le tue creature si avvicinano curiose.",
    opzioni: [
      {
        testo: "Restate a scaldarle",
        effetti: [{ tipo: "esperienza", valore: 1 }, { tipo: "cura", frazione: 0.1 }],
        esito: "Un'ora di quiete. Le creature ne escono più sicure di sé.",
      },
      { testo: "Ve ne andate in silenzio", effetti: [], esito: "Meglio non disturbare." },
    ],
  },
  {
    id: "pozzo",
    titolo: "Il pozzo dei desideri",
    testo: "Un pozzo profondo. Dicono che restituisca qualcosa a chi ci butta abbastanza.",
    opzioni: [
      { testo: "Ci getti 60 monete", costo: 60, effetti: [{ tipo: "ninnolo-casuale" }], esito: "Dal buio risale qualcosa, appeso al secchio." },
      { testo: "Ci getti un sasso", effetti: [], esito: "Plop." },
    ],
  },
  {
    id: "nebbia",
    titolo: "La nebbia",
    testo: "Una nebbia fitta copre il sentiero. Si sente qualcosa muoversi dentro.",
    opzioni: [
      {
        testo: "La attraversi",
        effetti: [{ tipo: "ferita", frazione: 0.1 }, { tipo: "monete", valore: 40 }],
        esito: "Qualcosa vi graffia nel buio, ma sul sentiero trovate una borsa persa: 40 monete.",
      },
      { testo: "Aspettate che si diradi", effetti: [{ tipo: "cura", frazione: 0.1 }], esito: "Un po' di riposo forzato non fa male." },
    ],
  },
];

export const EVENTI: Record<string, Evento> = Object.fromEntries(elenco.map((e) => [e.id, e]));
export const ID_EVENTI = elenco.map((e) => e.id);

export function evento(id: string): Evento {
  const e = EVENTI[id];
  if (!e) throw new Error(`Evento sconosciuto: ${id}`);
  return e;
}
