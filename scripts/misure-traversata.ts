/**
 * `node scripts/misure-traversata.ts [sezione] [semi] [duelli]`: le misure della Seconda traversata
 * (brief del gameplay, §18) e, per confronto, quelle della prima.
 *
 * - `sezione`: `prima` (gli sfidanti dell'avventura, ognuno col suo livello), `seconda` (quelli
 *   della Seconda traversata, tutti al livello 3), `livello3` (i mazzi della prima, ma tutti al
 *   livello 3: separa quanto pesa il livello da quanto pesano i mazzi) o `tutto` (il default:
 *   `prima` e `seconda`, più il confronto fra le due);
 * - `semi`: i gruppi di semi, un numero (`0`) o un intervallo (`0-4`, il default: i cinque gruppi
 *   su cui il §9 legge le sue soglie). I numeri si leggono su tutti i gruppi insieme, e per
 *   trasparenza le medie dei gruppi di sfidanti si stampano anche gruppo di semi per gruppo;
 * - `duelli`: i duelli di ogni mazzo «da fine avventura» contro ogni sfidante, per gruppo di semi (12
 *   di default, cioè 36 per sfidante). Su un gruppo solo la percentuale di uno sfidante si sposta di
 *   circa 8 punti per caso; sui cinque (180 duelli) di 3–4, e quella di un gruppo di sfidanti di 1–2.
 *
 * Chi gioca al posto della persona è il livello 2 con la via libera, come nel test delle palestre
 * (`test/avventura.test.ts`); gli sfidanti col loro livello e il loro piano. Gli stessi semi per la
 * prima e la seconda: il confronto è fra gli stessi duelli, cambiano solo mazzo e livello.
 *
 * Il tempo, misurato il 10/12/2026: circa un decimo di secondo a duello quando lo sfidante è al
 * livello 3, cioè poco più di un minuto per gruppo di semi nella `seconda`, meno nella `prima`.
 * `tutto` sui cinque gruppi (7.920 duelli) ha preso 12 minuti, con altre due misure accanto.
 * Gira con Node 24 senza compilare niente, come gli altri script, e non scrive niente.
 */
import { AVVERSARI, type Avversario } from "../src/avventura/avversari.ts";
import { SFIDANTI_TRAVERSATA } from "../src/avventura/traversata.ts";
import { MAZZI_INIZIALI, componi } from "../src/carte/mazzi.ts";
import { ULTIMO_TURNO, conta, duelloConPiani, nuovaFine, type Fine } from "../test/vie.ts";

const sezione = process.argv[2] ?? "tutto";
const [semiDa, semiA] = (process.argv[3] ?? "0-4").split("-").map(Number).concat([NaN]).slice(0, 2);
const GRUPPI = Array.from({ length: (Number.isNaN(semiA) ? semiDa : semiA) - semiDa + 1 }, (_, i) => semiDa + i);
const DUELLI = Number(process.argv[4] ?? 12);
const SPOSTA = 100_000;
const pct = (x: number) => `${Math.round(x * 100)}%`;

/**
 * Il mazzo «da fine avventura», uno per mazzo iniziale: le sue sei basi, una leggendaria e tredici
 * aiuti, cioè i sette aiuti dei mazzi iniziali che pesano di più (Taccuino, Borraccia, Rete,
 * Fionda, Scudo, Seme, Fonte) e tutti e sei i rari.
 *
 * Perché così. Chi arriva alla Seconda traversata ha battuto Nico: ha aperto le cinque buste Corona
 * delle prime vittorie sui campioni e su Nico, con due rare ciascuna e una leggendaria una volta su
 * cinque, più una Sorgente e un'Abisso per ogni maestro, con una rara ciascuna. Le sole rare che
 * non sono leggendarie sono i sei aiuti rari: averli tutti, dopo una ventina di rare, è quasi
 * sicuro. Le leggendarie attese sono una (cinque Corona per un quinto), senza contare le rivincite.
 * La leggendaria è diversa per ogni mazzo: la Fornace al mazzo di Favillo, che è di Brace; per gli
 * altri due non ce n'è una del loro tipo, e vanno le due che restano. Gli aiuti lasciati fuori
 * (Erbe, Lente, Ancora, Bussola, Fischietto, Amuleto, Ricordo) sono quelli che le misure della
 * taratura hanno trovato più deboli. Non è il mazzo migliore possibile: è un mazzo credibile,
 * giocato da un'intelligenza che non lo sceglie.
 */
const LEGGENDARIA: Record<string, string> = { favillo: "fornace", muschietto: "tempestra", ondina: "vorago" };
const AIUTI_FINE = ["taccuino", "borraccia", "rete", "fionda", "scudo", "seme", "fonte", "tamburo", "esca", "sabbia", "zaino", "nebbia", "vento-nuovo"];
const FINE = MAZZI_INIZIALI.map((m) => ({ id: m.id, carte: componi([...m.carte.slice(0, 6), LEGGENDARIA[m.id], ...AIUTI_FINE]) }));

/** Il gruppo di uno sfidante, dal suo livello nella prima traversata (nella seconda sono tutti al 3). */
const LIVELLO_PRIMA = new Map(AVVERSARI.map((a) => [a.id, a.livello]));
const GRUPPO = ["membri", "maestri", "campioni e Nico"] as const;
type Gruppo = (typeof GRUPPO)[number];
const gruppoDi = (a: Avversario): Gruppo => GRUPPO[(LIVELLO_PRIMA.get(a.id) ?? 3) - 1];

/**
 * La banda proposta per la Seconda traversata (§18, «Le misure»). Più dura della prima: ogni gruppo
 * almeno 10 punti sotto lo stesso gruppo della prima. Vincibile: nessuno sfidante sotto il 20% per
 * il giocatore automatico, che sceglie peggio di una persona (la prima vuole il campione più duro
 * sopra il 15%, §9). E nessuno sopra il 60%, che vorrebbe dire uno sfidante più facile dei membri
 * della prima, che stanno intorno al 76%.
 */
const BANDA: Record<Gruppo, [number, number]> = { membri: [0.35, 0.5], maestri: [0.25, 0.4], "campioni e Nico": [0.2, 0.35] };
const SFIDANTE: [number, number] = [0.2, 0.6];
const DISTACCO = 0.1;
const fuoriDa = ([da, a]: [number, number], x: number) => (x < da || x > a ? ` FUORI dal ${da * 100}–${a * 100}%` : "");

interface Misura {
  /** Le vittorie del giocatore contro ogni sfidante, per mazzo da fine avventura e per gruppo di semi. */
  vinte: Map<string, number[][]>;
  fine: Fine;
}

function misura(sfidanti: Avversario[]): Misura {
  const vinte = new Map<string, number[][]>();
  const fine = nuovaFine();
  for (const a of sfidanti) {
    vinte.set(a.id, FINE.map((m, i) => GRUPPI.map((g) => {
      let v = 0;
      for (let k = 1; k <= DUELLI; k++) {
        const s = duelloConPiani(k * 7 + i + g * SPOSTA, [m.carte, a.mazzo], [undefined, a.piano], undefined, [2, a.livello]);
        if (s.vincitore === 0) v++;
        conta(fine, s);
      }
      return v;
    })));
  }
  return { vinte, fine };
}

/** La quota di uno sfidante su tutti i gruppi di semi (o su uno solo, con `g`). */
function quota(m: Misura, id: string, g?: number): number {
  const v = m.vinte.get(id)!;
  const somma = v.reduce((x, perGruppo) => x + (g === undefined ? perGruppo.reduce((y, z) => y + z, 0) : perGruppo[g]), 0);
  return somma / (FINE.length * DUELLI * (g === undefined ? GRUPPI.length : 1));
}

/** La media di un gruppo di sfidanti: ogni sfidante pesa uguale. */
function mediaGruppo(m: Misura, sfidanti: Avversario[], gr: Gruppo, g?: number): number {
  const q = sfidanti.filter((a) => gruppoDi(a) === gr).map((a) => quota(m, a.id, g));
  return q.reduce((x, y) => x + y, 0) / q.length;
}

/** Stampa una misura; con `banda` segna FUORI dove la Seconda traversata non sta nella sua banda. */
function stampa(titolo: string, sfidanti: Avversario[], m: Misura, banda: boolean): Record<Gruppo, number> {
  const perSfidante = FINE.length * DUELLI * GRUPPI.length;
  console.log(`== ${titolo} (gruppi di semi ${GRUPPI.join(", ")}; ${perSfidante} duelli per sfidante) ==`);
  console.log(`  ${"".padEnd(13)}${FINE.map((f) => f.id.padStart(11)).join("")}   media`);
  for (const a of sfidanti) {
    const perMazzo = m.vinte.get(a.id)!.map((v) => v.reduce((x, y) => x + y, 0) / (DUELLI * GRUPPI.length));
    const q = quota(m, a.id);
    console.log(`  ${a.nome.padEnd(9)} L${a.livello} ${perMazzo.map((x) => pct(x).padStart(11)).join("")}   ${pct(q).padStart(4)}${banda ? fuoriDa(SFIDANTE, q) : ""}`);
  }
  const medie = {} as Record<Gruppo, number>;
  for (const gr of GRUPPO) {
    const nel = sfidanti.filter((a) => gruppoDi(a) === gr);
    const duro = nel.reduce((x, y) => (quota(m, y.id) < quota(m, x.id) ? y : x));
    medie[gr] = mediaGruppo(m, sfidanti, gr);
    const perGruppo = GRUPPI.length > 1 ? `; gruppo per gruppo ${GRUPPI.map((_, g) => pct(mediaGruppo(m, sfidanti, gr, g))).join(" / ")}` : "";
    console.log(`  ${gr}: ${pct(medie[gr])}${banda ? fuoriDa(BANDA[gr], medie[gr]) : ""} (il più duro ${duro.nome}, ${pct(quota(m, duro.id))}${perGruppo})`);
  }
  const tutti = sfidanti.reduce((x, a) => x + quota(m, a.id), 0) / sfidanti.length;
  const f = m.fine;
  const vuoto = f.mazzoVuoto / f.duelli;
  const primo = f.primoVince / f.duelli;
  console.log(`  tutti e ${sfidanti.length}: ${pct(tutti)}`);
  console.log(
    `  mazzo vuoto ${f.mazzoVuoto} su ${f.duelli} (${pct(vuoto)})${vuoto > 0.1 ? " FUORI: il §9 vuole al più uno su dieci" : ""}, ` +
      `turni medi ${(f.turni / f.duelli).toFixed(1)}, al massimo ${f.turnoMassimo}${f.turnoMassimo > ULTIMO_TURNO ? ` FUORI: il §9 vuole al più ${ULTIMO_TURNO}` : ""}` +
      `${f.nonFiniti ? `, ${f.nonFiniti} non finiti` : ""}`,
  );
  console.log(`  chi comincia vince il ${pct(primo)}${primo < 0.4 || primo > 0.6 ? " (fuori dal 40–60% del §9)" : ""}`);
  return medie;
}

const tutto = sezione === "tutto";
let prima: Record<Gruppo, number> | undefined;
let seconda: Record<Gruppo, number> | undefined;

if (tutto || sezione === "prima") prima = stampa("Prima traversata, ognuno al suo livello", AVVERSARI, misura(AVVERSARI), false);

if (sezione === "livello3") {
  const tuttiAl3 = AVVERSARI.map((a) => ({ ...a, livello: 3 as const }));
  stampa("Prima traversata, i suoi mazzi ma tutti al livello 3", tuttiAl3, misura(tuttiAl3), false);
}

if (tutto || sezione === "seconda") seconda = stampa("Seconda traversata, tutti al livello 3", SFIDANTI_TRAVERSATA, misura(SFIDANTI_TRAVERSATA), true);

if (prima && seconda) {
  console.log(`== Confronto (la banda vuole la Seconda almeno ${DISTACCO * 100} punti sotto la prima in ogni gruppo) ==`);
  for (const gr of GRUPPO) {
    const d = prima[gr] - seconda[gr];
    console.log(`  ${gr}: prima ${pct(prima[gr])}, seconda ${pct(seconda[gr])}, ${(d * 100).toFixed(1)} punti sotto${d < DISTACCO ? " FUORI" : ""}`);
  }
}
