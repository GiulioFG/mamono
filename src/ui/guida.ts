import { carta } from "../dati/carte.ts";
import type { Profilo } from "../motore/profilo.ts";
import type { StatoRun } from "../motore/run.ts";
import { ENERGIA_PER_TURNO, catturabile, dannoPrevisto } from "../motore/scontro.ts";

/**
 * I consigli della prima run: invece di un tutorial da leggere prima di giocare, una riga al
 * momento giusto. Ognuno compare quando la situazione lo rende utile (la prima mappa, il primo
 * turno, la prima volta che si può catturare…), uno alla volta, e una volta visto non torna.
 *
 * Chi lo segna come visto è l'interfaccia: alla prima azione dopo averlo mostrato (vedi `app.ts`),
 * o col tasto «Capito». Funzione PURA: dallo stato al consiglio, si prova senza browser.
 */
export interface Consiglio {
  id: string;
  testo: string;
}

/** In ordine di priorità: se due valgono insieme, vince il primo. */
const CONSIGLI: Array<Consiglio & { quando: (run: StatoRun) => boolean }> = [
  {
    id: "mappa",
    testo: "Questa è la mappa dell'atto. Scegli da dove partire: ogni tappa mostra già cosa c'è, e in cima ti aspetta il boss.",
    quando: (r) => r.fase.tipo === "mappa" && r.percorso.length === 0 && r.atto === 0,
  },
  {
    id: "cattura",
    testo: "La selvatica è sotto la tacca della barra: gioca Cattura per farla entrare in squadra, con le sue carte!",
    quando: (r) => r.fase.tipo === "scontro" && r.fase.scontro.esito === "in-corso" && catturabile(r.fase.scontro) && r.fase.scontro.mano.some((id) => id.startsWith("cattura")),
  },
  {
    id: "energia",
    testo: `Ogni turno hai ${ENERGIA_PER_TURNO} di energia e 5 carte. Il numero nel cerchio è quanto costa una carta: toccala per giocarla. Quando hai finito, «Fine turno».`,
    quando: (r) => r.fase.tipo === "scontro" && r.fase.scontro.esito === "in-corso" && r.fase.scontro.turno === 1,
  },
  {
    id: "intenzione",
    testo: "Sotto il nome della selvatica c'è la sua prossima mossa: ⚔ sono i danni in arrivo. Se sono tanti, una Difesa (🛡) li para prima che tu finisca il turno.",
    quando: (r) => r.fase.tipo === "scontro" && r.fase.scontro.esito === "in-corso" && r.fase.scontro.turno >= 2,
  },
  {
    id: "tipi",
    testo: "I tipi contano: contro il tipo che batte, una carta fa ×1,5 (la carta lo scrive, «Ora: … danni»); contro quello che la batte, ×0,5.",
    quando: (r) => {
      if (r.fase.tipo !== "scontro" || r.fase.scontro.esito !== "in-corso") return false;
      const s = r.fase.scontro;
      return s.mano.some((id) => {
        const c = carta(id);
        const previsto = dannoPrevisto(s, c);
        const base = c.effetti.reduce((t, e) => (e.tipo === "danno" ? t + e.valore : t), 0);
        return previsto !== null && previsto !== base;
      });
    },
  },
  {
    id: "ricompensa",
    testo: "Scegli una carta da aggiungere al mazzo, o salta. Un mazzo piccolo pesca più spesso le carte migliori: non serve prenderle tutte.",
    quando: (r) => r.fase.tipo === "ricompensa",
  },
  {
    id: "mercante",
    testo: "Dal mercante le monete comprano carte e ninnoli (bonus che valgono per tutta la run), e una volta puoi togliere una carta dal mazzo.",
    quando: (r) => r.fase.tipo === "mercante",
  },
  {
    id: "riposo",
    testo: "Il riposo cura la squadra e rialza chi è KO. I PV non tornano da soli fra uno scontro e l'altro: scegli la strada anche in base a questo.",
    quando: (r) => r.fase.tipo === "riposo",
  },
];

export const ID_CONSIGLI = CONSIGLI.map((c) => c.id);

export function prossimoConsiglio(run: StatoRun, guida: Profilo["guida"]): Consiglio | null {
  if (guida.spenta) return null;
  const c = CONSIGLI.find((x) => !guida.visti.includes(x.id) && x.quando(run));
  return c ? { id: c.id, testo: c.testo } : null;
}
