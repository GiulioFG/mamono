import { ID_CARTE, eBase } from "../src/carte/carte.ts";
import { ID_FORME, forma, idRisveglio } from "../src/carte/forme.ts";
import { MAZZI_INIZIALI } from "../src/carte/mazzi.ts";
import { calcolaColpo, nuovoDuello, type InGioco, type StatoDuello } from "../src/duello/regole.ts";
import { abilitaNelColpo, brancoNelColpo } from "../src/schermi/duello-vista.ts";

/**
 * La guardia della copia del conto dei bonus che lo schermo fa per annunciare il Branco e il
 * Focolare (`bonusPrimaDelPuntoDebole` in `duello-vista.ts`), contro le REGOLE. La parte vera di un
 * bonus non si ricopia: si ricava da `calcolaColpo`, sullo stesso tavolo con un difensore neutro
 * (né debole né resistente, senza difese, panchina vuota) e l'attaccante lucido, col bonus e senza.
 * Lì non ci sono il ×2, gli sconti, la confusione né il colpo minimo: la differenza è quello che il
 * bonus mette dentro il tetto. Ogni annuncio deve essere quello, e più di zero.
 *
 * Sta qui e non in un file di test perché gira con tre serie di numeri, in tre file (`vi.mock` vale
 * per un file intero): i veri (`eventi-a-video.test.ts`), Branco 20 e Focolare 30, che fanno
 * tagliare il tetto di 40 quando sono insieme (`branco-tetto.test.ts`), e il Focolare 50, che lo
 * taglia da solo (`tetto-bonus.test.ts`). Scritto dalla revisione del passo C della fase 3 (giro
 * 2): i test di prima guardavano due tavoli, e la copia poteva sbagliare su tutti gli altri.
 *
 * Il tavolo nasce da `nuovoDuello` e la mano, il mazzo e il seme non contano: si guarda solo il colpo.
 */

let progressivo = 1;
const inGioco = (carta: string, x: Partial<InGioco> = {}): InGioco => ({ id: progressivo++, carta, danni: 0, veleno: false, stato: null, entrataAlTurno: 0, ...x });

/** Chi porta il Focolare: il Tizzone risvegliato, una Brace (quindi anche una compagna del Branco di una Brace). */
const FOCOLARE_PORTA = idRisveglio("tizzone");

function tavolo(att: InGioco, panchina: InGioco[], dif: InGioco, turno: number): StatoDuello {
  const m = MAZZI_INIZIALI[0].carte;
  const s = nuovoDuello({ seme: 1, mazzi: [m, m], nomi: ["Tu", "Rino"], evento: null });
  s.fase = "turno";
  s.turno = turno;
  s.diTurno = 0;
  s.giocatori[0].attiva = att;
  s.giocatori[0].panchina = panchina;
  s.giocatori[1].attiva = dif;
  s.giocatori[1].panchina = [];
  return s;
}

/**
 * Quanto mettono nel colpo, secondo le regole, il Branco, il Focolare o tutti e due insieme. Il
 * Branco si spegne dando alle compagne l'id di chi attacca (`compagniDiTipo` salta sé stessa); il
 * Focolare riportando chi lo porta alla sua base, che resta in campo e resta una compagna.
 */
function vero(s: StatoDuello, quale: "branco" | "focolare" | "insieme"): number {
  const att = s.giocatori[0].attiva!;
  const tipo = forma(att.carta).tipo;
  // Pietra e ombra no: Roccia madre e Ombra qualsiasi cambierebbero il colpo per conto loro.
  const neutro = ID_CARTE.find((c) => eBase(c) && forma(c).debolezza !== tipo && forma(c).resistenza !== tipo && !["pietra", "ombra"].includes(forma(c).tipo))!;
  const pulito = () => {
    const y = structuredClone(s);
    y.giocatori[1].attiva = inGioco(neutro);
    y.giocatori[0].attiva = { ...att, stato: null };
    return y;
  };
  const con = pulito();
  const senza = pulito();
  const g = senza.giocatori[0];
  if (quale !== "focolare") g.panchina = g.panchina.map((x) => (forma(x.carta).tipo === tipo ? { ...x, id: att.id } : x));
  if (quale !== "branco") {
    const spenta = (x: InGioco): InGioco => (forma(x.carta).abilita === "focolare" ? { ...x, carta: forma(x.carta).linea } : x);
    g.attiva = spenta(g.attiva!);
    g.panchina = g.panchina.map(spenta);
  }
  // L'attacco è sempre quello di chi attacca davvero: se porta lui il Focolare, nel campo «senza»
  // è tornato alla base, ma il colpo resta il suo (come in `abilitaNelColpo`).
  const a = con.giocatori[0].attiva!;
  const colpo = (y: StatoDuello) => calcolaColpo(y, 0, a, y.giocatori[1].attiva!, y.turno).danno;
  return colpo(con) - colpo(senza);
}

export interface Annunci {
  tavoli: number;
  /** I tavoli dove lo schermo annuncia il Branco, il Focolare, tutti e due. */
  branco: number;
  focolare: number;
  insieme: number;
  /** Fra quelli con tutti e due, dove le due parti sommano meno di quello che mettono insieme: il tetto ha tagliato. */
  tagliati: number;
  /** Ogni annuncio che non è la parte vera, o non è più di zero. Vuoto = la copia dice il vero. */
  diversi: string[];
}

/**
 * Tutti i tavoli: chi attacca col Branco o è una Brace (forme e basi, e chi porta il Focolare), con
 * ogni panchina fino a tre da due compagne, chi porta il Focolare e una creatura di un altro tipo;
 * contro una base di ogni tipo, le due risvegliate con le difese più forti, una Corazza e uno
 * Scudo; lucido o confuso, al turno 3 o 15, appena entrato (la Carica) o no: 21.600 tavoli, in
 * mezzo secondo.
 *
 * «Appena entrato» oggi raddoppia i tavoli senza provare niente: la Carica è l'effetto di un
 * attacco, quindi chi attacca col Branco non la porta, e nessuna Brace ce l'ha (sta su tre forme
 * aggro di primo livello, di pietra, di tuono e di marea). Resta perché una Brace con la Carica,
 * domani, sia coperta senza toccare questo file.
 */
export function annunciContro(): Annunci {
  const attaccanti = [...new Set([...ID_FORME.filter((f) => forma(f).attacco.effetto?.e === "branco" || forma(f).tipo === "brace"), ...ID_CARTE.filter((c) => eBase(c) && forma(c).tipo === "brace"), FOCOLARE_PORTA])];
  const tipi = [...new Set(ID_CARTE.filter(eBase).map((c) => forma(c).tipo))];
  const difensori: Array<() => InGioco> = [
    ...tipi.map((t) => () => inGioco(ID_CARTE.find((c) => eBase(c) && forma(c).tipo === t)!)),
    () => inGioco(idRisveglio("grevo")),
    () => inGioco(idRisveglio("fosco")),
    () => inGioco("grevo", { corazza: { quanto: 20, fino: 99 } }),
    () => inGioco("grevo", { scudo: { quanto: 30, fino: 99 } }),
  ];
  const r: Annunci = { tavoli: 0, branco: 0, focolare: 0, insieme: 0, tagliati: 0, diversi: [] };
  for (const id of attaccanti) {
    const tipo = forma(id).tipo;
    const stessi = ID_CARTE.filter((c) => eBase(c) && forma(c).tipo === tipo && c !== forma(id).linea).slice(0, 2);
    const altro = ID_CARTE.find((c) => eBase(c) && forma(c).tipo !== tipo)!;
    const mazzetto = [...stessi, FOCOLARE_PORTA, altro];
    const panchine: string[][] = [];
    for (let k = 0; k < 1 << mazzetto.length; k++) {
      const p = mazzetto.filter((_, i) => k & (1 << i));
      if (p.length <= 3) panchine.push(p);
    }
    for (const p of panchine)
      for (const d of difensori)
        for (const stato of [null, "confuso"] as const)
          for (const turno of [3, 15])
            for (const entrata of [0, turno]) {
              const s = tavolo(inGioco(id, { stato, entrataAlTurno: entrata }), p.map((c) => inGioco(c)), d(), turno);
              r.tavoli++;
              const quanto = calcolaColpo(s, 0, s.giocatori[0].attiva!, s.giocatori[1].attiva!, s.turno).danno;
              const dove = `${id} con [${p}] contro ${s.giocatori[1].attiva!.carta}${stato ? " confuso" : ""} al turno ${turno}`;
              const b = brancoNelColpo(s, 0, quanto)?.n;
              const f = abilitaNelColpo(s, 0, quanto)?.find((x) => x.abilita === "focolare");
              const nf = f ? Number(/\+(\d+)/.exec(f.breve)![1]) : undefined;
              for (const [nome, n] of [["branco", b], ["focolare", nf]] as const) {
                if (n === undefined) continue;
                r[nome]++;
                const v = vero(s, nome);
                if (n <= 0 || n !== v) r.diversi.push(`${nome} ${dove}: lo schermo dice +${n}, le regole ${v}`);
              }
              if (b !== undefined && nf !== undefined) {
                r.insieme++;
                const v = vero(s, "insieme");
                if (b + nf > v) r.diversi.push(`insieme ${dove}: annunciati ${b} + ${nf}, più dei ${v} che mettono`);
                if (b + nf < v) r.tagliati++;
              }
            }
  }
  return r;
}
